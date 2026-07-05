const { ActivityType } = require('discord.js');
const { readState } = require('./state');

/**
 * Aktualisiert den Bot-Status basierend auf RP-Status und Spielerzahl.
 * Beispiel: "🟢 Online | 👥 45 Spieler" oder "🔴 Offline"
 * @param {import('discord.js').Client} client
 */
function updatePresence(client) {
  const state = readState();
  const statusIcon = state.rpRunning ? '🟢 Online' : '🔴 Offline';
  const text = `${statusIcon} | 👥 ${state.players} Spieler`;

  client.user.setPresence({
    activities: [{ name: text, type: ActivityType.Custom, state: text }],
    status: state.rpRunning ? 'online' : 'idle',
  });
}

module.exports = { updatePresence };
