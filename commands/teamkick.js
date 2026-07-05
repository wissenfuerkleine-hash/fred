const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { logAction } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('teamkick')
    .setDescription('Entfernt ein Teammitglied aus dem Team (entfernt Rolle)')
    .addUserOption(option =>
      option.setName('mitglied')
        .setDescription('Das Teammitglied, das entfernt wird')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('alte_rolle')
        .setDescription('Die Rolle, die er/sie verliert')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('grund')
        .setDescription('Grund fuer den Teamkick')
        .setRequired(false))
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Individueller Zusatztext (optional)')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  async execute(interaction) {
    const member = interaction.options.getMember('mitglied');
    const alteRolle = interaction.options.getRole('alte_rolle');
    const grund = interaction.options.getString('grund');
    const customText = interaction.options.getString('text');

    if (!member) {
      return interaction.reply({ content: '❌ Dieses Mitglied konnte nicht auf dem Server gefunden werden.', ephemeral: true });
    }

    try {
      await member.roles.remove(alteRolle);
    } catch (err) {
      return interaction.reply({ content: `❌ Ich konnte die Rolle "${alteRolle.name}" nicht entfernen. Pruefe die Rollen-Hierarchie.`, ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle('👢 Teamkick')
      .setDescription(
        customText ||
        `${member} wurde aus dem Team entfernt.\nRolle verloren: ${alteRolle}${grund ? `\nGrund: ${grund}` : ''}`
      )
      .setColor('#ED4245')
      .setTimestamp()
      .setFooter({ text: config.footer });

    await interaction.reply({ embeds: [embed] });

    await logAction(interaction.client, {
      title: 'Teamkick',
      description: `${member} wurde von ${interaction.user} aus dem Team entfernt.\nRolle verloren: ${alteRolle}${grund ? `\nGrund: ${grund}` : ''}`,
      executor: interaction.user,
      color: '#ED4245',
    });
  },
};
