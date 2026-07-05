const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');
const { logAction } = require('../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('wartezimmer')
    .setDescription('Verwaltet das Wartezimmer')
    .addSubcommand(sub =>
      sub.setName('aufnehmen')
        .setDescription('Nimmt ein Mitglied aus dem Wartezimmer auf den Server auf')
        .addUserOption(option =>
          option.setName('mitglied').setDescription('Das aufzunehmende Mitglied').setRequired(true))
        .addRoleOption(option =>
          option.setName('neue_rolle').setDescription('Rolle, die vergeben wird (z.B. Mitglied)').setRequired(true))
        .addRoleOption(option =>
          option.setName('wartezimmer_rolle').setDescription('Wartezimmer-Rolle, die entfernt wird (optional)').setRequired(false))
        .addStringOption(option =>
          option.setName('text').setDescription('Individueller Begruessungstext (optional)').setRequired(false)))
    .addSubcommand(sub =>
      sub.setName('ablehnen')
        .setDescription('Lehnt ein Mitglied aus dem Wartezimmer ab')
        .addUserOption(option =>
          option.setName('mitglied').setDescription('Das abzulehnende Mitglied').setRequired(true))
        .addStringOption(option =>
          option.setName('grund').setDescription('Grund der Ablehnung').setRequired(false))
        .addStringOption(option =>
          option.setName('text').setDescription('Individueller Zusatztext (optional)').setRequired(false)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const member = interaction.options.getMember('mitglied');

    if (!member) {
      return interaction.reply({ content: '❌ Dieses Mitglied konnte nicht auf dem Server gefunden werden.', ephemeral: true });
    }

    if (sub === 'aufnehmen') {
      const neueRolle = interaction.options.getRole('neue_rolle');
      const wartezimmerRolle = interaction.options.getRole('wartezimmer_rolle');
      const customText = interaction.options.getString('text');

      try {
        await member.roles.add(neueRolle);
        if (wartezimmerRolle) await member.roles.remove(wartezimmerRolle);
      } catch (err) {
        return interaction.reply({ content: '❌ Ich konnte die Rollen nicht aendern. Pruefe die Rollen-Hierarchie.', ephemeral: true });
      }

      const embed = new EmbedBuilder()
        .setTitle('🟢 Wartezimmer: Aufgenommen')
        .setDescription(customText || `${member} wurde aus dem Wartezimmer aufgenommen!\nNeue Rolle: ${neueRolle}`)
        .setColor('#57F287')
        .setTimestamp()
        .setFooter({ text: config.footer });

      await interaction.reply({ embeds: [embed] });

      await logAction(interaction.client, {
        title: 'Wartezimmer - Aufgenommen',
        description: `${member} wurde von ${interaction.user} aus dem Wartezimmer aufgenommen.\nNeue Rolle: ${neueRolle}`,
        executor: interaction.user,
        color: '#57F287',
      });
    } else if (sub === 'ablehnen') {
      const grund = interaction.options.getString('grund');
      const customText = interaction.options.getString('text');

      const embed = new EmbedBuilder()
        .setTitle('🔴 Wartezimmer: Abgelehnt')
        .setDescription(customText || `${member} wurde abgelehnt.${grund ? `\nGrund: ${grund}` : ''}`)
        .setColor('#ED4245')
        .setTimestamp()
        .setFooter({ text: config.footer });

      await interaction.reply({ embeds: [embed] });

      await member.send({ content: `Deine Bewerbung/Anfrage auf **${interaction.guild.name}** wurde abgelehnt.${grund ? `\nGrund: ${grund}` : ''}` }).catch(() => {});

      await logAction(interaction.client, {
        title: 'Wartezimmer - Abgelehnt',
        description: `${member} wurde von ${interaction.user} abgelehnt.${grund ? `\nGrund: ${grund}` : ''}`,
        executor: interaction.user,
        color: '#ED4245',
      });
    }
  },
};
