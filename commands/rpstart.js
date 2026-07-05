const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { readState, writeState } = require('../utils/state');
const { updatePresence } = require('../utils/presence');
const { logAction } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rpstart')
    .setDescription('Startet das Roleplay und kuendigt es an')
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Individueller Ankuendigungstext (optional)')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const customText = interaction.options.getString('text');
    const state = readState();
    state.rpRunning = true;
    writeState(state);
    updatePresence(interaction.client);

    const embed = new EmbedBuilder()
      .setTitle('🟢 Roleplay gestartet')
      .setDescription(customText || 'Das Roleplay wurde soeben gestartet. Viel Spaß auf dem Server!')
      .setColor(config.embedColor)
      .setTimestamp()
      .setFooter({ text: config.footer });

    await interaction.reply({ embeds: [embed] });

    await logAction(interaction.client, {
      title: 'RP gestartet',
      description: `Das Roleplay wurde gestartet.${customText ? `\nText: ${customText}` : ''}`,
      executor: interaction.user,
      color: '#57F287',
    });
  },
};
