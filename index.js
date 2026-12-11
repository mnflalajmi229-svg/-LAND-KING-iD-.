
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
const REVIEW_CATEGORY_ID = '1580858590862909441';
const DELETE_ROLE_ID = '1580861654076362854';

const PANEL_IMAGE = './B8A84AB1-3F85-4FA5-B4C7-47486F720646.png';

// =====================================
// أدوات مساعدة
// =====================================

function getTicketData(channel) {
  const topic = channel.topic || '';

  return {
    owner: topic.match(/owner:(\d+)/)?.[1],
    claimer: topic.match(/claimer:(\d+)/)?.[1] || '0',
    status: topic.match(/status:(open|closed)/)?.[1] || 'open',
    evaluation: topic.match(/evaluation:(good|bad)/)?.[1] || ''
  };
}

function makeTicketTopic(data) {
  return `type:support|owner:${data.owner}|claimer:${data.claimer}|status:${data.status}|evaluation:${data.evaluation || 'none'}`;
}

async function getMember(interaction) {
  return await interaction.guild.members.fetch(interaction.user.id);
}

async function isSupportStaff(interaction) {
  const member = await getMember(interaction);

  return member.roles.cache.has(SUPPORT_ROLE_ID) ||
    member.permissions.has(PermissionFlagsBits.Administrator);
}

function isSupportTicket(channel) {
  return channel &&
    channel.type === ChannelType.GuildText &&
    channel.topic?.includes('type:support');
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

  return [
    row,
    ticketControlMenu()
  ];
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

    // ---------------------------------
    // زر التفعيل
    // ---------------------------------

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

    // ---------------------------------
    // نموذج التفعيل
    // ---------------------------------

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

    // ---------------------------------
    // اختيار نوع التذكرة
    // ---------------------------------

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'st_ticket_menu'
    ) {
      const selected = interaction.values[0];

      // السبورت فقط مفعل حالياً
      if (selected !== 'support') {
        await interaction.reply({
          content: 'هذا النوع من التذاكر لم يتم تفعيله بعد.',
          ephemeral: true
        });
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const guild = interaction.guild;

      // التأكد من عدم وجود تذكرة مفتوحة لنفس العضو
      const allChannels = await guild.channels.fetch();

      const existingTicket = allChannels.find(channel =>
        channel &&
        isSupportTicket(channel) &&
        getTicketData(channel).owner === interaction.user.id &&
        getTicketData(channel).status === 'open'
      );

      if (existingTicket) {
        await interaction.editReply({
          content: `عندك تذكرة مفتوحة بالفعل: ${existingTicket}`
        });
        return;
      }

      // حساب الرقم التالي من القنوات الموجودة
      let highestNumber = 0;

      for (const channel of allChannels.values()) {
        if (!channel) continue;

        const match = channel.name.match(/^support-(\d+)$/i);

        if (match) {
          highestNumber = Math.max(
            highestNumber,
            Number(match[1])
          );
        }
      }

      const ticketNumber = highestNumber + 1;
      const ticketName = `support-${ticketNumber}`;

      const ticketChannel = await guild.channels.create({
        name: ticketName,
        type: ChannelType.GuildText,
        parent: SUPPORT_CATEGORY_ID,
        topic: makeTicketTopic({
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

      const ticketEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          `**مرحبا بك داخل تذكرة طاقم الإدارة والدعم لدى ساوث.**\n\n` +
          `3 - يُرجى عزيزي العضو كتابة مُبتغاك بالكامل سواء مساعدة أو رتبة معينة وإنتظار الاداري المطلوب.\n\n` +
          `٢ - نتمنى لكُم التوفيق والامتنان الكامِل.\n\n` +
          `__**ConTroL For TickeT on STRP**__`
        );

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

    // ---------------------------------
    // التحقق من أن التفاعل داخل تذكرة
    // ---------------------------------

    if (
      interaction.customId?.startsWith('support_') &&
      !isSupportTicket(interaction.channel)
    ) {
      await interaction.reply({
        content: 'هذا الأمر يعمل داخل تذاكر السبورت فقط.',
        ephemeral: true
      });
      return;
    }

    // ---------------------------------
    // استلام التذكرة
    // ---------------------------------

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
        content: `تم استلام التذكرة بواسطة ${interaction.user}`,
        ephemeral: false
      });

      return;
    }

    // ---------------------------------
    // فك استلام التذكرة
    // ---------------------------------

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

      if (
        data.claimer !== interaction.user.id &&
        !(await isSupportStaff(interaction))
      ) {
        await interaction.reply({
          content: 'لا يمكنك فك استلام تذكرة استلمها إداري آخر.',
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
        content: 'تم فك استلام التذكرة.',
        ephemeral: false
      });

      return;
    }

    // ---------------------------------
    // إغلاق التذكرة ونقلها للتقييم
    // ---------------------------------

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
      data.status = 'closed';

      await interaction.channel.setParent(REVIEW_CATEGORY_ID);
      await interaction.channel.setTopic(makeTicketTopic(data));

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
          deleteRow,
          ticketControlMenu()
        ]
      });

      return;
    }

    // ---------------------------------
    // تقييم الإداري
    // ---------------------------------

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

    // ---------------------------------
    // حذف التذكرة - الرتبة المحددة فقط
    // ---------------------------------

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

    // ---------------------------------
    // قائمة التحكم
    // ---------------------------------

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'support_control'
    ) {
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
        const data = getTicketData(interaction.channel);

        if (!data.owner) {
          await interaction.reply({
            content: 'لم أستطع تحديد صاحب التذكرة.',
            ephemeral: true
          });
          return;
        }

        await interaction.reply({
          content: `<@${data.owner}> نرجو منك الحضور إلى تذكرتك ${interaction.channel}`,
          ephemeral: false
        });

        return;
      }
    }

    // ---------------------------------
    // اختيار عضو لإضافته
    // ---------------------------------

    if (
      interaction.isUserSelectMenu() &&
      interaction.customId === 'support_add_member'
    ) {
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

    // ---------------------------------
    // نموذج تغيير اسم التذكرة
    // ---------------------------------

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'support_rename_modal'
    ) {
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
