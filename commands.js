import 'dotenv/config';
import { capitalize, InstallGlobalCommands } from './utils.js';
import { SlashCommandBuilder } from 'discord.js';

const RANDOM_GIF = {
    name: 'randomgif',
    description: 'Wyślij randomowe gifa',
    type: 1,
    integration_types: [0, 1],
    contexts: [0, 1, 2],
}

const POSPRZATAJ = {
    name: 'posprzataj',
    description: 'posprzataj',
    type: 1,
    integration_types: [0, 1],
    contexts: [0, 1, 2],
}

const RANDOM_ANIMAL = {
    name: 'zwierze',
    description: 'Jakim zwierzęciem dzisiaj jesteś',
    type: 1,
    integration_types: [0, 1],
    contexts: [0, 1, 2],
}
// const CREATE_EVENTS = new SlashCommandBuilder()
//     .setName('create_events')
//     .setDescription('Stwórz wydarzenia')
//     .addStringOption((option) => option.setName('url').setDescription('schedule url').setRequired(true))
//     .setIntegrationTypes(0, 1)
//     .setContexts(0, 1, 2)

const ALL_COMMANDS = [RANDOM_GIF, POSPRZATAJ, RANDOM_ANIMAL];

InstallGlobalCommands(process.env.APP_ID, ALL_COMMANDS);
