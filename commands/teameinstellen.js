const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { logAction } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('teameinstellen')
    .setDescription('Stellt ein neues Teammitglied ein (vergibt eine Rolle)')
    .addUserOption(option =>
      option.setName('mitglied')
        .setDescription('Das neue Teammitglied')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('rolle')
        .setDescription('Die Rolle, die vergeben wird')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Individueller Begruessungstext (optional)')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  async execute(interaction) {
    const member = interaction.options.getMember('mitglied');
    const rolle = interaction.options.getRole('rolle');
    const customText = interaction.options.getString('text');

    if (!member) {
      return interaction.reply({ content: '❌ Dieses Mitglied konnte nicht auf dem Server gefunden werden.', ephemeral: true });
    }

    try {
      await member.roles.add(rolle);
    } catch (err) {
      return interaction.reply({ content: `❌ Ich konnte die Rolle "${rolle.name}" nicht vergeben. Pruefe die Rollen-Hierarchie.`, ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle('✅ Team-Einstellung')
      .setDescription(
        customText ||
        `${member} wurde ins Team aufgenommen!\nRolle: ${rolle}\nHerzlich willkommen!`
      )
      .setColor('#57F287')
      .setTimestamp()
      .setFooter({ text: config.footer });

    await interaction.reply({ embeds: [embed] });

    await logAction(interaction.client, {
      title: 'Team-Einstellung',
      description: `${member} wurde von ${interaction.user} eingestellt.\nRolle: ${rolle}`,
      executor: interaction.user,
      color: '#57F287',
    });
  },
};
