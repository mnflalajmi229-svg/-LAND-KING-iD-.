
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

// =====================================
// إنشاء البوت
// =====================================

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

const FOUNDER_ROLE_ID = '1580861654076362854';
const FOUNDER_CATEGORY_ID = '1583433574957191199';

const FOUNDER_MANAGEMENT_ROLE_ID = '1580861400040087612';
const FOUNDER_MANAGEMENT_CATEGORY_ID = '1583433271553818714';

// =====================================
// عضويات المتجر
// =====================================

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

// =====================================
// الصور والتخزين
// =====================================

const PANEL_IMAGE_NAME = 'B8A84AB1-3F85-4FA5-B4C7-47486F720646.png';
const PANEL_IMAGE = path.join(__dirname, PANEL_IMAGE_NAME);
const PANEL_IMAGE_URL = `attachment://${PANEL_IMAGE_NAME}`;

const DATA_DIR = process.env.TICKET_DATA_DIR || __dirname;
const TICKET_COUNTER_FILE = path.join(DATA_DIR, 'ticket-counters.json');

// =====================================
// أدوات عامة
// =====================================

function hasRole(member, roleId) {
  return Boolean(member?.roles?.cache?.has(roleId));
}

function isBotReady() {
  return Boolean(client.user);
}

async function getMember(interaction) {
  if (!interaction.guild) {
    throw new Error('هذا الأمر يعمل داخل السيرفر فقط.');
  }

  return interaction.guild.members.fetch(interaction.user.id);
}

async function safeReply(interaction, content) {
  const payload = {
    content,
    ephemeral: true
  };

  if (interaction.deferred || interaction.replied) {
    return interaction.followUp(payload).catch(() => {});
  }

  return interaction.reply(payload).catch(() => {});
}

function makePanelEmbed(description, title = null) {
  const embed = new EmbedBuilder()
    .setColor('#D60000')
    .setDescription(description)
    .setImage(PANEL_IMAGE_URL)
    .setFooter({ text: '© SOUTH TOWN | 2026' });

  if (title) embed.setTitle(title);

  return embed;
}

// =====================================
// ترقيم التذاكر
// =====================================

