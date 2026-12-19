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
const ADMIN_COMMAND_ROLE_ID = '1580845777180430406';

const ROLE_COMMAND_CHANNEL_ID = '1583555101577052310';
const NICKNAME_COMMAND_CHANNEL_ID = '1583555972469624974';

const SUPPORT_CATEGORY_ID = '1580858218869952542';
const SUPPORT_REVIEW_CATEGORY_ID = '1580858590862909441';

const COMPLAINT_CATEGORY_ID = '1581008612732575777';
const COMPLAINT_REVIEW_CATEGORY_ID = '1581008845336215562';

const DELETE_ROLE_ID = '1580861654076362854';
const REVIEW_ROLE_ID = '1581012645593620590';

const MANAGEMENT_CATEGORY_ID = '1581730554385137755';

const ITEM_ROLE_ID = '1582842968690393280';
const ITEM_CATEGORY_ID = '1583058624463511562';

const STORE_ROLE_ID = '1580861400040087612';
const STORE_CATEGORY_ID = '1583237619821580428';

// إعدادات الفاوندرية
const FOUNDER_ROLE_ID = '1580861654076362854';
const FOUNDER_CATEGORY_ID = '1583433574957191199';

const FOUNDER_MANAGEMENT_ROLE_ID = '1580861400040087612';
const FOUNDER_MANAGEMENT_CATEGORY_ID = '1583433271553818714';

// رتب عضويات المتجر
const STORE_MEMBERSHIPS = {
  platinum: {
    name: 'Platinum',
    roleId: '1583610881558839356',
    price: '45 #',
    benefits: [
      'منحك 250K عملة ساوث.',
      'منحك ثلاث MK2 وثلاث SNS.',
      'مركبتين فاخرة (BMW) لك ولخويك في حال أردت.',
      'منحك منزل.',
      'أولوية دخول الرحلات لمدة أسبوعين.',
      'تغيير اسمك داخل السيرفر.'
    ]
  },

  gold: {
    name: 'GoLD - العضوية الذهبية',
    roleId: '1583611072902856907',
    price: '25 #',
    benefits: [
      'منحك 100K.',
      'إثنان MK2.',
      'بيت صغير.',
      'سيارة بشرط سعرها 100K وأقل في معرض السيارات.',
      'أولوية دخول الرحلات لمدة أسبوع.',
      'تغيير اسمك داخل السيرفر.'
    ]
  },

  silver: {
    name: 'SilveR - العضوية الفضية',
    roleId: '1583611289287270440',
    price: '11 #',
    benefits: [
      'منحك 50K.',
      'منحك واحد MK2.',
      'سيارة من المعرض بشرط سعرها أقل من 50 ألف.',
      'تغيير اسمك داخل السيرفر لمدة أسبوع.'
    ]
  },

  vip: {
    name: 'كبار الشخصيات',
    roleId: '1583611464139284672',
    price: '500M كريدت',
    benefits: [
      'تغيير اسمك داخل السيرفر مرتين.'
    ]
  },

  boost: {
    name: 'الكركتر الثالث',
    roleId: '1583611779089440819',
    price: '5 بوسترات',
    benefits: [
      'فتح الكركتر الثالث.',
      'عند شراء العضوية، يتم منحك الكركتر الثالث فورًا أو عن طريق التحويل البنكي.'
    ]
  }
};

// الصورة الخاصة بالبانلات
const PANEL_IMAGE_NAME = 'B8A84AB1-3F85-4FA5-B4C7-47486F720646.png';
const PANEL_IMAGE = path.join(__dirname, PANEL_IMAGE_NAME);
const PANEL_IMAGE_URL = `attachment://${PANEL_IMAGE_NAME}`;

const DATA_DIR = process.env.TICKET_DATA_DIR || __dirname;
const TICKET_COUNTER_FILE = path.join(DATA_DIR, 'ticket-counters.json');

// =====================================
// ترقيم التذاكر
// =====================================

async function getNextTicketNumber(prefix, channels) {
  await fs.mkdir(DATA_DIR, { recursive: true });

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
  },

  management: {
    prefix: 'high-management',
    openCategory: MANAGEMENT_CATEGORY_ID,
    reviewCategory: null
  },

  add_item: {
    prefix: 'add-item',
    openCategory: ITEM_CATEGORY_ID,
    reviewCategory: null
  },

  store: {
    prefix: 'store',
    openCategory: STORE_CATEGORY_ID,
    reviewCategory: null
  },

  founder: {
    prefix: 'founder',
    openCategory: FOUNDER_CATEGORY_ID,
    reviewCategory: null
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
    type: topic.match(
      /type:(support|complaint|management|add_item|store|founder)/
    )?.[1] || 'support',

    owner: topic.match(/owner:(\d+)/)?.[1],
    claimer: topic.match(/claimer:(\d+)/)?.[1] || '0',
    status: topic.match(/status:(open|closed)/)?.[1] || 'open',
    evaluation: topic.match(/evaluation:(good|bad)/)?.[1] || '',
    membership: topic.match(/membership:([a-z_]+)/)?.[1] || ''
  };
}

function makeTicketTopic(data) {
  let topic = `type:${data.type}|owner:${data.owner}|claimer:${data.claimer}|status:${data.status}|evaluation:${data.evaluation || 'none'}`;

  if (data.membership) {
    topic += `|membership:${data.membership}`;
  }

  return topic;
}

