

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
  StringSelectMenuBuilder,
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

const PANEL_IMAGE = './B8A84AB1-3F85-4FA5-B4C7-47486F720646.png';

client.once(Events.ClientReady, () => {
  console.log(`SOUTH TOWN BOT جاهز: ${client.user.tag}`);
});

// =====================================
// أوامر الرسائل
// =====================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot) return;

  try {

    // لوحة التفعيل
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

      const row = new ActionRowBuilder().addComponents(button);

      await message.channel.send({
        embeds: [embed],
        components: [row],
        files: [PANEL_IMAGE]
      });

      return;
    }

    // لوحة التكتات
    if (message.content === '-لوحة-التكتات') {
      const ticketsEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle("ST's Tickets")
        .setDescription(
          '**1 - Support Team**\n' +
          'طاقم الإدارة والدعم.\n\n' +
          '**2 - Complaint Team**\n' +
          'تذكرة مخصصة للشكاوي.\n\n' +
          '**3 - High Management Team**\n' +
          'تذكرة الإدارة العليا.\n\n' +
          '**4 - Add Item Ticket**\n' +
          'مخصص لأغراض اللاعبين في الرول.\n\n' +
          '**5 - Store Ticket**\n' +
          'مخصص لشراء العضويات والدفع.\n\n' +
          '**❤️ - تسعى إدارة السيرفر لخدمة جميع اللاعبين وتتمنى لكم التوفيق.**'
        )
        .setImage('attachment://B8A84AB1-3F85-4FA5-B4C7-47486F720646.png')
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      const menu = new StringSelectMenuBuilder()
        .setCustomId('st_ticket_menu')
        .setPlaceholder('اختر نوع التذكرة')
        .addOptions(
          {
            label: 'Support Team',
            description: 'طاقم الإدارة والدعم',
            value: 'support',
            emoji: '🎧'
          },
          {
            label: 'Complaint Team',
            description: 'تذكرة مخصصة للشكاوي',
            value: 'complaint',
            emoji: '❗'
          },
          {
            label: 'High Management Team',
            description: 'تذكرة الإدارة العليا',
            value: 'management',
            emoji: '📝'
          },
          {
            label: 'Add Item Ticket',
            description: 'مخصص لأغراض اللاعبين',
            value: 'add_item',
            emoji: '🗃️'
          },
          {
            label: 'Store Ticket',
            description: 'مخصص للعضويات والدفع',
            value: 'store',
            emoji: '🛒'
          }
        );

      const row = new ActionRowBuilder().addComponents(menu);

      await message.channel.send({
        embeds: [ticketsEmbed],
        components: [row],
        files: [PANEL_IMAGE]
      });

      return;
    }

  } catch (error) {
    console.error('خطأ في أمر الرسالة:', error);

    await message.reply('صار خطأ أثناء تنفيذ الأمر.');
  }
});

// =====================================
// التفاعلات: التفعيل والقائمة
// =====================================

client.on(Events.InteractionCreate, async interaction => {

  // زر التفعيل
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

  // إرسال نموذج التفعيل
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
      console.error('خطأ في التفعيل:', error);

      const errorMessage =
        'ما قدرت أفعل عضويتك. تأكد أن البوت عنده صلاحية إدارة الرتب وأن رتبته أعلى من الرتب المطلوبة.';

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          content: errorMessage,
          ephemeral: true
        });
      } else {
        await interaction.reply({
          content: errorMessage,
          ephemeral: true
        });
      }
    }

    return;
  }

  // اختيار نوع التذكرة
  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === 'st_ticket_menu'
  ) {
    const selected = interaction.values[0];

    const ticketNames = {
      support: 'Support Team',
      complaint: 'Complaint Team',
      management: 'High Management Team',
      add_item: 'Add Item Ticket',
      store: 'Store Ticket'
    };

    await interaction.reply({
      content: `اخترت: **${ticketNames[selected]}**`,
      ephemeral: true
    });

    return;
  }
});

client.login(process.env.TOKEN);
