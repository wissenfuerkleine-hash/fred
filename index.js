require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');
const { updatePresence } = require('./utils/presence');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

client.commands = new Collection();

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if ('data' in command && 'execute' in command) {
    client.commands.set(command.data.name, command);
  } else {
    console.warn(`⚠️  Command-Datei ${file} fehlen "data" oder "execute".`);
  }
}

client.once(Events.ClientReady, readyClient => {
  console.log(`✅ Eingeloggt als ${readyClient.user.tag}`);
  updatePresence(readyClient);
  // Status alle 10 Minuten neu setzen, damit Discord ihn nicht zuruecksetzt
  setInterval(() => updatePresence(readyClient), 10 * 60 * 1000);
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = interaction.client.commands.get(interaction.commandName);
  if (!command) {
    console.error(`Kein passender Command fuer ${interaction.commandName} gefunden.`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`Fehler beim Ausfuehren von ${interaction.commandName}:`, err);
    const errorReply = { content: '❌ Beim Ausfuehren dieses Befehls ist ein Fehler aufgetreten.', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(errorReply).catch(() => {});
    } else {
      await interaction.reply(errorReply).catch(() => {});
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
