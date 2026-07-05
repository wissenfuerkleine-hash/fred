require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if ('data' in command) {
    commands.push(command.data.toJSON());
  }
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`🔄 Registriere ${commands.length} Slash-Commands...`);

    if (process.env.GUILD_ID) {
      // Guild-Commands: sofort verfuegbar, gut zum Testen
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands },
      );
      console.log(`✅ ${commands.length} Commands wurden fuer den Test-Server registriert.`);
    } else {
      // Globale Commands: dauert bis zu 1 Stunde, bis sie ueberall sichtbar sind
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands },
      );
      console.log(`✅ ${commands.length} Commands wurden global registriert (kann bis zu 1h dauern).`);
    }
  } catch (err) {
    console.error('❌ Fehler beim Registrieren der Commands:', err);
  }
})();
