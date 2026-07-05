const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { readState, writeState } = require('../utils/state');
const { updatePresence } = require('../utils/presence');
const { logAction } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rpstop')
    .setDescription('Beendet das Roleplay und kuendigt es an')
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Individueller Ankuendigungstext (optional)')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const customText = interaction.options.getString('text');
    const state = readState();
    state.rpRunning = false;
    writeState(state);
    updatePresence(interaction.client);

    const embed = new EmbedBuilder()
      .setTitle('🔴 Roleplay beendet')
      .setDescription(customText || 'Das Roleplay wurde soeben beendet. Danke fuers Mitspielen!')
      .setColor(config.embedColor)
      .setTimestamp()
      .setFooter({ text: config.footer });

    await interaction.reply({ embeds: [embed] });

    await logAction(interaction.client, {
      title: 'RP beendet',
      description: `Das Roleplay wurde beendet.${customText ? `\nText: ${customText}` : ''}`,
      executor: interaction.user,
      color: '#ED4245',
    });
  },
};
