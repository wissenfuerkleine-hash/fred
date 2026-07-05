const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ankuendigung')
    .setDescription('Erstellt eine frei anpassbare Ankuendigung als Embed')
    .addStringOption(option =>
      option.setName('titel')
        .setDescription('Titel der Ankuendigung')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('text')
        .setDescription('Inhalt der Ankuendigung')
        .setRequired(true))
    .addStringOption(option =>
      option.setName('farbe')
        .setDescription('Hex-Farbe des Embeds, z.B. #57F287 (optional)')
        .setRequired(false))
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel, in dem die Ankuendigung gepostet wird (optional, Standard: aktueller Channel)')
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const titel = interaction.options.getString('titel');
    const text = interaction.options.getString('text');
    const farbe = interaction.options.getString('farbe');
    const channel = interaction.options.getChannel('channel') || interaction.channel;

    const embed = new EmbedBuilder()
      .setTitle(titel)
      .setDescription(text)
      .setColor(farbe || config.embedColor)
      .setTimestamp()
      .setFooter({ text: config.footer });

    await channel.send({ embeds: [embed] });
    await interaction.reply({ content: `✅ Ankuendigung wurde in ${channel} gepostet.`, ephemeral: true });
  },
};
