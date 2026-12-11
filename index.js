


require('dotenv').config();
const fs = require('node:fs/promises');
const path = require('node:path');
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
  UserSelectMenuBuilder,
  ChannelType,
  PermissionFlagsBits,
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

// =====================================
// الإعدادات
// =====================================

const REMOVE_ROLE_ID = '1580578646731522068';
const ADD_ROLE_ID = '1580601949332705481';

const SUPPORT_ROLE_ID = '1580845777180430406';
const SUPPORT_CATEGORY_ID = '1580858218869952542';
const SUPPORT_REVIEW_CATEGORY_ID = '1580858590862909441';

const COMPLAINT_CATEGORY_ID = '1581008612732575777';
const COMPLAINT_REVIEW_CATEGORY_ID = '1581008845336215562';

const DELETE_ROLE_ID = '1580861654076362854';
const REVIEW_ROLE_ID = '1581012645593620590';

const PANEL_IMAGE = './B8A84AB1-3F85-4FA5-B4C7-47486F720646.png';
const TICKET_COUNTER_FILE = path.join(__dirname, 'ticket-counters.json');

async function getNextTicketNumber(prefix, channels) {
  let counters = {};

  try {
    counters = JSON.parse(
      await fs.readFile(TICKET_COUNTER_FILE, 'utf8')
    );
  } catch {
    counters = {};
  }

  const numberPattern = new RegExp(`^${prefix}-(\\d+)$`, 'i');

  for (const channel of channels.values()) {
    if (!channel) continue;

    const match = channel.name.match(numberPattern);

    if (match) {
      counters[prefix] = Math.max(
        counters[prefix] || 0,
        Number(match[1])
      );
    }
  }

  counters[prefix] = (counters[prefix] || 0) + 1;

  await fs.writeFile(
    TICKET_COUNTER_FILE,
    JSON.stringify(counters, null, 2),
    'utf8'
  );

  return counters[prefix];
}
// =====================================
// أنواع التذاكر
// =====================================

const TICKET_TYPES = {
  support: {
    prefix: 'support',
    openCategory: SUPPORT_CATEGORY_ID,
    reviewCategory: SUPPORT_REVIEW_CATEGORY_ID
  },

  complaint: {
    prefix: 'complaint',
    openCategory: COMPLAINT_CATEGORY_ID,
    reviewCategory: COMPLAINT_REVIEW_CATEGORY_ID
  }
};

// =====================================
// أدوات مساعدة
// =====================================

async function getMember(interaction) {
  return interaction.guild.members.fetch(interaction.user.id);
}

function getTicketData(channel) {
  const topic = channel.topic || '';

  return {
    type: topic.match(/type:(support|complaint)/)?.[1] || 'support',
    owner: topic.match(/owner:(\d+)/)?.[1],
    claimer: topic.match(/claimer:(\d+)/)?.[1] || '0',
    status: topic.match(/status:(open|closed)/)?.[1] || 'open',
    evaluation: topic.match(/evaluation:(good|bad)/)?.[1] || ''
  };
}

function makeTicketTopic(data) {
  return `type:${data.type}|owner:${data.owner}|claimer:${data.claimer}|status:${data.status}|evaluation:${data.evaluation || 'none'}`;
}

function isManagedTicket(channel) {
  return Boolean(
    channel &&
    channel.type === ChannelType.GuildText &&
    /type:(support|complaint)/.test(channel.topic || '')
  );
}

// الدعم فقط، بدون صلاحية Administrator
async function isSupportStaff(interaction) {
  const member = await getMember(interaction);
  return member.roles.cache.has(SUPPORT_ROLE_ID);
}

// رتبة المراجعة فقط
async function isReviewStaff(interaction) {
  const member = await getMember(interaction);
  return member.roles.cache.has(REVIEW_ROLE_ID);
}

function ticketControlMenu() {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('support_control')
    .setPlaceholder('ConTroL For TickeT on STRP')
    .addOptions(
      {
        label: 'تغيير اسم التذكرة',
        value: 'rename',
        emoji: '✏️'
      },
      {
        label: 'إضافة عضو للتذكرة',
        value: 'add_member',
        emoji: '➕'
      },
      {
        label: 'نداء العضو للتذكرة',
        value: 'call_member',
        emoji: '🔔'
      }
    );

  return new ActionRowBuilder().addComponents(menu);
}

