const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { logAction } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('downrank')
    .setDescription('Degradiert ein Teammitglied (vergibt eine niedrigere Rolle)')
    .addUserOption(option =>
      option.setName('mitglied')
        .setDescription('Das Teammitglied, das degradiert wird')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('neue_rolle')
        .setDescription('Die neue (niedrigere) Rolle')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('alte_rolle')
        .setDescription('Die alte Rolle, die entfernt werden soll (optional)')
        .setRequired(false))
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Individueller Text zur Degradierung (optional)')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  async execute(interaction) {
    const member = interaction.options.getMember('mitglied');
    const neueRolle = interaction.options.getRole('neue_rolle');
    const alteRolle = interaction.options.getRole('alte_rolle');
    const customText = interaction.options.getString('text');

    if (!member) {
      return interaction.reply({ content: '❌ Dieses Mitglied konnte nicht auf dem Server gefunden werden.', ephemeral: true });
    }

    try {
      await member.roles.add(neueRolle);
      if (alteRolle) {
        await member.roles.remove(alteRolle);
      }
    } catch (err) {
      return interaction.reply({ content: `❌ Ich konnte die Rollen nicht aendern. Stelle sicher, dass meine Rolle ueber "${neueRolle.name}" steht.`, ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle('⬇️ Downrank')
      .setDescription(
        customText ||
        `${member} wurde degradiert.\nNeue Rolle: ${neueRolle}${alteRolle ? `\nAlte Rolle entfernt: ${alteRolle}` : ''}`
      )
      .setColor(config.embedColor)
      .setTimestamp()
      .setFooter({ text: config.footer });

    await interaction.reply({ embeds: [embed] });

    await logAction(interaction.client, {
      title: 'Downrank',
      description: `${member} wurde von ${interaction.user} degradiert.\nNeue Rolle: ${neueRolle}${alteRolle ? `\nAlte Rolle entfernt: ${alteRolle}` : ''}`,
      executor: interaction.user,
      color: '#FEE75C',
    });
  },
};
