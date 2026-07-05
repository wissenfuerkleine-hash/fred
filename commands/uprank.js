const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { logAction } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('uprank')
    .setDescription('Befoerdert ein Teammitglied (vergibt eine neue Rolle)')
    .addUserOption(option =>
      option.setName('mitglied')
        .setDescription('Das Teammitglied, das befoerdert wird')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('neue_rolle')
        .setDescription('Die Rolle, die vergeben wird')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('alte_rolle')
        .setDescription('Die alte Rolle, die entfernt werden soll (optional)')
        .setRequired(false))
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Individueller Text zur Befoerderung (optional)')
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
      .setTitle('⬆️ Uprank')
      .setDescription(
        customText ||
        `${member} wurde befoerdert!\nNeue Rolle: ${neueRolle}${alteRolle ? `\nAlte Rolle entfernt: ${alteRolle}` : ''}`
      )
      .setColor(config.embedColor)
      .setTimestamp()
      .setFooter({ text: config.footer });

    await interaction.reply({ embeds: [embed] });

    await logAction(interaction.client, {
      title: 'Uprank',
      description: `${member} wurde von ${interaction.user} befoerdert.\nNeue Rolle: ${neueRolle}${alteRolle ? `\nAlte Rolle entfernt: ${alteRolle}` : ''}`,
      executor: interaction.user,
      color: '#57F287',
    });
  },
};