function openTicketButtons(claimed = false) {
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('support_claim')
      .setLabel('استلام التَذكِرة')
      .setStyle(ButtonStyle.Success)
      .setDisabled(claimed),

    new ButtonBuilder()
      .setCustomId('support_unclaim')
      .setLabel('فَك إستلام')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(!claimed),

    new ButtonBuilder()
      .setCustomId('support_close')
      .setLabel('إغلاق التَذكِرة')
      .setStyle(ButtonStyle.Danger)
  );

  return [row, ticketControlMenu()];
}

// =====================================
// تشغيل البوت
// =====================================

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

      await message.channel.send({
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(button)
        ],
        files: [PANEL_IMAGE]
      });

      return;
    }

    // لوحة التكتات الرئيسية
    if (message.content === '-لوحة-التكتات') {
      const embed = new EmbedBuilder()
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

      await message.channel.send({
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        files: [PANEL_IMAGE]
      });

      return;
    }

  } catch (error) {
    console.error('خطأ في أمر الرسالة:', error);
    await message.reply('حدث خطأ أثناء تنفيذ الأمر.');
  }
});

// =====================================
// التفاعلات
// =====================================

client.on(Events.InteractionCreate, async interaction => {
  try {

    // =================================
    // زر التفعيل
    // =================================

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

    // =================================
    // نموذج التفعيل
    // =================================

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

        const embed = new EmbedBuilder()
          .setColor('#00C853')
          .setDescription(
            `تم تفعيل عضويتك بنجاح.\nايدي السوني: **${psnId}**`
          );

        await interaction.reply({
          embeds: [embed],
          ephemeral: true
        });

      } catch (error) {
        console.error('خطأ التفعيل:', error);

        await interaction.reply({
          content: 'ما قدرت أفعل عضويتك. تأكد من صلاحيات البوت وترتيب الرتب.',
          ephemeral: true
        });
      }

      return;
    }

    // =================================
    // اختيار نوع التذكرة
    // =================================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'st_ticket_menu'
    ) {
      const selected = interaction.values[0];

      if (!TICKET_TYPES[selected]) {
        await interaction.reply({
          content: 'هذا النوع من التذاكر لم يتم تفعيله بعد.',
          ephemeral: true
        });
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const guild = interaction.guild;
      const config = TICKET_TYPES[selected];

      const allChannels = await guild.channels.fetch();

      // منع فتح أكثر من تذكرة مفتوحة من نفس النوع
      const existingTicket = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === selected &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existingTicket) {
        await interaction.editReply({
          content: `عندك تذكرة مفتوحة بالفعل: ${existingTicket}`
        });
        return;
      }

      // حساب رقم التذكرة التالية
      let highestNumber = 0;
      const numberPattern = new RegExp(`^${config.prefix}-(\\d+)$`, 'i');

      for (const channel of allChannels.values()) {
        if (!channel) continue;

        const match = channel.name.match(numberPattern);

        if (match) {
          highestNumber = Math.max(
            highestNumber,
            Number(match[1])
          );
        }
      }

      const ticketNumber = highestNumber + 1;
      const ticketName = `${config.prefix}-${ticketNumber}`;

      // إنشاء قناة التذكرة
      const ticketChannel = await guild.channels.create({
        name: ticketName,
        type: ChannelType.GuildText,
        parent: config.openCategory,

        topic: makeTicketTopic({
          type: selected,
          owner: interaction.user.id,
          claimer: '0',
          status: 'open',
          evaluation: ''
        }),

        permissionOverwrites: [
          {
            id: guild.id,
            deny: [PermissionFlagsBits.ViewChannel]
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.AttachFiles
            ]
          },
          {
            id: SUPPORT_ROLE_ID,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory
            ]
          },
          {
            id: client.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.ManageChannels,
              PermissionFlagsBits.ManageMessages
            ]
          }
        ]
      });

      let ticketEmbed;

      if (selected === 'complaint') {
        ticketEmbed = new EmbedBuilder()
          .setColor('#D60000')
          .setTitle('SOUTH TOWN | Complaint')
          .setDescription(
            '**مرحبا بك داخل تذكرة الشكاوى لدى ساوث.**\n\n' +
            '**1 - يرجى عزيزي العضو شرح الشكوى بالكامل مع توضيح تفاصيل المشكلة.**\n\n' +
            '**2 - يرجى إرفاق الأدلة والصور إن وجدت.**\n\n' +
            '**3 - يُرجى عدم الإزعاج أو منشن الإدارة بشكل متكرر، وسيتم الرد عليك بأقرب وقت.**\n\n' +
            '**نتمنى لكم التوفيق والامتنان الكامل.**\n\n' +
            '__**ConTroL For TickeT on STRP**__'
          )
          .setFooter({ text: '© SOUTH TOWN | 2026' });

      } else {
        ticketEmbed = new EmbedBuilder()
          .setColor('#D60000')
          .setDescription(
            '**مرحبا بك داخل تذكرة طاقم الإدارة والدعم لدى ساوث.**\n\n' +
            '3 - يُرجى عزيزي العضو كتابة مُبتغاك بالكامل سواء مساعدة أو رتبة معينة وإنتظار الاداري المطلوب.\n\n' +
            '٢ - نتمنى لكُم التوفيق والامتنان الكامِل.\n\n' +
            '__**ConTroL For TickeT on STRP**__'
          );
      }

      // منشن العضو ورتبة الدعم
      await ticketChannel.send({
        content: `<@&${SUPPORT_ROLE_ID}> <@${interaction.user.id}>`,
        embeds: [ticketEmbed],
        components: openTicketButtons(false)
      });

      await interaction.editReply({
        content: `تم فتح تذكرتك بنجاح: ${ticketChannel}`
      });

      return;
    }

    // =================================
    // التحقق من أن التفاعل داخل تذكرة
    // =================================

    if (
      interaction.customId?.startsWith('support_') &&
      !isManagedTicket(interaction.channel)
    ) {
      await interaction.reply({
        content: 'هذا الأمر يعمل داخل التذاكر فقط.',
        ephemeral: true
      });
      return;
    }

    // =================================
    // استلام التذكرة
    // =================================

    if (
      interaction.isButton() &&
      interaction.customId === 'support_claim'
    ) {
      if (!(await isSupportStaff(interaction))) {
        await interaction.reply({
          content: 'هذا الزر مخصص لطاقم الدعم.',
          ephemeral: true
        });
        return;
      }

      const data = getTicketData(interaction.channel);

      if (data.status !== 'open') {
        await interaction.reply({
          content: 'هذه التذكرة مغلقة.',
          ephemeral: true
        });
        return;
      }

      if (data.claimer !== '0') {
        await interaction.reply({
          content: 'التذكرة مستلمة بالفعل.',
          ephemeral: true
        });
        return;
      }

      data.claimer = interaction.user.id;

      await interaction.channel.setTopic(makeTicketTopic(data));

      await interaction.update({
        components: openTicketButtons(true)
      });

      await interaction.followUp({
        content: `تم استلام التذكرة بواسطة ${interaction.user}`
      });

      return;
    }

    // =================================
    // فك استلام التذكرة
    // =================================

    if (
      interaction.isButton() &&
      interaction.customId === 'support_unclaim'
    ) {
      if (!(await isSupportStaff(interaction))) {
        await interaction.reply({
          content: 'هذا الزر مخصص لطاقم الدعم.',
          ephemeral: true
        });
        return;
      }

      const data = getTicketData(interaction.channel);

      if (data.claimer === '0') {
        await interaction.reply({
          content: 'التذكرة غير مستلمة.',
          ephemeral: true
        });
        return;
      }

      if (data.status !== 'open') {
        await interaction.reply({
          content: 'لا يمكن فك استلام تذكرة مغلقة.',
          ephemeral: true
        });
        return;
      }

      data.claimer = '0';

      await interaction.channel.setTopic(makeTicketTopic(data));

      await interaction.update({
        components: openTicketButtons(false)
      });

      await interaction.followUp({
        content: 'تم فك استلام التذكرة.'
      });

      return;
    }

    // =================================
    // إغلاق التذكرة ونقلها للتقييم
    // =================================

    if (
      interaction.isButton() &&
      interaction.customId === 'support_close'
    ) {
      if (!(await isSupportStaff(interaction))) {
        await interaction.reply({
          content: 'إغلاق التذكرة مخصص لطاقم الدعم.',
          ephemeral: true
        });
        return;
      }

      const data = getTicketData(interaction.channel);

      if (data.status === 'closed') {
        await interaction.reply({
          content: 'التذكرة مغلقة بالفعل.',
          ephemeral: true
        });
        return;
      }

      data.status = 'closed';

      const config = TICKET_TYPES[data.type];

      // نقل التذكرة إلى قسم المراجعة
      await interaction.channel.setParent(config.reviewCategory);
      await interaction.channel.setTopic(makeTicketTopic(data));

      // إخفاء التذكرة عن الجميع ما عدا رتبة المراجعة والبوت
      await interaction.channel.permissionOverwrites.set([
        {
          id: interaction.guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: REVIEW_ROLE_ID,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory
          ]
        },
        {
          id: client.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.ManageChannels,
            PermissionFlagsBits.ManageMessages
          ]
        }
      ]);

      await interaction.update({
        components: []
      });

      const reviewEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          '__**عزيزي الاداري يرجى تحديد اذا كان عمل الاداري سليم او غير سليم.**__'
        )
        .setFooter({
          text: 'SOUTH TOWN | Ticket Review'
        });

      const evaluationRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('support_eval_good')
          .setLabel('سليم')
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId('support_eval_bad')
          .setLabel('غير سليم')
          .setStyle(ButtonStyle.Danger)
      );

      const deleteRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('support_delete')
          .setLabel('حذف التذكرة')
          .setStyle(ButtonStyle.Danger)
          .setEmoji('🗑️')
      );

      await interaction.channel.send({
        embeds: [reviewEmbed],
        components: [
          evaluationRow,
          deleteRow
        ]
      });

      return;
    }

    // =================================
    // تقييم الإداري
    // =================================

    if (
      interaction.isButton() &&
      (
        interaction.customId === 'support_eval_good' ||
        interaction.customId === 'support_eval_bad'
      )
    ) {
      const data = getTicketData(interaction.channel);

      if (data.status !== 'closed') {
        await interaction.reply({
          content: 'لا يمكن تقييم تذكرة مفتوحة.',
          ephemeral: true
        });
        return;
      }

      if (!(await isReviewStaff(interaction))) {
        await interaction.reply({
          content: 'التقييم مخصص لرتبة المراجعة فقط.',
          ephemeral: true
        });
        return;
      }

      if (data.evaluation) {
        await interaction.reply({
          content: 'تم تقييم هذه التذكرة مسبقاً.',
          ephemeral: true
        });
        return;
      }

      const result =
        interaction.customId === 'support_eval_good'
          ? 'good'
          : 'bad';

      data.evaluation = result;

      await interaction.channel.setTopic(makeTicketTopic(data));

      await interaction.reply({
        content: result === 'good'
          ? 'تم تسجيل التقييم: سليم.'
          : 'تم تسجيل التقييم: غير سليم.',
        ephemeral: true
      });

      await interaction.channel.send({
        content: result === 'good'
          ? `تم تقييم عمل الإداري بأنه **سليم** بواسطة ${interaction.user}.`
          : `تم تقييم عمل الإداري بأنه **غير سليم** بواسطة ${interaction.user}.`
      });

      return;
    }

    // =================================
    // حذف التذكرة
    // =================================

    if (
      interaction.isButton() &&
      interaction.customId === 'support_delete'
    ) {
      const member = await getMember(interaction);

      if (!member.roles.cache.has(DELETE_ROLE_ID)) {
        await interaction.reply({
          content: 'ما عندك صلاحية حذف التذكرة.',
          ephemeral: true
        });
        return;
      }

      await interaction.reply({
        content: 'سيتم حذف التذكرة الآن.',
        ephemeral: true
      });

      await interaction.channel.delete(
        `Ticket deleted by ${interaction.user.tag}`
      );

      return;
    }

    // =================================
    // قائمة التحكم
    // =================================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'support_control'
    ) {
      if (!(await isSupportStaff(interaction))) {
        await interaction.reply({
          content: 'هذه القائمة مخصصة لرتبة الدعم فقط.',
          ephemeral: true
        });
        return;
      }

      const data = getTicketData(interaction.channel);

      if (data.status !== 'open') {
        await interaction.reply({
          content: 'لا يمكن استخدام التحكم في تذكرة مغلقة.',
          ephemeral: true
        });
        return;
      }

      const selected = interaction.values[0];

      if (selected === 'rename') {
        const modal = new ModalBuilder()
          .setCustomId('support_rename_modal')
          .setTitle('تغيير اسم التذكرة');

        const nameInput = new TextInputBuilder()
          .setCustomId('new_ticket_name')
          .setLabel('اكتب اسم التذكرة الجديد')
          .setStyle(TextInputStyle.Short)
          .setRequired(true)
          .setMaxLength(90);

        modal.addComponents(
          new ActionRowBuilder().addComponents(nameInput)
        );

        await interaction.showModal(modal);
        return;
      }

      if (selected === 'add_member') {
        const userMenu = new UserSelectMenuBuilder()
          .setCustomId('support_add_member')
          .setPlaceholder('اختر العضو الذي تريد إضافته')
          .setMinValues(1)
          .setMaxValues(1);

        await interaction.reply({
          content: 'اختر العضو الذي تريد إضافته إلى التذكرة:',
          components: [
            new ActionRowBuilder().addComponents(userMenu)
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'call_member') {
        if (!data.owner) {
          await interaction.reply({
            content: 'لم أستطع تحديد صاحب التذكرة.',
            ephemeral: true
          });
          return;
        }

        await interaction.reply({
          content: `<@${data.owner}> نرجو منك الحضور إلى تذكرتك ${interaction.channel}`,
          allowedMentions: { users: [data.owner] }
        });

        return;
      }
    }

    // =================================
    // اختيار عضو لإضافته
    // =================================

    if (
      interaction.isUserSelectMenu() &&
      interaction.customId === 'support_add_member'
    ) {
      if (!(await isSupportStaff(interaction))) {
        await interaction.reply({
          content: 'إضافة الأعضاء مخصصة لرتبة الدعم فقط.',
          ephemeral: true
        });
        return;
      }

      const data = getTicketData(interaction.channel);

      if (data.status !== 'open') {
        await interaction.reply({
          content: 'لا يمكن إضافة عضو إلى تذكرة مغلقة.',
          ephemeral: true
        });
        return;
      }

      const userId = interaction.values[0];

      await interaction.channel.permissionOverwrites.edit(userId, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true,
        AttachFiles: true
      });

      await interaction.reply({
        content: `تمت إضافة <@${userId}> إلى التذكرة بنجاح.`,
        ephemeral: true
      });

      await interaction.channel.send({
        content: `تمت إضافة <@${userId}> إلى التذكرة.`
      });

      return;
    }

    // =================================
    // نموذج تغيير اسم التذكرة
    // =================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'support_rename_modal'
    ) {
      if (!(await isSupportStaff(interaction))) {
        await interaction.reply({
          content: 'تغيير اسم التذكرة مخصص لرتبة الدعم فقط.',
          ephemeral: true
        });
        return;
      }

      const data = getTicketData(interaction.channel);

      if (data.status !== 'open') {
        await interaction.reply({
          content: 'لا يمكن تغيير اسم تذكرة مغلقة.',
          ephemeral: true
        });
        return;
      }

      const newName = interaction.fields
        .getTextInputValue('new_ticket_name')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 90);

      if (!newName) {
        await interaction.reply({
          content: 'اكتب اسماً صحيحاً للتذكرة.',
          ephemeral: true
        });
        return;
      }

      await interaction.channel.setName(newName);

      await interaction.reply({
        content: `تم تغيير اسم التذكرة إلى **${newName}**.`,
        ephemeral: true
      });

      return;
    }

  } catch (error) {
    console.error('خطأ في التفاعل:', error);

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: 'حدث خطأ أثناء تنفيذ العملية. راجع سجل Railway.',
        ephemeral: true
      }).catch(() => {});
    }
  }
});

// =====================================
// تسجيل الدخول
// =====================================

client.login(process.env.TOKEN);
