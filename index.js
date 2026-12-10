
require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  Events
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const REMOVE_ROLE_ID = '1580578646731522068';
const ADD_ROLE_ID = '1580601949332705481';

client.once(Events.ClientReady, () => {
  console.log(`SOUTH TOWN BOT جاهز: ${client.user.tag}`);
});

// أمر لوحة التفعيل
client.on(Events.MessageCreate, async message => {
  if (message.author.bot) return;

  if (message.content === '-لوحة-التفعيل') {
    const embed = new EmbedBuilder()
      .setColor('#D60000')
      .setDescription(
  '# **تفعيل الأعضاء**\n\n' +
  '## **مرحبا بك داخل لوحة تفعيل الأعضاء لدى ساوث.**\n\n' +
  '**لتفعيل حسابك اضغط على الزر أدناه واكتب ايديك سوني.**'
)
      .setImage('attachment://B8A84AB1-3F85-4FA5-B4C7-47486F720646.png');

    const button = new ButtonBuilder()
      .setCustomId('activate_member')
      .setLabel('تفعيل')
      .setStyle(ButtonStyle.Success);

    const row = new ActionRowBuilder()
      .addComponents(button);

    await message.channel.send({
      embeds: [embed],
      components: [row],
      files: ['./B8A84AB1-3F85-4FA5-B4C7-47486F720646.png']
    });
  }
});

// التفاعل مع زر التفعيل والنموذج
client.on(Events.InteractionCreate, async interaction => {

  if (
    interaction.isButton() &&
    interaction.customId === 'activate_member'
  ) {
    const modal = new ModalBuilder()
      .setCustomId('activation_form')
      .setTitle('تفعيل العضوية');

    const psnInput = new TextInputBuilder()
      .setCustomId('psn_id')
      .setLabel('اكتب ايديك سوني')
      .setStyle(TextInputStyle.Short)
      .setRequired(true)
      .setMaxLength(30);

    modal.addComponents(
      new ActionRowBuilder().addComponents(psnInput)
    );

    await interaction.showModal(modal);
    return;
  }

  if (
    interaction.isModalSubmit() &&
    interaction.customId === 'activation_form'
  ) {
    const psnId = interaction.fields.getTextInputValue('psn_id');

    try {
      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      await member.setNickname(psnId);

await member.roles.remove(REMOVE_ROLE_ID);
await member.roles.add(ADD_ROLE_ID);

      const successEmbed = new EmbedBuilder()
        .setColor('#00C853')
        .setDescription(
          `تم تفعيل عضويتك بنجاح.\nايدي السوني: **${psnId}**`
        );

      await interaction.reply({
        embeds: [successEmbed],
        ephemeral: true
      });

    } catch (error) {
      console.error(error);

      await interaction.reply({
        content: 'ما قدرت أفعل عضويتك. تأكد أن البوت عنده صلاحية إدارة الرتب وأن رتبته أعلى من الرتب المطلوبة.',
        ephemeral: true
      });
    }
  }
});

client.login(process.env.TOKEN);