function isManagedTicket(channel) {
  return Boolean(
    channel &&
    channel.type === ChannelType.GuildText &&
    /type:(support|complaint|management|add_item|store|founder)/.test(
      channel.topic || ''
    )
  );
}

async function isSupportStaff(interaction) {
  const member = await getMember(interaction);
  return member.roles.cache.has(SUPPORT_ROLE_ID);
}

async function isReviewStaff(interaction) {
  const member = await getMember(interaction);
  return member.roles.cache.has(REVIEW_ROLE_ID);
}

async function isItemStaff(interaction) {
  const member = await getMember(interaction);
  return member.roles.cache.has(ITEM_ROLE_ID);
}

async function isStoreStaff(interaction) {
  const member = await getMember(interaction);
  return member.roles.cache.has(STORE_ROLE_ID);
}

async function isTicketStaff(interaction, data) {
  const member = await getMember(interaction);

  if (data.type === 'management') {
    return member.roles.cache.has(REVIEW_ROLE_ID);
  }

  if (data.type === 'add_item') {
    return member.roles.cache.has(ITEM_ROLE_ID);
  }

  if (data.type === 'store') {
    return member.roles.cache.has(STORE_ROLE_ID);
  }

  if (data.type === 'founder') {
    if (interaction.channel.parentId === FOUNDER_CATEGORY_ID) {
      return member.roles.cache.has(FOUNDER_ROLE_ID);
    }

    if (
      interaction.channel.parentId ===
      FOUNDER_MANAGEMENT_CATEGORY_ID
    ) {
      return member.roles.cache.has(FOUNDER_MANAGEMENT_ROLE_ID);
    }

    return false;
  }

  return member.roles.cache.has(SUPPORT_ROLE_ID);
}

// =====================================
// لوحة عضويات المتجر
// =====================================

function createMembershipEmbed(membership) {
  const benefits = membership.benefits
    .map((benefit, index) => `__**${index + 1} - ${benefit}**__`)
    .join('\n');

  return new EmbedBuilder()
    .setColor('#D60000')
    .setTitle(`__**SOUTH TOWN | ${membership.name}**__`)
    .setDescription(
      `__**السعر: ${membership.price}**__\n\n` +
      '__**مميزات العضوية:**__\n\n' +
      `${benefits}\n\n` +
      '__**للطلب اضغط على الزر بالأسفل.**__'
    )
    .setImage(PANEL_IMAGE_URL)
    .setFooter({ text: '© SOUTH TOWN | 2026' });
}

function createMembershipButton(key, membership) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`store_buy_${key}`)
      .setLabel(`طلب ${membership.name}`)
      .setStyle(ButtonStyle.Success)
      .setEmoji('🛒')
  );
}

// =====================================
// إنشاء تذكرة متجر
// =====================================