async function getNextTicketNumber(prefix, channels) {
  await fs.mkdir(DATA_DIR, { recursive: true });

  let counters = {};

  try {
    const fileContent = await fs.readFile(
      TICKET_COUNTER_FILE,
      'utf8'
    );

    counters = JSON.parse(fileContent);

    if (
      !counters ||
      typeof counters !== 'object' ||
      Array.isArray(counters)
    ) {
      counters = {};
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('خطأ قراءة عداد التذاكر:', error);
    }

    counters = {};
  }

  const numberPattern = new RegExp(
    `^${prefix}-(\\d+)$`,
    'i'
  );

  for (const channel of channels.values()) {
    if (!channel) continue;

    const match = channel.name.match(numberPattern);

    if (match) {
      counters[prefix] = Math.max(
        Number(counters[prefix]) || 0,
        Number(match[1])
      );
    }
  }

  counters[prefix] =
    (Number(counters[prefix]) || 0) + 1;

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
// قراءة بيانات التذكرة
// =====================================

function getTicketData(channel) {
  const topic = channel?.topic || '';

  return {
    type: topic.match(
      /type:(support|complaint|management|add_item|store|founder)/
    )?.[1] || 'support',

    owner: topic.match(/owner:(\d+)/)?.[1] || null,
    claimer: topic.match(/claimer:(\d+)/)?.[1] || '0',
    status: topic.match(/status:(open|closed)/)?.[1] || 'open',
    evaluation: topic.match(/evaluation:(good|bad)/)?.[1] || '',
    membership: topic.match(/membership:([a-z_]+)/)?.[1] || ''
  };
}

function makeTicketTopic(data) {
  let topic =
    `type:${data.type}` +
    `|owner:${data.owner}` +
    `|claimer:${data.claimer}` +
    `|status:${data.status}` +
    `|evaluation:${data.evaluation || 'none'}`;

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

// =====================================
// صلاحيات الطاقم
// =====================================

async function isSupportStaff(interaction) {
  const member = await getMember(interaction);
  return hasRole(member, SUPPORT_ROLE_ID);
}

async function isReviewStaff(interaction) {
  const member = await getMember(interaction);
  return hasRole(member, REVIEW_ROLE_ID);
}

async function isItemStaff(interaction) {
  const member = await getMember(interaction);
  return hasRole(member, ITEM_ROLE_ID);
}

async function isStoreStaff(interaction) {
  const member = await getMember(interaction);
  return hasRole(member, STORE_ROLE_ID);
}

async function isTicketStaff(interaction, data) {
  const member = await getMember(interaction);

  if (data.type === 'management') {
    return hasRole(member, REVIEW_ROLE_ID);
  }

  if (data.type === 'add_item') {
    return hasRole(member, ITEM_ROLE_ID);
  }

  if (data.type === 'store') {
    return hasRole(member, STORE_ROLE_ID);
  }

  if (data.type === 'founder') {
    if (interaction.channel.parentId === FOUNDER_CATEGORY_ID) {
      return hasRole(member, FOUNDER_ROLE_ID);
    }

    if (
      interaction.channel.parentId ===
      FOUNDER_MANAGEMENT_CATEGORY_ID
    ) {
      return hasRole(member, FOUNDER_MANAGEMENT_ROLE_ID);
    }

    return false;
  }

  return hasRole(member, SUPPORT_ROLE_ID);
}

// =====================================
// أزرار التذاكر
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
// بانلات المتجر
// =====================================

function createMembershipEmbed(membership) {
  const benefits = membership.benefits
    .map((benefit, index) =>
      `__**${index + 1} - ${benefit}**__`
    )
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
// إنشاء تذكرة المتجر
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

  const ticketChannel = await guild.channels.create({
    name: `${config.prefix}-${ticketNumber}`,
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
        .map((benefit, index) =>
          `__**${index + 1} - ${benefit}**__`
        )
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
// جاهزية البوت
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

    console.log(
      `تم إعطاء الرتبة التلقائية للعضو: ${member.user.tag}`
    );
  } catch (error) {
    console.error('خطأ إعطاء الرتبة التلقائية:', error);
  }
});

// =====================================
// أوامر الرسائل واللوحات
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
        await message.reply(
          'يرجى كتابة اسم الرتبة بعد منشن العضو.'
        );
        return;
      }

      const role = message.guild.roles.cache.find(
        item =>
          item.name.toLowerCase() === roleName.toLowerCase()
      );

      if (!role) {
        await message.reply(
          `لم أجد رتبة باسم **${roleName}**.`
        );
        return;
      }

      const botMember = message.guild.members.me;

      if (
        role.managed ||
        !botMember ||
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

        await message.channel.send({
          embeds: [removeEmbed]
        });

        return;
      }

      await targetMember.roles.add(role);

      const addEmbed = new EmbedBuilder()
        .setColor('#D60000')
        .setDescription(
          `__**تم إعطاء (${role.name}) إلى ${targetMember} بنجاح.**__\n\n` +
          '__**مع أطيب التمنيات بالنجاح والسداد.**__'
        );

      await message.channel.send({
        embeds: [addEmbed]
      });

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
        await message.reply(
          'يرجى كتابة الاسم الجديد بعد منشن العضو.'
        );
        return;
      }

      if (newNickname.length > 32) {
        await message.reply(
          'الاسم الجديد يجب ألا يتجاوز 32 حرفًا.'
        );
        return;
      }

      await targetMember.setNickname(newNickname);

      await message.reply(
        `تم تغيير اسم ${targetMember} إلى **${newNickname}** بنجاح.`
      );

      return;
    }

    // =====================================
    // عرض إيموجيات السيرفر
    // =====================================

    if (message.content.trim() === '-ايدي-ايموجي') {
      const emojis = await message.guild.emojis.fetch();

      if (!emojis.size) {
        await message.channel.send(
          'لا توجد إيموجيات في هذا السيرفر.'
        );
        return;
      }

      const lines = [...emojis.values()].map(
        (emoji, index) =>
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

      return;
    }

    // =====================================
    // لوحة التفعيل
    // =====================================

    if (message.content === '-لوحة-التفعيل') {
      const embed = makePanelEmbed(
        '__**تفعيل الأعضاء**__\n\n' +
        '__**مرحبا بك داخل لوحة تفعيل الأعضاء لدى ساوث.**__\n\n' +
        '__**لتفعيل حسابك اضغط على الزر أدناه واكتب ايديك سوني.**__'
      );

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
    // لوحة المتجر
    // =====================================

    if (message.content === '-لوحة-المتجر') {
      for (const [key, membership] of Object.entries(STORE_MEMBERSHIPS)) {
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
    // قوانين المتجر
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
    // لوحة الفاوندرية
    // =====================================

    if (message.content === '-لوحة-الفاوندرية') {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذاكر طلب الفاوندرية لدى ساوث .**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طلبك بالتفصيل وإنتظار الرد ، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
        '__**٢- نتمنى لكُم التوفيق والامتنان الكامِل.**__'
      );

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

    await message.reply(
      'حدث خطأ أثناء تنفيذ الأمر. راجع سجل Railway.'
    ).catch(() => {});
  }
});
CodeBlock language="javascript" editable>
// =====================================
// التفاعلات والأزرار والقوائم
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
await safeReply(interaction, 'هذه العضوية غير موجودة.');
return;
}
const member = await interaction.guild.members.fetch(
interaction.user.id
);
if (hasRole(member, membership.roleId)) {
await safeReply(
interaction,
✅ أنت تملك عضوية **$DIL0** بالفعل.\nلا تحتاج إلى طلب هذه العضوية مرة أخرى.
);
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
عندك تذكرة متجر مفتوحة بالفعل: $DIL0\n +
'يرجى إكمال طلبك داخل التذكرة الحالية.'
});
return;
}
await interaction.editReply({
content:
تم فتح طلب عضوية **$DIL0** بنجاح.\n +
تفضل بالدخول إلى تذكرتك: $DIL1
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
await safeReply(interaction, 'اكتب ايدي سوني صحيح.');
return;
}
try {
const member = await interaction.guild.members.fetch(
interaction.user.id
);
await member.setNickname(psnId);
await member.roles.remove(REMOVE_ROLE_ID);
await member.roles.add(ADD_ROLE_ID);
await safeReply(
interaction,
تم تفعيل عضويتك بنجاح.\nايدي السوني: **$DIL0**
);
} catch (error) {
console.error('خطأ التفعيل:', error);
await safeReply(
interaction,
'ما قدرت أفعل عضويتك. تأكد من صلاحيات البوت وترتيب الرتب.'
);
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
content:
عندك تذكرة فاوندرية مفتوحة بالفعل: $DIL0
});
return;
}
const ticketNumber = await getNextTicketNumber(
config.prefix,
allChannels
);
const ticketChannel = await guild.channels.create({
name: $DIL0-$DIL1,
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
const founderEmbed = makePanelEmbed(
'مرحبا بك داخل تذكرة طَلب الفاوندرية لدى ساوث.\n\n' +
'- يُرجى عزيزي العضو كتابة طَلبك بالتفصيل وإنتظار الرد ، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.\n\n' +
'٢- نتمنى لكُم التوفيق والامتنان الكامِل.'
);
await ticketChannel.send({
content:  ,
embeds: [founderEmbed],
components: founderTicketButtons(false, true),
files: [PANEL_IMAGE],
allowedMentions: {
users: [interaction.user.id],
roles: [FOUNDER_ROLE_ID]
}
});
await interaction.editReply({
content: تم فتح تذكرة الفاوندرية بنجاح: $DIL0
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
await safeReply(
interaction,
'هذا النوع من التذاكر لم يتم تفعيله بعد.'
);
return;
}
if (selected === 'store') {
await interaction.deferReply({ ephemeral: true });
const result = await createStoreTicket(interaction);
await interaction.editReply({
content: result.existing
? عندك تذكرة متجر مفتوحة بالفعل: $DIL0
: تم فتح تذكرة المتجر بنجاح: $DIL1
});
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
content: عندك تذكرة مفتوحة بالفعل: $DIL0
});
return;
}
const ticketNumber = await getNextTicketNumber(
config.prefix,
allChannels
);
const ticketName = $DIL0-$DIL1;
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
ticketEmbed = makePanelEmbed(
'مرحبا بك داخل تذكرة الشكاوى لدى ساوث.\n\n' +
'1 - يرجى عزيزي العضو شرح الشكوى بالكامل مع توضيح تفاصيل المشكلة.\n\n' +
'2 - يرجى إرفاق الأدلة والصور إن وجدت.\n\n' +
'3 - يُرجى عدم الإزعاج أو منشن الإدارة بشكل متكرر، وسيتم الرد عليك بأقرب وقت.\n\n' +
'نتمنى لكم التوفيق والامتنان الكامل.\n\n' +
'ConTroL For TickeT on SOUTH',
'SOUTH TOWN | Complaint'
);
} else if (selected === 'management') {
ticketEmbed = makePanelEmbed(
'-مَرحبا بِكَم داخِل تَذكِرة الإدارة العُليا لدى ساوث .\n\n' +
'- يُرجى كتابة سَبب فتح التذكرة بوضوح ، وفتح التذكرة بدون سبب واضح يُؤدي إلى باند ( ساعة) .',
'SOUTH TOWN | High Management'
);
} else if (selected === 'add_item') {
ticketEmbed = makePanelEmbed(
'مرحبا بك داخل تذكرة الأغراض لدى ساوث .\n\n' +
'يُرجى عزيزي العضو كتابة إسم الغرض والمشكلة الي صارت معك بالتفصيل مع إرسال الدليل إن وجد .\n\n' +
'نتمنى لكُم التوفيق والامتنان الكامِل.\n\n' +
'ConTroL For TickeT on SOUTH',
'SOUTH TOWN | Add Item'
);
} else {
ticketEmbed = makePanelEmbed(
'مرحبا بك داخل تذكرة طاقم الإدارة والدعم لدى ساوث.\n\n' +
'1 - يُرجى عزيزي العضو كتابة مُبتغاك بالكامل سواء مساعدة أو رتبة معينة وإنتظار الاداري المطلوب.\n\n' +
'2 - نتمنى لكم التوفيق والامتنان الكامل.\n\n' +
'ConTroL For TickeT on SOUTH',
'SOUTH TOWN | Support'
);
}
await ticketChannel.send({
content:  ,
embeds: [ticketEmbed],
components: openTicketButtons(false),
files: [PANEL_IMAGE],
allowedMentions: {
users: [interaction.user.id],
roles: [staffRoleToMention]
}
});
await interaction.editReply({
content: تم فتح تذكرتك بنجاح: $DIL0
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
await safeReply(
interaction,
'هذا الأمر يعمل داخل التذاكر فقط.'
);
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
await safeReply(
interaction,
data.type === 'management'
? 'هذا الزر مخصص لرتبة الإدارة العليا.'
: data.type === 'add_item'
? 'هذا الزر مخصص لرتبة الأغراض.'
: data.type === 'store'
? 'هذا الزر مخصص لرتبة المتجر.'
: data.type === 'founder'
? 'هذا الزر مخصص لطاقم التذكرة الحالي.'
: 'هذا الزر مخصص لطاقم الدعم.'
);
return;
}
if (data.status !== 'open' || data.claimer !== '0') {
await safeReply(
interaction,
'التذكرة مغلقة أو مستلمة بالفعل.'
);
return;
}
data.claimer = interaction.user.id;
await interaction.channel.setTopic(
makeTicketTopic(data)
);
const isFounderTicket = data.type === 'founder';
const isFounderOpen =
interaction.channel.parentId === FOUNDER_CATEGORY_ID;
await interaction.update({
components: isFounderTicket
? founderTicketButtons(true, isFounderOpen)
: openTicketButtons(true)
});
const claimEmbed = makePanelEmbed(
__**عزيزي العضو لقد تم إستلام تذكرتك من قبل الاداري $DIL0 يرجى الالتزام بالقواعد وإحترام اداري طاقم ساوث.**__\n\n +
'- طاقم ساوث يتمنى لك كامل التوفيق\n' +
'المهني والتقني.'
);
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
await safeReply(
interaction,
'ما عندك صلاحية ترك التذكرة.'
);
return;
}
if (data.status !== 'open' || data.claimer === '0') {
await safeReply(
interaction,
'التذكرة غير مستلمة أو مغلقة.'
);
return;
}
data.claimer = '0';
await interaction.channel.setTopic(
makeTicketTopic(data)
);
const isFounderTicket = data.type === 'founder';
const isFounderOpen =
interaction.channel.parentId === FOUNDER_CATEGORY_ID;
await interaction.update({
components: isFounderTicket
? founderTicketButtons(false, isFounderOpen)
: openTicketButtons(false)
});
const unclaimEmbed = makePanelEmbed(
__**تم ترك التذكرة من قبل الاداري $DIL0**__\n\n +
'عزيزي العضو انتظر حتى يأتي احد اعضاء طاقم الادارة ليستكمل في خدمتك.\n\n' +
'مع تحيات ادارة ساوث.'
);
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
await safeReply(
interaction,
'هذا الزر مخصص لتذاكر الفاوندرية فقط.'
);
return;
}
if (
interaction.channel.parentId !== FOUNDER_CATEGORY_ID
) {
await safeReply(
interaction,
'تم تحويل هذه التذكرة مسبقاً أو أنها ليست في كاتقوري الفاوندرية.'
);
return;
}
const member = await getMember(interaction);
if (!hasRole(member, FOUNDER_ROLE_ID)) {
await safeReply(
interaction,
'تحويل التذكرة مخصص لرتبة الفاوندرية فقط.'
);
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
const transferEmbed = makePanelEmbed(
'تم تحويل التذكرة إلى المسؤولين بنجاح.\n\n' +
'أصبحت التذكرة الآن مخصصة للمسؤولين، ولم تعد رتبة الفاوندرية قادرة على مشاهدتها.'
);
await interaction.channel.send({
content: ``,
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
await safeReply(
interaction,
'هذا الزر مخصص لتذاكر الفاوندرية فقط.'
);
return;
}
if (!(await isTicketStaff(interaction, data))) {
await safeReply(
interaction,
'حذف التذكرة مخصص لطاقم التذكرة الحالي فقط.'
);
return;
}
await interaction.reply({
content: 'سيتم حذف تذكرة الفاوندرية الآن.',
ephemeral: true
});
await interaction.channel.delete(
Founder ticket deleted by $DIL0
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
await safeReply(
interaction,
data.type === 'management'
? 'إغلاق تذكرة الإدارة العليا مخصص لرتبة الإدارة العليا.'
: data.type === 'add_item'
? 'إغلاق تذكرة الأغراض مخصص لرتبة الأغراض.'
: data.type === 'store'
? 'إغلاق تذكرة المتجر مخصص لرتبة المتجر.'
: 'إغلاق التذكرة مخصص لطاقم الدعم.'
);
return;
}
if (data.status === 'closed') {
await safeReply(
interaction,
'التذكرة مغلقة بالفعل.'
);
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
if (!TICKET_TYPES[data.type]?.reviewCategory) {
await safeReply(
interaction,
'لا توجد فئة مراجعة محددة لهذا النوع من التذاكر.'
);
return;
}
data.status = 'closed';
const config = TICKET_TYPES[data.type];
await interaction.channel.setParent(
config.reviewCategory
);
await interaction.channel.setTopic(
makeTicketTopic(data)
);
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
const reviewEmbed = makePanelEmbed(
'عزيزي الاداري يرجى تحديد اذا كان عمل الاداري سليم او غير سليم.'
);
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
[
'support_eval_good',
'support_eval_bad'
].includes(interaction.customId)
) {
const data = getTicketData(interaction.channel);
if (data.status !== 'closed') {
await safeReply(
interaction,
'لا يمكن تقييم تذكرة مفتوحة.'
);
return;
}
if (!(await isReviewStaff(interaction))) {
await safeReply(
interaction,
'التقييم مخصص لرتبة المراجعة فقط.'
);
return;
}
if (data.evaluation) {
await safeReply(
interaction,
'تم تقييم هذه التذكرة مسبقاً.'
);
return;
}
const result =
interaction.customId === 'support_eval_good'
? 'good'
: 'bad';
data.evaluation = result;
await interaction.channel.setTopic(
makeTicketTopic(data)
);
await interaction.reply({
content: result === 'good'
? 'تم تسجيل التقييم: سليم.'
: 'تم تسجيل التقييم: غير سليم.',
ephemeral: true
});
const evaluationEmbed = makePanelEmbed(
result === 'good'
? __**تم تقييم عمل الإداري بأنه سليم بواسطة $DIL0.**__
: __**تم تقييم عمل الإداري بأنه غير سليم بواسطة $DIL1.**__
);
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
if (!hasRole(member, DELETE_ROLE_ID)) {
await safeReply(
interaction,
'ما عندك صلاحية حذف التذكرة.'
);
return;
}
await interaction.reply({
content: 'سيتم حذف التذكرة الآن.',
ephemeral: true
});
await interaction.channel.delete(
Ticket deleted by $DIL0
);
return;
}
// =====================================
// قائمة التحكم بالتذكرة
// =====================================
if (
interaction.isStringSelectMenu() &&
interaction.customId === 'support_control'
) {
if (!isManagedTicket(interaction.channel)) {
await safeReply(
interaction,
'هذه القائمة تعمل داخل التذاكر فقط.'
);
return;
}
const data = getTicketData(interaction.channel);
if (!(await isTicketStaff(interaction, data))) {
await safeReply(
interaction,
data.type === 'management'
? 'هذه القائمة مخصصة لرتبة الإدارة العليا فقط.'
: data.type === 'add_item'
? 'هذه القائمة مخصصة لرتبة الأغراض فقط.'
: data.type === 'store'
? 'هذه القائمة مخصصة لرتبة المتجر فقط.'
: 'هذه القائمة مخصصة لرتبة الدعم فقط.'
);
return;
}
if (data.status !== 'open') {
await safeReply(
interaction,
'لا يمكن استخدام التحكم في تذكرة مغلقة.'
);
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
await safeReply(
interaction,
'لم أستطع تحديد صاحب التذكرة.'
);
return;
}
await interaction.reply({
content:
 نرجو منك الحضور إلى تذكرتك $DIL0,
allowedMentions: {
users: [data.owner]
}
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
if (!isManagedTicket(interaction.channel)) {
await safeReply(
interaction,
'هذا الأمر يعمل داخل التذاكر فقط.'
);
return;
}
const data = getTicketData(interaction.channel);
if (!(await isTicketStaff(interaction, data))) {
await safeReply(
interaction,
'ما عندك صلاحية إضافة أعضاء لهذه التذكرة.'
);
return;
}
if (data.status !== 'open') {
await safeReply(
interaction,
'لا يمكن إضافة عضو إلى تذكرة مغلقة.'
);
return;
}
const userId = interaction.values[0];
await interaction.channel.permissionOverwrites.edit(
userId,
{
ViewChannel: true,
SendMessages: true,
ReadMessageHistory: true,
AttachFiles: true
}
);
await interaction.reply({
content: تمت إضافة  إلى التذكرة بنجاح.,
ephemeral: true
});
const addMemberEmbed = makePanelEmbed(
__**تمت إضافة  إلى التذكرة.**__
);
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
if (!isManagedTicket(interaction.channel)) {
await safeReply(
interaction,
'هذا النموذج يعمل داخل التذاكر فقط.'
);
return;
}
const data = getTicketData(interaction.channel);
if (!(await isTicketStaff(interaction, data))) {
await safeReply(
interaction,
'ما عندك صلاحية تغيير اسم هذه التذكرة.'
);
return;
}
if (data.status !== 'open') {
await safeReply(
interaction,
'لا يمكن تغيير اسم تذكرة مغلقة.'
);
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
await safeReply(
interaction,
'اكتب اسماً صحيحاً للتذكرة.'
);
return;
}
await interaction.channel.setName(newName);
await safeReply(
interaction,
تم تغيير اسم التذكرة إلى **$DIL0**.
);
return;
}
} catch (error) {
console.error('خطأ في التفاعل:', error);
await safeReply(
interaction,
'حدث خطأ أثناء تنفيذ العملية. راجع سجل Railway.'
);
}
});
// =====================================
// فحص الإعدادات وتسجيل الدخول
// =====================================
if (!process.env.TOKEN) {
console.error('خطأ: لم يتم العثور على TOKEN في متغيرات Railway.');
process.exit(1);
}
client.login(process.env.TOKEN).catch(error => {
console.error('فشل تسجيل دخول البوت:', error);
});
</CodeBlock>
