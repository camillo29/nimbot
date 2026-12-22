import 'dotenv/config';
import express from 'express';
import {Client, GatewayIntentBits, GuildScheduledEvent} from 'discord.js';
import {kv} from '@vercel/kv';
import {
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from 'discord-interactions';
import axios from "axios";

import {getRandomAnimal, getRandomGif} from './utils.js';

import schedule from 'node-schedule'

// Create an express app
const app = express();
// Get port, or default to 3000
const PORT = process.env.PORT || 3000;
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds]
})
const livenessScheduler = schedule

const guildId = '1502615700315836499';
const testGuildId = '1404891503364411522'
const API_URL = 'https://api.openai.com/v1/chat/completions';

const ANIMAL_COOLDOWN_ENABLED = false;
await client.login(process.env.DISCORD_TOKEN).then(r => console.log('logged in', r));


/**
 * Interactions endpoint URL where Discord will send HTTP requests
 * Parse request body and verifies incoming requests using discord-interactions package
 */
app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async function (req, res) {
    // Interaction id, type and data
    const {id, type, data, member} = req.body;
    const guild = await client.guilds.fetch(testGuildId);
    /**
     * Handle verification requests
     */
    if (type === InteractionType.PING) {
        return res.send({type: InteractionResponseType.PONG});
    }

    /**
     * Handle slash command requests
     * See https://discord.com/developers/docs/interactions/application-commands#slash-commands
     */
    if (type === InteractionType.APPLICATION_COMMAND) {
        const {name} = data;
        const user = member.user;

        if (name === 'randomgif') {
            // Send a message containing random gif
            let content = getRandomGif();
            return res.send({
                type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                data: {
                    content: content
                },
            });
        }

        if (name === 'zwierze') {
            // Send a message containing random animal
            const lockedAt = await kv.get(user.id);
            if (ANIMAL_COOLDOWN_ENABLED && lockedAt !== null) {
                if (new Date().getDate() === lockedAt) {
                    return res.send({
                        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                        data: {
                            content: 'Zwierze można losować tylko raz dziennie, spróbuj jutro',
                            flags: 64,
                        },
                    });
                }
            }
            let content = 'Dzisiaj jesteś ' + getRandomAnimal();
            await kv.set(user.id, new Date().getDate());
            return res.send({
                type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                data: {
                    content: content
                },
            });
        }

        if (name === 'posprzataj') {
            // Send a message containing random gif
            let content = 'https://cdn.discordapp.com/attachments/1214906463798165534/1518686985164947589/dog-roomba.gif?ex=6a3ad2f9&is=6a398179&hm=f7d0294a29b7b809f5ba6a537434b41aea6e7a28e58486391375a90adf371190&'
            return res.send({
                type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
                data: {
                    content: content
                },
            });
        }

        // if (name === 'create_events') {
        //     if (user.id === '485032592396124160') {
        //         let url = data.options.find(opt => opt.name === 'url')?.value;
        //         console.log("calling gpt");
        //         let response = await getChatResponse("Stwórz strukturę JSON z tego obrazka (title, time (w milisekundach), endTime (time + 4 godziny)) " + url)
        //         console.log("calling gpt - end")
        //         console.log("Response: " + response);
        //         var parsed = JSON.parse(response);
        //         parsed.forEach((item) => {
        //             guild.scheduledEvents.create({
        //                 name : item.get('title')?.value,
        //                 scheduledStartTime: new Date(item.get('time')?.value),
        //                 scheduledEndTime: new Date(item.get('endTime')?.value),
        //                 privacyLevel: GuildScheduledEventPrivacyLevel.GuildOnly,
        //                 entityType: GuildScheduledEventEntityType.External,
        //                 entityMetadata: { location: 'twitch.tv/nimfei' }
        //             })
        //         })
        //     }
        // }

        // if (name === 'nextevent') {
        //     console.log('enter nextevent');
        //     const guildId = '1404891503364411522'; // replace with your server ID
        //     const guild = await client.guilds.fetch(guildId);
        //
        //     const scheduledEvents = await guild.scheduledEvents.fetch();
        //     console.log(scheduledEvents);
        //     //const sortedEvents = events.sort((a, b) => a.scheduled_start_time - b.scheduled_start_time);
        //     const nextEvent = scheduledEvents.first()
        //     console.log(nextEvent);
        //     const date = new Date(nextEvent.scheduledStartTimestamp);
        //     return res.send({
        //         type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        //         data: {
        //             flags: InteractionResponseFlags.IS_COMPONENTS_V2,
        //             components: [
        //                 {
        //                     type: MessageComponentTypes.TEXT_DISPLAY,
        //                     content: `Next event is: ${nextEvent.name} and it is happening at ${date}`,
        //                 }
        //             ]
        //         },
        //     });
        // }

    console.error(`unknown command: ${name}`);
    return res.status(400).json({ error: 'unknown command' });
  }

  console.error('unknown interaction type', type);
  return res.status(400).json({ error: 'unknown interaction type' });
});

const livenessCheck = livenessScheduler.scheduleJob('*/5 * * * *', function(){
    console.log('I am alive');
})

async function getChatResponse(prompt, content) {
    try {
        const response = await axios.post(
            API_URL,
            {
                model: "gpt-6.2-sol",
                messages: [{ role: "user", content: prompt + " " + content}],
                max_tokens: 100,
            },
            {
                headers: {
                    'Authorization': `Bearer ` + process.env.OPEN_AI_KEY,
                    'Content-Type': 'application/json',
                },
            }
        );
        return response.data.choices[0].message.content;
    } catch (error) {
        console.error("Error calling ChatGPT API:", error.response ? error.response.data : error.message);
    }
}

app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});