async function createStoreTicket(interaction, membershipKey = '') {
  const guild = interaction.guild;
  const config = TICKET_TYPES.store;
  const allChannels = await guild.channels.fetch();

  const existingTicket = allChannels.find(channel => {
    if (!channel || !isManagedTicket(channel)) return false;

    const data = getTicketData(channel);

    return (
      data.type === 'store' &&
      data.owner === interaction.user.id &&
      data.status === 'open'
    );
  });

  if (existingTicket) {
    return {
      existing: true,
      channel: existingTicket
    };
  }

  const ticketNumber = await getNextTicketNumber(
    config.prefix,
    allChannels
  );

  const ticketName = `${config.prefix}-${ticketNumber}`;

  const ticketChannel = await guild.channels.create({
    name: ticketName,
    type: ChannelType.GuildText,
    parent: STORE_CATEGORY_ID,

    topic: makeTicketTopic({
      type: 'store',
      owner: interaction.user.id,
      claimer: '0',
      status: 'open',
      evaluation: '',
      membership: membershipKey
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
        id: STORE_ROLE_ID,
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

  let storeDescription =
    '__**مرحبا بك داخل تذكرة المتجر لدى ساوث تاون.**__\n\n' +
    '__**- يُرجى عزيزي العضو كتابة موضوعك بالكامل سواء شراء عضوية أو استفسار عن الدفع الخارجي.**__\n\n';

  if (membershipKey && STORE_MEMBERSHIPS[membershipKey]) {
    const membership = STORE_MEMBERSHIPS[membershipKey];

    storeDescription +=
      `__**العضوية المطلوبة: ${membership.name}**__\n` +
      `__**السعر: ${membership.price}**__\n\n` +
      '__**مميزات العضوية:**__\n' +
      membership.benefits
        .map((benefit, index) => `__**${index + 1} - ${benefit}**__`)
        .join('\n') +
      '\n\n';
  }

  storeDescription +=
    '__**- نتمنى لكُم التوفيق والامتنان الكامِل.**__';

  const storeEmbed = new EmbedBuilder()
    .setColor('#D60000')
    .setTitle('__**SOUTH TOWN | Store**__')
    .setDescription(storeDescription)
    .setImage(PANEL_IMAGE_URL)
    .setFooter({ text: '© SOUTH TOWN | 2026' });

  await ticketChannel.send({
    content: `<@&${STORE_ROLE_ID}> <@${interaction.user.id}>`,
    embeds: [storeEmbed],
    components: openTicketButtons(false),
    files: [PANEL_IMAGE],
    allowedMentions: {
      users: [interaction.user.id],
      roles: [STORE_ROLE_ID]
    }
  });

  return {
    existing: false,
    channel: ticketChannel
  };
}

// =====================================
// قائمة التحكم والأزرار
// =====================================

function ticketControlMenu() {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('support_control')
    .setPlaceholder('ConTroL For TickeT on SOUTH')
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

function founderTicketButtons(claimed = false, showTransfer = true) {
  const mainRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('support_claim')
      .setLabel('استلام التكت')
      .setStyle(ButtonStyle.Success)
      .setDisabled(claimed),

    new ButtonBuilder()
      .setCustomId('support_unclaim')
      .setLabel('ترك التكت')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(!claimed),

    new ButtonBuilder()
      .setCustomId('founder_delete')
      .setLabel('حذف التكت')
      .setStyle(ButtonStyle.Danger)
      .setEmoji('🗑️')
  );

  const rows = [mainRow];

  if (showTransfer) {
    rows.push(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('founder_transfer')
          .setLabel('تحويل التكت إلى المسؤولين')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('📨')
      )
    );
  }

  return rows;
}

// =====================================
// تشغيل البوت
// =====================================

client.once(Events.ClientReady, () => {
  console.log(`SOUTH TOWN BOT جاهز: ${client.user.tag}`);
});

// =====================================
// الرتبة التلقائية عند دخول العضو
// =====================================

client.on(Events.GuildMemberAdd, async member => {
  try {
    await member.roles.add(REMOVE_ROLE_ID);
    console.log(`تم إعطاء الرتبة التلقائية للعضو: ${member.user.tag}`);
  } catch (error) {
    console.error('خطأ إعطاء الرتبة التلقائية:', error);
  }
});

// =====================================
// أوامر الرسائل
// =====================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  try {
    const hasAdminCommandRole =
      message.member?.roles.cache.has(ADMIN_COMMAND_ROLE_ID);

    
     // =====================================
    // أمر إعطاء / إزالة رتبة
    // =====================================

    if (/^ر\s/.test(message.content)) {
      if (message.channelId !== ROLE_COMMAND_CHANNEL_ID) return;

      if (!hasAdminCommandRole) {
        await message.reply('ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const targetMember = message.mentions.members.first();

      if (!targetMember) {
        await message.reply(
          'يرجى منشن العضو.\nمثال: `ر @العضو اسم الرتبة`'
        );
        return;
      }

      const roleName = message.content
        .replace(/^ر\s*/, '')
        .replace(/<@!?(\d+)>/, '')
        .trim();

      if (!roleName) {
        await message.reply('يرجى كتابة اسم الرتبة بعد منشن العضو.');
        return;
      }

      const role = message.guild.roles.cache.find(
        r => r.name.toLowerCase() === roleName.toLowerCase()
      );

      if (!role) {
        await message.reply(`لم أجد رتبة باسم **${roleName}**.`);
        return;
      }

      const botMember = message.guild.members.me;

      if (
        role.managed ||
        role.position >= botMember.roles.highest.position
      ) {
        await message.reply(
          'لا أستطيع إعطاء هذه الرتبة بسبب ترتيب الرتب أو لأنها رتبة مُدارة.'
        );
        return;
      }

      if (targetMember.roles.cache.has(role.id)) {
        await targetMember.roles.remove(role);

        const removeEmbed = new EmbedBuilder()
          .setColor('#D60000')
          .setDescription(
            `__**تم إزالة (${role.name}) من ${targetMember} بنجاح.**__\n\n` +
            '__**مع أطيب التمنيات بالنجاح والسداد.**__'
          );

        await message.channel.send({ embeds: [removeEmbed] });
        return;
      }

      await targetMember.roles.add(role);

      const addEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          `__**تم إعطاء (${role.name}) إلى ${targetMember} بنجاح.**__\n\n` +
          '__**مع أطيب التمنيات بالنجاح والسداد.**__'
        );

      await message.channel.send({ embeds: [addEmbed] });
      return;
    }
    // =====================================
    // أمر تغيير اسم العضو
    // =====================================

    if (/^اسم\s/.test(message.content)) {
      if (message.channelId !== NICKNAME_COMMAND_CHANNEL_ID) return;

      if (!hasAdminCommandRole) {
        await message.reply('ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const targetMember = message.mentions.members.first();

      if (!targetMember) {
        await message.reply(
          'يرجى منشن العضو.\nمثال: `اسم @العضو الاسم الجديد`'
        );
        return;
      }

      const newNickname = message.content
        .replace(/^اسم\s*/, '')
        .replace(/<@!?(\d+)>/, '')
        .trim();

      if (!newNickname) {
        await message.reply('يرجى كتابة الاسم الجديد بعد منشن العضو.');
        return;
      }

      if (newNickname.length > 32) {
        await message.reply('الاسم الجديد يجب ألا يتجاوز 32 حرفًا.');
        return;
      }

      await targetMember.setNickname(newNickname);

      await message.reply(
        `تم تغيير اسم ${targetMember} إلى **${newNickname}** بنجاح.`
      );

      return;
    }

    // =====================================
    // لوحة التفعيل
    // =====================================

    if (message.content === '-لوحة-التفعيل') {
      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          '__**تفعيل الأعضاء**__\n\n' +
          '__**مرحبا بك داخل لوحة تفعيل الأعضاء لدى ساوث.**__\n\n' +
          '__**لتفعيل حسابك اضغط على الزر أدناه واكتب ايديك سوني.**__'
        )
        .setImage(PANEL_IMAGE_URL);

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

    // =====================================
    // لوحة التكتات الرئيسية
    // =====================================

    if (message.content === '-لوحة-التكتات') {
      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle("__**ST's Tickets**__")
        .setDescription(
          '__**1 - Support Team**__\n' +
          '__**طاقم الإدارة والدعم.**__\n\n' +
          '__**2 - Complaint Team**__\n' +
          '__**تذكرة مخصصة للشكاوي.**__\n\n' +
          '__**3 - High Management Team**__\n' +
          '__**تذكرة الإدارة العليا.**__\n\n' +
          '__**4 - Add Item Ticket**__\n' +
          '__**مخصص لأغراض اللاعبين في الرول.**__\n\n' +
          '__**5 - Store Ticket**__\n' +
          '__**مخصص لشراء العضويات والدفع.**__\n\n' +
          '__**❤️ - تسعى إدارة السيرفر لخدمة جميع اللاعبين وتتمنى لكم التوفيق.**__'
        )
        .setImage(PANEL_IMAGE_URL)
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

    // =====================================
    // لوحة المتجر الجديدة
    // الأمر: -لوحة-المتجر
    // =====================================

    if (message.content === '-لوحة-المتجر') {
      const memberships = Object.entries(STORE_MEMBERSHIPS);

      for (const [key, membership] of memberships) {
        await message.channel.send({
          embeds: [createMembershipEmbed(membership)],
          components: [
            createMembershipButton(key, membership)
          ],
          files: [PANEL_IMAGE]
        });
      }

      return;
    }

    // =====================================
    // لوحة قوانين المتجر
    // الأمر: -لوحة-قوانين-المتجر
    // =====================================

    if (message.content === '-لوحة-قوانين-المتجر') {
      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle('__**SOUTH TOWN | Store Rules**__')
        .setDescription(
          '__**قوانين وسياسة المتجر**__\n\n' +
          '__**1 - يُمنع استرجاع المبلغ بعد الشراء، إلا في الحالات التي تستوجب الاسترداد وفق الأنظمة المعمول بها.**__\n\n' +
          '__**2 - يرجى التأكد من المنتج والرتبة أو الميزة قبل الشراء.**__\n\n' +
          '__**3 - يُمنع استغلال المتجر أو التحايل على الدفع.**__\n\n' +
          '__**4 - المتجر لا يتحمل مسؤولية شراء منتج بالخطأ، مع مراعاة الحقوق النظامية.**__\n\n' +
          '__**5 - في حال وجود مشكلة بالمنتج أو عدم استلامه، يرجى فتح تذكرة.**__\n\n' +
          '__**6 - يُمنع طلب التعويض أو الاسترداد دون سبب واضح ومثبت.**__\n\n' +
          '__**7 - يجب الالتزام بقوانين السيرفر، والشراء لا يعفي من العقوبات.**__\n\n' +
          '__**8 - يحق للإدارة اتخاذ الإجراءات المناسبة عند إساءة استخدام المتجر.**__\n\n' +
          '__**ملاحظة: موافقتك على الشراء تعني موافقتك على سياسة المتجر، دون الإخلال بحقوقك النظامية.**__'
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      await message.channel.send({
        content: '@everyone',
        embeds: [embed],
        files: [PANEL_IMAGE],
        allowedMentions: {
          parse: ['everyone']
        }
      });

      return;
    }

    // =====================================
    // لوحة طلبات الفاوندرية
    // =====================================

    if (message.content === '-لوحة-الفاوندرية') {
      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          '__**مرحبا بك داخل تذاكر طلب الفاوندرية لدى ساوث .**__\n\n' +
          '__**- يُرجى عزيزي العضو كتابة طلبك بالتفصيل وإنتظار الرد ، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
          '__**٢- نتمنى لكُم التوفيق والامتنان الكامِل.**__'
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      const menu = new StringSelectMenuBuilder()
        .setCustomId('founder_ticket_menu')
        .setPlaceholder('اختر طلب الفاوندرية')
        .addOptions({
          label: 'طلب فوندرية',
          description: 'لفتح التذكرة يرجى الضغط هنا',
          value: 'founder',
          emoji: '👑'
        });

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
    await message.reply('حدث خطأ أثناء تنفيذ الأمر.').catch(() => {});
  }
});



 // =====================================
 // أمر عرض جميع إيموجيات السيرفر
 // =====================================

if (message.content.trim() === '-ايدي-ايموجي') {
  if (!message.guild) return;

  (async () => {
    try {
      const emojis = await message.guild.emojis.fetch();

      if (!emojis.size) {
        await message.channel.send('لا توجد إيموجيات في هذا السيرفر.');
        return;
      }

      const lines = [...emojis.values()].map((emoji, index) =>
        `**${index + 1}.** ${emoji} | الاسم: \`${emoji.name}\` | ID: \`${emoji.id}\``
      );

      let current = '**قائمة إيموجيات SOUTH TOWN**\n\n';

      for (const line of lines) {
        if ((current + line + '\n').length > 1900) {
          await message.channel.send(current);
          current = '';
        }

        current += line + '\n';
      }

      if (current) {
        await message.channel.send(current);
      }
    } catch (error) {
      console.error('Emoji command error:', error);
      await message.channel.send('حدث خطأ أثناء جلب الإيموجيات.');
    }
  })();

  return;
}


// =====================================
// التفاعلات
// =====================================

client.on(Events.InteractionCreate, async interaction => {
  try {

    // =====================================
    // أزرار طلب عضويات المتجر
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('store_buy_')
    ) {
      const membershipKey = interaction.customId.replace(
        'store_buy_',
        ''
      );

      const membership = STORE_MEMBERSHIPS[membershipKey];

      if (!membership) {
        await interaction.reply({
          content: 'هذه العضوية غير موجودة.',
          ephemeral: true
        });
        return;
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      if (member.roles.cache.has(membership.roleId)) {
        await interaction.reply({
          content:
            `✅ أنت تملك عضوية **${membership.name}** بالفعل.\n` +
            'لا تحتاج إلى طلب هذه العضوية مرة أخرى.',
          ephemeral: true
        });
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const result = await createStoreTicket(
        interaction,
        membershipKey
      );

      if (result.existing) {
        await interaction.editReply({
          content:
            `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}\n` +
            'يرجى إكمال طلبك داخل التذكرة الحالية.'
        });
        return;
      }

      await interaction.editReply({
        content:
          `تم فتح طلب عضوية **${membership.name}** بنجاح.\n` +
          `تفضل بالدخول إلى تذكرتك: ${result.channel}`
      });

      return;
    }

    // =====================================
    // زر التفعيل
    // =====================================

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

    // =====================================
    // نموذج التفعيل
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'activation_form'
    ) {
      const psnId = interaction.fields
        .getTextInputValue('psn_id')
        .trim();

      if (!psnId) {
        await interaction.reply({
          content: 'اكتب ايدي سوني صحيح.',
          ephemeral: true
        });
        return;
      }

      try {
        const member = await interaction.guild.members.fetch(
          interaction.user.id
        );

        await member.setNickname(psnId);
        await member.roles.remove(REMOVE_ROLE_ID);
        await member.roles.add(ADD_ROLE_ID);

        await interaction.reply({
          content: `تم تفعيل عضويتك بنجاح.\nايدي السوني: **${psnId}**`,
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

    // =====================================
    // فتح تذكرة الفاوندرية
    // =====================================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'founder_ticket_menu'
    ) {
      await interaction.deferReply({ ephemeral: true });

      const guild = interaction.guild;
      const config = TICKET_TYPES.founder;
      const allChannels = await guild.channels.fetch();

      const existingTicket = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return (
          data.type === 'founder' &&
          data.owner === interaction.user.id &&
          data.status === 'open'
        );
      });

      if (existingTicket) {
        await interaction.editReply({
          content: `عندك تذكرة فاوندرية مفتوحة بالفعل: ${existingTicket}`
        });
        return;
      }

      const ticketNumber = await getNextTicketNumber(
        config.prefix,
        allChannels
      );

      const ticketChannel = await guild.channels.create({
        name: `${config.prefix}-${ticketNumber}`,
        type: ChannelType.GuildText,
        parent: FOUNDER_CATEGORY_ID,

        topic: makeTicketTopic({
          type: 'founder',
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
            id: FOUNDER_ROLE_ID,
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

      const founderEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          '__**مرحبا بك داخل تذكرة طَلب الفاوندرية لدى ساوث.**__\n\n' +
          '__**- يُرجى عزيزي العضو كتابة طَلبك بالتفصيل وإنتظار الرد ، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
          '__**٢- نتمنى لكُم التوفيق والامتنان الكامِل.**__'
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      await ticketChannel.send({
        content: `<@${interaction.user.id}> <@&${FOUNDER_ROLE_ID}>`,
        embeds: [founderEmbed],
        components: founderTicketButtons(false, true),
        files: [PANEL_IMAGE],
        allowedMentions: {
          users: [interaction.user.id],
          roles: [FOUNDER_ROLE_ID]
        }
      });

      await interaction.editReply({
        content: `تم فتح تذكرة الفاوندرية بنجاح: ${ticketChannel}`
      });

      return;
    }

    // =====================================
    // اختيار نوع التذكرة الرئيسية
    // =====================================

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

      if (selected === 'store') {
        await interaction.deferReply({ ephemeral: true });

        const result = await createStoreTicket(interaction);

        if (result.existing) {
          await interaction.editReply({
            content: `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}`
          });
        } else {
          await interaction.editReply({
            content: `تم فتح تذكرة المتجر بنجاح: ${result.channel}`
          });
        }

        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const guild = interaction.guild;
      const config = TICKET_TYPES[selected];
      const allChannels = await guild.channels.fetch();

      const existingTicket = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return (
          data.type === selected &&
          data.owner === interaction.user.id &&
          data.status === 'open'
        );
      });

      if (existingTicket) {
        await interaction.editReply({
          content: `عندك تذكرة مفتوحة بالفعل: ${existingTicket}`
        });
        return;
      }

      const ticketNumber = await getNextTicketNumber(
        config.prefix,
        allChannels
      );

      const ticketName = `${config.prefix}-${ticketNumber}`;

      let staffRoleToMention;

      if (selected === 'management') {
        staffRoleToMention = REVIEW_ROLE_ID;
      } else if (selected === 'add_item') {
        staffRoleToMention = ITEM_ROLE_ID;
      } else {
        staffRoleToMention = SUPPORT_ROLE_ID;
      }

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
            id: staffRoleToMention,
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
          .setTitle('__**SOUTH TOWN | Complaint**__')
          .setDescription(
            '__**مرحبا بك داخل تذكرة الشكاوى لدى ساوث.**__\n\n' +
            '__**1 - يرجى عزيزي العضو شرح الشكوى بالكامل مع توضيح تفاصيل المشكلة.**__\n\n' +
            '__**2 - يرجى إرفاق الأدلة والصور إن وجدت.**__\n\n' +
            '__**3 - يُرجى عدم الإزعاج أو منشن الإدارة بشكل متكرر، وسيتم الرد عليك بأقرب وقت.**__\n\n' +
            '__**نتمنى لكم التوفيق والامتنان الكامل.**__\n\n' +
            '__**ConTroL For TickeT on SOUTH**__'
          )
          .setImage(PANEL_IMAGE_URL)
          .setFooter({ text: '© SOUTH TOWN | 2026' });

      } else if (selected === 'management') {
        ticketEmbed = new EmbedBuilder()
          .setColor('#D60000')
          .setTitle('__**SOUTH TOWN | High Management**__')
          .setDescription(
            '__**-مَرحبا بِكَم داخِل تَذكِرة الإدارة العُليا لدى ساوث .**__\n\n' +
            '__**- يُرجى كتابة سَبب فتح التذكرة بوضوح ، وفتح التذكرة بدون سبب واضح يُؤدي إلى باند ( ساعة) .**__'
          )
          .setImage(PANEL_IMAGE_URL)
          .setFooter({ text: '© SOUTH TOWN | 2026' });

      } else if (selected === 'add_item') {
        ticketEmbed = new EmbedBuilder()
          .setColor('#D60000')
          .setTitle('__**SOUTH TOWN | Add Item**__')
          .setDescription(
            '__**مرحبا بك داخل تذكرة الأغراض لدى ساوث .**__\n\n' +
            '__**يُرجى عزيزي العضو كتابة إسم الغرض والمشكلة الي صارت معك بالتفصيل مع إرسال الدليل إن وجد .**__\n\n' +
            '__**نتمنى لكُم التوفيق والامتنان الكامِل.**__\n\n' +
            '__**ConTroL For TickeT on SOUTH**__'
          )
          .setImage(PANEL_IMAGE_URL)
          .setFooter({ text: '© SOUTH TOWN | 2026' });

      } else {
        ticketEmbed = new EmbedBuilder()
          .setColor('#D60000')
          .setTitle('__**SOUTH TOWN | Support**__')
          .setDescription(
            '__**مرحبا بك داخل تذكرة طاقم الإدارة والدعم لدى ساوث.**__\n\n' +
            '__**1 - يُرجى عزيزي العضو كتابة مُبتغاك بالكامل سواء مساعدة أو رتبة معينة وإنتظار الاداري المطلوب.**__\n\n' +
            '__**2 - نتمنى لكم التوفيق والامتنان الكامل.**__\n\n' +
            '__**ConTroL For TickeT on SOUTH**__'
          )
          .setImage(PANEL_IMAGE_URL)
          .setFooter({ text: '© SOUTH TOWN | 2026' });
      }

      await ticketChannel.send({
        content: `<@&${staffRoleToMention}> <@${interaction.user.id}>`,
        embeds: [ticketEmbed],
        components: openTicketButtons(false),
        files: [PANEL_IMAGE],
        allowedMentions: {
          users: [interaction.user.id],
          roles: [staffRoleToMention]
        }
      });

      await interaction.editReply({
        content: `تم فتح تذكرتك بنجاح: ${ticketChannel}`
      });

      return;
    }

    // =====================================
    // التحقق من أن التفاعل داخل تذكرة
    // =====================================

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

    // =====================================
    // استلام التذكرة
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'support_claim'
    ) {
      const data = getTicketData(interaction.channel);

      if (!(await isTicketStaff(interaction, data))) {
        await interaction.reply({
          content: data.type === 'management'
            ? 'هذا الزر مخصص لرتبة الإدارة العليا.'
            : data.type === 'add_item'
              ? 'هذا الزر مخصص لرتبة الأغراض.'
              : data.type === 'store'
                ? 'هذا الزر مخصص لرتبة المتجر.'
                : data.type === 'founder'
                  ? 'هذا الزر مخصص لطاقم التذكرة الحالي.'
                  : 'هذا الزر مخصص لطاقم الدعم.',
          ephemeral: true
        });
        return;
      }

      if (data.status !== 'open' || data.claimer !== '0') {
        await interaction.reply({
          content: 'التذكرة مغلقة أو مستلمة بالفعل.',
          ephemeral: true
        });
        return;
      }

      data.claimer = interaction.user.id;
      await interaction.channel.setTopic(makeTicketTopic(data));

      const isFounderTicket = data.type === 'founder';
      const isFounderOpen = interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: isFounderTicket
          ? founderTicketButtons(true, isFounderOpen)
          : openTicketButtons(true)
      });

      const claimEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          `__**عزيزي العضو لقد تم إستلام تذكرتك من قبل الاداري ${interaction.user} يرجى الالتزام بالقواعد وإحترام اداري طاقم ساوث.**__\n\n` +
          '__**- طاقم ساوث يتمنى لك كامل التوفيق**__\n' +
          '__**المهني والتقني.**__'
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      await interaction.channel.send({
        embeds: [claimEmbed],
        files: [PANEL_IMAGE]
      });

      return;
    }

    // =====================================
    // ترك التذكرة
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'support_unclaim'
    ) {
      const data = getTicketData(interaction.channel);

      if (!(await isTicketStaff(interaction, data))) {
        await interaction.reply({
          content: 'ما عندك صلاحية ترك التذكرة.',
          ephemeral: true
        });
        return;
      }

      if (data.status !== 'open' || data.claimer === '0') {
        await interaction.reply({
          content: 'التذكرة غير مستلمة أو مغلقة.',
          ephemeral: true
        });
        return;
      }

      data.claimer = '0';
      await interaction.channel.setTopic(makeTicketTopic(data));

      const isFounderTicket = data.type === 'founder';
      const isFounderOpen = interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: isFounderTicket
          ? founderTicketButtons(false, isFounderOpen)
          : openTicketButtons(false)
      });

      const unclaimEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          `__**تم ترك التذكرة من قبل الاداري ${interaction.user}**__\n\n` +
          '__**عزيزي العضو انتظر حتى يأتي احد اعضاء طاقم الادارة ليستكمل في خدمتك.**__\n\n' +
          '__**مع تحيات ادارة ساوث.**__'
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      await interaction.channel.send({
        embeds: [unclaimEmbed],
        files: [PANEL_IMAGE]
      });

      await interaction.followUp({
        content: 'تم فك استلام التذكرة.',
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تحويل تذكرة الفاوندرية للمسؤولين
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'founder_transfer'
    ) {
      const data = getTicketData(interaction.channel);

      if (data.type !== 'founder') {
        await interaction.reply({
          content: 'هذا الزر مخصص لتذاكر الفاوندرية فقط.',
          ephemeral: true
        });
        return;
      }

      if (interaction.channel.parentId !== FOUNDER_CATEGORY_ID) {
        await interaction.reply({
          content: 'تم تحويل هذه التذكرة مسبقاً أو أنها ليست في كاتقوري الفاوندرية.',
          ephemeral: true
        });
        return;
      }

      const member = await getMember(interaction);

      if (!member.roles.cache.has(FOUNDER_ROLE_ID)) {
        await interaction.reply({
          content: 'تحويل التذكرة مخصص لرتبة الفاوندرية فقط.',
          ephemeral: true
        });
        return;
      }

      await interaction.deferUpdate();

      await interaction.channel.setParent(
        FOUNDER_MANAGEMENT_CATEGORY_ID,
        { lockPermissions: false }
      );

      await interaction.channel.permissionOverwrites.set([
        {
          id: interaction.guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: data.owner,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.AttachFiles
          ]
        },
        {
          id: FOUNDER_MANAGEMENT_ROLE_ID,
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
      ]);

      await interaction.message.edit({
        components: founderTicketButtons(
          data.claimer !== '0',
          false
        )
      });

      const transferEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          '__**تم تحويل التذكرة إلى المسؤولين بنجاح.**__\n\n' +
          '__**أصبحت التذكرة الآن مخصصة للمسؤولين، ولم تعد رتبة الفاوندرية قادرة على مشاهدتها.**__'
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      await interaction.channel.send({
        content: `<@&${FOUNDER_MANAGEMENT_ROLE_ID}>`,
        embeds: [transferEmbed],
        files: [PANEL_IMAGE],
        allowedMentions: {
          roles: [FOUNDER_MANAGEMENT_ROLE_ID]
        }
      });

      return;
    }

    // =====================================
    // حذف تذكرة الفاوندرية
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'founder_delete'
    ) {
      const data = getTicketData(interaction.channel);

      if (data.type !== 'founder') {
        await interaction.reply({
          content: 'هذا الزر مخصص لتذاكر الفاوندرية فقط.',
          ephemeral: true
        });
        return;
      }

      if (!(await isTicketStaff(interaction, data))) {
        await interaction.reply({
          content: 'حذف التذكرة مخصص لطاقم التذكرة الحالي فقط.',
          ephemeral: true
        });
        return;
      }

      await interaction.reply({
        content: 'سيتم حذف تذكرة الفاوندرية الآن.',
        ephemeral: true
      });

      await interaction.channel.delete(
        `Founder ticket deleted by ${interaction.user.tag}`
      );

      return;
    }

    // =====================================
    // إغلاق التذكرة
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'support_close'
    ) {
      const data = getTicketData(interaction.channel);

      if (!(await isTicketStaff(interaction, data))) {
        await interaction.reply({
          content: data.type === 'management'
            ? 'إغلاق تذكرة الإدارة العليا مخصص لرتبة الإدارة العليا.'
            : data.type === 'add_item'
              ? 'إغلاق تذكرة الأغراض مخصص لرتبة الأغراض.'
              : data.type === 'store'
                ? 'إغلاق تذكرة المتجر مخصص لرتبة المتجر.'
                : 'إغلاق التذكرة مخصص لطاقم الدعم.',
          ephemeral: true
        });
        return;
      }

      if (data.status === 'closed') {
        await interaction.reply({
          content: 'التذكرة مغلقة بالفعل.',
          ephemeral: true
        });
        return;
      }

      if (
        data.type === 'management' ||
        data.type === 'add_item' ||
        data.type === 'store'
      ) {
        await interaction.reply({
          content: data.type === 'store'
            ? 'تم إغلاق تذكرة المتجر وحذفها مباشرة.'
            : data.type === 'add_item'
              ? 'تم إغلاق تذكرة الأغراض وحذفها مباشرة.'
              : 'تم إغلاق تذكرة الإدارة العليا وحذفها.',
          ephemeral: true
        });

        await interaction.channel.delete(
          data.type === 'store'
            ? 'إغلاق تذكرة المتجر'
            : data.type === 'add_item'
              ? 'إغلاق تذكرة الأغراض'
              : 'إغلاق تذكرة الإدارة العليا'
        );

        return;
      }

      data.status = 'closed';
      const config = TICKET_TYPES[data.type];

      await interaction.channel.setParent(config.reviewCategory);
      await interaction.channel.setTopic(makeTicketTopic(data));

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

      await interaction.update({ components: [] });

      const reviewEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          '__**عزيزي الاداري يرجى تحديد اذا كان عمل الاداري سليم او غير سليم.**__'
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: 'SOUTH TOWN | Ticket Review' });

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
        components: [evaluationRow, deleteRow],
        files: [PANEL_IMAGE]
      });

      return;
    }

    // =====================================
    // تقييم التذكرة
    // =====================================

    if (
      interaction.isButton() &&
      ['support_eval_good', 'support_eval_bad'].includes(interaction.customId)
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

      const result = interaction.customId === 'support_eval_good'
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

      const evaluationEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          result === 'good'
            ? `__**تم تقييم عمل الإداري بأنه سليم بواسطة ${interaction.user}.**__`
            : `__**تم تقييم عمل الإداري بأنه غير سليم بواسطة ${interaction.user}.**__`
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      await interaction.channel.send({
        embeds: [evaluationEmbed],
        files: [PANEL_IMAGE]
      });

      return;
    }

    // =====================================
    // حذف التذكرة المغلقة
    // =====================================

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

    // =====================================
    // قائمة التحكم
    // =====================================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'support_control'
    ) {
      const data = getTicketData(interaction.channel);

      if (!(await isTicketStaff(interaction, data))) {
        await interaction.reply({
          content: data.type === 'management'
            ? 'هذه القائمة مخصصة لرتبة الإدارة العليا فقط.'
            : data.type === 'add_item'
              ? 'هذه القائمة مخصصة لرتبة الأغراض فقط.'
              : data.type === 'store'
                ? 'هذه القائمة مخصصة لرتبة المتجر فقط.'
                : 'هذه القائمة مخصصة لرتبة الدعم فقط.',
          ephemeral: true
        });
        return;
      }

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

    // =====================================
    // إضافة عضو للتذكرة
    // =====================================

    if (
      interaction.isUserSelectMenu() &&
      interaction.customId === 'support_add_member'
    ) {
      const data = getTicketData(interaction.channel);

      if (!(await isTicketStaff(interaction, data))) {
        await interaction.reply({
          content: data.type === 'management'
            ? 'إضافة الأعضاء مخصصة لرتبة الإدارة العليا فقط.'
            : data.type === 'add_item'
              ? 'إضافة الأعضاء مخصصة لرتبة الأغراض فقط.'
              : data.type === 'store'
                ? 'إضافة الأعضاء مخصصة لرتبة المتجر فقط.'
                : 'إضافة الأعضاء مخصصة لرتبة الدعم فقط.',
          ephemeral: true
        });
        return;
      }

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

      const addMemberEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          `__**تمت إضافة <@${userId}> إلى التذكرة.**__`
        )
        .setImage(PANEL_IMAGE_URL)
        .setFooter({ text: '© SOUTH TOWN | 2026' });

      await interaction.channel.send({
        embeds: [addMemberEmbed],
        files: [PANEL_IMAGE]
      });

      return;
    }

    // =====================================
    // تغيير اسم التذكرة
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'support_rename_modal'
    ) {
      const data = getTicketData(interaction.channel);

      if (!(await isTicketStaff(interaction, data))) {
        await interaction.reply({
          content: data.type === 'management'
            ? 'تغيير اسم التذكرة مخصص لرتبة الإدارة العليا فقط.'
            : data.type === 'add_item'
              ? 'تغيير اسم التذكرة مخصص لرتبة الأغراض فقط.'
              : data.type === 'store'
                ? 'تغيير اسم التذكرة مخصص لرتبة المتجر فقط.'
                : 'تغيير اسم التذكرة مخصص لرتبة الدعم فقط.',
          ephemeral: true
        });
        return;
      }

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
