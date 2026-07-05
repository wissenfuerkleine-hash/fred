const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { readState } = require('../utils/state');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dashboard')
    .setDescription('Zeigt eine Uebersicht ueber den aktuellen Serverstatus')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const state = readState();
    const warnCount = Object.keys(state.warns || {}).length;

    const embed = new EmbedBuilder()
      .setTitle(`📊 ${config.botName} - Dashboard`)
      .addFields(
        { name: 'RP-Status', value: state.rpRunning ? '🟢 Läuft' : '🔴 Gestoppt', inline: true },
        { name: 'Spielerzahl', value: `👥 ${state.players}`, inline: true },
        { name: 'Mitglieder mit Verwarnungen', value: `⚠️ ${warnCount}`, inline: true },
        { name: 'Server', value: interaction.guild.name, inline: true },
        { name: 'Mitglieder gesamt', value: `${interaction.guild.memberCount}`, inline: true },
      )
      .setColor(config.embedColor)
      .setTimestamp()
      .setFooter({ text: config.footer });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
