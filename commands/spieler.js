const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { readState, writeState } = require('../utils/state');
const { updatePresence } = require('../utils/presence');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('spieler')
    .setDescription('Setzt die aktuelle Spielerzahl im Serverstatus')
    .addIntegerOption(option =>
      option.setName('anzahl')
        .setDescription('Aktuelle Anzahl der Spieler')
        .setRequired(true)
        .setMinValue(0))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const anzahl = interaction.options.getInteger('anzahl');
    const state = readState();
    state.players = anzahl;
    writeState(state);
    updatePresence(interaction.client);

    const statusIcon = state.rpRunning ? '🟢 Online' : '🔴 Offline';

    const embed = new EmbedBuilder()
      .setDescription(`✅ Spielerzahl wurde auf **${anzahl}** gesetzt.\nStatus: ${statusIcon} | 👥 ${anzahl} Spieler`)
      .setColor(config.embedColor);

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
