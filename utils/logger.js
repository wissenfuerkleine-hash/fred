const { EmbedBuilder } = require('discord.js');
const config = require('../config.json');

/**
 * Schreibt eine Team-Aktion in den konfigurierten Log-Channel.
 * @param {import('discord.js').Client} client
 * @param {object} options
 * @param {string} options.title - z.B. "Uprank", "Teamkick"
 * @param {string} options.description - Beschreibungstext des Embeds
 * @param {import('discord.js').User} [options.executor] - Wer hat die Aktion ausgefuehrt
 * @param {string} [options.color]
 */
async function logAction(client, { title, description, executor, color }) {
  if (!config.logChannelId || config.logChannelId.startsWith('HIER_')) return;

  try {
    const channel = await client.channels.fetch(config.logChannelId).catch(() => null);
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setTitle(`📋 ${title}`)
      .setDescription(description)
      .setColor(color || config.embedColor)
      .setTimestamp()
      .setFooter({ text: executor ? `Ausgefuehrt von ${executor.tag}` : config.footer });

    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.error('Fehler beim Log-Eintrag:', err);
  }
}

module.exports = { logAction };
