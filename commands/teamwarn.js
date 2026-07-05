const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { readState, writeState } = require('../utils/state');
const { logAction } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('teamwarn')
    .setDescription('Verwarnt ein Teammitglied')
    .addUserOption(option =>
      option.setName('mitglied')
        .setDescription('Das zu verwarnende Teammitglied')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('grund')
        .setDescription('Grund der Verwarnung')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Individueller Zusatztext (optional)')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const member = interaction.options.getMember('mitglied');
    const grund = interaction.options.getString('grund');
    const customText = interaction.options.getString('text');

    if (!member) {
      return interaction.reply({ content: '❌ Dieses Mitglied konnte nicht auf dem Server gefunden werden.', ephemeral: true });
    }

    const state = readState();
    const userId = member.id;
    state.warns[userId] = (state.warns[userId] || 0) + 1;
    writeState(state);

    const embed = new EmbedBuilder()
      .setTitle('⚠️ Team-Verwarnung')
      .setDescription(
        customText ||
        `${member} wurde verwarnt.\nGrund: ${grund}\nVerwarnungen gesamt: **${state.warns[userId]}**`
      )
      .setColor('#FEE75C')
      .setTimestamp()
      .setFooter({ text: config.footer });

    await interaction.reply({ embeds: [embed] });

    await member.send({ content: `Du wurdest im Team von **${interaction.guild.name}** verwarnt.\nGrund: ${grund}` }).catch(() => {});

    await logAction(interaction.client, {
      title: 'Teamwarn',
      description: `${member} wurde von ${interaction.user} verwarnt.\nGrund: ${grund}\nVerwarnungen gesamt: ${state.warns[userId]}`,
      executor: interaction.user,
      color: '#FEE75C',
    });
  },
};
