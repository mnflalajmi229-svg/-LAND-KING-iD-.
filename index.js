
require('dotenv').config();

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');

const {
  Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder,
  TextInputStyle, StringSelectMenuBuilder, UserSelectMenuBuilder, AttachmentBuilder,
  ChannelType, PermissionFlagsBits, Events, REST, Routes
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

// تويتر - الروم الجديد المعتمد
const TWITTER_CHANNEL_ID = '1583906504782647296';
const TWITTER_DATA_FILE = path.join(__dirname, 'south-twitter-data.json');

const TWITTER_MEMBERSHIP_ROLES = [
  '1583610881558839356',
  '1583611072902856907',
  '1583611289287270440',
  '1583611464139284672',
  '1583611779089440819'
];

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
    benefits: ['تغيير اسمك داخل السيرفر مرتين.']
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

const GAMES_START_CHANNEL_ID = '1584715000893931593';
const GAMES_ALERT_CHANNEL_ID = '1584715432730960013';
const GAMES_EMOJI_ID = '1580548592480034816';
const GAMES_STATE_FILE = path.join(DATA_DIR, 'south-games-state.json');
const TICKET_COUNTER_FILE = path.join(DATA_DIR, 'ticket-counters.json');
const ADMIN_POINTS_FILE = path.join(DATA_DIR, 'south-admin-points.json');
const ADMIN_POINTS_ROLE_ID = '1580861654076362854';
const IDENTITY_REVIEW_CHANNEL_ID = '1585225588988313651';
const IDENTITY_MEMBERSHIP_ROLE_IDS = ['1583610881558839356','1583611072902856907','1583611289287270440','1583611464139284672','1583611779089440819'];
const IDENTITY_DATA_FILE = path.join(DATA_DIR, 'south-identities.json');
const IKEA_DATA_FILE = path.join(DATA_DIR, 'south-ikea-products.json');
const BANK_DATA_FILE = path.join(DATA_DIR, 'south-bank-data.json');
const BAG_DATA_FILE = path.join(DATA_DIR, 'south-bag-data.json');
const REAL_ESTATE_DATA_FILE = path.join(DATA_DIR, 'south-real-estate-data.json');
const REAL_ESTATE_CHANNEL_ID = '1585724057771581521';

// =====================================
// أدوات عامة
// =====================================

function hasRole(member, roleId) {
  return Boolean(member?.roles?.cache?.has(roleId));
}

async function getMember(interaction) {
  if (!interaction.guild) {
    throw new Error('هذا الأمر يعمل داخل السيرفر فقط.');
  }

  return interaction.guild.members.fetch(interaction.user.id);
}

async function safeReply(interaction, content) {
  const payload = { content, ephemeral: true };

  if (interaction.deferred || interaction.replied) {
    return interaction.followUp(payload).catch(() => {});
  }

  return interaction.reply(payload).catch(() => {});
}

function makePanelEmbed(description, title = null) {
  const embed = new EmbedBuilder()
    .setColor('#D60000')
    .setDescription(description)
    .setFooter({ text: '© SOUTH TOWN | 2026' });

  if (title) embed.setTitle(title);

  return embed;
}

// جميع البانلات التي تستخدم هذه الدالة تحصل على الصورة المعتمدة.
async function sendPanel(channel, payload) {
  try {
    await fs.access(PANEL_IMAGE);

    payload.files = [
      ...(payload.files || []),
      PANEL_IMAGE
    ];

    if (payload.embeds?.[0]) {
      payload.embeds[0].setImage(PANEL_IMAGE_URL);
    }
  } catch (error) {
    console.error('صورة البانل غير موجودة أو تعذر الوصول إليها:', error.message);
  }

  return channel.send(payload);
}

// =====================================
// نظام عداد التذاكر
// =====================================


async function readGamesState() {
  try { return JSON.parse(await fs.readFile(GAMES_STATE_FILE, 'utf8')); }
  catch { return { activeTrip: null }; }
}
async function saveGamesState(state) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(GAMES_STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

let adminPointsData = { users: {}, transactions: [] };
let identitiesData = { users: {} };
let ikeaProducts = [];
let bankData = { users: {}, transactions: [] };
let bagData = { users: {} };
let realEstateData = { properties: [] };
const activeWorkSessions = new Map();


async function loadBagData() {
  try {
    const data = JSON.parse(await fs.readFile(BAG_DATA_FILE, 'utf8'));
    bagData = data && data.users && typeof data.users === 'object' ? data : { users: {} };
  } catch {
    bagData = { users: {} };
    await saveBagData();
  }
}

async function saveBagData() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(BAG_DATA_FILE, JSON.stringify(bagData, null, 2), 'utf8');
}

function addBagItem(userId, product, quantity = 1) {
  if (!bagData.users[userId]) bagData.users[userId] = {};
  const productId = String(product.id || product.productId || crypto.randomUUID());
  const existing = bagData.users[userId][productId];
  if (existing) {
    existing.quantity = (Number(existing.quantity) || 0) + quantity;
  } else {
    bagData.users[userId][productId] = {
      productId,
      name: String(product.name || 'عنصر بدون اسم'),
      imageUrl: String(product.imageUrl || ''),
      quantity,
      unitPrice: String(product.price || '')
    };
  }
}

function getBagItems(userId) {
  return Object.values(bagData.users[userId] || {}).filter(item => Number(item.quantity) > 0);
}

function bagItemPicker(customId, placeholder, items) {
  return new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId(customId).setPlaceholder(placeholder)
    .addOptions(items.slice(0, 25).map(item => ({
      label: String(item.name || 'عنصر').slice(0, 100),
      description: `الكمية المتوفرة: ${Number(item.quantity) || 0}`.slice(0, 100),
      value: String(item.productId)
    }))));
}

async function renderBagImage(userId) {
  const items = getBagItems(userId).slice(0, 30);
  const width = 864, height = 1152;
  const slots = [];
  for (let i = 0; i < 30; i++) {
    const col = i % 5, row = Math.floor(i / 5), x = 22 + col * 137.5, y = 214 + row * 140;
    slots.push(`<rect x="${x}" y="${y}" width="128" height="132" rx="7" fill="#35171b" stroke="#160c10" stroke-width="2"/><rect x="${x}" y="${y+124}" width="128" height="8" rx="3" fill="#d92b35"/>`);
  }
  const svg = Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#09090d"/><stop offset=".55" stop-color="#180c11"/><stop offset="1" stop-color="#09090d"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <rect width="864" height="1152" fill="url(#bg)"/><circle cx="685" cy="150" r="60" fill="#b80020" opacity=".13" filter="url(#glow)"/>
  <rect x="22" y="107" width="278" height="38" rx="7" fill="#100d12" stroke="#84212d" stroke-width="2"/><text x="265" y="133" text-anchor="end" fill="#e6dfe1" font-size="20" font-family="Arial">البحث</text>
  <g fill="#d62d39"><rect x="22" y="157" width="37" height="38" rx="5"/><rect x="68" y="157" width="37" height="38" rx="5"/><rect x="114" y="157" width="37" height="38" rx="5"/><rect x="160" y="157" width="37" height="38" rx="5"/><rect x="206" y="157" width="37" height="38" rx="5"/><rect x="252" y="157" width="48" height="38" rx="5"/></g>
  <text x="621" y="147" fill="#fff" font-size="29" font-weight="bold" text-anchor="middle" font-family="Arial">الحقيبة</text><path d="M522 165 L722 165 L710 176 L534 176 Z" fill="#d62b38"/>
  <text x="505" y="176" fill="#c9c3c6" font-size="18" text-anchor="end" font-family="Arial">${items.reduce((n,x)=>n+(Number(x.quantity)||0),0)}/150</text>
  ${slots.join('')}
  <rect x="718" y="284" width="130" height="45" rx="10" fill="#d82b37"/><text x="783" y="313" fill="#fff" font-size="22" font-weight="bold" text-anchor="middle" font-family="Arial">استخدام</text>
  <rect x="718" y="339" width="130" height="43" rx="10" fill="#241217" stroke="#8f2834" stroke-width="2"/><text x="783" y="367" fill="#d7c4c8" font-size="19" text-anchor="middle" font-family="Arial">الكمية</text>
  <rect x="718" y="391" width="130" height="45" rx="10" fill="#d82b37"/><text x="783" y="420" fill="#fff" font-size="22" font-weight="bold" text-anchor="middle" font-family="Arial">إعطاء ➜</text>
  <rect x="718" y="454" width="128" height="524" rx="9" fill="#120b10" stroke="#a72a39" stroke-width="2" stroke-dasharray="7 5"/>
  ${[0,1,2,3,4].map(i=>`<rect x="737" y="${468+i*101}" width="90" height="90" rx="7" fill="#35171b"/><rect x="737" y="${550+i*101}" width="90" height="8" rx="3" fill="#d92b35"/><text x="817" y="${545+i*101}" fill="#c8b8bc" font-size="16" text-anchor="end">${i+1}</text>`).join('')}
  </svg>`);
  const composites = [{ input: svg, left: 0, top: 0 }];
  for (let i = 0; i < items.length; i++) {
    if (!items[i].imageUrl) continue;
    try {
      const response = await fetch(items[i].imageUrl);
      if (!response.ok) continue;
      const thumb = await sharp(Buffer.from(await response.arrayBuffer())).resize(96, 78, { fit: 'contain' }).png().toBuffer();
      composites.push({ input: thumb, left: 38 + (i % 5) * 137.5, top: 222 + Math.floor(i / 5) * 140 });
    } catch (error) { console.warn('تعذر تحميل صورة عنصر الحقيبة:', error.message); }
  }
  const labels = Buffer.from(`<svg width="864" height="1152" xmlns="http://www.w3.org/2000/svg">${items.map((item,i)=>{const x=86+(i%5)*137.5,y=317+Math.floor(i/5)*140,name=String(item.name||'عنصر').replace(/[&<>"]/g,' ').slice(0,15);return `<text x="${x}" y="${y}" fill="#fff" font-size="13" font-weight="bold" text-anchor="middle" font-family="Arial">${name}</text><text x="${x+49}" y="${y-13}" fill="#fff" font-size="15" font-weight="bold" text-anchor="end" font-family="Arial">×${Number(item.quantity)||0}</text>`;}).join('')}</svg>`);
  composites.push({ input: labels, left: 0, top: 0 });
  return sharp({ create: { width, height, channels: 4, background: '#09090d' } }).composite(composites).png().toBuffer();
}

async function loadRealEstateData() {
  try {
    const data = JSON.parse(await fs.readFile(REAL_ESTATE_DATA_FILE, 'utf8'));
    realEstateData = {
      properties: Array.isArray(data.properties) ? data.properties : []
    };
  } catch {
    realEstateData = { properties: [] };
    await saveRealEstateData();
  }
}

async function saveRealEstateData() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(REAL_ESTATE_DATA_FILE, JSON.stringify(realEstateData, null, 2), 'utf8');
}

function parseRealEstatePrice(value) {
  const normalized = String(value || '').replace(/,/g, '').trim();
  const match = normalized.match(/^(\d+)$/);
  if (!match) return NaN;
  const amount = Number(match[1]);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : NaN;
}

function realEstateMenu() {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('south_real_estate_menu')
    .setPlaceholder('اختر خدمة العقارات')
    .addOptions(
      { label: 'شراء عقار', description: 'استعراض العقارات المتاحة للشراء', value: 'browse', emoji: '🏢' },
      { label: 'ممتلكاتي', description: 'عرض العقارات المسجلة باسمك', value: 'owned', emoji: '🏠' }
    );
  return new ActionRowBuilder().addComponents(menu);
}

function availablePropertyMenu(page = 0) {
  const available = realEstateData.properties.filter(property => !property.ownerId);
  const pageSize = 25;
  const totalPages = Math.max(1, Math.ceil(available.length / pageSize));
  const safePage = Math.min(Math.max(0, page), totalPages - 1);
  const pageItems = available.slice(safePage * pageSize, (safePage + 1) * pageSize);
  if (!pageItems.length) {
    return new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('south_real_estate_pick')
        .setPlaceholder('لا توجد عقارات متاحة حالياً')
        .addOptions({ label: 'لا توجد عقارات متاحة', value: 'no_properties', description: 'سيتم عرض العقارات بعد إضافتها' })
    );
  }
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('south_real_estate_pick')
      .setPlaceholder('اختر العقار الذي ترغب بشرائه')
      .addOptions(pageItems.map(property => ({
        label: String(property.name || 'عقار').slice(0, 100),
        description: `${property.type === 'house' ? 'منزل' : 'شقة'} • ${String(property.price || '').slice(0, 75)}`.slice(0, 100),
        value: property.id
      })))
  );
}

async function refreshRealEstatePanel() {
  const channel = await client.channels.fetch(REAL_ESTATE_CHANNEL_ID).catch(() => null);
  if (!channel || !channel.isTextBased() || !channel.messages?.fetch) {
    throw new Error('تعذر الوصول إلى روم العقارات لتحديث القائمة.');
  }

  const messages = await channel.messages.fetch({ limit: 50 });
  const panelMessage = messages.find(msg =>
    msg.author?.id === client.user.id &&
    msg.components?.some(row =>
      row.components?.some(component => component.customId === 'south_real_estate_pick')
    )
  );

  if (!panelMessage) {
    throw new Error('لم يتم العثور على لوحة العقارات. أرسل الأمر -لوحة-العقار أولاً.');
  }

  await panelMessage.edit({ components: [availablePropertyMenu(0)] });
  return panelMessage;
}

async function loadBankData() {
  try {
    const data = JSON.parse(await fs.readFile(BANK_DATA_FILE, 'utf8'));
    bankData = {
      users: data.users && typeof data.users === 'object' ? data.users : {},
      transactions: Array.isArray(data.transactions) ? data.transactions : []
    };
  } catch {
    bankData = { users: {}, transactions: [] };
  }

  const usedIbans = new Set(
    Object.values(bankData.users).map(account => account?.iban).filter(Boolean)
  );
  let updated = false;
  for (const account of Object.values(bankData.users)) {
    if (!account.iban) {
      account.iban = generateUniqueBankIban(usedIbans);
      usedIbans.add(account.iban);
      updated = true;
    }
  }
  if (updated) await saveBankData();
}

function generateUniqueBankIban(usedIbans = new Set()) {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let iban;
  do {
    const bytes = crypto.randomBytes(10);
    iban = Array.from(bytes, byte => characters[byte % characters.length]).join('');
  } while (usedIbans.has(iban));
  return iban;
}

async function saveBankData() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(BANK_DATA_FILE, JSON.stringify(bankData, null, 2), 'utf8');
}

function bankPasswordHash(password, salt) {
  return crypto.createHash('sha256').update(salt + ':' + password).digest('hex');
}

async function loadIkeaProducts() {
  try {
    const data = JSON.parse(await fs.readFile(IKEA_DATA_FILE, 'utf8'));
    ikeaProducts = Array.isArray(data.products) ? data.products : [];
  } catch {
    ikeaProducts = [];
    await saveIkeaProducts();
  }
}

async function saveIkeaProducts() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(IKEA_DATA_FILE, JSON.stringify({ products: ikeaProducts }, null, 2), 'utf8');
}

function ikeaProductMenu(page = 0) {
  const pageSize = 25;
  const totalPages = Math.max(1, Math.ceil(ikeaProducts.length / pageSize));
  const safePage = Math.min(Math.max(0, page), totalPages - 1);
  const products = ikeaProducts.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const rows = [];

  if (products.length) {
    const menu = new StringSelectMenuBuilder()
      .setCustomId('ikea_product_pick')
      .setPlaceholder('اختر المنتج الذي تريد مشاهدته')
      .addOptions(products.map(product => ({
        label: String(product.name || 'منتج بدون اسم').slice(0, 100),
        description: String(product.price || 'بدون سعر').slice(0, 100),
        value: product.id
      })));
    rows.push(new ActionRowBuilder().addComponents(menu));
  }

  if (totalPages > 1) {
    rows.push(new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`ikea_products_prev_${safePage}`)
        .setLabel('السابق')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(safePage === 0),
      new ButtonBuilder()
        .setCustomId(`ikea_products_next_${safePage}`)
        .setLabel('التالي')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(safePage >= totalPages - 1)
    ));
  }

  return {
    content: products.length
      ? `__**منتجات IKEA | الصفحة ${safePage + 1} من ${totalPages}**__\nاختر منتجاً لعرض تفاصيله.`
      : '__**لا توجد منتجات مضافة إلى متجر IKEA حالياً.**__',
    components: rows
  };
}

async function loadIdentities() {
  try {
    const data = JSON.parse(await fs.readFile(IDENTITY_DATA_FILE, 'utf8'));
    identitiesData = data && data.users && typeof data.users === 'object'
      ? data
      : { users: {} };
  } catch {
    await saveIdentities();
  }
}

async function saveIdentities() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(IDENTITY_DATA_FILE, JSON.stringify(identitiesData, null, 2), 'utf8');
}

function getUserIdentities(userId) {
  const stored = identitiesData.users[userId];
  if (!stored) return [];
  if (!Array.isArray(stored)) {
    identitiesData.users[userId] = [{ ...stored, id: stored.id || `legacy_${userId}` }];
  }
  return identitiesData.users[userId];
}

function getIdentityLimit(member) {
  return IDENTITY_MEMBERSHIP_ROLE_IDS.some(roleId => hasRole(member, roleId)) ? 3 : 2;
}

function identityPicker(customId, placeholder, identities) {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId(customId).setPlaceholder(placeholder)
      .addOptions(identities.slice(0, 25).map(identity => ({
        label: String(identity.name || 'شخصية بدون اسم').slice(0, 100),
        description: `${identity.status === 'approved' ? 'مقبولة' : identity.status === 'pending' ? 'قيد المراجعة' : 'مرفوضة'}${identity.loggedIn ? ' • مسجل دخول' : ''}`.slice(0, 100),
        value: identity.id
      })))
  );
}

async function loadAdminPoints() {
  try {
    const data = JSON.parse(await fs.readFile(ADMIN_POINTS_FILE, 'utf8'));
    adminPointsData = {
      users: data.users && typeof data.users === 'object' ? data.users : {},
      transactions: Array.isArray(data.transactions) ? data.transactions : []
    };
  } catch {
    await saveAdminPoints();
  }
}

async function saveAdminPoints() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ADMIN_POINTS_FILE, JSON.stringify(adminPointsData, null, 2), 'utf8');
}

function getAdminPoints(userId) {
  return Number(adminPointsData.users[userId]?.points) || 0;
}

async function changeAdminPoints({ userId, amount, reason, action, actorId }) {
  const current = getAdminPoints(userId);
  const next = action === 'add' ? current + amount : current - amount;
  if (next < 0) throw new Error('لا يمكن إزالة نقاط أكثر من الرصيد الحالي.');

  adminPointsData.users[userId] = { points: next, updatedAt: Date.now() };
  adminPointsData.transactions.push({ userId, amount, action, reason, actorId, createdAt: Date.now() });
  await saveAdminPoints();
  return next;
}

async function awardAdminPoints(userId, amount, reason, actorId = 'SYSTEM') {
  if (!userId) return 0;
  return changeAdminPoints({ userId, amount, reason, action: 'add', actorId });
}

function adminPointsPanel() {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('admin_points_menu')
    .setPlaceholder('اختر العملية التي تريد تنفيذها')
    .addOptions(
      { label: 'عرض نقاطي', value: 'my_points', emoji: '👤' },
      { label: 'كشف نقاط إداري', value: 'lookup', emoji: '🔎' },
      { label: 'إضافة نقاط', value: 'add', emoji: '➕' },
      { label: 'إزالة نقاط', value: 'remove', emoji: '➖' }
    );
  return new ActionRowBuilder().addComponents(menu);
}

function adminPointsTargetMenu(action) {
  const menu = new UserSelectMenuBuilder()
    .setCustomId(`admin_points_target_${action}`)
    .setPlaceholder('اختر الإداري')
    .setMinValues(1)
    .setMaxValues(1);
  return new ActionRowBuilder().addComponents(menu);
}

function adminPointsAdjustmentModal(action, targetId) {
  return twitterModal(
    `admin_points_adjust_${action}_${targetId}`,
    action === 'add' ? 'إضافة نقاط إدارية' : 'إزالة نقاط إدارية',
    [
      { id: 'amount', label: 'عدد النقاط', max: 7 },
      { id: 'reason', label: 'سبب التعديل', max: 300, paragraph: true }
    ]
  );
}
function gamesMainMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId('games_main_menu')
      .setPlaceholder('اختر العملية المناسبة')
      .addOptions(
        { label: 'بدء رحلة', value: 'start_trip', emoji: '🚗' },
        { label: 'إعصار', value: 'hurricane', emoji: '🌪️' },
        { label: 'تجديد', value: 'renew', emoji: '🔄' },
        { label: 'تنبيه', value: 'alerts', emoji: '🔔' }
      )
  );
}
function gamesAlertMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId('games_alert_menu')
      .setPlaceholder('اختر نوع التنبيه')
      .addOptions(
        { label: 'تصويت طرد عضو', value: 'kick_vote' },
        { label: 'استمرار الرحله', value: 'continue_trip' },
        { label: 'بداء رحله', value: 'start_trip_alert' },
        { label: 'تنبيه اداري', value: 'admin_alert' }
      )
  );
}

function bagMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('bag_menu')
      .setPlaceholder('اختر الخدمة المطلوبة من الحقيبة')
      .addOptions(
        {
          label: 'إظهار الأغراض',
          description: 'لعرض الأغراض اللي معك اضغط هنا.',
          value: 'show_items',
          emoji: '🎒'
        },
        {
          label: 'إعطاء شخص',
          description: 'لإعطاء شخص غرض من حقيبتك.',
          value: 'give_item',
          emoji: '🎁'
        },
        {
          label: 'استخدام عنصر',
          description: 'لاستخدام عنصر من حقيبتك.',
          value: 'use_item',
          emoji: '🧰'
        }
      )
  );
}

function identitiesMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('identities_menu')
      .setPlaceholder('اختر الخدمة المطلوبة')
      .addOptions(
        { label: 'إنشاء شخصية', value: 'create_identity', emoji: '📝' },
        { label: 'تسجيل دخول', value: 'identity_login', emoji: '🟢' },
        { label: 'تسجيل خروج', value: 'identity_logout', emoji: '🔴' },
        { label: 'عرض شخصيات', value: 'view_identities', emoji: '👤' }
      )
  );
}

function identityReviewButtons(userId, identityId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`identity_approve_${userId}_${identityId}`)
      .setLabel('قبول')
      .setEmoji('✅')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`identity_reject_${userId}_${identityId}`)
      .setLabel('رفض')
      .setEmoji('❌')
      .setStyle(ButtonStyle.Danger)
  );
}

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

  const pattern = new RegExp(`^${prefix}-(\\d+)$`, 'i');

  for (const channel of channels.values()) {
    if (!channel) continue;

    const match = channel.name.match(pattern);

    if (match) {
      counters[prefix] = Math.max(
        Number(counters[prefix]) || 0,
        Number(match[1])
      );
    }
  }

  counters[prefix] = (Number(counters[prefix]) || 0) + 1;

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

function getTicketData(channel) {
  const topic = channel?.topic || '';

  return {
    type: topic.match(/type:(support|complaint|management|add_item|store|founder)/)?.[1] || 'support',
    owner: topic.match(/owner:(\d+)/)?.[1] || null,
    claimer: topic.match(/claimer:(\d+)/)?.[1] || '0',
    status: topic.match(/status:(open|closed)/)?.[1] || 'open',
    evaluation: topic.match(/evaluation:(good|bad)/)?.[1] || '',
    membership: topic.match(/membership:([a-z_]+)/)?.[1] || ''
  };
}

function makeTicketTopic(data) {
  let topic =
    `type:${data.type}|owner:${data.owner}|claimer:${data.claimer}` +
    `|status:${data.status}|evaluation:${data.evaluation || 'none'}`;

  if (data.membership) {
    topic += `|membership:${data.membership}`;
  }

  return topic;
}

function isManagedTicket(channel) {
  return Boolean(
    channel &&
    channel.type === ChannelType.GuildText &&
    /type:(support|complaint|management|add_item|store|founder)/.test(channel.topic || '')
  );
}

// =====================================
// صلاحيات التذاكر
// =====================================

async function isReviewStaff(interaction) {
  const member = await getMember(interaction);
  return hasRole(member, REVIEW_ROLE_ID);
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

    if (interaction.channel.parentId === FOUNDER_MANAGEMENT_CATEGORY_ID) {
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
      { label: 'تغيير اسم التذكرة', value: 'rename', emoji: '✏️' },
      { label: 'إضافة عضو للتذكرة', value: 'add_member', emoji: '➕' },
      { label: 'نداء العضو للتذكرة', value: 'call_member', emoji: '🔔' }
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
  const rows = [
    new ActionRowBuilder().addComponents(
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
    )
  ];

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
// المتجر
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

async function createStoreTicket(interaction, membershipKey = '') {
  const guild = interaction.guild;
  const config = TICKET_TYPES.store;
  const allChannels = await guild.channels.fetch();

  const existingTicket = allChannels.find(channel => {
    if (!channel || !isManagedTicket(channel)) return false;

    const data = getTicketData(channel);

    return data.type === 'store' &&
      data.owner === interaction.user.id &&
      data.status === 'open';
  });

  if (existingTicket) {
    return { existing: true, channel: existingTicket };
  }

  const number = await getNextTicketNumber(config.prefix, allChannels);

  const ticketChannel = await guild.channels.create({
    name: `${config.prefix}-${number}`,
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

  let description =
    '__**مرحبا بك داخل تذكرة المتجر لدى ساوث تاون.**__\n\n' +
    '__**- يُرجى عزيزي العضو كتابة موضوعك بالكامل سواء شراء عضوية أو استفسار عن الدفع الخارجي.**__\n\n';

  if (membershipKey && STORE_MEMBERSHIPS[membershipKey]) {
    const membership = STORE_MEMBERSHIPS[membershipKey];

    description +=
      `__**العضوية المطلوبة: ${membership.name}**__\n` +
      `__**السعر: ${membership.price}**__\n\n` +
      '__**مميزات العضوية:**__\n' +
      membership.benefits.map((benefit, index) =>
        `__**${index + 1} - ${benefit}**__`
      ).join('\n') + '\n\n';
  }

  description += '__**- نتمنى لكُم التوفيق والامتنان الكامِل.**__';

  const embed = makePanelEmbed(
    description,
    '__**SOUTH TOWN | Store**__'
  );

  await sendPanel(ticketChannel, {
    content: `<@&${STORE_ROLE_ID}> <@${interaction.user.id}>`,
    embeds: [embed],
    components: openTicketButtons(false),
    allowedMentions: {
      users: [interaction.user.id],
      roles: [STORE_ROLE_ID]
    }
  });

  return { existing: false, channel: ticketChannel };
}

// =====================================
// نظام تويتر - قاعدة البيانات
// =====================================

let twitterData = {
  accounts: [],
  tweets: [],
  notifications: [],
  follows: []
};

async function saveTwitter() {
  await fs.writeFile(
    TWITTER_DATA_FILE,
    JSON.stringify(twitterData, null, 2),
    'utf8'
  );
}

async function loadTwitter() {
  try {
    const data = JSON.parse(
      await fs.readFile(TWITTER_DATA_FILE, 'utf8')
    );

    twitterData = {
      accounts: Array.isArray(data.accounts) ? data.accounts : [],
      tweets: Array.isArray(data.tweets) ? data.tweets : [],
      notifications: Array.isArray(data.notifications) ? data.notifications : [],
      follows: Array.isArray(data.follows) ? data.follows : []
    };
  } catch {
    await saveTwitter();
  }
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, account) {
  const result = crypto.scryptSync(password, account.salt, 64);
  const original = Buffer.from(account.passwordHash, 'hex');

  return original.length === result.length &&
    crypto.timingSafeEqual(original, result);
}

function getAccount(accountId) {
  return twitterData.accounts.find(account => account.id === accountId);
}

function getUserAccounts(discordId) {
  return twitterData.accounts.filter(
    account => account.ownerId === discordId
  );
}

function getActiveAccount(discordId) {
  return twitterData.accounts.find(
    account => account.ownerId === discordId && account.active
  );
}

async function setActiveAccount(discordId, accountId) {
  for (const account of twitterData.accounts) {
    if (account.ownerId === discordId) {
      account.active = account.id === accountId;
    }
  }

  await saveTwitter();
}

function makeTwitterId() {
  return crypto.randomBytes(5).toString('hex');
}

function getTwitterProfile(account) {
  return `**${account.displayName}** (@${account.username})`;
}

function twitterMenu() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('twitter_menu')
      .setPlaceholder('اختر خدمة تويتر')
      .addOptions(
        { label: 'إنشاء حساب', value: 'create', emoji: '📝' },
        { label: 'تسجيل دخول', value: 'login', emoji: '🔐' },
        { label: 'بروفايلي', value: 'profile', emoji: '👤' },
        { label: 'تعديل البروفايل', value: 'edit_profile', emoji: '⚙️' },
        { label: 'نشر تغريدة', value: 'tweet', emoji: '✍️' },
        { label: 'إعلان تجاري', value: 'advertise', emoji: '📢' },
        { label: 'تغريداتي', value: 'my_tweets', emoji: '📃' },
        { label: 'الإشعارات', value: 'notifications', emoji: '🔔' },
        { label: 'البحث', value: 'search', emoji: '🔎' },
        { label: 'الاستكشاف والترند', value: 'explore', emoji: '🔥' },
        { label: 'إعدادات الحساب', value: 'settings', emoji: '🛠️' },
        { label: 'تسجيل الخروج', value: 'logout', emoji: '🚪' }
      )
  );
}

function twitterEmbed(description, title = 'SOUTH TOWN | Twitter') {
  return new EmbedBuilder()
    .setColor('#1DA1F2')
    .setTitle(title)
    .setDescription(description)
    .setFooter({ text: 'SOUTH TOWN TWITTER' });
}

function twitterModal(customId, title, fields) {
  const modal = new ModalBuilder()
    .setCustomId(customId)
    .setTitle(title);

  for (const field of fields) {
    const input = new TextInputBuilder()
      .setCustomId(field.id)
      .setLabel(field.label)
      .setStyle(
        field.paragraph
          ? TextInputStyle.Paragraph
          : TextInputStyle.Short
      )
      .setRequired(field.required !== false)
      .setMaxLength(field.max || 100);

    if (field.placeholder) {
      input.setPlaceholder(field.placeholder);
    }

    modal.addComponents(
      new ActionRowBuilder().addComponents(input)
    );
  }

  return modal;
}

function tweetButtons(tweet) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`tw_like_${tweet.id}`)
      .setLabel(`إعجاب ${tweet.likes.length}`)
      .setEmoji('❤️')
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId(`tw_reply_${tweet.id}`)
      .setLabel('رد')
      .setEmoji('💬')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId(`tw_vote_${tweet.id}`)
      .setLabel('تصويت')
      .setEmoji('📊')
      .setStyle(ButtonStyle.Success)
      .setDisabled(!tweet.poll)
  );
}

function buildTweetEmbed(tweet) {
  const account = getAccount(tweet.accountId);

  if (!account) {
    throw new Error('حساب تويتر غير موجود.');
  }

  const embed = new EmbedBuilder()
    .setColor('#1DA1F2')
    .setAuthor({
      name: `${account.displayName} (@${account.username})`,
      iconURL: account.avatar || undefined
    })
    .setDescription(tweet.content)
    .setTimestamp(new Date(tweet.createdAt))
    .setFooter({
      text: `SOUTH TOWN TWITTER • ${tweet.id}`
    });

  if (tweet.image) {
    embed.setImage(tweet.image);
  }

  if (tweet.poll) {
    const total = tweet.poll.votes.length;

    const results = tweet.poll.options.map((option, index) => {
      const count = tweet.poll.votes.filter(
        vote => vote.option === index
      ).length;

      const percentage = total
        ? Math.round(count / total * 100)
        : 0;

      return `__**${index + 1}. ${option}**__ — ${count} (${percentage}%)`;
    }).join('\n');

    embed.addFields({
      name: '__**📊 استطلاع الرأي**__',
      value: `${results}\n\n__**إجمالي الأصوات: ${total}**__`
    });
  }

  return embed;
}

async function sendTweet(tweet) {
  const channel = await client.channels.fetch(TWITTER_CHANNEL_ID);

  if (!channel || !channel.isTextBased() || !channel.send) {
    throw new Error('روم تويتر غير موجود أو ليس رومًا نصيًا.');
  }

  const sent = await channel.send({
    embeds: [buildTweetEmbed(tweet)],
    components: [tweetButtons(tweet)]
  });

  tweet.messageId = sent.id;
  await saveTwitter();

  return sent;
}

async function refreshTweet(tweet) {
  if (!tweet.messageId) return;

  try {
    const channel = await client.channels.fetch(TWITTER_CHANNEL_ID);

    if (!channel || !channel.isTextBased()) return;

    const message = await channel.messages.fetch(tweet.messageId);

    await message.edit({
      embeds: [buildTweetEmbed(tweet)],
      components: [tweetButtons(tweet)]
    });
  } catch (error) {
    console.error('تعذر تحديث التغريدة:', error.message);
  }
}

async function addTwitterNotification(accountId, text) {
  twitterData.notifications.push({
    id: makeTwitterId(),
    accountId,
    text,
    createdAt: Date.now(),
    read: false
  });

  await saveTwitter();
}

// =====================================
// جاهزية البوت
// =====================================

client.once(Events.ClientReady, async () => {
  await loadTwitter();
  await loadAdminPoints();
  await loadIdentities();
  await loadIkeaProducts();
  await loadBankData();
  await loadBagData();
  await loadRealEstateData();

  try {
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    await rest.put(Routes.applicationCommands(client.user.id), {
      body: [
        {
          name: 'ايكيا',
          description: 'نشر منتج جديد في ساوث تاون',
          type: 1,
          options: [
            { type: 3, name: 'product_name', description: 'اسم المنتج', required: true },
            { type: 3, name: 'product_description', description: 'وصف المنتج', required: true },
            { type: 3, name: 'image_url', description: 'رابط صورة المنتج', required: true },
            { type: 3, name: 'product_price', description: 'سعر المنتج', required: true }
          ]
        },
        {
          name: 'اظافة-عقار',
          description: 'إضافة عقار جديد إلى قائمة العقارات',
          type: 1,
          options: [
            { type: 3, name: 'property_name', description: 'اسم العقار', required: true },
            {
              type: 3, name: 'property_type', description: 'نوع العقار', required: true,
              choices: [
                { name: 'شقة', value: 'apartment' },
                { name: 'منزل', value: 'house' }
              ]
            },
            { type: 3, name: 'property_description', description: 'وصف العقار', required: true },
            { type: 3, name: 'property_price', description: 'سعر العقار بالأرقام', required: true },
            { type: 3, name: 'image_url', description: 'رابط صورة العقار HTTPS', required: true }
          ]
        }
      ]
    });
    console.log('تم تسجيل أمر /ايكيا بنجاح.');
  } catch (error) {
    console.error('تعذر تسجيل أمر /ايكيا:', error);
  }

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
// أوامر الرسائل واللوحات
// =====================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  try {
    const hasAdminCommandRole =
      message.member?.roles.cache.has(ADMIN_COMMAND_ROLE_ID);

    // لوحة نقاط الإدارة
    if (message.content.trim() === '-لوحة-نقاط-اداريه') {
      const embed = makePanelEmbed(
        '__**مرحباً بك في نظام نقاط الإدارة لدى SOUTH TOWN.**__\n\n' +
        '__**من خلال القائمة أدناه يمكنك عرض رصيدك أو كشف وإدارة نقاط الإداريين حسب صلاحياتك.**__\n\n' +
        '__**استلام تذكرة: +2 نقطة**__\n' +
        '__**إقامة قيم: +5 نقاط**__',
        '__**SOUTH TOWN | نظام نقاط الإدارة**__'
      );
      await sendPanel(message.channel, {
        embeds: [embed],
        components: [adminPointsPanel()]
      });
      return;
    }

    // إعطاء أو إزالة رتبة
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
        item => item.name.toLowerCase() === roleName.toLowerCase()
      );

      if (!role) {
        await message.reply(`لم أجد رتبة باسم **${roleName}**.`);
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

        const embed = new EmbedBuilder()
          .setColor('#D60000')
          .setDescription(
            `__**تم إزالة (${role.name}) من ${targetMember} بنجاح.**__\n\n` +
            '__**مع أطيب التمنيات بالنجاح والسداد.**__'
          );

        await sendPanel(message.channel, { embeds: [embed] });
      } else {
        await targetMember.roles.add(role);

        const embed = new EmbedBuilder()
          .setColor('#D60000')
          .setDescription(
            `__**تم إعطاء (${role.name}) إلى ${targetMember} بنجاح.**__\n\n` +
            '__**مع أطيب التمنيات بالنجاح والسداد.**__'
          );

        await sendPanel(message.channel, { embeds: [embed] });
      }

      return;
    }

    // تغيير اسم العضو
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

      if (!newNickname || newNickname.length > 32) {
        await message.reply('الاسم الجديد يجب ألا يتجاوز 32 حرفًا.');
        return;
      }

      await targetMember.setNickname(newNickname);

      await message.reply(
        `تم تغيير اسم ${targetMember} إلى **${newNickname}** بنجاح.`
      );

      return;
    }

    // إيموجيات السيرفر
    if (message.content.trim() === '-ايدي-ايموجي') {
      const emojis = await message.guild.emojis.fetch();

      if (!emojis.size) {
        await message.channel.send('لا توجد إيموجيات في هذا السيرفر.');
        return;
      }

      const lines = [...emojis.values()].map(
        (emoji, index) =>
          `**${index + 1}.** ${emoji} | الاسم: \`${emoji.name}\` | ID: \`${emoji.id}\``
      );

      let current = '__**قائمة إيموجيات SOUTH TOWN**__\n\n';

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

    // لوحة التفعيل

    if (message.content.trim() === '-لوحة-الاقيام') {
      if (!hasAdminCommandRole) {
        await message.reply('ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }
      const embed = makePanelEmbed(
        '__**اختر الخيار المناسب لك من القائمة أدناه**__\n' +
        '__**Choose The Option You Want**__\n\n' +
        '__**تحديد العملية التي ترغب بالقيام بها، حيث تم توفير عدة خيارات مختلفة تساعدك على تنفيذ طلبك بكل سهولة. ويرجى التأكد من اختيار القسم الصحيح قبل المتابعة لضمان تنفيذ العملية بالشكل المطلوب.**__\n\n' +
        '__**Choose the option you want to make from the list below to select the action you wish to perform and complete your request easily and smoothly. Please make sure to select the correct option before proceeding.**__'
      );
      await sendPanel(message.channel, { embeds: [embed], components: [gamesMainMenu()] });
      return;
    }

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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(button)
        ]
      });

      return;
    }

    // لوحة الهويات
    if (message.content.trim() === '-لوحة-هويات') {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل لوحة الهُويات لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو إنشاء شخصيتك وإنتظار قبولها من قبل الإدارة، ثم تسجيل الدخول بالرحلة لإستخدام لوحات الرول بلاي.**__\n\n' +
        '__**- نتمنى لكم التوفيق والامتنان الكامل.**__'
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [identitiesMenu()]
      });
      return;
    }

    // لوحة الإسعاف والإنعاش
    if (message.content.trim() === '-لوحة-اسعاف') {
      const embed = makePanelEmbed(
        '__**Resuscitation System**__\n' +
        '__**نظام الإنعاش والإسعاف**__\n' +
        '__**Resuscitation System**__\n\n' +
        '__**- من خلال هذا النظام يمكنك اختيار طريقة الإنعاش المناسبة من بين الخيارات المتاحة أدناه حيث يتاح لك تحديد نوع الإجراء الذي ترغب في تنفيذه وفقاً للحالة المطلوبة داخل المدينة، ويرجى قراءة الخيارات والتأكد من اختيار الطريقة الصحيحة قبل المتابعة لضمان تنفيذ الطلب بالشكل المطلوب.**__\n\n' +
        '__**From this system you can select the appropriate resuscitation method from the available options below and choose the method that matches the required procedure before proceeding.**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('resuscitation_menu')
          .setPlaceholder('اختر الخدمة المطلوبة')
          .addOptions(
            {
              label: 'إنعاش',
              description: 'تأكيد إنعاش العضو',
              value: 'resuscitate',
              emoji: '❤️'
            },
            {
              label: 'تحلل',
              description: 'تأكيد التحلل',
              value: 'decompose',
              emoji: '🕊️'
            }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });
      return;
    }

    // لوحة IKEA
    if (message.content.trim() === '-لوحة-ايكيا') {
      const embed = makePanelEmbed(
        '__**نظام المتاجر**__\n' +
        '__**IKEA System**__\n\n' +
        '__**من خلال القائمة أدناه يمكنك التسوق من IKEA**__\n' +
        '__**Shop with IKEA**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('ikea_store_menu')
          .setPlaceholder('اختر المتجر')
          .addOptions({
            label: 'IKEA',
            description: 'تصفح منتجات متجر IKEA',
            value: 'ikea',
            emoji: '🛒'
          })
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });
      return;
    }

    // نظام العمل: خمس نوبات، دقيقة لكل نوبة، ومكافأة موحدة
    if (message.content.trim() === '-عمل') {
      const allowedWorkChannels = new Set([
        '1586187179150020748',
        '1586189295033516065',
        '1586189301929091143',
        '1586189306123522099',
        '1586189311617802310'
      ]);
      if (!allowedWorkChannels.has(message.channel.id)) {
        await message.reply('هذا الأمر متاح فقط في رومات الوظائف المخصصة.');
        return;
      }

      const jobRoles = [
        { name: 'سائق التكسي', roleId: '1586167897808445460' },
        { name: 'توصيل البيتزا', roleId: '1586168065006247936' },
        { name: 'صيد السمك', roleId: '1586168296481497199' },
        { name: 'تجميع الخشب', roleId: '1586168606968774768' },
        { name: 'استخراج المعادن', roleId: '1586169058091339787' }
      ];
      const member = message.member || await message.guild.members.fetch(message.author.id);
      const job = jobRoles.find(item => member.roles.cache.has(item.roleId));
      if (!job) {
        await message.reply('لازم تختار وظيفة من لوحة الوظائف أولاً حتى تقدر تبدأ العمل.');
        return;
      }
      if (activeWorkSessions.has(message.author.id)) {
        await message.reply('عندك دوام شغال بالفعل. انتظر حتى تكمل النوبات الخمس وتستلم راتبك.');
        return;
      }
      if (!bankData.users[message.author.id]) {
        await message.reply('ما عندك حساب بنكي في SOUTH Bank. أنشئ حسابك البنكي أولاً حتى تستلم راتبك.');
        return;
      }

      activeWorkSessions.set(message.author.id, true);
      let workMessage = null;
      try {
        const initialEmbed = makePanelEmbed(
          '__**عزيزي العضو، تم بدء العمل.**__\\n\\n' +
          '__**يرجى الانتظار دقيقة حتى تنتهي النوبة الحالية، ولديك 5 نوبات. بعد الانتهاء منها تستلم راتبك.**__\\n\\n' +
          '__**الوظيفة:**__ ' + job.name + '\\n' +
          '__**النوبات المنجزة:**__ 0 / 5\\n' +
          '__**الراتب بعد إكمال العمل:**__ 2,500$',
          '__**SOUTH TOWN | نظام العمل والنوبات**__'
        );
        workMessage = await sendPanel(message.channel, { embeds: [initialEmbed] });

        for (let shift = 1; shift <= 5; shift++) {
          await new Promise(resolve => setTimeout(resolve, 60 * 1000));
          const progressText = shift < 5
            ? '__**أحسنت! انتهت نوبة عمل.**__\\n\\n' +
              '__**يرجى الانتظار دقيقة حتى تنتهي النوبة التالية.**__\\n\\n' +
              '__**الوظيفة:**__ ' + job.name + '\\n' +
              '__**النوبات المنجزة:**__ ' + shift + ' / 5\\n' +
              '__**الراتب بعد إكمال العمل:**__ 2,500$'
            : '__**مبروك! أكملت جميع نوبات العمل الخمس بنجاح.**__\\n\\n' +
              '__**جاري إيداع راتبك في حسابك البنكي.**__';
          await workMessage.edit({
            embeds: [makePanelEmbed(progressText, '__**SOUTH TOWN | نظام العمل والنوبات**__')]
          });
        }

        const currentAccount = bankData.users[message.author.id];
        if (!currentAccount) {
          await workMessage.edit({ embeds: [makePanelEmbed('__**تعذر إيداع راتبك لأن حسابك البنكي غير موجود. يرجى مراجعة الإدارة.**__')] });
          return;
        }
        currentAccount.balance = (Number(currentAccount.balance) || 0) + 2500;
        bankData.transactions.push({
          userId: message.author.id,
          type: 'work_salary',
          amount: 2500,
          description: 'راتب خمس نوبات عمل - ' + job.name,
          createdAt: Date.now()
        });
        await saveBankData();
        await workMessage.edit({
          embeds: [makePanelEmbed(
            '__**عزيزي العضو، تم إنهاء العمل بنجاح!**__\\n\\n' +
            '__**عدد النوبات المنجزة:**__ 5 / 5\\n' +
            '__**الوظيفة:**__ ' + job.name + '\\n' +
            '__**الراتب المستلم:**__ 2,500$\\n' +
            '__**تم إيداع الراتب في حسابك البنكي بنجاح.**__\\n' +
            '__**رصيدك الحالي:**__ ' + currentAccount.balance.toLocaleString('en-US') + '$'
          )]
        });
      } catch (error) {
        console.error('خطأ في نظام العمل:', error);
        if (workMessage) {
          await workMessage.edit({ embeds: [makePanelEmbed('__**حدث خطأ أثناء تنفيذ نوبات العمل. يرجى التواصل مع الإدارة.**__')] }).catch(() => {});
        } else {
          await message.reply('حدث خطأ أثناء بدء العمل. حاول مرة أخرى.').catch(() => {});
        }
      } finally {
        activeWorkSessions.delete(message.author.id);
      }
      return;
    }

    if (message.content.trim() === '-ابداء') {
      if (!hasAdminCommandRole) {
        await message.reply('ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ManageChannels)) {
        await message.reply('البوت يحتاج صلاحية Manage Channels لإنشاء الأقسام والرومات.');
        return;
      }

      const jobsToCreate = [
        { key: 'pizza', display: 'Pizza', category: 'ST | Pizza' },
        { key: 'fishing', display: 'Fishing', category: 'ST | Fishing' },
        { key: 'wood', display: 'Wood', category: 'ST | Wood' },
        { key: 'mining', display: 'Mining', category: 'ST | Mining' }
      ];

      await message.reply('بدأ إنشاء أقسام ورومات الوظائف...');

      const created = [];
      const skipped = [];

      for (const job of jobsToCreate) {
        let category = message.guild.channels.cache.find(channel =>
          channel.type === ChannelType.GuildCategory &&
          channel.name.toLowerCase() === job.category.toLowerCase()
        );

        if (!category) {
          category = await message.guild.channels.create({
            name: job.category,
            type: ChannelType.GuildCategory,
            reason: 'إنشاء قسم وظيفة في SOUTH TOWN'
          });
          created.push(job.category);
        } else {
          skipped.push(job.category);
        }

        const channelNames = [
          `st║${job.key} ﹣ rules`,
          `st║${job.key}﹣location`,
          `st║${job.key}`
        ];

        for (const channelName of channelNames) {
          const exists = message.guild.channels.cache.find(channel =>
            channel.type === ChannelType.GuildText &&
            channel.parentId === category.id &&
            channel.name.toLowerCase() === channelName.toLowerCase()
          );

          if (exists) continue;

          await message.guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            parent: category.id,
            reason: 'إنشاء رومات وظيفة في SOUTH TOWN'
          });
        }
      }

      await message.channel.send(
        '__**تم تجهيز أقسام الوظائف بنجاح.**__\n' +
        '__**الوظائف التي تم تجهيزها: Pizza و Fishing و Wood و Mining.**__\n' +
        '__**قسم Taxi لم يتم لمسه لأنه مجهز مسبقاً.**__'
      );
      return;
    }

    // لوحة الوظائف
    if (message.content.trim() === '-لوحة-وظائف') {
      const embed = makePanelEmbed(
        '__**من خلال القائمة في الأسفل يمكنك اختيار الوظيفة التي تريدها.**__\n\n' +
        '__**An important note that the use of any cheating method is prohibited. If this is explored, the most severe penalties will be followed.**__',
        '__**نظام الوظائف**__\n__**Job System**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('south_jobs_menu')
          .setPlaceholder('اختر الوظيفة التي تريدها')
          .addOptions(
            { label: 'سائق تكسي', description: 'وظيفة سائق تكسي', value: 'taxi', emoji: '🚕' },
            { label: 'توصيل بيتزا', description: 'وظيفة توصيل البيتزا', value: 'pizza', emoji: '🍕' },
            { label: 'صيد سمك', description: 'وظيفة صيد سمك', value: 'fishing', emoji: '🎣' },
            { label: 'تجميع خشب', description: 'وظيفة تجميع الخشب', value: 'wood', emoji: '🪵' },
            { label: 'استخراج معادن', description: 'وظيفة استخراج المعادن', value: 'mining', emoji: '⛏️' }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });
      return;
    }

    // لوحة العقارات في الروم المخصص
    if (message.content.trim() === '-لوحة-العقار') {
      const targetChannel = await client.channels.fetch(REAL_ESTATE_CHANNEL_ID).catch(() => null);
      if (!targetChannel || !targetChannel.isTextBased() || !targetChannel.send) {
        await message.reply('تعذر العثور على روم العقارات المحدد. تأكد من آيدي الروم وصلاحية البوت.');
        return;
      }

      const embed = makePanelEmbed(
        '__**نظام الشقق والمنازل**__\n\n' +
        '__**يرجى الضغط على القائمة الموجودة في الأسفل لعرض قائمة المنازل والشقق المتاحة لديك، حيث ستظهر لك جميع الخيارات المتوفرة للسكن وبعد ظهور القائمة يجب عليك اختيار المنزل أو الشقة التي ترغب بها والتي تناسبك لإكمال العملية بكل سهولة.**__\n\n' +
        '__**❗ Please press the bottom menu to display the List of available apartments and houses. Then select the property you want to continue.**__',
        '__**🏢 | Real Estate System**__'
      );
      await sendPanel(targetChannel, {
        embeds: [embed],
        components: [availablePropertyMenu(0)]
      });
      await message.reply('تم إرسال لوحة العقارات في الروم المحدد بنجاح.');
      return;
    }

    // لوحة نظام الهاتف
    if (message.content.trim() === '-لوحة-الجوال') {
      const embed = makePanelEmbed(
        '__**من خلال هذا النظام يمكنك التحكم في العقارات وتويتر والمقرات وجهات الاتصال والبنك بكل سهولة.**__\n\n' +
        '__**اختر الخدمة التي تريد استخدامها من الخيارات أدناه.**__',
        '__**📱 | Phone System**__'
      );
      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('phone_open_real_estate').setLabel('العقارات').setEmoji('🏢').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('phone_open_contacts').setLabel('جهات الاتصال').setEmoji('👥').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('phone_open_bank').setLabel('البنك').setEmoji('🏦').setStyle(ButtonStyle.Success)
      );
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('phone_more_services')
          .setPlaceholder('اختر خدمة أخرى من الهاتف')
          .addOptions(
            { label: 'تويتر', description: 'التحكم في حساب تويتر', value: 'twitter', emoji: '📝' },
            { label: 'المقرات', description: 'خدمات المقرات', value: 'headquarters', emoji: '🏠' },
            { label: 'مخالفاتي', description: 'عرض المخالفات', value: 'violations', emoji: '⚠️' }
          )
      );
      await sendPanel(message.channel, { embeds: [embed], components: [buttons, menu] });
      return;
    }

    // لوحة SOUTH Bank
    if (message.content.trim() === '-لوحة-بنك') {
      const embed = makePanelEmbed(
        '__**أهلاً بك عزيزي العضو في ساوث بنك يمكنك اختيار الإجراءات المطلوبه من خلال القائمة في الاسفل**__\n\n' +
        '__**مع أطيب التحيات لكم.**__',
        '__**SOUTH Bank**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('south_bank_menu')
          .setPlaceholder('اختر الخدمة البنكية المطلوبة')
          .addOptions(
            {
              label: 'إنشاء حساب',
              description: 'إنشاء حساب بنكي جديد',
              value: 'create_bank_account',
              emoji: '🏦'
            },
            {
              label: 'كشف الحساب',
              description: 'عرض كشف حسابك البنكي',
              value: 'bank_statement',
              emoji: '📄'
            },
            {
              label: 'تحويل مال',
              description: 'تحويل الأموال إلى عضو آخر',
              value: 'bank_transfer',
              emoji: '💸'
            }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });

      return;
    }

    // إضافة غرض للحقيبة من قبل الإدارة
    if (message.content.startsWith('-إضافة-غرض')) {
      const canManageItems = message.member?.roles?.cache?.has(ADMIN_POINTS_ROLE_ID) || message.member?.roles?.cache?.has(ITEM_ROLE_ID);
      if (!canManageItems) {
        await message.reply('ما عندك صلاحية إضافة أغراض للحقيبة.');
        return;
      }
      const parts = message.content.split('|').map(value => value.trim());
      const target = message.mentions.users.first();
      const name = parts[1] || '';
      const quantity = Number(parts[2]);
      const imageUrl = parts[3] || '';
      if (!target || target.bot || !name || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000) {
        await message.reply('الاستخدام: -إضافة-غرض @العضو | اسم الغرض | الكمية | رابط الصورة (اختياري)');
        return;
      }
      if (imageUrl) {
        try {
          const parsed = new URL(imageUrl);
          if (parsed.protocol !== 'https:') throw new Error('invalid protocol');
        } catch {
          await message.reply('رابط الصورة غير صحيح. استخدم رابط HTTPS أو اتركه فارغاً.');
          return;
        }
      }
      const item = { id: crypto.randomUUID(), name: name.slice(0, 80), imageUrl, price: 'إضافة إدارية' };
      addBagItem(target.id, item, quantity);
      await saveBagData();
      await message.reply(`تمت إضافة **${quantity} × ${item.name}** إلى حقيبة <@${target.id}> بنجاح.`);
      return;
    }

    // لوحة الحقيبة
    if (['-لوحة-الحقيبة', '-لوحة-الحقيقة'].includes(message.content.trim())) {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل لوحة الحَقيبة لدى ساوث تاون.**__\n\n' +
        '__**- مِن هُنا تقدر تعرض أغراضك وتعطيها لأي شخص وتستخدم العناصر الي معك.**__'
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [bagMenu()]
      });
      return;
    }

    // لوحة التكتات
    if (message.content === '-لوحة-التكتات') {
      const embed = makePanelEmbed(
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
        '__**❤️ - تسعى إدارة السيرفر لخدمة جميع اللاعبين وتتمنى لكم التوفيق.**__',
        "__**ST's Tickets**__"
      );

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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ]
      });

      return;
    }

    // لوحة المتجر
    if (message.content === '-لوحة-المتجر') {
      for (const [key, membership] of Object.entries(STORE_MEMBERSHIPS)) {
        await sendPanel(message.channel, {
          embeds: [createMembershipEmbed(membership)],
          components: [createMembershipButton(key, membership)]
        });
      }

      return;
    }

    // قوانين المتجر
    if (message.content === '-لوحة-قوانين-المتجر') {
      const embed = makePanelEmbed(
        '__**قوانين وسياسة المتجر**__\n\n' +
        '__**1 - يُمنع استرجاع المبلغ بعد الشراء، إلا في الحالات التي تستوجب الاسترداد وفق الأنظمة المعمول بها.**__\n\n' +
        '__**2 - يرجى التأكد من المنتج والرتبة أو الميزة قبل الشراء.**__\n\n' +
        '__**3 - يُمنع استغلال المتجر أو التحايل على الدفع.**__\n\n' +
        '__**4 - المتجر لا يتحمل مسؤولية شراء منتج بالخطأ، مع مراعاة الحقوق النظامية.**__\n\n' +
        '__**5 - في حال وجود مشكلة بالمنتج أو عدم استلامه، يرجى فتح تذكرة.**__\n\n' +
        '__**6 - يُمنع طلب التعويض أو الاسترداد دون سبب واضح ومثبت.**__\n\n' +
        '__**7 - يجب الالتزام بقوانين السيرفر، والشراء لا يعفي من العقوبات.**__\n\n' +
        '__**8 - يحق للإدارة اتخاذ الإجراءات المناسبة عند إساءة استخدام المتجر.**__\n\n' +
        '__**ملاحظة: موافقتك على الشراء تعني موافقتك على سياسة المتجر، دون الإخلال بحقوقك النظامية.**__',
        '__**SOUTH TOWN | Store Rules**__'
      );

      await sendPanel(message.channel, {
        content: '@everyone',
        embeds: [embed],
        allowedMentions: { parse: ['everyone'] }
      });

      return;
    }

    // لوحة الفاوندرية
    if (message.content === '-لوحة-الفاوندرية') {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذاكر طلب الفاوندرية لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طلبك بالتفصيل وإنتظار الرد، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ]
      });

      return;
    }

    // لوحة تويتر - مع الصورة المعتمدة
    if (message.content === '-لوحة-تويتر') {
      const embed = new EmbedBuilder()
        .setColor('#1DA1F2')
        .setTitle('__**SOUTH TOWN | Twitter**__')
        .setDescription(
          '__**مرحباً بك في تويتر ساوث تاون.**__\n\n' +
          '__**من هنا تقدر تنشئ حسابك وتشارك تغريداتك وتتفاعل مع بقية الأعضاء.**__\n\n' +
          '__**الخدمات المتاحة:**__\n' +
          '__**📝 إنشاء حساب**__\n' +
          '__**✍️ نشر التغريدات**__\n' +
          '__**❤️ الإعجاب والردود**__\n' +
          '__**📊 استطلاعات الرأي**__\n' +
          '__**🔎 البحث والاستكشاف**__\n' +
          '__**🔔 الإشعارات**__\n\n' +
          '__**اختر الخدمة من القائمة بالأسفل.**__'
        )
        .setFooter({ text: 'SOUTH TOWN TWITTER' });

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [twitterMenu()]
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

// =====================================
// التفاعلات والأزرار والقوائم
// =====================================

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_jobs_menu') {
      const jobs = {
        taxi: { name: 'سائق تكسي', description: 'وظيفة سائق تكسي', roleId: '1586167897808445460' },
        pizza: { name: 'توصيل بيتزا', description: 'وظيفة توصيل البيتزا', roleId: '1586168065006247936' },
        fishing: { name: 'صيد سمك', description: 'وظيفة صيد سمك', roleId: '1586168296481497199' },
        wood: { name: 'تجميع خشب', description: 'وظيفة تجميع الخشب', roleId: '1586168606968774768' },
        mining: { name: 'استخراج معادن', description: 'وظيفة استخراج المعادن', roleId: '1586169058091339787' }
      };
      const selectedJob = jobs[interaction.values[0]];
      if (!selectedJob) {
        await safeReply(interaction, 'الخيار المحدد غير صحيح.');
        return;
      }

      const member = await getMember(interaction);
      if (!member || !member.roles?.add || !member.roles?.remove) {
        await safeReply(interaction, 'تعذر الوصول إلى رتبك. حاول مرة أخرى.');
        return;
      }

      const allJobRoleIds = Object.values(jobs).map(job => job.roleId);
      const rolesToRemove = allJobRoleIds.filter(roleId =>
        roleId !== selectedJob.roleId && member.roles.cache.has(roleId)
      );

      try {
        if (rolesToRemove.length) await member.roles.remove(rolesToRemove, 'تغيير وظيفة العضو في SOUTH TOWN');
        if (!member.roles.cache.has(selectedJob.roleId)) {
          await member.roles.add(selectedJob.roleId, 'اختيار وظيفة في SOUTH TOWN');
        }
      } catch (error) {
        console.error('تعذر تحديث رتبة الوظيفة:', error);
        await safeReply(interaction, 'ما قدرت أغيّر رتبتك. تأكد أن رتبة البوت أعلى من رتب الوظائف ولديه صلاحية Manage Roles.');
        return;
      }

      await interaction.reply({
        embeds: [makePanelEmbed(
          '__**تم تعيينك في وظيفة ' + selectedJob.name + ' بنجاح!**__\n' +
          '__**تم استبدال أي رتبة وظيفية سابقة برتبتك الجديدة.**__',
          '__**Job System | تم اختيار الوظيفة**__'
        )],
        ephemeral: true
      });
      return;
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'اظافة-عقار') {
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const name = interaction.options.getString('property_name', true).trim();
      const type = interaction.options.getString('property_type', true);
      const description = interaction.options.getString('property_description', true).trim();
      const priceText = interaction.options.getString('property_price', true).trim();
      const imageUrl = interaction.options.getString('image_url', true).trim();
      const price = parseRealEstatePrice(priceText);

      let parsedUrl;
      try { parsedUrl = new URL(imageUrl); } catch {
        await safeReply(interaction, 'رابط صورة العقار غير صحيح.');
        return;
      }
      if (parsedUrl.protocol !== 'https:') {
        await safeReply(interaction, 'رابط صورة العقار يجب أن يبدأ بـ https://');
        return;
      }
      if (!name || !description || !['apartment', 'house'].includes(type) || !Number.isSafeInteger(price)) {
        await safeReply(interaction, 'تأكد من إدخال اسم ووصف صحيحين، وسعر صحيح بالأرقام فقط أكبر من صفر.');
        return;
      }

      const property = {
        id: crypto.randomUUID(),
        name: name.slice(0, 100),
        type,
        description: description.slice(0, 3500),
        price,
        imageUrl,
        ownerId: null,
        addedBy: interaction.user.id,
        addedAt: Date.now(),
        purchasedAt: null
      };
      realEstateData.properties.push(property);
      await saveRealEstateData();

      let panelUpdated = false;
      try {
        await refreshRealEstatePanel();
        panelUpdated = true;
      } catch (panelError) {
        console.error('تعذر تحديث قائمة العقارات تلقائياً:', panelError);
      }

      await safeReply(interaction,
        `تمت إضافة العقار **${property.name}** بنجاح إلى نظام العقارات.\nالنوع: **${type === 'house' ? 'منزل' : 'شقة'}**\nالسعر: **${price.toLocaleString('en-US')}**\n${panelUpdated ? 'وتم تحديث قائمة العقارات في الروم تلقائياً.' : 'أُضيف العقار، لكن تعذر تحديث اللوحة. أعد إرسال -لوحة-العقار بعد التأكد من صلاحيات البوت.'}`
      );
      return;
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'ايكيا') {
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const productName = interaction.options.getString('product_name', true).trim();
      const productDescription = interaction.options.getString('product_description', true).trim();
      const imageUrl = interaction.options.getString('image_url', true).trim();
      const productPrice = interaction.options.getString('product_price', true).trim();

      let parsedImageUrl;
      try {
        parsedImageUrl = new URL(imageUrl);
      } catch {
        await safeReply(interaction, 'رابط الصورة غير صحيح.');
        return;
      }

      if (parsedImageUrl.protocol !== 'https:') {
        await safeReply(interaction, 'رابط الصورة يجب أن يبدأ بـ https://');
        return;
      }

      if (!productName || !productDescription || !productPrice) {
        await safeReply(interaction, 'يرجى تعبئة اسم المنتج ووصفه وسعره.');
        return;
      }

      const product = {
        id: crypto.randomUUID(),
        name: productName.slice(0, 100),
        description: productDescription.slice(0, 4000),
        imageUrl,
        price: productPrice.slice(0, 100),
        addedBy: interaction.user.id,
        addedAt: Date.now()
      };

      ikeaProducts.push(product);
      await saveIkeaProducts();

      await safeReply(interaction, `تمت إضافة المنتج **${product.name}** إلى قائمة متجر IKEA بنجاح.\nالسعر: **${product.price}**`);
      return;
    }
    // فتح خدمات الهاتف
    if (interaction.isButton() && interaction.customId === 'phone_open_real_estate') {
      const embed = makePanelEmbed(
        '__**مرحباً بك في نظام العقارات. يمكنك استعراض العقارات المتاحة أو مشاهدة ممتلكاتك المسجلة باسمك.**__',
        '__**🏢 | Real Estate System**__'
      );
      await interaction.reply({ embeds: [embed], components: [realEstateMenu()], ephemeral: true });
      return;
    }

    if (interaction.isButton() && interaction.customId === 'phone_open_bank') {
      const embed = makePanelEmbed(
        '__**أهلاً بك في SOUTH Bank، اختر الخدمة البنكية المطلوبة من القائمة أدناه.**__',
        '__**SOUTH Bank**__'
      );
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('south_bank_menu').setPlaceholder('اختر الخدمة البنكية المطلوبة').addOptions(
          { label: 'إنشاء حساب', description: 'إنشاء حساب بنكي جديد', value: 'create_bank_account', emoji: '🏦' },
          { label: 'كشف الحساب', description: 'عرض كشف حسابك البنكي', value: 'bank_statement', emoji: '📄' },
          { label: 'تحويل مال', description: 'تحويل الأموال إلى عضو آخر', value: 'bank_transfer', emoji: '💸' }
        )
      );
      await interaction.reply({ embeds: [embed], components: [menu], ephemeral: true });
      return;
    }

    if (interaction.isButton() && interaction.customId === 'phone_open_contacts') {
      await safeReply(interaction, 'خدمة جهات الاتصال ستُفعّل ضمن تحديثات نظام الهاتف القادمة.');
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'phone_more_services') {
      const selected = interaction.values[0];
      if (selected === 'twitter') {
        const embed = new EmbedBuilder().setColor('#1DA1F2').setTitle('SOUTH TOWN | Twitter')
          .setDescription('__**اختر خدمة تويتر من القائمة أدناه.**__');
        await interaction.reply({ embeds: [embed], components: [twitterMenu()], ephemeral: true });
        return;
      }
      const labels = { headquarters: 'المقرات', violations: 'المخالفات' };
      await safeReply(interaction, `خدمة **${labels[selected] || 'الهاتف'}** ستُفعّل ضمن تحديثات نظام الهاتف القادمة.`);
      return;
    }

    // قائمة العقارات: استعراض المتاح أو عرض الممتلكات
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_real_estate_menu') {
      const selected = interaction.values[0];
      if (selected === 'browse') {
        const available = realEstateData.properties.filter(property => !property.ownerId);
        const embed = makePanelEmbed(
          available.length
            ? `__**العقارات المتاحة حالياً: ${available.length}**__\nاختر العقار الذي ترغب بشرائه من القائمة أدناه.`
            : '__**لا توجد عقارات متاحة للبيع حالياً.**__',
          '__**قائمة العقارات المتاحة**__'
        );
        const row = availablePropertyMenu(0);
        await interaction.reply({ embeds: [embed], components: row ? [row] : [], ephemeral: true });
        return;
      }
      if (selected === 'owned') {
        const owned = realEstateData.properties.filter(property => property.ownerId === interaction.user.id);
        const description = owned.length
          ? owned.map((property, index) => `__**${index + 1}. ${property.name} — ${property.price.toLocaleString('en-US')}**__`).join('\n')
          : '__**لا توجد عقارات مسجلة باسمك حتى الآن.**__';
        await interaction.reply({ embeds: [makePanelEmbed(description, '__**ممتلكاتي العقارية**__')], ephemeral: true });
        return;
      }
    }

    // اختيار عقار لعرض تفاصيله قبل الشراء
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_real_estate_pick') {
      if (interaction.values[0] === 'no_properties') {
        await safeReply(interaction, 'لا توجد عقارات متاحة حالياً. تابعنا بعد إضافة العقارات من أمر /اظافة-عقار.');
        return;
      }
      const property = realEstateData.properties.find(item => item.id === interaction.values[0] && !item.ownerId);
      if (!property) {
        await safeReply(interaction, 'هذا العقار لم يعد متاحاً للبيع.');
        return;
      }
      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle(property.name)
        .setDescription(
          `${property.description}\n\n**النوع: ${property.type === 'house' ? 'منزل' : 'شقة'}**\n**السعر: ${Number(property.price).toLocaleString('en-US')}**`
        )
        .setImage(property.imageUrl)
        .setFooter({ text: 'SOUTH TOWN | Real Estate' });
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`south_property_buy_${property.id}`)
          .setLabel('تأكيد الشراء').setEmoji('🏠').setStyle(ButtonStyle.Success)
      );
      await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
      return;
    }

    // شراء العقار: خصم المبلغ وتسجيل الملكية وكشف الحساب
    if (interaction.isButton() && interaction.customId.startsWith('south_property_buy_')) {
      const propertyId = interaction.customId.slice('south_property_buy_'.length);
      const property = realEstateData.properties.find(item => item.id === propertyId);
      if (!property || property.ownerId) {
        await safeReply(interaction, 'عذراً، هذا العقار تم بيعه مسبقاً ولم يعد متاحاً.');
        return;
      }
      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب في SOUTH Bank. أنشئ حساباً بنكياً أولاً حتى تتمكن من شراء العقار.');
        return;
      }
      const price = parseRealEstatePrice(property.price);
      if (!Number.isSafeInteger(price)) {
        await safeReply(interaction, 'سعر العقار غير صالح. يرجى إبلاغ الإدارة.');
        return;
      }
      const balance = Number(account.balance) || 0;
      if (balance < price) {
        await safeReply(interaction, `رصيدك غير كافٍ لشراء هذا العقار.\nالسعر: **${price.toLocaleString('en-US')}**\nرصيدك الحالي: **${balance.toLocaleString('en-US')}**`);
        return;
      }

      account.balance = balance - price;
      property.ownerId = interaction.user.id;
      property.purchasedAt = Date.now();
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'real_estate_purchase',
        amount: price,
        description: `شراء عقار: ${property.name}`,
        propertyId: property.id,
        createdAt: Date.now()
      });
      await saveBankData();
      await saveRealEstateData();

      const receipt = makePanelEmbed(
        `__**تم شراء العقار وتسجيله باسمك بنجاح!**__\n\n__**العقار:**__ ${property.name}\n__**المبلغ المدفوع:**__ ${price.toLocaleString('en-US')}\n__**رقم الآيبان:**__ ${String(account.iban || 'غير متوفر')}\n\n━━━━━━━━━━━━━━━━\n\n__**${property.name}**__\n__**النوع:**__ ${property.type === 'house' ? 'منزل' : 'شقة'}\n__**السعر:**__ ${price.toLocaleString('en-US')}`,
        '__**إيصال شراء عقار**__'
      );
      await interaction.update({ embeds: [receipt], components: [] });
      return;
    }

    // SOUTH Bank: اختيار الخدمة البنكية
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_bank_menu') {
      const selected = interaction.values[0];

      if (selected === 'create_bank_account') {
        if (bankData.users[interaction.user.id]) {
          await safeReply(interaction, 'لديك حساب بنكي مسجل بالفعل.');
          return;
        }

        const modal = new ModalBuilder()
          .setCustomId('south_bank_create_account_modal')
          .setTitle('إنشاء حساب بنكي');
        const nameInput = new TextInputBuilder()
          .setCustomId('account_name')
          .setLabel('اسم الحساب')
          .setPlaceholder('اكتب اسم الحساب')
          .setStyle(TextInputStyle.Short)
          .setMinLength(2)
          .setMaxLength(32)
          .setRequired(true);
        const passwordInput = new TextInputBuilder()
          .setCustomId('account_password')
          .setLabel('كلمة سر الحساب (4 أرقام)')
          .setPlaceholder('مثال: 1234')
          .setStyle(TextInputStyle.Short)
          .setMinLength(4)
          .setMaxLength(4)
          .setRequired(true);
        modal.addComponents(
          new ActionRowBuilder().addComponents(nameInput),
          new ActionRowBuilder().addComponents(passwordInput)
        );
        await interaction.showModal(modal);
        return;
      }

      if (selected === 'bank_statement') {
        const account = bankData.users[interaction.user.id];
        if (!account) {
          await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
          return;
        }
        const embed = makePanelEmbed(
          '__**عزيزي العضو أهلاً بك في قائمة كشف الحساب، يمكنك اختيار ما تريد في القائمة في الأسفل.**__'
        );
        const menu = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId('south_bank_statement_menu')
            .setPlaceholder('اختر الخدمة المطلوبة')
            .addOptions(
              { label: 'الرصيد', description: 'عرض رصيد حسابك البنكي', value: 'show_bank_balance', emoji: '💰' },
              { label: 'كشف حساب', description: 'عرض آخر الحركات المالية في حسابك', value: 'show_bank_transactions', emoji: '📄' }
            )
        );
        await interaction.reply({ embeds: [embed], components: [menu], ephemeral: true });
        return;
      }

      if (selected === 'bank_transfer') {
        const senderAccount = bankData.users[interaction.user.id];
        if (!senderAccount) {
          await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
          return;
        }
        const modal = new ModalBuilder()
          .setCustomId('south_bank_transfer_modal')
          .setTitle('تحويل مال');
        const ibanInput = new TextInputBuilder()
          .setCustomId('target_iban')
          .setLabel('رقم الآيبان الخاص بالمستلم')
          .setPlaceholder('أدخل رقم الآيبان المكون من 10 خانات')
          .setStyle(TextInputStyle.Short)
          .setMinLength(10)
          .setMaxLength(10)
          .setRequired(true);
        const amountInput = new TextInputBuilder()
          .setCustomId('transfer_amount')
          .setLabel('المبلغ المراد تحويله')
          .setPlaceholder('أدخل المبلغ بالأرقام')
          .setStyle(TextInputStyle.Short)
          .setMinLength(1)
          .setMaxLength(12)
          .setRequired(true);
        modal.addComponents(
          new ActionRowBuilder().addComponents(ibanInput),
          new ActionRowBuilder().addComponents(amountInput)
        );
        await interaction.showModal(modal);
        return;
      }
    }

    // SOUTH Bank: خيارات كشف الحساب
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_bank_statement_menu') {
      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
        return;
      }
      const selected = interaction.values[0];
      if (selected === 'show_bank_balance') {
        const accountName = String(account.accountName || '');
        const balanceEmbed = makePanelEmbed(
          '__**كشف رصيد الحساب البنكي**__\n\n' +
          '__**اسم الحساب: ' + accountName + '**__\n' +
          '__**رقم الآيبان: ' + String(account.iban || 'غير متوفر') + '**__\n' +
          '__**الرصيد الحالي: ' + (Number(account.balance) || 0).toLocaleString('en-US') + '**__'
        );
        await interaction.reply({ embeds: [balanceEmbed], ephemeral: true });
        return;
      }
      if (selected === 'show_bank_transactions') {
        const transactions = bankData.transactions
          .filter(transaction => transaction.userId === interaction.user.id)
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 10);
        const transactionLines = transactions.length
          ? transactions.map((transaction, index) => {
              const type = transaction.type === 'initial_deposit' ? 'إيداع افتتاحي'
                : transaction.type === 'transfer_in' ? 'حوالة واردة'
                : transaction.type === 'transfer_out' ? 'حوالة صادرة'
                : String(transaction.description || 'عملية بنكية');
              const amount = Number(transaction.amount) || 0;
              const date = new Date(transaction.createdAt).toLocaleString('ar-KW');
              return '__**' + (index + 1) + '- ' + type + ' | ' + amount.toLocaleString('en-US') + ' | ' + date + '**__';
            }).join('\n')
          : '__**لا توجد عمليات بنكية مسجلة حتى الآن.**__';
        const statementEmbed = makePanelEmbed(
          '__**كشف حسابك البنكي (آخر 10 عمليات)**__\n\n' +
          '__**رقم الآيبان: ' + String(account.iban || 'غير متوفر') + '**__\n\n' +
          transactionLines + '\n\n' +
          '__**الرصيد الحالي: ' + (Number(account.balance) || 0).toLocaleString('en-US') + '**__'
        );
        await interaction.reply({ embeds: [statementEmbed], ephemeral: true });
        return;
      }
    }
    // SOUTH Bank: تنفيذ التحويل بين الحسابات باستخدام الآيبان
    if (interaction.isModalSubmit() && interaction.customId === 'south_bank_transfer_modal') {
      const senderId = interaction.user.id;
      const senderAccount = bankData.users[senderId];
      if (!senderAccount) {
        await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
        return;
      }

      const targetIban = interaction.fields.getTextInputValue('target_iban').trim().toUpperCase();
      const amountText = interaction.fields.getTextInputValue('transfer_amount').trim();
      if (!/^[A-Z0-9]{10}$/.test(targetIban)) {
        await safeReply(interaction, 'رقم الآيبان يجب أن يتكون من 10 خانات من الحروف الإنجليزية والأرقام.');
        return;
      }
      if (!/^\d+$/.test(amountText)) {
        await safeReply(interaction, 'المبلغ يجب أن يكون أرقاماً صحيحة فقط وبدون كسور.');
        return;
      }

      const amount = Number(amountText);
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        await safeReply(interaction, 'أدخل مبلغاً صحيحاً أكبر من صفر.');
        return;
      }

      const recipientEntry = Object.entries(bankData.users).find(
        ([userId, account]) => userId !== senderId && account?.iban === targetIban
      );
      if (!recipientEntry) {
        await safeReply(interaction, 'لم يتم العثور على حساب بهذا الآيبان. تأكد من الرقم وحاول مرة أخرى.');
        return;
      }

      const [recipientId, recipientAccount] = recipientEntry;
      const senderBalance = Number(senderAccount.balance) || 0;
      if (amount > senderBalance) {
        await safeReply(interaction, 'رصيدك غير كافٍ لإتمام التحويل. رصيدك الحالي: ' + senderBalance.toLocaleString('en-US'));
        return;
      }

      const now = Date.now();
      senderAccount.balance = senderBalance - amount;
      recipientAccount.balance = (Number(recipientAccount.balance) || 0) + amount;
      bankData.transactions.push(
        {
          userId: senderId,
          type: 'transfer_out',
          amount,
          description: 'حوالة صادرة إلى ' + String(recipientAccount.accountName || 'حساب بنكي'),
          counterpartyIban: targetIban,
          createdAt: now
        },
        {
          userId: recipientId,
          type: 'transfer_in',
          amount,
          description: 'حوالة واردة من ' + String(senderAccount.accountName || 'حساب بنكي'),
          counterpartyIban: String(senderAccount.iban || ''),
          createdAt: now
        }
      );
      await saveBankData();

      const transferEmbed = makePanelEmbed(
        '__**تم تحويل المال بنجاح!**__\n\n' +
        '__**المبلغ المحول: ' + amount.toLocaleString('en-US') + '**__\n' +
        '__**إلى الآيبان: ' + targetIban + '**__\n' +
        '__**اسم المستلم: ' + String(recipientAccount.accountName || 'غير معروف') + '**__\n' +
        '__**رصيدك المتبقي: ' + senderAccount.balance.toLocaleString('en-US') + '**__'
      );
      await interaction.reply({ embeds: [transferEmbed], ephemeral: true });
      return;
    }

    // SOUTH Bank: حفظ الحساب وإيداع الرصيد الافتتاحي
    if (interaction.isModalSubmit() && interaction.customId === 'south_bank_create_account_modal') {
      if (bankData.users[interaction.user.id]) {
        await safeReply(interaction, 'لديك حساب بنكي مسجل بالفعل.');
        return;
      }
      const accountName = interaction.fields.getTextInputValue('account_name').trim();
      const password = interaction.fields.getTextInputValue('account_password').trim();
      if (accountName.length < 2 || accountName.length > 32) {
        await safeReply(interaction, 'اسم الحساب يجب أن يكون من خانتين إلى 32 خانة.');
        return;
      }
      if (!/^\d{4}$/.test(password)) {
        await safeReply(interaction, 'كلمة السر يجب أن تتكون من 4 أرقام فقط.');
        return;
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const now = Date.now();
      const usedIbans = new Set(
        Object.values(bankData.users).map(account => account?.iban).filter(Boolean)
      );
      const iban = generateUniqueBankIban(usedIbans);
      bankData.users[interaction.user.id] = {
        accountName,
        iban,
        passwordSalt: salt,
        passwordHash: bankPasswordHash(password, salt),
        balance: 5000,
        createdAt: now
      };
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'initial_deposit',
        amount: 5000,
        description: 'إيداع افتتاحي عند إنشاء الحساب',
        createdAt: now
      });
      await saveBankData();
      const safeName = accountName.replace(/[\`*_{}\[\]()#+\-.!|>~]/g, '');
      const successEmbed = makePanelEmbed(
        '__**تم إنشاء حسابك البنكي بنجاح!**__\n\n' +
        '__**تم إيداع مبلغ 5000 في حسابك.**__\n\n' +
        '__**اسم الحساب: ' + safeName + '**__\n' +
        '__**رقم الآيبان: ' + iban + '**__\n' +
        '__**رصيدك الحالي: 5000**__'
      );
      await interaction.reply({ embeds: [successEmbed], ephemeral: true });
      return;
    }
    // لوحة الإسعاف: الردود الخاصة بالعضو
    if (interaction.isStringSelectMenu() && interaction.customId === 'resuscitation_menu') {
      const selected = interaction.values[0];

      if (selected === 'resuscitate') {
        const embed = makePanelEmbed(
          '__**عزيزي العضو، تم إنعاشك بنجاح، الحمدلله على سلامتك.**__\n\n' +
          '__**نتمنى لكم الصحة.**__'
        );

        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }

      if (selected === 'decompose') {
        bagData.users[interaction.user.id] = {};
        await saveBagData();
        const embed = makePanelEmbed(
          '__**عزيزي العضو، لقد تم تحللك بنجاح.**__\n\n' +
          '__**تمت إزالة جميع أغراض حقيبتك.**__\n\n' +
          '__**نتمنى لكم الصحة.**__'
        );
        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }
    }

    // نظام الحقيبة: عرض الأغراض داخل الخانات في صورة الحقيبة
    if (interaction.isStringSelectMenu() && interaction.customId === 'bag_menu') {
      const selected = interaction.values[0], items = getBagItems(interaction.user.id);
      if (selected === 'show_items') {
        const image = await renderBagImage(interaction.user.id);
        await interaction.reply({ content: items.length ? '__**هذه محتويات حقيبتك الحالية.**__' : '__**حقيبتك فارغة حالياً.**__',
          files: [new AttachmentBuilder(image, { name: 'south-town-bag.png' })], ephemeral: true });
        return;
      }
      if (!items.length) { await safeReply(interaction, 'حقيبتك فارغة، لا توجد أغراض لتنفيذ هذا الإجراء.'); return; }
      if (selected === 'use_item') {
        await interaction.reply({ content: '__**اختر العنصر الذي تريد استخدامه. سيتم خصم قطعة واحدة من الكمية.**__',
          components: [bagItemPicker('bag_use_pick', 'اختر العنصر للاستخدام', items)], ephemeral: true });
        return;
      }
      if (selected === 'give_item') {
        await interaction.reply({ content: '__**اختر العضو الذي تريد إعطاءه غرضاً من حقيبتك.**__',
          components: [new ActionRowBuilder().addComponents(new UserSelectMenuBuilder().setCustomId('bag_give_target').setPlaceholder('اختر العضو').setMinValues(1).setMaxValues(1))], ephemeral: true });
        return;
      }
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'bag_give_target') {
      const targetId = interaction.values[0];
      if (targetId === interaction.user.id) { await safeReply(interaction, 'لا يمكنك إعطاء غرض لنفسك.'); return; }
      const items = getBagItems(interaction.user.id);
      if (!items.length) { await safeReply(interaction, 'لم تعد لديك أغراض في الحقيبة.'); return; }
      await interaction.reply({ content: '__**اختر الغرض الذي تريد إعطاءه للعضو المحدد.**__',
        components: [bagItemPicker(`bag_give_pick_${targetId}`, 'اختر الغرض', items)], ephemeral: true });
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('bag_give_pick_')) {
      const targetId = interaction.customId.slice('bag_give_pick_'.length), productId = interaction.values[0];
      const item = bagData.users[interaction.user.id]?.[productId];
      if (!item || Number(item.quantity) < 1) { await safeReply(interaction, 'هذا الغرض لم يعد متوفراً في حقيبتك.'); return; }
      const modal = new ModalBuilder().setCustomId(`bag_give_amount_${targetId}_${productId}`).setTitle('تحديد كمية الغرض');
      const input = new TextInputBuilder().setCustomId('quantity').setLabel('الكمية المراد إعطاؤها').setPlaceholder('أدخل عدداً صحيحاً').setStyle(TextInputStyle.Short).setMinLength(1).setMaxLength(5).setRequired(true);
      modal.addComponents(new ActionRowBuilder().addComponents(input));
      await interaction.showModal(modal);
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'bag_use_pick') {
      const productId = interaction.values[0], item = bagData.users[interaction.user.id]?.[productId];
      if (!item || Number(item.quantity) < 1) { await safeReply(interaction, 'هذا العنصر لم يعد متوفراً في حقيبتك.'); return; }
      const name = item.name;
      item.quantity -= 1;
      const remaining = item.quantity;
      if (remaining <= 0) delete bagData.users[interaction.user.id][productId];
      await saveBagData();
      await safeReply(interaction, `تم استخدام **${name}** بنجاح. المتبقي: **${Math.max(0, remaining)}**`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('bag_give_amount_')) {
      const match = interaction.customId.match(/^bag_give_amount_(\d+)_(.+)$/);
      if (!match) { await safeReply(interaction, 'تعذر تحديد بيانات عملية الإعطاء.'); return; }
      const [, targetId, productId] = match, quantityText = interaction.fields.getTextInputValue('quantity').trim();
      if (!/^\d+$/.test(quantityText) || !Number.isSafeInteger(Number(quantityText)) || Number(quantityText) < 1) {
        await safeReply(interaction, 'أدخل كمية صحيحة أكبر من صفر.'); return;
      }
      const quantity = Number(quantityText), source = bagData.users[interaction.user.id]?.[productId];
      if (!source || Number(source.quantity) < quantity) { await safeReply(interaction, 'الكمية المطلوبة غير متوفرة في حقيبتك.'); return; }
      const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!targetMember || targetMember.user.bot) { await safeReply(interaction, 'لم يتم العثور على العضو المستلم.'); return; }
      const itemName = source.name;
      addBagItem(targetId, source, quantity);
      source.quantity -= quantity;
      if (source.quantity <= 0) delete bagData.users[interaction.user.id][productId];
      await saveBagData();
      await safeReply(interaction, `تم إعطاء **${quantity} × ${itemName}** إلى **${targetMember.user.username}** بنجاح.`);
      return;
    }

    // متجر IKEA: فتح قائمة المنتجات
    if (interaction.isStringSelectMenu() && interaction.customId === 'ikea_store_menu') {
      if (interaction.values[0] !== 'ikea') return;
      await interaction.reply({ ...ikeaProductMenu(0), ephemeral: true });
      return;
    }

    // متجر IKEA: اختيار منتج وعرض تفاصيله
    if (interaction.isStringSelectMenu() && interaction.customId === 'ikea_product_pick') {
      const product = ikeaProducts.find(item => item.id === interaction.values[0]);
      if (!product) {
        await safeReply(interaction, 'هذا المنتج لم يعد موجوداً في المتجر.');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle(product.name)
        .setDescription(`${product.description}\n\n**السعر: ${product.price}**`)
        .setImage(product.imageUrl)
        .setFooter({ text: '© SOUTH TOWN | IKEA' });

      const buyButton = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`ikea_buy_${product.id}`)
          .setLabel('شراء')
          .setEmoji('🛒')
          .setStyle(ButtonStyle.Success)
      );
      await interaction.reply({ embeds: [embed], components: [buyButton], ephemeral: true });
      return;
    }

    // متجر IKEA: شراء المنتج وإضافته إلى حقيبة العضو
    if (interaction.isButton() && interaction.customId.startsWith('ikea_buy_')) {
      const productId = interaction.customId.slice('ikea_buy_'.length);
      const product = ikeaProducts.find(item => item.id === productId);
      if (!product) {
        await safeReply(interaction, 'هذا المنتج لم يعد موجوداً في متجر IKEA.');
        return;
      }

      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب في SOUTH Bank. أنشئ حساباً بنكياً أولاً حتى تتمكن من الشراء.');
        return;
      }

      const priceText = String(product.price || '').replace(/,/g, '').trim();
      const priceMatch = priceText.match(/^(\d+(?:\.\d+)?)\s*/);
      const price = priceMatch ? Number(priceMatch[1]) : NaN;
      if (!Number.isSafeInteger(price) || price <= 0) {
        await safeReply(interaction, 'سعر هذا المنتج غير صالح للشراء. يرجى إبلاغ الإدارة لتعديل سعره إلى مبلغ صحيح بالأرقام.');
        return;
      }

      const balance = Number(account.balance) || 0;
      if (balance < price) {
        await safeReply(interaction, `رصيدك غير كافٍ لشراء هذا المنتج.\nالسعر: **${price.toLocaleString('en-US')}**\nرصيدك الحالي: **${balance.toLocaleString('en-US')}**`);
        return;
      }

      account.balance = balance - price;
      addBagItem(interaction.user.id, product, 1);
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'ikea_purchase',
        amount: price,
        description: `شراء منتج IKEA: ${String(product.name || 'منتج')}`,
        productId: product.id,
        createdAt: Date.now()
      });
      await saveBankData();
      await saveBagData();

      const receipt = makePanelEmbed(
        '__**تم شراء المنتج بنجاح!**__\n\n' +
        `__**المنتج: ${String(product.name || 'منتج')}**__\n` +
        `__**المبلغ المدفوع: ${price.toLocaleString('en-US')}**__\n` +
        '__**تمت إضافة المنتج إلى حقيبتك.**__\n' +
        `__**رصيدك المتبقي: ${account.balance.toLocaleString('en-US')}**__`
      );
      await interaction.reply({ embeds: [receipt], ephemeral: true });
      return;
    }

    // متجر IKEA: التنقل بين صفحات المنتجات
    if (interaction.isButton() && /^ikea_products_(prev|next)_\d+$/.test(interaction.customId)) {
      const match = interaction.customId.match(/^ikea_products_(prev|next)_(\d+)$/);
      const direction = match[1];
      const currentPage = Number(match[2]);
      const nextPage = currentPage + (direction === 'next' ? 1 : -1);
      await interaction.update(ikeaProductMenu(nextPage));
      return;
    }

    // =====================================
    // طلب عضويات المتجر
    // =====================================

    if (interaction.isButton() && interaction.customId.startsWith('store_buy_')) {
      const key = interaction.customId.replace('store_buy_', '');
      const membership = STORE_MEMBERSHIPS[key];

      if (!membership) {
        await safeReply(interaction, 'هذه العضوية غير موجودة.');
        return;
      }

      const member = await interaction.guild.members.fetch(interaction.user.id);

      if (hasRole(member, membership.roleId)) {
        await safeReply(
          interaction,
          `أنت تملك عضوية **${membership.name}** بالفعل.\nلا تحتاج إلى طلب هذه العضوية مرة أخرى.`
        );
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const result = await createStoreTicket(interaction, key);

      await interaction.editReply({
        content: result.existing
          ? `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}\nيرجى إكمال طلبك داخل التذكرة الحالية.`
          : `تم فتح طلب عضوية **${membership.name}** بنجاح.\nتفضل بالدخول إلى تذكرتك: ${result.channel}`
      });

      return;
    }

    // =====================================
    // زر التفعيل
    // =====================================


    // =====================================
    // نظام نقاط الإدارة
    // =====================================

    if (interaction.isStringSelectMenu() && interaction.customId === 'identities_menu') {
      const selected = interaction.values[0];

      if (selected === 'create_identity') {
        const member = await getMember(interaction);
        const identities = getUserIdentities(interaction.user.id);
        const limit = getIdentityLimit(member);
        const active = identities.filter(item => ['pending', 'approved'].includes(item.status));
        if (active.some(item => item.status === 'pending')) {
          await safeReply(interaction, 'عندك طلب شخصية قيد المراجعة. انتظر قرار الإدارة قبل إنشاء شخصية أخرى.');
          return;
        }
        if (active.length >= limit) {
          await safeReply(interaction, `وصلت للحد المسموح لك وهو **${limit} شخصيات**.`);
          return;
        }
        await interaction.showModal(twitterModal('identity_create_modal', 'إنشاء شخصية جديدة', [
          { id: 'identity_name', label: 'اسم الشخصية', max: 60 },
          { id: 'identity_age', label: 'العمر', max: 3 },
          { id: 'identity_nationality', label: 'الجنسية', max: 40 },
          { id: 'identity_birthdate', label: 'تاريخ الميلاد', max: 30, placeholder: 'مثال: 2000/01/25' }
        ]));
        return;
      }

      const identities = getUserIdentities(interaction.user.id);
      if (!identities.length) {
        await safeReply(interaction, 'ما عندك أي شخصية مسجلة حالياً. اختر إنشاء شخصية للبدء.');
        return;
      }

      if (selected === 'identity_login') {
        const choices = identities.filter(item => item.status === 'approved');
        if (!choices.length) {
          await safeReply(interaction, 'ما عندك شخصية مقبولة. أنشئ شخصية وانتظر موافقة الإدارة أولاً.');
          return;
        }
        await interaction.reply({ content: '__**اختر الشخصية التي تريد تسجيل الدخول بها:**__', components: [identityPicker('identity_login_pick', 'اختر شخصيتك', choices)], ephemeral: true });
        return;
      }

      if (selected === 'identity_logout') {
        const choices = identities.filter(item => item.status === 'approved' && item.loggedIn);
        if (!choices.length) {
          await safeReply(interaction, 'ما عندك أي شخصية مسجلة دخول حالياً.');
          return;
        }
        await interaction.reply({ content: '__**اختر الشخصية التي تريد تسجيل الخروج منها:**__', components: [identityPicker('identity_logout_pick', 'اختر شخصيتك', choices)], ephemeral: true });
        return;
      }

      if (selected === 'view_identities') {
        await interaction.reply({ content: '__**اختر الشخصية التي تريد عرض بياناتها:**__', components: [identityPicker('identity_view_pick', 'اختر شخصية', identities)], ephemeral: true });
        return;
      }
      await safeReply(interaction, 'الخيار المحدد غير معروف.');
      return;
    }

    if (interaction.isStringSelectMenu() && ['identity_login_pick','identity_logout_pick','identity_view_pick'].includes(interaction.customId)) {
      const identity = getUserIdentities(interaction.user.id).find(item => item.id === interaction.values[0]);
      if (!identity) {
        await safeReply(interaction, 'لم يتم العثور على الشخصية. افتح القائمة من جديد.');
        return;
      }
      if (interaction.customId === 'identity_login_pick') {
        if (identity.status !== 'approved') {
          await safeReply(interaction, 'لا يمكن تسجيل الدخول إلا بشخصية مقبولة من الإدارة.');
          return;
        }
        if (identity.loggedIn) {
          await safeReply(interaction, `شخصية **${identity.name}** مسجلة دخول بالفعل.`);
          return;
        }
        identity.loggedIn = true;
        identity.loggedInAt = Date.now();
        await saveIdentities();
        await safeReply(interaction, `__**تم تسجيل دخول شخصية ${identity.name} بنجاح.**__
__**تقدر الآن تستخدم لوحات الرول بلاي أثناء الرحلة.**__`);
        return;
      }
      if (interaction.customId === 'identity_logout_pick') {
        if (!identity.loggedIn) {
          await safeReply(interaction, 'هذه الشخصية مسجلة خروج بالفعل.');
          return;
        }
        identity.loggedIn = false;
        identity.loggedOutAt = Date.now();
        await saveIdentities();
        await safeReply(interaction, `__**تم تسجيل خروج شخصية ${identity.name} بنجاح.**__`);
        return;
      }
      const labels = { pending: 'قيد المراجعة', approved: 'مقبولة', rejected: 'مرفوضة' };
      const details = '__**بيانات الشخصية في SOUTH TOWN**__\n\n' +
        `__**اسم الشخصية:**__ ${identity.name}
` +
        `__**العمر:**__ ${identity.age}
` +
        `__**الجنسية:**__ ${identity.nationality}
` +
        `__**تاريخ الميلاد:**__ ${identity.birthdate}
` +
        `__**حالة الهوية:**__ ${labels[identity.status] || identity.status}
` +
        (identity.status === 'approved' ? `__**حالة الدخول:**__ ${identity.loggedIn ? 'مسجل دخول' : 'مسجل خروج'}` : '');
      await safeReply(interaction, details);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'identity_create_modal') {
      const name = interaction.fields.getTextInputValue('identity_name').trim();
      const ageText = interaction.fields.getTextInputValue('identity_age').trim();
      const nationality = interaction.fields.getTextInputValue('identity_nationality').trim();
      const birthdate = interaction.fields.getTextInputValue('identity_birthdate').trim();
      const age = Number(ageText);

      if (!name || !Number.isInteger(age) || age < 1 || age > 120 || !nationality || !birthdate) {
        await safeReply(interaction, 'تأكد من إدخال اسم صحيح وعمر من 1 إلى 120 وجميع البيانات المطلوبة.');
        return;
      }

      const member = await getMember(interaction);
      const identities = getUserIdentities(interaction.user.id);
      const limit = getIdentityLimit(member);
      const active = identities.filter(item => ['pending', 'approved'].includes(item.status));
      if (active.some(item => item.status === 'pending')) {
        await safeReply(interaction, 'عندك طلب شخصية قيد المراجعة. انتظر قرار الإدارة.');
        return;
      }
      if (active.length >= limit) {
        await safeReply(interaction, `وصلت للحد المسموح لك وهو **${limit} شخصيات**.`);
        return;
      }

      const reviewChannel = await interaction.guild.channels.fetch(IDENTITY_REVIEW_CHANNEL_ID).catch(() => null);
      if (!reviewChannel || !reviewChannel.isTextBased()) {
        await safeReply(interaction, 'تعذر العثور على روم مراجعة الهويات. يرجى إبلاغ الإدارة.');
        return;
      }

      const identity = {
        id: crypto.randomUUID(),
        userId: interaction.user.id,
        name,
        age,
        nationality,
        birthdate,
        status: 'pending',
        submittedAt: Date.now(),
        reviewedBy: null,
        reviewedAt: null,
        loggedIn: false
      };
      identities.push(identity);
      identitiesData.users[interaction.user.id] = identities;
      await saveIdentities();

      const embed = makePanelEmbed(
        '__**طلب إنشاء هوية جديدة**__\n\n' +
        `__**العضو:**__ <@${interaction.user.id}>\n` +
        `__**اسم الشخصية:**__ ${name}\n` +
        `__**العمر:**__ ${age}\n` +
        `__**الجنسية:**__ ${nationality}\n` +
        `__**تاريخ الميلاد:**__ ${birthdate}\n\n` +
        '__**يرجى مراجعة البيانات واختيار قبول أو رفض.**__'
      );

      try {
        await sendPanel(reviewChannel, {
          embeds: [embed],
          components: [identityReviewButtons(interaction.user.id, identity.id)]
        });
      } catch (error) {
        identitiesData.users[interaction.user.id] = identities.filter(item => item.id !== identity.id);
        await saveIdentities();
        throw error;
      }

      await safeReply(interaction, 'تم إرسال هويتك إلى الإدارة للمراجعة. انتظر قرار القبول أو الرفض.');
      return;
    }

    if (interaction.isButton() && /^identity_(approve|reject)_\d+(?:_[A-Za-z0-9_-]+)?$/.test(interaction.customId)) {
      const [, decision, userId, identityId] = interaction.customId.match(/^identity_(approve|reject)_(\d+)(?:_([A-Za-z0-9_-]+))?$/);
      const reviewer = await getMember(interaction);
      if (!hasRole(reviewer, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'هذا الزر مخصص للإدارة فقط.');
        return;
      }

      const identity = getUserIdentities(userId).find(item => identityId ? item.id === identityId : item.status === 'pending');
      if (!identity || identity.status !== 'pending') {
        await safeReply(interaction, 'تمت مراجعة هذا الطلب مسبقًا أو لم يعد موجودًا.');
        return;
      }

      await interaction.deferUpdate();

      identity.status = decision === 'approve' ? 'approved' : 'rejected';
      identity.reviewedBy = interaction.user.id;
      identity.reviewedAt = Date.now();

      if (decision === 'approve') {
        identity.approvedBy = interaction.user.id;
        await awardAdminPoints(interaction.user.id, 2, `قبول هوية العضو ${userId}`, interaction.user.id);
      }
      await saveIdentities();

      const statusText = decision === 'approve'
        ? `__**تم قبول الهوية بواسطة:**__ <@${interaction.user.id}>\n__**حصل الإداري على نقطتين.**__`
        : `__**تم رفض الهوية بواسطة:**__ <@${interaction.user.id}>`;

      const updatedEmbed = EmbedBuilder.from(interaction.message.embeds[0])
        .setDescription(interaction.message.embeds[0].description + '\n\n' + statusText)
        .setColor(decision === 'approve' ? '#18A558' : '#D60000');

      await interaction.editReply({ embeds: [updatedEmbed], components: [] });

      const applicant = await client.users.fetch(userId).catch(() => null);
      if (applicant) {
        await applicant.send(decision === 'approve'
          ? 'تم قبول هويتك في SOUTH TOWN. تقدر تكمل خطوات تسجيل الدخول بالرحلة.'
          : 'نعتذر، تم رفض طلب هويتك في SOUTH TOWN. يمكنك التواصل مع الإدارة لمعرفة السبب.').catch(() => {});
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'admin_points_menu') {
      const selected = interaction.values[0];
      const member = await getMember(interaction);

      if (selected === 'my_points') {
        await safeReply(interaction,
          `__**رصيد نقاطك في SOUTH TOWN**__\n\n__**عدد النقاط: ${getAdminPoints(interaction.user.id)}**__`
        );
        return;
      }

      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'هذا الخيار مخصص لحاملي رتبة إدارة النقاط فقط.');
        return;
      }

      await interaction.reply({
        content: selected === 'lookup'
          ? '__**اختر الإداري الذي تريد كشف نقاطه.**__'
          : selected === 'add'
            ? '__**اختر الإداري الذي تريد إضافة نقاط له.**__'
            : '__**اختر الإداري الذي تريد إزالة نقاط منه.**__',
        components: [adminPointsTargetMenu(selected)],
        ephemeral: true
      });
      return;
    }

    if (interaction.isUserSelectMenu() && interaction.customId.startsWith('admin_points_target_')) {
      const action = interaction.customId.replace('admin_points_target_', '');
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الخيار.');
        return;
      }

      const targetId = interaction.values[0];
      const target = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!target) {
        await safeReply(interaction, 'تعذر العثور على الإداري المحدد.');
        return;
      }

      if (!hasRole(target, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'يمكن إدارة نقاط أصحاب رتبة الإدارة المحددة فقط.');
        return;
      }

      if (action === 'lookup') {
        await interaction.update({
          content: `__**كشف نقاط الإداري**__\n\n__**الإداري:**__ ${target}\n__**مجموع النقاط:**__ ${getAdminPoints(targetId)}`,
          components: []
        });
        return;
      }

      if (action !== 'add' && action !== 'remove') {
        await safeReply(interaction, 'العملية المحددة غير صحيحة.');
        return;
      }
      await interaction.showModal(adminPointsAdjustmentModal(action, targetId));
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('admin_points_adjust_')) {
      const parts = interaction.customId.split('_');
      const action = parts[3];
      const targetId = parts.slice(4).join('_');
      const member = await getMember(interaction);

      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية تعديل نقاط الإداريين.');
        return;
      }

      const amount = Number(interaction.fields.getTextInputValue('amount').trim());
      const reason = interaction.fields.getTextInputValue('reason').trim();
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        await safeReply(interaction, 'اكتب عدد نقاط صحيحاً أكبر من صفر.');
        return;
      }
      if (!reason) {
        await safeReply(interaction, 'يرجى كتابة سبب تعديل النقاط.');
        return;
      }

      const target = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!target) {
        await safeReply(interaction, 'تعذر العثور على الإداري المحدد.');
        return;
      }

      try {
        const total = await changeAdminPoints({
          userId: targetId, amount, reason, action, actorId: interaction.user.id
        });
        await safeReply(interaction,
          `__**تم ${action === 'add' ? 'إضافة' : 'إزالة'} النقاط بنجاح.**__\n\n__**الإداري:**__ ${target}\n__**التعديل:**__ ${action === 'add' ? '+' : '-'}${amount}\n__**الرصيد الجديد:**__ ${total}\n__**السبب:**__ ${reason}`
        );
      } catch (error) {
        await safeReply(interaction, error.message);
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'games_main_menu') {
      const selected = interaction.values[0];
      if (selected === 'start_trip') {
        await interaction.showModal(twitterModal('games_start_modal', 'بدء رحلة', [
          { id: 'host_id', label: 'أيدي الهوست', max: 80 },
          { id: 'assistant_id', label: 'مساعد الهوست', max: 80 },
          { id: 'gmc', label: 'GMC', max: 80 },
          { id: 'game_time', label: 'وقت الرحلة', max: 100 },
          { id: 'alerts', label: 'تنبيهات الرحلة', max: 500, paragraph: true }
        ]));
        return;
      }
      if (selected === 'renew') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار التجديد.');
          return;
        }
        await interaction.showModal(twitterModal('games_renew_modal', 'إشعار تجديد رحلة', [
          { id: 'new_host_id', label: 'أيدي الهوست الجديد', max: 80 },
          { id: 'renew_instructions', label: 'تعليمات التجديد', max: 500, paragraph: true }
        ]));
        return;
      }
      if (selected === 'hurricane') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل هذا التنبيه.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const description = '__**• South town, Close -**__\n__**- South Town Games**__\n\nاعزائي اعضاء ساوث تاون نود إعلامكم بحدوث إعصار بالمدينة، وللحفاظ على سلامتكم يرجى من الجميع المسافرة والخروج من الرحلة، وشكرًا لكم.';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال تنبيه الإعصار.');
        return;
      }
      if (selected === 'alerts') {
        await interaction.reply({
          content: '__**- لوحة التحكم**__\n__**اختر نوع التنبيه من القائمة بالأسفل**__',
          components: [gamesAlertMenu()], ephemeral: true
        });
        return;
      }
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_renew_modal') {
      const newHostId = interaction.fields.getTextInputValue('new_host_id').trim();
      const renewInstructions = interaction.fields.getTextInputValue('renew_instructions').trim();
      if (!newHostId) {
        await safeReply(interaction, 'يرجى كتابة أيدي الهوست الجديد.');
        return;
      }
      await interaction.deferReply({ ephemeral: true });
      const state = await readGamesState();
      if (!state.activeTrip) {
        await interaction.editReply('انتهت الرحلة النشطة أو لم تعد موجودة، لم يتم إرسال إشعار التجديد.');
        return;
      }
      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }
      const renewalEmoji = await interaction.guild.emojis.fetch(GAMES_EMOJI_ID).catch(() => null);
      const emojiText = renewalEmoji ? renewalEmoji.toString() : '';
      const description =
        '__**إشعار تجديد رحلة.**__\n\n' +
        `__**- أيدي الهوست الجديد:**__ ${emojiText} ${newHostId}\n` +
        `__**- تعليمات التجديد:**__ ${renewInstructions || 'يرجى الالتزام بتعليمات التجديد.'}\n\n` +
        '__**- Last Location:**__ الخروج من الرحلة الحالية والدخول على الهوست الجديد.\n\n' +
        '__**تنبيه: أول عشر دقايق يمنع الإجرام.**__';
      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      await interaction.editReply('تم إرسال إشعار تجديد الرحلة.');
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_start_modal') {
      const hostId = interaction.fields.getTextInputValue('host_id').trim();
      const assistantId = interaction.fields.getTextInputValue('assistant_id').trim();
      const gmc = interaction.fields.getTextInputValue('gmc').trim();
      const gameTime = interaction.fields.getTextInputValue('game_time').trim();
      const alerts = interaction.fields.getTextInputValue('alerts').trim();
      await interaction.deferReply({ ephemeral: true });
      const channel = await client.channels.fetch(GAMES_START_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم إعلان بدء الرحلة.');
        return;
      }
      const description =
        '__**South Town Games.**__\n' +
        '__**- South Town Games**__\n' +
        `__**- ID HosT :**__ ${hostId}\n` +
        `__**- ID Assistant:**__ ${assistantId}\n` +
        `__**- GMC :**__ ${gmc}\n` +
        `__**-Time Game :**__ ${gameTime}\n\n` +
        '__**الرجاء الاتزام بالقوانين : - Alerts**__\n' +
        '__**(1) - اضافة الهوست للمقدرة على التجوين**__\n' +
        '__**(2) - عدم التجوين قبل الوقت**__\n' +
        '__**(3) - عدم ازعاج الهوست**__\n' +
        '__**(4) - الالتزام بجميع القوانين**__' +
        (alerts ? `\n\n__**تنبيهات الرحلة: ${alerts}**__` : '');
      const sent = await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      try {
        const emoji = await interaction.guild.emojis.fetch(GAMES_EMOJI_ID);
        if (emoji) await sent.react(emoji);
      } catch (error) {
        console.error('تعذر إضافة إيموجي الرحلة:', error.message);
      }
      await saveGamesState({ activeTrip: { hostId, assistantId, gmc, gameTime, alerts, hostName: interaction.member?.displayName || interaction.user.globalName || interaction.user.username, messageId: sent.id, channelId: GAMES_START_CHANNEL_ID, startedAt: Date.now(), startedBy: interaction.user.id } });
      await awardAdminPoints(interaction.user.id, 5, 'إقامة قيم', interaction.user.id);
      await interaction.editReply('تم إعلان بدء الرحلة وتسجيلها كرحلة نشطة، وإضافة 5 نقاط لك.');
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'games_alert_menu') {
      const selected = interaction.values[0];

      if (selected === 'kick_vote') {
        await interaction.showModal(twitterModal(
          'games_kick_vote_modal',
          'تصويت طرد لاعب',
          [
            { id: 'player_name', label: 'اسم اللاعب', max: 80 },
            { id: 'player_id', label: 'آيدي اللاعب', max: 30 },
            { id: 'kick_reason', label: 'سبب التصويت', max: 500, paragraph: true }
          ]
        ));
        return;
      }

      if (selected === 'continue_trip') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار استمرار الرحلة.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const description =
          '__**اشعار تنبيه استمرار**__\n\n' +
          '__**11 - التنبيه: ننبهكم اعزائي ركاب الطائرة باستمرار الرحله.**__\n\n' +
          '__**- متمنين لكم التوفيق.**__';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال إشعار استمرار الرحلة.');
        return;
      }

      if (selected === 'start_trip_alert') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار بدء الرحلة.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const hostName = state.activeTrip.hostName || 'الهوست';
        const description =
          '__**اشعار تنبيه بداء رحله**__\n\n' +
          `__**- التنبيه ( فكينا القيم هوست ${hostName} :)**__\n\n` +
          '__**- متمنين لكم التوفيق.**__';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال إشعار تنبيه بدء الرحلة.');
        return;
      }

      if (selected === 'admin_alert') {
        await interaction.showModal(twitterModal(
          'games_admin_alert_modal',
          'تنبيه إداري',
          [
            { id: 'admin_alert_text', label: 'اكتب نص التنبيه', max: 1000, paragraph: true }
          ]
        ));
        return;
      }

      const names = { continue_trip: 'استمرار الرحله', start_trip_alert: 'بداء رحله', admin_alert: 'تنبيه اداري' };
      await safeReply(interaction, `اخترت: **${names[selected] || 'تنبيه'}**. لم يتم تحديد الإجراء الخاص بهذا النوع بعد.`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_admin_alert_modal') {
      const alertText = interaction.fields.getTextInputValue('admin_alert_text').trim();

      if (!alertText) {
        await safeReply(interaction, 'يرجى كتابة نص التنبيه الإداري.');
        return;
      }

      await interaction.deferReply({ ephemeral: true });
      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }

      const description =
        '__**اشعار : تنبيه اداري**__\n\n' +
        `__**التنبيه (${alertText})**__\n\n` +
        '__**متمنين لكم التوفيق**__';

      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      await interaction.editReply('تم إرسال إشعار التنبيه الإداري.');
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_kick_vote_modal') {
      const playerName = interaction.fields.getTextInputValue('player_name').trim();
      const playerId = interaction.fields.getTextInputValue('player_id').trim();
      const kickReason = interaction.fields.getTextInputValue('kick_reason').trim();

      if (!playerName || !playerId || !kickReason) {
        await safeReply(interaction, 'يرجى تعبئة جميع بيانات تصويت طرد اللاعب.');
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }

      const description =
        '__**SOUTH TOWN**__\n\n' +
        '__**التصويت على طرد لاعب**__\n\n' +
        '__**نود إعلامكم بوجود تصويت على طرد أحد اللاعبين من القيم، وذلك بسبب مخالفته أو تخريبه داخل المدينة.**__\n\n' +
        `__**اسم اللاعب:**__ ${playerName}\n\n` +
        `__**آيدي اللاعب:**__ ${playerId}\n\n` +
        `__**سبب التصويت:**__ ${kickReason}\n\n` +
        '__**يرجى من جميع اللاعبين التوجه إلى القيم والمشاركة في التصويت على اللاعب.**__\n\n' +
        '__**SOUTH TOWN GAMES**__';

      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });

      await interaction.editReply('تم إرسال بانل تصويت طرد اللاعب في روم التنبيهات.');
      return;
    }

    if (interaction.isButton() && interaction.customId === 'activate_member') {
      const modal = new ModalBuilder()
        .setCustomId('activation_form')
        .setTitle('تفعيل العضوية');

      const input = new TextInputBuilder()
        .setCustomId('psn_id')
        .setLabel('اكتب ايديك سوني')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(30);

      modal.addComponents(
        new ActionRowBuilder().addComponents(input)
      );

      await interaction.showModal(modal);
      return;
    }

    // =====================================
    // نموذج التفعيل
    // =====================================

    if (interaction.isModalSubmit() && interaction.customId === 'activation_form') {
      const psnId = interaction.fields
        .getTextInputValue('psn_id')
        .trim();

      if (!psnId) {
        await safeReply(interaction, 'اكتب ايدي سوني صحيح.');
        return;
      }

      try {
        const member = await interaction.guild.members.fetch(interaction.user.id);

        await member.setNickname(psnId);
        await member.roles.remove(REMOVE_ROLE_ID);
        await member.roles.add(ADD_ROLE_ID);

        await safeReply(
          interaction,
          `تم تفعيل عضويتك بنجاح.\nايدي السوني: **${psnId}**`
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
      const allChannels = await guild.channels.fetch();

      const existing = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === 'founder' &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existing) {
        await interaction.editReply({
          content: `عندك تذكرة فاوندرية مفتوحة بالفعل: ${existing}`
        });
        return;
      }

      const number = await getNextTicketNumber('founder', allChannels);

      const ticketChannel = await guild.channels.create({
        name: `founder-${number}`,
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

      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذكرة طَلب الفاوندرية لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طَلبك بالتفصيل وإنتظار الرد، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
        '__**٢- نتمنى لكُم التوفيق والامتنان الكامِل.**__'
      );

      await sendPanel(ticketChannel, {
        content: `<@${interaction.user.id}> <@&${FOUNDER_ROLE_ID}>`,
        embeds: [embed],
        components: founderTicketButtons(false, true),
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
    // اختيار نوع التذكرة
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
            ? `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}`
            : `تم فتح تذكرة المتجر بنجاح: ${result.channel}`
        });

        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const guild = interaction.guild;
      const config = TICKET_TYPES[selected];
      const allChannels = await guild.channels.fetch();

      const existing = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === selected &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existing) {
        await interaction.editReply({
          content: `عندك تذكرة مفتوحة بالفعل: ${existing}`
        });
        return;
      }

      const number = await getNextTicketNumber(
        config.prefix,
        allChannels
      );

      const ticketName = `${config.prefix}-${number}`;

      let staffRole;

      if (selected === 'management') {
        staffRole = REVIEW_ROLE_ID;
      } else if (selected === 'add_item') {
        staffRole = ITEM_ROLE_ID;
      } else {
        staffRole = SUPPORT_ROLE_ID;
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
            id: staffRole,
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

      let description;
      let title;

      if (selected === 'complaint') {
        title = '__**SOUTH TOWN | Complaint**__';

        description =
          '__**مرحبا بك داخل تذكرة الشكاوى لدى ساوث.**__\n\n' +
          '__**1 - يرجى عزيزي العضو شرح الشكوى بالكامل مع توضيح تفاصيل المشكلة.**__\n\n' +
          '__**2 - يرجى إرفاق الأدلة والصور إن وجدت.**__\n\n' +
          '__**3 - يُرجى عدم الإزعاج أو منشن الإدارة بشكل متكرر، وسيتم الرد عليك بأقرب وقت.**__\n\n' +
          '__**نتمنى لكم التوفيق والامتنان الكامل.**__';
      } else if (selected === 'management') {
        title = '__**SOUTH TOWN | High Management**__';

        description =
          '__**- مَرحبا بِكَم داخِل تَذكِرة الإدارة العُليا لدى ساوث.**__\n\n' +
          '__**- يُرجى كتابة سَبب فتح التذكرة بوضوح، وفتح التذكرة بدون سبب واضح يُؤدي إلى باند (ساعة).**__';
      } else if (selected === 'add_item') {
        title = '__**SOUTH TOWN | Add Item**__';

        description =
          '__**مرحبا بك داخل تذكرة الأغراض لدى ساوث.**__\n\n' +
          '__**يُرجى عزيزي العضو كتابة إسم الغرض والمشكلة الي صارت معك بالتفصيل مع إرسال الدليل إن وجد.**__\n\n' +
          '__**نتمنى لكُم التوفيق والامتنان الكامِل.**__';
      } else {
        title = '__**SOUTH TOWN | Support**__';

        description =
          '__**مرحبا بك داخل تذكرة طاقم الإدارة والدعم لدى ساوث.**__\n\n' +
          '__**1 - يُرجى عزيزي العضو كتابة مُبتغاك بالكامل سواء مساعدة أو رتبة معينة وإنتظار الاداري المطلوب.**__\n\n' +
          '__**2 - نتمنى لكم التوفيق والامتنان الكامل.**__';
      }

      const embed = makePanelEmbed(description, title);

      await sendPanel(ticketChannel, {
        content: `<@${interaction.user.id}> <@&${staffRole}>`,
        embeds: [embed],
        components: openTicketButtons(false),
        allowedMentions: {
          users: [interaction.user.id],
          roles: [staffRole]
        }
      });

      await interaction.editReply({
        content: `تم فتح تذكرتك بنجاح: ${ticketChannel}`
      });

      return;
    }

    // =====================================
    // تحقق القناة لأزرار التذاكر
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
          'هذا الزر مخصص لطاقم التذكرة.'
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

      const founder = data.type === 'founder';
      const founderOpen =
        interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: founder
          ? founderTicketButtons(true, founderOpen)
          : openTicketButtons(true)
      });

      const embed = makePanelEmbed(
        `__**عزيزي العضو لقد تم إستلام تذكرتك من قبل الاداري ${interaction.user} يرجى الالتزام بالقواعد وإحترام اداري طاقم ساوث.**__\n\n` +
        '__**- طاقم ساوث يتمنى لك كامل التوفيق المهني والتقني.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
      });

      await awardAdminPoints(interaction.user.id, 2, 'استلام تذكرة', interaction.user.id);
      await safeReply(interaction, 'تم استلام التذكرة وإضافة نقطتين إلى رصيدك.');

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

      const founder = data.type === 'founder';
      const founderOpen =
        interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: founder
          ? founderTicketButtons(false, founderOpen)
          : openTicketButtons(false)
      });

      const embed = makePanelEmbed(
        `__**تم ترك التذكرة من قبل الاداري ${interaction.user}**__\n\n` +
        '__**عزيزي العضو انتظر حتى يأتي احد اعضاء طاقم الادارة ليستكمل في خدمتك.**__\n\n' +
        '__**مع تحيات ادارة ساوث.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
      });

      await interaction.followUp({
        content: 'تم فك استلام التذكرة.',
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تحويل تذكرة الفاوندرية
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

      if (interaction.channel.parentId !== FOUNDER_CATEGORY_ID) {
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

      const embed = makePanelEmbed(
        '__**تم تحويل التذكرة إلى المسؤولين بنجاح.**__\n\n' +
        '__**أصبحت التذكرة الآن مخصصة للمسؤولين، ولم تعد رتبة الفاوندرية قادرة على مشاهدتها.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        await safeReply(
          interaction,
          'إغلاق التذكرة مخصص لطاقم التذكرة.'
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

      if (['management', 'add_item', 'store'].includes(data.type)) {
        await interaction.reply({
          content: data.type === 'store'
            ? 'تم إغلاق تذكرة المتجر وحذفها مباشرة.'
            : data.type === 'add_item'
              ? 'تم إغلاق تذكرة الأغراض وحذفها مباشرة.'
              : 'تم إغلاق تذكرة الإدارة العليا وحذفها.',
          ephemeral: true
        });

        await interaction.channel.delete(
          `Ticket closed by ${interaction.user.tag}`
        );

        return;
      }

      const config = TICKET_TYPES[data.type];

      if (!config?.reviewCategory) {
        await safeReply(
          interaction,
          'لا توجد فئة مراجعة محددة لهذا النوع من التذاكر.'
        );
        return;
      }

      data.status = 'closed';

      await interaction.channel.setParent(config.reviewCategory);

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
        '__**عزيزي الاداري يرجى تحديد اذا كان عمل الاداري سليم او غير سليم.**__'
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

      await sendPanel(interaction.channel, {
        embeds: [reviewEmbed],
        components: [evaluationRow, deleteRow]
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

      const embed = makePanelEmbed(
        result === 'good'
          ? `__**تم تقييم عمل الإداري بأنه سليم بواسطة ${interaction.user}.**__`
          : `__**تم تقييم عمل الإداري بأنه غير سليم بواسطة ${interaction.user}.**__`
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        `Ticket deleted by ${interaction.user.tag}`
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
          'هذه القائمة مخصصة لطاقم التذكرة فقط.'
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
        const modal = twitterModal(
          'support_rename_modal',
          'تغيير اسم التذكرة',
          [
            {
              id: 'new_ticket_name',
              label: 'اكتب اسم التذكرة الجديد',
              max: 90
            }
          ]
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
          content: `نرجو منك الحضور إلى تذكرتك <@${data.owner}>`,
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

      const embed = makePanelEmbed(
        `__**تمت إضافة <@${userId}> إلى التذكرة.**__`
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        `تم تغيير اسم التذكرة إلى **${newName}**.`
      );

      return;
    }

    // =====================================
    // تويتر: القائمة الرئيسية
    // =====================================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'twitter_menu'
    ) {
      const selected = interaction.values[0];
      const accounts = getUserAccounts(interaction.user.id);
      const active = getActiveAccount(interaction.user.id);

      if (selected === 'create') {
        const member = await interaction.guild.members.fetch(
          interaction.user.id
        );

        const unlimited = TWITTER_MEMBERSHIP_ROLES.some(
          role => hasRole(member, role)
        );

        if (!unlimited && accounts.length >= 2) {
          await safeReply(
            interaction,
            'وصلت للحد الأقصى، تقدر تنشئ حسابين فقط بدون عضوية.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_create',
            'إنشاء حساب تويتر',
            [
              {
                id: 'username',
                label: 'اسم المستخدم بدون @',
                max: 20
              },
              {
                id: 'display',
                label: 'الاسم الظاهر',
                max: 32
              },
              {
                id: 'password',
                label: 'كلمة المرور',
                max: 64
              },
              {
                id: 'bio',
                label: 'النبذة التعريفية',
                max: 160,
                required: false,
                paragraph: true
              }
            ]
          )
        );

        return;
      }

      if (selected === 'login') {
        await interaction.showModal(
          twitterModal(
            'twitter_login',
            'تسجيل دخول تويتر',
            [
              {
                id: 'username',
                label: 'اسم المستخدم',
                max: 20
              },
              {
                id: 'password',
                label: 'كلمة المرور',
                max: 64
              }
            ]
          )
        );

        return;
      }

      if (selected === 'advertise') {
        await safeReply(
          interaction,
          'ميزة الإعلان التجاري ستكون متاحة قريباً.'
        );
        return;
      }

      if (selected === 'profile') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك إلى حساب تويتر أولاً.'
          );
          return;
        }

        const followers = twitterData.follows.filter(
          item => item.following === active.id
        ).length;

        const following = twitterData.follows.filter(
          item => item.follower === active.id
        ).length;

        const embed = twitterEmbed(
          `__**الاسم:**__ ${active.displayName}\n` +
          `__**المستخدم:**__ @${active.username}\n` +
          `__**النبذة:**__ ${active.bio || 'لا توجد نبذة'}\n\n` +
          `__**المتابعون:**__ ${followers}\n` +
          `__**يتابع:**__ ${following}\n` +
          `__**التغريدات:**__ ${twitterData.tweets.filter(t => t.accountId === active.id).length}`,
          '__**الملف الشخصي**__'
        );

        await interaction.reply({
          embeds: [embed],
          ephemeral: true
        });

        return;
      }

      if (selected === 'edit_profile') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_edit_profile',
            'تعديل البروفايل',
            [
              {
                id: 'display',
                label: 'الاسم الظاهر',
                max: 32
              },
              {
                id: 'bio',
                label: 'النبذة التعريفية',
                max: 160,
                required: false,
                paragraph: true
              },
              {
                id: 'avatar',
                label: 'رابط الصورة HTTPS (اختياري)',
                max: 300,
                required: false
              }
            ]
          )
        );

        return;
      }

      if (selected === 'tweet') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_tweet',
            'نشر تغريدة',
            [
              {
                id: 'content',
                label: 'محتوى التغريدة (280 حرف)',
                max: 280,
                paragraph: true
              },
              {
                id: 'image',
                label: 'رابط صورة HTTPS (اختياري)',
                max: 300,
                required: false
              },
              {
                id: 'poll',
                label: 'خيارات الاستطلاع مفصولة بعلامة | (اختياري)',
                max: 300,
                required: false
              }
            ]
          )
        );

        return;
      }

      if (selected === 'my_tweets') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const mine = twitterData.tweets
          .filter(tweet => tweet.accountId === active.id)
          .slice(-10)
          .reverse();

        if (!mine.length) {
          await safeReply(
            interaction,
            'ما عندك تغريدات حتى الآن.'
          );
          return;
        }

        const description = mine.map((tweet, index) =>
          `__**${index + 1}.**__ ${tweet.content.slice(0, 150)}\n__**❤️ ${tweet.likes.length} إعجاب**__`
        ).join('\n\n');

        await interaction.reply({
          embeds: [
            twitterEmbed(description, '__**آخر تغريداتي**__')
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'notifications') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const notifications = twitterData.notifications
          .filter(item => item.accountId === active.id)
          .slice(-10)
          .reverse();

        if (!notifications.length) {
          await safeReply(
            interaction,
            'ما عندك إشعارات حالياً.'
          );
          return;
        }

        for (const item of notifications) {
          item.read = true;
        }

        await saveTwitter();

        await interaction.reply({
          embeds: [
            twitterEmbed(
              notifications.map(item => `• ${item.text}`).join('\n'),
              '__**إشعارات تويتر**__'
            )
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'search') {
        await interaction.showModal(
          twitterModal(
            'twitter_search',
            'البحث في تويتر',
            [
              {
                id: 'query',
                label: 'اكتب كلمة البحث',
                max: 100
              }
            ]
          )
        );

        return;
      }

      if (selected === 'explore') {
        const popular = [...twitterData.tweets]
          .sort((a, b) => b.likes.length - a.likes.length)
          .slice(0, 5);

        if (!popular.length) {
          await safeReply(
            interaction,
            'لا توجد تغريدات في الاستكشاف حالياً.'
          );
          return;
        }

        const description = popular.map((tweet, index) => {
          const account = getAccount(tweet.accountId);

          return `__**${index + 1}. ${account ? account.displayName : 'حساب محذوف'}**__\n` +
            `${tweet.content.slice(0, 180)}\n` +
            `__**❤️ ${tweet.likes.length}**__`;
        }).join('\n\n');

        await interaction.reply({
          embeds: [
            twitterEmbed(
              description,
              '__**🔥 الاستكشاف والترند**__'
            )
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'settings') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('twitter_switch')
            .setLabel('تبديل الحساب')
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId('twitter_password')
            .setLabel('تغيير كلمة المرور')
            .setStyle(ButtonStyle.Secondary),

          new ButtonBuilder()
            .setCustomId('twitter_delete')
            .setLabel('حذف الحساب')
            .setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({
          content: `إعدادات الحساب **@${active.username}**`,
          components: [row],
          ephemeral: true
        });

        return;
      }

      if (selected === 'logout') {
        if (!active) {
          await safeReply(
            interaction,
            'ما عندك حساب مسجل دخوله.'
          );
          return;
        }

        active.active = false;
        await saveTwitter();

        await safeReply(
          interaction,
          'تم تسجيل الخروج من حساب تويتر.'
        );

        return;
      }
    }

    // =====================================
    // تويتر: إنشاء حساب
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_create'
    ) {
      const username = interaction.fields
        .getTextInputValue('username')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');

      const displayName = interaction.fields
        .getTextInputValue('display')
        .trim();

      const password = interaction.fields
        .getTextInputValue('password');

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      if (username.length < 3 || username.length > 20) {
        await safeReply(
          interaction,
          'اسم المستخدم يجب أن يكون من 3 إلى 20 حرفًا إنجليزيًا أو رقمًا أو _.'
        );
        return;
      }

      if (displayName.length < 1 || password.length < 6) {
        await safeReply(
          interaction,
          'تأكد من كتابة الاسم، وكلمة مرور لا تقل عن 6 أحرف.'
        );
        return;
      }

      if (
        twitterData.accounts.some(
          account => account.username === username
        )
      ) {
        await safeReply(
          interaction,
          'اسم المستخدم محجوز، اختر اسمًا آخر.'
        );
        return;
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      const unlimited = TWITTER_MEMBERSHIP_ROLES.some(
        role => hasRole(member, role)
      );

      const currentAccounts = getUserAccounts(interaction.user.id);

      if (!unlimited && currentAccounts.length >= 2) {
        await safeReply(
          interaction,
          'وصلت للحد الأقصى وهو حسابان.'
        );
        return;
      }

      const secured = hashPassword(password);

      const account = {
        id: makeTwitterId(),
        ownerId: interaction.user.id,
        username,
        displayName,
        bio,
        avatar: '',
        salt: secured.salt,
        passwordHash: secured.hash,
        active: true,
        createdAt: Date.now()
      };

      for (const old of currentAccounts) {
        old.active = false;
      }

      twitterData.accounts.push(account);
      await saveTwitter();

      await safeReply(
        interaction,
        `تم إنشاء حسابك بنجاح!\nاسم المستخدم: **@${username}**\nأنت الآن مسجل الدخول.`
      );

      return;
    }

    // =====================================
    // تويتر: تسجيل الدخول
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_login'
    ) {
      const username = interaction.fields
        .getTextInputValue('username')
        .trim()
        .toLowerCase();

      const password = interaction.fields
        .getTextInputValue('password');

      const account = twitterData.accounts.find(
        item => item.username === username
      );

      if (
        !account ||
        account.ownerId !== interaction.user.id ||
        !verifyPassword(password, account)
      ) {
        await safeReply(
          interaction,
          'بيانات الدخول غير صحيحة أو الحساب لا يتبع لحسابك في ديسكورد.'
        );
        return;
      }

      await setActiveAccount(
        interaction.user.id,
        account.id
      );

      await safeReply(
        interaction,
        `تم تسجيل الدخول بنجاح إلى **@${account.username}**.`
      );

      return;
    }

    // =====================================
    // تويتر: تعديل الملف الشخصي
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_edit_profile'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const display = interaction.fields
        .getTextInputValue('display')
        .trim();

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      const avatar = interaction.fields
        .getTextInputValue('avatar')
        .trim();

      if (avatar && !/^https:\/\//i.test(avatar)) {
        await safeReply(
          interaction,
          'رابط الصورة يجب أن يبدأ بـ https://'
        );
        return;
      }

      if (!display) {
        await safeReply(
          interaction,
          'اكتب اسمًا ظاهرًا صحيحًا.'
        );
        return;
      }

      active.displayName = display;
      active.bio = bio;

      if (avatar) {
        active.avatar = avatar;
      }

      await saveTwitter();

      await safeReply(
        interaction,
        'تم تحديث البروفايل بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: نشر تغريدة
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_tweet'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const content = interaction.fields
        .getTextInputValue('content')
        .trim();

      const image = interaction.fields
        .getTextInputValue('image')
        .trim();

      const pollText = interaction.fields
        .getTextInputValue('poll')
        .trim();

      if (!content) {
        await safeReply(
          interaction,
          'لا يمكن نشر تغريدة فارغة.'
        );
        return;
      }

      if (image && !/^https:\/\//i.test(image)) {
        await safeReply(
          interaction,
          'رابط الصورة يجب أن يبدأ بـ https://'
        );
        return;
      }

      let poll = null;

      if (pollText) {
        const options = pollText
          .split('|')
          .map(item => item.trim())
          .filter(Boolean);

        if (options.length < 2 || options.length > 4) {
          await safeReply(
            interaction,
            'الاستطلاع يجب أن يحتوي على خيارين إلى أربعة خيارات مفصولة بعلامة |'
          );
          return;
        }

        if (options.some(option => option.length > 80)) {
          await safeReply(
            interaction,
            'كل خيار في الاستطلاع يجب ألا يتجاوز 80 حرفًا.'
          );
          return;
        }

        poll = {
          options,
          votes: []
        };
      }

      await interaction.deferReply({
        ephemeral: true
      });

      const tweet = {
        id: makeTwitterId(),
        accountId: active.id,
        content,
        image: image || '',
        poll,
        likes: [],
        replies: [],
        createdAt: Date.now(),
        messageId: null
      };

      twitterData.tweets.push(tweet);
      await saveTwitter();

      try {
        const sent = await sendTweet(tweet);

        await interaction.editReply(
          `تم نشر تغريدتك بنجاح: ${sent.url}`
        );
      } catch (error) {
        twitterData.tweets = twitterData.tweets.filter(
          item => item.id !== tweet.id
        );

        await saveTwitter();
        throw error;
      }

      return;
    }

    // =====================================
    // تويتر: البحث
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_search'
    ) {
      const query = interaction.fields
        .getTextInputValue('query')
        .trim()
        .toLowerCase();

      const results = twitterData.tweets
        .filter(tweet => {
          const account = getAccount(tweet.accountId);

          return tweet.content.toLowerCase().includes(query) ||
            account?.username.toLowerCase().includes(query) ||
            account?.displayName.toLowerCase().includes(query);
        })
        .slice(-8)
        .reverse();

      if (!results.length) {
        await safeReply(
          interaction,
          'لم يتم العثور على نتائج.'
        );
        return;
      }

      const description = results.map(tweet => {
        const account = getAccount(tweet.accountId);

        return `__**${account ? account.displayName : 'حساب محذوف'}**__\n` +
          `${tweet.content.slice(0, 180)}\n` +
          `__**❤️ ${tweet.likes.length}**__`;
      }).join('\n\n');

      await interaction.reply({
        embeds: [
          twitterEmbed(
            description,
            `__**نتائج البحث: ${query}**__`
          )
        ],
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تويتر: الإعجاب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_like_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_like_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet) {
        await safeReply(
          interaction,
          'هذه التغريدة غير موجودة.'
        );
        return;
      }

      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      if (tweet.likes.includes(active.id)) {
        tweet.likes = tweet.likes.filter(
          id => id !== active.id
        );

        await safeReply(
          interaction,
          'تم إزالة إعجابك.'
        );
      } else {
        tweet.likes.push(active.id);

        const author = getAccount(tweet.accountId);

        if (author && author.id !== active.id) {
          await addTwitterNotification(
            author.id,
            `قام @${active.username} بالإعجاب بتغريدتك.`
          );
        }

        await safeReply(
          interaction,
          'تم تسجيل إعجابك.'
        );
      }

      await saveTwitter();
      await refreshTweet(tweet);

      return;
    }

    // =====================================
    // تويتر: الرد على تغريدة
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_reply_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_reply_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet) {
        await safeReply(
          interaction,
          'هذه التغريدة غير موجودة.'
        );
        return;
      }

      if (!getActiveAccount(interaction.user.id)) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      const modal = twitterModal(
        `twitter_reply_${tweetId}`,
        'الرد على التغريدة',
        [
          {
            id: 'reply',
            label: 'اكتب ردك',
            max: 280,
            paragraph: true
          }
        ]
      );

      await interaction.showModal(modal);
      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith('twitter_reply_')
    ) {
      const tweetId = interaction.customId.replace(
        'twitter_reply_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      const active = getActiveAccount(interaction.user.id);

      if (!tweet || !active) {
        await safeReply(
          interaction,
          'التغريدة غير موجودة أو لم تسجل الدخول.'
        );
        return;
      }

      const reply = interaction.fields
        .getTextInputValue('reply')
        .trim();

      if (!reply) {
        await safeReply(
          interaction,
          'اكتب الرد أولاً.'
        );
        return;
      }

      tweet.replies.push({
        id: makeTwitterId(),
        accountId: active.id,
        content: reply,
        createdAt: Date.now()
      });

      const author = getAccount(tweet.accountId);

      if (author && author.id !== active.id) {
        await addTwitterNotification(
          author.id,
          `قام @${active.username} بالرد على تغريدتك.`
        );
      }

      await saveTwitter();

      await safeReply(
        interaction,
        'تم نشر ردك بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: التصويت وتغيير التصويت
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_vote_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_vote_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet || !tweet.poll) {
        await safeReply(
          interaction,
          'لا يوجد استطلاع في هذه التغريدة.'
        );
        return;
      }

      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      const menu = new StringSelectMenuBuilder()
        .setCustomId(`twitter_vote_${tweetId}`)
        .setPlaceholder('اختر إجابتك')
        .addOptions(
          tweet.poll.options.map((option, index) => ({
            label: option.slice(0, 100),
            value: String(index)
          }))
        );

      await interaction.reply({
        content: 'اختر إجابتك. تقدر تغيّر تصويتك في أي وقت.',
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId.startsWith('twitter_vote_')
    ) {
      const tweetId = interaction.customId.replace(
        'twitter_vote_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      const active = getActiveAccount(interaction.user.id);

      if (!tweet || !tweet.poll || !active) {
        await safeReply(
          interaction,
          'التغريدة غير موجودة أو لم تسجل الدخول.'
        );
        return;
      }

      const option = Number(interaction.values[0]);

      if (
        !Number.isInteger(option) ||
        option < 0 ||
        option >= tweet.poll.options.length
      ) {
        await safeReply(
          interaction,
          'الخيار المحدد غير صحيح.'
        );
        return;
      }

      // حذف التصويت السابق للحساب نفسه قبل حفظ التصويت الجديد
      tweet.poll.votes = tweet.poll.votes.filter(
        vote => vote.accountId !== active.id
      );

      tweet.poll.votes.push({
        accountId: active.id,
        option
      });

      await saveTwitter();

      await interaction.update({
        content: `تم تسجيل تصويتك: **${tweet.poll.options[option]}**`,
        components: []
      });

      await refreshTweet(tweet);

      return;
    }

    // =====================================
    // تويتر: تبديل الحساب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_switch'
    ) {
      const accounts = getUserAccounts(interaction.user.id);

      if (!accounts.length) {
        await safeReply(
          interaction,
          'لا توجد حسابات مرتبطة بك.'
        );
        return;
      }

      const menu = new StringSelectMenuBuilder()
        .setCustomId('twitter_switch_select')
        .setPlaceholder('اختر الحساب')
        .addOptions(
          accounts.map(account => ({
            label: `@${account.username}`,
            description: account.displayName,
            value: account.id
          }))
        );

      await interaction.reply({
        content: 'اختر الحساب الذي تريد استخدامه:',
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'twitter_switch_select'
    ) {
      const accountId = interaction.values[0];
      const account = getAccount(accountId);

      if (
        !account ||
        account.ownerId !== interaction.user.id
      ) {
        await safeReply(
          interaction,
          'هذا الحساب لا يتبع لك.'
        );
        return;
      }

      await setActiveAccount(
        interaction.user.id,
        accountId
      );

      await interaction.update({
        content: `تم التبديل إلى **@${account.username}**.`,
        components: []
      });

      return;
    }

    // =====================================
    // تويتر: تغيير كلمة المرور
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_password'
    ) {
      await interaction.showModal(
        twitterModal(
          'twitter_change_password',
          'تغيير كلمة المرور',
          [
            {
              id: 'old_password',
              label: 'كلمة المرور الحالية',
              max: 64
            },
            {
              id: 'new_password',
              label: 'كلمة المرور الجديدة',
              max: 64
            }
          ]
        )
      );

      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_change_password'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const oldPassword = interaction.fields
        .getTextInputValue('old_password');

      const newPassword = interaction.fields
        .getTextInputValue('new_password');

      if (!verifyPassword(oldPassword, active)) {
        await safeReply(
          interaction,
          'كلمة المرور الحالية غير صحيحة.'
        );
        return;
      }

      if (newPassword.length < 6) {
        await safeReply(
          interaction,
          'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف.'
        );
        return;
      }

      const secured = hashPassword(newPassword);

      active.salt = secured.salt;
      active.passwordHash = secured.hash;

      await saveTwitter();

      await safeReply(
        interaction,
        'تم تغيير كلمة المرور بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: حذف الحساب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('twitter_delete_confirm')
          .setLabel('نعم، احذف الحساب')
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId('twitter_delete_cancel')
          .setLabel('إلغاء')
          .setStyle(ButtonStyle.Secondary)
      );

      await interaction.reply({
        content: `هل أنت متأكد من حذف الحساب **@${active.username}**؟`,
        components: [row],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete_cancel'
    ) {
      await interaction.update({
        content: 'تم إلغاء حذف الحساب.',
        components: []
      });

      return;
    }

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete_confirm'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'لم يتم العثور على حساب نشط.'
        );
        return;
      }

      const id = active.id;

      twitterData.accounts = twitterData.accounts.filter(
        account => account.id !== id
      );

      twitterData.tweets = twitterData.tweets.filter(
        tweet => tweet.accountId !== id
      );

      twitterData.follows = twitterData.follows.filter(
        follow =>
          follow.follower !== id &&
          follow.following !== id
      );

      twitterData.notifications = twitterData.notifications.filter(
        notification => notification.accountId !== id
      );

      await saveTwitter();

      await interaction.update({
        content: 'تم حذف حسابك وجميع تغريداته.',
        components: []
      });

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
  console.error(
    'خطأ: لم يتم العثور على TOKEN في متغيرات Railway.'
  );

  process.exit(1);
}

client.login(process.env.TOKEN).catch(error => {
  console.error('فشل تسجيل دخول البوت:', error);
});
,
        '__**SOUTH TOWN | نظام العمل والنوبات**__'
      );

      let workMessage;
      try {
        workMessage = await sendPanel(message.channel, { embeds: [workEmbed] });

        for (let shift = 1; shift <= 5; shift++) {
          await new Promise(resolve => setTimeout(resolve, 60 * 1000));

          const progressEmbed = makePanelEmbed(
            shift < 5
              ? '__**أحسنت! انتهت نوبة عمل.**__\n\n' +
                '__**يرجى الانتظار دقيقة حتى تنتهي النوبة التالية.**__\n\n' +
                '__**الوظيفة:**__ ' + job.name + '\n' +
                '__**النوبات المنجزة:**__ ' + shift + ' / 5\n' +
                '__**الراتب بعد إكمال العمل:**__ 2,500    if (message.content.trim() === '-ابداء') {
      if (!hasAdminCommandRole) {
        await message.reply('ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ManageChannels)) {
        await message.reply('البوت يحتاج صلاحية Manage Channels لإنشاء الأقسام والرومات.');
        return;
      }

      const jobsToCreate = [
        { key: 'pizza', display: 'Pizza', category: 'ST | Pizza' },
        { key: 'fishing', display: 'Fishing', category: 'ST | Fishing' },
        { key: 'wood', display: 'Wood', category: 'ST | Wood' },
        { key: 'mining', display: 'Mining', category: 'ST | Mining' }
      ];

      await message.reply('بدأ إنشاء أقسام ورومات الوظائف...');

      const created = [];
      const skipped = [];

      for (const job of jobsToCreate) {
        let category = message.guild.channels.cache.find(channel =>
          channel.type === ChannelType.GuildCategory &&
          channel.name.toLowerCase() === job.category.toLowerCase()
        );

        if (!category) {
          category = await message.guild.channels.create({
            name: job.category,
            type: ChannelType.GuildCategory,
            reason: 'إنشاء قسم وظيفة في SOUTH TOWN'
          });
          created.push(job.category);
        } else {
          skipped.push(job.category);
        }

        const channelNames = [
          `st║${job.key} ﹣ rules`,
          `st║${job.key}﹣location`,
          `st║${job.key}`
        ];

        for (const channelName of channelNames) {
          const exists = message.guild.channels.cache.find(channel =>
            channel.type === ChannelType.GuildText &&
            channel.parentId === category.id &&
            channel.name.toLowerCase() === channelName.toLowerCase()
          );

          if (exists) continue;

          await message.guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            parent: category.id,
            reason: 'إنشاء رومات وظيفة في SOUTH TOWN'
          });
        }
      }

      await message.channel.send(
        '__**تم تجهيز أقسام الوظائف بنجاح.**__\n' +
        '__**الوظائف التي تم تجهيزها: Pizza و Fishing و Wood و Mining.**__\n' +
        '__**قسم Taxi لم يتم لمسه لأنه مجهز مسبقاً.**__'
      );
      return;
    }

    // لوحة الوظائف
    if (message.content.trim() === '-لوحة-وظائف') {
      const embed = makePanelEmbed(
        '__**من خلال القائمة في الأسفل يمكنك اختيار الوظيفة التي تريدها.**__\n\n' +
        '__**An important note that the use of any cheating method is prohibited. If this is explored, the most severe penalties will be followed.**__',
        '__**نظام الوظائف**__\n__**Job System**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('south_jobs_menu')
          .setPlaceholder('اختر الوظيفة التي تريدها')
          .addOptions(
            { label: 'سائق تكسي', description: 'وظيفة سائق تكسي', value: 'taxi', emoji: '🚕' },
            { label: 'توصيل بيتزا', description: 'وظيفة توصيل البيتزا', value: 'pizza', emoji: '🍕' },
            { label: 'صيد سمك', description: 'وظيفة صيد سمك', value: 'fishing', emoji: '🎣' },
            { label: 'تجميع خشب', description: 'وظيفة تجميع الخشب', value: 'wood', emoji: '🪵' },
            { label: 'استخراج معادن', description: 'وظيفة استخراج المعادن', value: 'mining', emoji: '⛏️' }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });
      return;
    }

    // لوحة العقارات في الروم المخصص
    if (message.content.trim() === '-لوحة-العقار') {
      const targetChannel = await client.channels.fetch(REAL_ESTATE_CHANNEL_ID).catch(() => null);
      if (!targetChannel || !targetChannel.isTextBased() || !targetChannel.send) {
        await message.reply('تعذر العثور على روم العقارات المحدد. تأكد من آيدي الروم وصلاحية البوت.');
        return;
      }

      const embed = makePanelEmbed(
        '__**نظام الشقق والمنازل**__\n\n' +
        '__**يرجى الضغط على القائمة الموجودة في الأسفل لعرض قائمة المنازل والشقق المتاحة لديك، حيث ستظهر لك جميع الخيارات المتوفرة للسكن وبعد ظهور القائمة يجب عليك اختيار المنزل أو الشقة التي ترغب بها والتي تناسبك لإكمال العملية بكل سهولة.**__\n\n' +
        '__**❗ Please press the bottom menu to display the List of available apartments and houses. Then select the property you want to continue.**__',
        '__**🏢 | Real Estate System**__'
      );
      await sendPanel(targetChannel, {
        embeds: [embed],
        components: [availablePropertyMenu(0)]
      });
      await message.reply('تم إرسال لوحة العقارات في الروم المحدد بنجاح.');
      return;
    }

    // لوحة نظام الهاتف
    if (message.content.trim() === '-لوحة-الجوال') {
      const embed = makePanelEmbed(
        '__**من خلال هذا النظام يمكنك التحكم في العقارات وتويتر والمقرات وجهات الاتصال والبنك بكل سهولة.**__\n\n' +
        '__**اختر الخدمة التي تريد استخدامها من الخيارات أدناه.**__',
        '__**📱 | Phone System**__'
      );
      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('phone_open_real_estate').setLabel('العقارات').setEmoji('🏢').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('phone_open_contacts').setLabel('جهات الاتصال').setEmoji('👥').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('phone_open_bank').setLabel('البنك').setEmoji('🏦').setStyle(ButtonStyle.Success)
      );
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('phone_more_services')
          .setPlaceholder('اختر خدمة أخرى من الهاتف')
          .addOptions(
            { label: 'تويتر', description: 'التحكم في حساب تويتر', value: 'twitter', emoji: '📝' },
            { label: 'المقرات', description: 'خدمات المقرات', value: 'headquarters', emoji: '🏠' },
            { label: 'مخالفاتي', description: 'عرض المخالفات', value: 'violations', emoji: '⚠️' }
          )
      );
      await sendPanel(message.channel, { embeds: [embed], components: [buttons, menu] });
      return;
    }

    // لوحة SOUTH Bank
    if (message.content.trim() === '-لوحة-بنك') {
      const embed = makePanelEmbed(
        '__**أهلاً بك عزيزي العضو في ساوث بنك يمكنك اختيار الإجراءات المطلوبه من خلال القائمة في الاسفل**__\n\n' +
        '__**مع أطيب التحيات لكم.**__',
        '__**SOUTH Bank**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('south_bank_menu')
          .setPlaceholder('اختر الخدمة البنكية المطلوبة')
          .addOptions(
            {
              label: 'إنشاء حساب',
              description: 'إنشاء حساب بنكي جديد',
              value: 'create_bank_account',
              emoji: '🏦'
            },
            {
              label: 'كشف الحساب',
              description: 'عرض كشف حسابك البنكي',
              value: 'bank_statement',
              emoji: '📄'
            },
            {
              label: 'تحويل مال',
              description: 'تحويل الأموال إلى عضو آخر',
              value: 'bank_transfer',
              emoji: '💸'
            }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });

      return;
    }

    // إضافة غرض للحقيبة من قبل الإدارة
    if (message.content.startsWith('-إضافة-غرض')) {
      const canManageItems = message.member?.roles?.cache?.has(ADMIN_POINTS_ROLE_ID) || message.member?.roles?.cache?.has(ITEM_ROLE_ID);
      if (!canManageItems) {
        await message.reply('ما عندك صلاحية إضافة أغراض للحقيبة.');
        return;
      }
      const parts = message.content.split('|').map(value => value.trim());
      const target = message.mentions.users.first();
      const name = parts[1] || '';
      const quantity = Number(parts[2]);
      const imageUrl = parts[3] || '';
      if (!target || target.bot || !name || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000) {
        await message.reply('الاستخدام: -إضافة-غرض @العضو | اسم الغرض | الكمية | رابط الصورة (اختياري)');
        return;
      }
      if (imageUrl) {
        try {
          const parsed = new URL(imageUrl);
          if (parsed.protocol !== 'https:') throw new Error('invalid protocol');
        } catch {
          await message.reply('رابط الصورة غير صحيح. استخدم رابط HTTPS أو اتركه فارغاً.');
          return;
        }
      }
      const item = { id: crypto.randomUUID(), name: name.slice(0, 80), imageUrl, price: 'إضافة إدارية' };
      addBagItem(target.id, item, quantity);
      await saveBagData();
      await message.reply(`تمت إضافة **${quantity} × ${item.name}** إلى حقيبة <@${target.id}> بنجاح.`);
      return;
    }

    // لوحة الحقيبة
    if (['-لوحة-الحقيبة', '-لوحة-الحقيقة'].includes(message.content.trim())) {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل لوحة الحَقيبة لدى ساوث تاون.**__\n\n' +
        '__**- مِن هُنا تقدر تعرض أغراضك وتعطيها لأي شخص وتستخدم العناصر الي معك.**__'
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [bagMenu()]
      });
      return;
    }

    // لوحة التكتات
    if (message.content === '-لوحة-التكتات') {
      const embed = makePanelEmbed(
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
        '__**❤️ - تسعى إدارة السيرفر لخدمة جميع اللاعبين وتتمنى لكم التوفيق.**__',
        "__**ST's Tickets**__"
      );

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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ]
      });

      return;
    }

    // لوحة المتجر
    if (message.content === '-لوحة-المتجر') {
      for (const [key, membership] of Object.entries(STORE_MEMBERSHIPS)) {
        await sendPanel(message.channel, {
          embeds: [createMembershipEmbed(membership)],
          components: [createMembershipButton(key, membership)]
        });
      }

      return;
    }

    // قوانين المتجر
    if (message.content === '-لوحة-قوانين-المتجر') {
      const embed = makePanelEmbed(
        '__**قوانين وسياسة المتجر**__\n\n' +
        '__**1 - يُمنع استرجاع المبلغ بعد الشراء، إلا في الحالات التي تستوجب الاسترداد وفق الأنظمة المعمول بها.**__\n\n' +
        '__**2 - يرجى التأكد من المنتج والرتبة أو الميزة قبل الشراء.**__\n\n' +
        '__**3 - يُمنع استغلال المتجر أو التحايل على الدفع.**__\n\n' +
        '__**4 - المتجر لا يتحمل مسؤولية شراء منتج بالخطأ، مع مراعاة الحقوق النظامية.**__\n\n' +
        '__**5 - في حال وجود مشكلة بالمنتج أو عدم استلامه، يرجى فتح تذكرة.**__\n\n' +
        '__**6 - يُمنع طلب التعويض أو الاسترداد دون سبب واضح ومثبت.**__\n\n' +
        '__**7 - يجب الالتزام بقوانين السيرفر، والشراء لا يعفي من العقوبات.**__\n\n' +
        '__**8 - يحق للإدارة اتخاذ الإجراءات المناسبة عند إساءة استخدام المتجر.**__\n\n' +
        '__**ملاحظة: موافقتك على الشراء تعني موافقتك على سياسة المتجر، دون الإخلال بحقوقك النظامية.**__',
        '__**SOUTH TOWN | Store Rules**__'
      );

      await sendPanel(message.channel, {
        content: '@everyone',
        embeds: [embed],
        allowedMentions: { parse: ['everyone'] }
      });

      return;
    }

    // لوحة الفاوندرية
    if (message.content === '-لوحة-الفاوندرية') {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذاكر طلب الفاوندرية لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طلبك بالتفصيل وإنتظار الرد، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ]
      });

      return;
    }

    // لوحة تويتر - مع الصورة المعتمدة
    if (message.content === '-لوحة-تويتر') {
      const embed = new EmbedBuilder()
        .setColor('#1DA1F2')
        .setTitle('__**SOUTH TOWN | Twitter**__')
        .setDescription(
          '__**مرحباً بك في تويتر ساوث تاون.**__\n\n' +
          '__**من هنا تقدر تنشئ حسابك وتشارك تغريداتك وتتفاعل مع بقية الأعضاء.**__\n\n' +
          '__**الخدمات المتاحة:**__\n' +
          '__**📝 إنشاء حساب**__\n' +
          '__**✍️ نشر التغريدات**__\n' +
          '__**❤️ الإعجاب والردود**__\n' +
          '__**📊 استطلاعات الرأي**__\n' +
          '__**🔎 البحث والاستكشاف**__\n' +
          '__**🔔 الإشعارات**__\n\n' +
          '__**اختر الخدمة من القائمة بالأسفل.**__'
        )
        .setFooter({ text: 'SOUTH TOWN TWITTER' });

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [twitterMenu()]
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

// =====================================
// التفاعلات والأزرار والقوائم
// =====================================

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_jobs_menu') {
      const jobs = {
        taxi: { name: 'سائق تكسي', description: 'وظيفة سائق تكسي', roleId: '1586167897808445460' },
        pizza: { name: 'توصيل بيتزا', description: 'وظيفة توصيل البيتزا', roleId: '1586168065006247936' },
        fishing: { name: 'صيد سمك', description: 'وظيفة صيد سمك', roleId: '1586168296481497199' },
        wood: { name: 'تجميع خشب', description: 'وظيفة تجميع الخشب', roleId: '1586168606968774768' },
        mining: { name: 'استخراج معادن', description: 'وظيفة استخراج المعادن', roleId: '1586169058091339787' }
      };
      const selectedJob = jobs[interaction.values[0]];
      if (!selectedJob) {
        await safeReply(interaction, 'الخيار المحدد غير صحيح.');
        return;
      }

      const member = await getMember(interaction);
      if (!member || !member.roles?.add || !member.roles?.remove) {
        await safeReply(interaction, 'تعذر الوصول إلى رتبك. حاول مرة أخرى.');
        return;
      }

      const allJobRoleIds = Object.values(jobs).map(job => job.roleId);
      const rolesToRemove = allJobRoleIds.filter(roleId =>
        roleId !== selectedJob.roleId && member.roles.cache.has(roleId)
      );

      try {
        if (rolesToRemove.length) await member.roles.remove(rolesToRemove, 'تغيير وظيفة العضو في SOUTH TOWN');
        if (!member.roles.cache.has(selectedJob.roleId)) {
          await member.roles.add(selectedJob.roleId, 'اختيار وظيفة في SOUTH TOWN');
        }
      } catch (error) {
        console.error('تعذر تحديث رتبة الوظيفة:', error);
        await safeReply(interaction, 'ما قدرت أغيّر رتبتك. تأكد أن رتبة البوت أعلى من رتب الوظائف ولديه صلاحية Manage Roles.');
        return;
      }

      await interaction.reply({
        embeds: [makePanelEmbed(
          '__**تم تعيينك في وظيفة ' + selectedJob.name + ' بنجاح!**__\n' +
          '__**تم استبدال أي رتبة وظيفية سابقة برتبتك الجديدة.**__',
          '__**Job System | تم اختيار الوظيفة**__'
        )],
        ephemeral: true
      });
      return;
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'اظافة-عقار') {
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const name = interaction.options.getString('property_name', true).trim();
      const type = interaction.options.getString('property_type', true);
      const description = interaction.options.getString('property_description', true).trim();
      const priceText = interaction.options.getString('property_price', true).trim();
      const imageUrl = interaction.options.getString('image_url', true).trim();
      const price = parseRealEstatePrice(priceText);

      let parsedUrl;
      try { parsedUrl = new URL(imageUrl); } catch {
        await safeReply(interaction, 'رابط صورة العقار غير صحيح.');
        return;
      }
      if (parsedUrl.protocol !== 'https:') {
        await safeReply(interaction, 'رابط صورة العقار يجب أن يبدأ بـ https://');
        return;
      }
      if (!name || !description || !['apartment', 'house'].includes(type) || !Number.isSafeInteger(price)) {
        await safeReply(interaction, 'تأكد من إدخال اسم ووصف صحيحين، وسعر صحيح بالأرقام فقط أكبر من صفر.');
        return;
      }

      const property = {
        id: crypto.randomUUID(),
        name: name.slice(0, 100),
        type,
        description: description.slice(0, 3500),
        price,
        imageUrl,
        ownerId: null,
        addedBy: interaction.user.id,
        addedAt: Date.now(),
        purchasedAt: null
      };
      realEstateData.properties.push(property);
      await saveRealEstateData();

      let panelUpdated = false;
      try {
        await refreshRealEstatePanel();
        panelUpdated = true;
      } catch (panelError) {
        console.error('تعذر تحديث قائمة العقارات تلقائياً:', panelError);
      }

      await safeReply(interaction,
        `تمت إضافة العقار **${property.name}** بنجاح إلى نظام العقارات.\nالنوع: **${type === 'house' ? 'منزل' : 'شقة'}**\nالسعر: **${price.toLocaleString('en-US')}**\n${panelUpdated ? 'وتم تحديث قائمة العقارات في الروم تلقائياً.' : 'أُضيف العقار، لكن تعذر تحديث اللوحة. أعد إرسال -لوحة-العقار بعد التأكد من صلاحيات البوت.'}`
      );
      return;
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'ايكيا') {
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const productName = interaction.options.getString('product_name', true).trim();
      const productDescription = interaction.options.getString('product_description', true).trim();
      const imageUrl = interaction.options.getString('image_url', true).trim();
      const productPrice = interaction.options.getString('product_price', true).trim();

      let parsedImageUrl;
      try {
        parsedImageUrl = new URL(imageUrl);
      } catch {
        await safeReply(interaction, 'رابط الصورة غير صحيح.');
        return;
      }

      if (parsedImageUrl.protocol !== 'https:') {
        await safeReply(interaction, 'رابط الصورة يجب أن يبدأ بـ https://');
        return;
      }

      if (!productName || !productDescription || !productPrice) {
        await safeReply(interaction, 'يرجى تعبئة اسم المنتج ووصفه وسعره.');
        return;
      }

      const product = {
        id: crypto.randomUUID(),
        name: productName.slice(0, 100),
        description: productDescription.slice(0, 4000),
        imageUrl,
        price: productPrice.slice(0, 100),
        addedBy: interaction.user.id,
        addedAt: Date.now()
      };

      ikeaProducts.push(product);
      await saveIkeaProducts();

      await safeReply(interaction, `تمت إضافة المنتج **${product.name}** إلى قائمة متجر IKEA بنجاح.\nالسعر: **${product.price}**`);
      return;
    }
    // فتح خدمات الهاتف
    if (interaction.isButton() && interaction.customId === 'phone_open_real_estate') {
      const embed = makePanelEmbed(
        '__**مرحباً بك في نظام العقارات. يمكنك استعراض العقارات المتاحة أو مشاهدة ممتلكاتك المسجلة باسمك.**__',
        '__**🏢 | Real Estate System**__'
      );
      await interaction.reply({ embeds: [embed], components: [realEstateMenu()], ephemeral: true });
      return;
    }

    if (interaction.isButton() && interaction.customId === 'phone_open_bank') {
      const embed = makePanelEmbed(
        '__**أهلاً بك في SOUTH Bank، اختر الخدمة البنكية المطلوبة من القائمة أدناه.**__',
        '__**SOUTH Bank**__'
      );
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('south_bank_menu').setPlaceholder('اختر الخدمة البنكية المطلوبة').addOptions(
          { label: 'إنشاء حساب', description: 'إنشاء حساب بنكي جديد', value: 'create_bank_account', emoji: '🏦' },
          { label: 'كشف الحساب', description: 'عرض كشف حسابك البنكي', value: 'bank_statement', emoji: '📄' },
          { label: 'تحويل مال', description: 'تحويل الأموال إلى عضو آخر', value: 'bank_transfer', emoji: '💸' }
        )
      );
      await interaction.reply({ embeds: [embed], components: [menu], ephemeral: true });
      return;
    }

    if (interaction.isButton() && interaction.customId === 'phone_open_contacts') {
      await safeReply(interaction, 'خدمة جهات الاتصال ستُفعّل ضمن تحديثات نظام الهاتف القادمة.');
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'phone_more_services') {
      const selected = interaction.values[0];
      if (selected === 'twitter') {
        const embed = new EmbedBuilder().setColor('#1DA1F2').setTitle('SOUTH TOWN | Twitter')
          .setDescription('__**اختر خدمة تويتر من القائمة أدناه.**__');
        await interaction.reply({ embeds: [embed], components: [twitterMenu()], ephemeral: true });
        return;
      }
      const labels = { headquarters: 'المقرات', violations: 'المخالفات' };
      await safeReply(interaction, `خدمة **${labels[selected] || 'الهاتف'}** ستُفعّل ضمن تحديثات نظام الهاتف القادمة.`);
      return;
    }

    // قائمة العقارات: استعراض المتاح أو عرض الممتلكات
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_real_estate_menu') {
      const selected = interaction.values[0];
      if (selected === 'browse') {
        const available = realEstateData.properties.filter(property => !property.ownerId);
        const embed = makePanelEmbed(
          available.length
            ? `__**العقارات المتاحة حالياً: ${available.length}**__\nاختر العقار الذي ترغب بشرائه من القائمة أدناه.`
            : '__**لا توجد عقارات متاحة للبيع حالياً.**__',
          '__**قائمة العقارات المتاحة**__'
        );
        const row = availablePropertyMenu(0);
        await interaction.reply({ embeds: [embed], components: row ? [row] : [], ephemeral: true });
        return;
      }
      if (selected === 'owned') {
        const owned = realEstateData.properties.filter(property => property.ownerId === interaction.user.id);
        const description = owned.length
          ? owned.map((property, index) => `__**${index + 1}. ${property.name} — ${property.price.toLocaleString('en-US')}**__`).join('\n')
          : '__**لا توجد عقارات مسجلة باسمك حتى الآن.**__';
        await interaction.reply({ embeds: [makePanelEmbed(description, '__**ممتلكاتي العقارية**__')], ephemeral: true });
        return;
      }
    }

    // اختيار عقار لعرض تفاصيله قبل الشراء
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_real_estate_pick') {
      if (interaction.values[0] === 'no_properties') {
        await safeReply(interaction, 'لا توجد عقارات متاحة حالياً. تابعنا بعد إضافة العقارات من أمر /اظافة-عقار.');
        return;
      }
      const property = realEstateData.properties.find(item => item.id === interaction.values[0] && !item.ownerId);
      if (!property) {
        await safeReply(interaction, 'هذا العقار لم يعد متاحاً للبيع.');
        return;
      }
      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle(property.name)
        .setDescription(
          `${property.description}\n\n**النوع: ${property.type === 'house' ? 'منزل' : 'شقة'}**\n**السعر: ${Number(property.price).toLocaleString('en-US')}**`
        )
        .setImage(property.imageUrl)
        .setFooter({ text: 'SOUTH TOWN | Real Estate' });
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`south_property_buy_${property.id}`)
          .setLabel('تأكيد الشراء').setEmoji('🏠').setStyle(ButtonStyle.Success)
      );
      await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
      return;
    }

    // شراء العقار: خصم المبلغ وتسجيل الملكية وكشف الحساب
    if (interaction.isButton() && interaction.customId.startsWith('south_property_buy_')) {
      const propertyId = interaction.customId.slice('south_property_buy_'.length);
      const property = realEstateData.properties.find(item => item.id === propertyId);
      if (!property || property.ownerId) {
        await safeReply(interaction, 'عذراً، هذا العقار تم بيعه مسبقاً ولم يعد متاحاً.');
        return;
      }
      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب في SOUTH Bank. أنشئ حساباً بنكياً أولاً حتى تتمكن من شراء العقار.');
        return;
      }
      const price = parseRealEstatePrice(property.price);
      if (!Number.isSafeInteger(price)) {
        await safeReply(interaction, 'سعر العقار غير صالح. يرجى إبلاغ الإدارة.');
        return;
      }
      const balance = Number(account.balance) || 0;
      if (balance < price) {
        await safeReply(interaction, `رصيدك غير كافٍ لشراء هذا العقار.\nالسعر: **${price.toLocaleString('en-US')}**\nرصيدك الحالي: **${balance.toLocaleString('en-US')}**`);
        return;
      }

      account.balance = balance - price;
      property.ownerId = interaction.user.id;
      property.purchasedAt = Date.now();
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'real_estate_purchase',
        amount: price,
        description: `شراء عقار: ${property.name}`,
        propertyId: property.id,
        createdAt: Date.now()
      });
      await saveBankData();
      await saveRealEstateData();

      const receipt = makePanelEmbed(
        `__**تم شراء العقار وتسجيله باسمك بنجاح!**__\n\n__**العقار:**__ ${property.name}\n__**المبلغ المدفوع:**__ ${price.toLocaleString('en-US')}\n__**رقم الآيبان:**__ ${String(account.iban || 'غير متوفر')}\n\n━━━━━━━━━━━━━━━━\n\n__**${property.name}**__\n__**النوع:**__ ${property.type === 'house' ? 'منزل' : 'شقة'}\n__**السعر:**__ ${price.toLocaleString('en-US')}`,
        '__**إيصال شراء عقار**__'
      );
      await interaction.update({ embeds: [receipt], components: [] });
      return;
    }

    // SOUTH Bank: اختيار الخدمة البنكية
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_bank_menu') {
      const selected = interaction.values[0];

      if (selected === 'create_bank_account') {
        if (bankData.users[interaction.user.id]) {
          await safeReply(interaction, 'لديك حساب بنكي مسجل بالفعل.');
          return;
        }

        const modal = new ModalBuilder()
          .setCustomId('south_bank_create_account_modal')
          .setTitle('إنشاء حساب بنكي');
        const nameInput = new TextInputBuilder()
          .setCustomId('account_name')
          .setLabel('اسم الحساب')
          .setPlaceholder('اكتب اسم الحساب')
          .setStyle(TextInputStyle.Short)
          .setMinLength(2)
          .setMaxLength(32)
          .setRequired(true);
        const passwordInput = new TextInputBuilder()
          .setCustomId('account_password')
          .setLabel('كلمة سر الحساب (4 أرقام)')
          .setPlaceholder('مثال: 1234')
          .setStyle(TextInputStyle.Short)
          .setMinLength(4)
          .setMaxLength(4)
          .setRequired(true);
        modal.addComponents(
          new ActionRowBuilder().addComponents(nameInput),
          new ActionRowBuilder().addComponents(passwordInput)
        );
        await interaction.showModal(modal);
        return;
      }

      if (selected === 'bank_statement') {
        const account = bankData.users[interaction.user.id];
        if (!account) {
          await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
          return;
        }
        const embed = makePanelEmbed(
          '__**عزيزي العضو أهلاً بك في قائمة كشف الحساب، يمكنك اختيار ما تريد في القائمة في الأسفل.**__'
        );
        const menu = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId('south_bank_statement_menu')
            .setPlaceholder('اختر الخدمة المطلوبة')
            .addOptions(
              { label: 'الرصيد', description: 'عرض رصيد حسابك البنكي', value: 'show_bank_balance', emoji: '💰' },
              { label: 'كشف حساب', description: 'عرض آخر الحركات المالية في حسابك', value: 'show_bank_transactions', emoji: '📄' }
            )
        );
        await interaction.reply({ embeds: [embed], components: [menu], ephemeral: true });
        return;
      }

      if (selected === 'bank_transfer') {
        const senderAccount = bankData.users[interaction.user.id];
        if (!senderAccount) {
          await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
          return;
        }
        const modal = new ModalBuilder()
          .setCustomId('south_bank_transfer_modal')
          .setTitle('تحويل مال');
        const ibanInput = new TextInputBuilder()
          .setCustomId('target_iban')
          .setLabel('رقم الآيبان الخاص بالمستلم')
          .setPlaceholder('أدخل رقم الآيبان المكون من 10 خانات')
          .setStyle(TextInputStyle.Short)
          .setMinLength(10)
          .setMaxLength(10)
          .setRequired(true);
        const amountInput = new TextInputBuilder()
          .setCustomId('transfer_amount')
          .setLabel('المبلغ المراد تحويله')
          .setPlaceholder('أدخل المبلغ بالأرقام')
          .setStyle(TextInputStyle.Short)
          .setMinLength(1)
          .setMaxLength(12)
          .setRequired(true);
        modal.addComponents(
          new ActionRowBuilder().addComponents(ibanInput),
          new ActionRowBuilder().addComponents(amountInput)
        );
        await interaction.showModal(modal);
        return;
      }
    }

    // SOUTH Bank: خيارات كشف الحساب
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_bank_statement_menu') {
      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
        return;
      }
      const selected = interaction.values[0];
      if (selected === 'show_bank_balance') {
        const accountName = String(account.accountName || '');
        const balanceEmbed = makePanelEmbed(
          '__**كشف رصيد الحساب البنكي**__\n\n' +
          '__**اسم الحساب: ' + accountName + '**__\n' +
          '__**رقم الآيبان: ' + String(account.iban || 'غير متوفر') + '**__\n' +
          '__**الرصيد الحالي: ' + (Number(account.balance) || 0).toLocaleString('en-US') + '**__'
        );
        await interaction.reply({ embeds: [balanceEmbed], ephemeral: true });
        return;
      }
      if (selected === 'show_bank_transactions') {
        const transactions = bankData.transactions
          .filter(transaction => transaction.userId === interaction.user.id)
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 10);
        const transactionLines = transactions.length
          ? transactions.map((transaction, index) => {
              const type = transaction.type === 'initial_deposit' ? 'إيداع افتتاحي'
                : transaction.type === 'transfer_in' ? 'حوالة واردة'
                : transaction.type === 'transfer_out' ? 'حوالة صادرة'
                : String(transaction.description || 'عملية بنكية');
              const amount = Number(transaction.amount) || 0;
              const date = new Date(transaction.createdAt).toLocaleString('ar-KW');
              return '__**' + (index + 1) + '- ' + type + ' | ' + amount.toLocaleString('en-US') + ' | ' + date + '**__';
            }).join('\n')
          : '__**لا توجد عمليات بنكية مسجلة حتى الآن.**__';
        const statementEmbed = makePanelEmbed(
          '__**كشف حسابك البنكي (آخر 10 عمليات)**__\n\n' +
          '__**رقم الآيبان: ' + String(account.iban || 'غير متوفر') + '**__\n\n' +
          transactionLines + '\n\n' +
          '__**الرصيد الحالي: ' + (Number(account.balance) || 0).toLocaleString('en-US') + '**__'
        );
        await interaction.reply({ embeds: [statementEmbed], ephemeral: true });
        return;
      }
    }
    // SOUTH Bank: تنفيذ التحويل بين الحسابات باستخدام الآيبان
    if (interaction.isModalSubmit() && interaction.customId === 'south_bank_transfer_modal') {
      const senderId = interaction.user.id;
      const senderAccount = bankData.users[senderId];
      if (!senderAccount) {
        await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
        return;
      }

      const targetIban = interaction.fields.getTextInputValue('target_iban').trim().toUpperCase();
      const amountText = interaction.fields.getTextInputValue('transfer_amount').trim();
      if (!/^[A-Z0-9]{10}$/.test(targetIban)) {
        await safeReply(interaction, 'رقم الآيبان يجب أن يتكون من 10 خانات من الحروف الإنجليزية والأرقام.');
        return;
      }
      if (!/^\d+$/.test(amountText)) {
        await safeReply(interaction, 'المبلغ يجب أن يكون أرقاماً صحيحة فقط وبدون كسور.');
        return;
      }

      const amount = Number(amountText);
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        await safeReply(interaction, 'أدخل مبلغاً صحيحاً أكبر من صفر.');
        return;
      }

      const recipientEntry = Object.entries(bankData.users).find(
        ([userId, account]) => userId !== senderId && account?.iban === targetIban
      );
      if (!recipientEntry) {
        await safeReply(interaction, 'لم يتم العثور على حساب بهذا الآيبان. تأكد من الرقم وحاول مرة أخرى.');
        return;
      }

      const [recipientId, recipientAccount] = recipientEntry;
      const senderBalance = Number(senderAccount.balance) || 0;
      if (amount > senderBalance) {
        await safeReply(interaction, 'رصيدك غير كافٍ لإتمام التحويل. رصيدك الحالي: ' + senderBalance.toLocaleString('en-US'));
        return;
      }

      const now = Date.now();
      senderAccount.balance = senderBalance - amount;
      recipientAccount.balance = (Number(recipientAccount.balance) || 0) + amount;
      bankData.transactions.push(
        {
          userId: senderId,
          type: 'transfer_out',
          amount,
          description: 'حوالة صادرة إلى ' + String(recipientAccount.accountName || 'حساب بنكي'),
          counterpartyIban: targetIban,
          createdAt: now
        },
        {
          userId: recipientId,
          type: 'transfer_in',
          amount,
          description: 'حوالة واردة من ' + String(senderAccount.accountName || 'حساب بنكي'),
          counterpartyIban: String(senderAccount.iban || ''),
          createdAt: now
        }
      );
      await saveBankData();

      const transferEmbed = makePanelEmbed(
        '__**تم تحويل المال بنجاح!**__\n\n' +
        '__**المبلغ المحول: ' + amount.toLocaleString('en-US') + '**__\n' +
        '__**إلى الآيبان: ' + targetIban + '**__\n' +
        '__**اسم المستلم: ' + String(recipientAccount.accountName || 'غير معروف') + '**__\n' +
        '__**رصيدك المتبقي: ' + senderAccount.balance.toLocaleString('en-US') + '**__'
      );
      await interaction.reply({ embeds: [transferEmbed], ephemeral: true });
      return;
    }

    // SOUTH Bank: حفظ الحساب وإيداع الرصيد الافتتاحي
    if (interaction.isModalSubmit() && interaction.customId === 'south_bank_create_account_modal') {
      if (bankData.users[interaction.user.id]) {
        await safeReply(interaction, 'لديك حساب بنكي مسجل بالفعل.');
        return;
      }
      const accountName = interaction.fields.getTextInputValue('account_name').trim();
      const password = interaction.fields.getTextInputValue('account_password').trim();
      if (accountName.length < 2 || accountName.length > 32) {
        await safeReply(interaction, 'اسم الحساب يجب أن يكون من خانتين إلى 32 خانة.');
        return;
      }
      if (!/^\d{4}$/.test(password)) {
        await safeReply(interaction, 'كلمة السر يجب أن تتكون من 4 أرقام فقط.');
        return;
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const now = Date.now();
      const usedIbans = new Set(
        Object.values(bankData.users).map(account => account?.iban).filter(Boolean)
      );
      const iban = generateUniqueBankIban(usedIbans);
      bankData.users[interaction.user.id] = {
        accountName,
        iban,
        passwordSalt: salt,
        passwordHash: bankPasswordHash(password, salt),
        balance: 5000,
        createdAt: now
      };
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'initial_deposit',
        amount: 5000,
        description: 'إيداع افتتاحي عند إنشاء الحساب',
        createdAt: now
      });
      await saveBankData();
      const safeName = accountName.replace(/[\`*_{}\[\]()#+\-.!|>~]/g, '');
      const successEmbed = makePanelEmbed(
        '__**تم إنشاء حسابك البنكي بنجاح!**__\n\n' +
        '__**تم إيداع مبلغ 5000 في حسابك.**__\n\n' +
        '__**اسم الحساب: ' + safeName + '**__\n' +
        '__**رقم الآيبان: ' + iban + '**__\n' +
        '__**رصيدك الحالي: 5000**__'
      );
      await interaction.reply({ embeds: [successEmbed], ephemeral: true });
      return;
    }
    // لوحة الإسعاف: الردود الخاصة بالعضو
    if (interaction.isStringSelectMenu() && interaction.customId === 'resuscitation_menu') {
      const selected = interaction.values[0];

      if (selected === 'resuscitate') {
        const embed = makePanelEmbed(
          '__**عزيزي العضو، تم إنعاشك بنجاح، الحمدلله على سلامتك.**__\n\n' +
          '__**نتمنى لكم الصحة.**__'
        );

        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }

      if (selected === 'decompose') {
        bagData.users[interaction.user.id] = {};
        await saveBagData();
        const embed = makePanelEmbed(
          '__**عزيزي العضو، لقد تم تحللك بنجاح.**__\n\n' +
          '__**تمت إزالة جميع أغراض حقيبتك.**__\n\n' +
          '__**نتمنى لكم الصحة.**__'
        );
        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }
    }

    // نظام الحقيبة: عرض الأغراض داخل الخانات في صورة الحقيبة
    if (interaction.isStringSelectMenu() && interaction.customId === 'bag_menu') {
      const selected = interaction.values[0], items = getBagItems(interaction.user.id);
      if (selected === 'show_items') {
        const image = await renderBagImage(interaction.user.id);
        await interaction.reply({ content: items.length ? '__**هذه محتويات حقيبتك الحالية.**__' : '__**حقيبتك فارغة حالياً.**__',
          files: [new AttachmentBuilder(image, { name: 'south-town-bag.png' })], ephemeral: true });
        return;
      }
      if (!items.length) { await safeReply(interaction, 'حقيبتك فارغة، لا توجد أغراض لتنفيذ هذا الإجراء.'); return; }
      if (selected === 'use_item') {
        await interaction.reply({ content: '__**اختر العنصر الذي تريد استخدامه. سيتم خصم قطعة واحدة من الكمية.**__',
          components: [bagItemPicker('bag_use_pick', 'اختر العنصر للاستخدام', items)], ephemeral: true });
        return;
      }
      if (selected === 'give_item') {
        await interaction.reply({ content: '__**اختر العضو الذي تريد إعطاءه غرضاً من حقيبتك.**__',
          components: [new ActionRowBuilder().addComponents(new UserSelectMenuBuilder().setCustomId('bag_give_target').setPlaceholder('اختر العضو').setMinValues(1).setMaxValues(1))], ephemeral: true });
        return;
      }
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'bag_give_target') {
      const targetId = interaction.values[0];
      if (targetId === interaction.user.id) { await safeReply(interaction, 'لا يمكنك إعطاء غرض لنفسك.'); return; }
      const items = getBagItems(interaction.user.id);
      if (!items.length) { await safeReply(interaction, 'لم تعد لديك أغراض في الحقيبة.'); return; }
      await interaction.reply({ content: '__**اختر الغرض الذي تريد إعطاءه للعضو المحدد.**__',
        components: [bagItemPicker(`bag_give_pick_${targetId}`, 'اختر الغرض', items)], ephemeral: true });
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('bag_give_pick_')) {
      const targetId = interaction.customId.slice('bag_give_pick_'.length), productId = interaction.values[0];
      const item = bagData.users[interaction.user.id]?.[productId];
      if (!item || Number(item.quantity) < 1) { await safeReply(interaction, 'هذا الغرض لم يعد متوفراً في حقيبتك.'); return; }
      const modal = new ModalBuilder().setCustomId(`bag_give_amount_${targetId}_${productId}`).setTitle('تحديد كمية الغرض');
      const input = new TextInputBuilder().setCustomId('quantity').setLabel('الكمية المراد إعطاؤها').setPlaceholder('أدخل عدداً صحيحاً').setStyle(TextInputStyle.Short).setMinLength(1).setMaxLength(5).setRequired(true);
      modal.addComponents(new ActionRowBuilder().addComponents(input));
      await interaction.showModal(modal);
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'bag_use_pick') {
      const productId = interaction.values[0], item = bagData.users[interaction.user.id]?.[productId];
      if (!item || Number(item.quantity) < 1) { await safeReply(interaction, 'هذا العنصر لم يعد متوفراً في حقيبتك.'); return; }
      const name = item.name;
      item.quantity -= 1;
      const remaining = item.quantity;
      if (remaining <= 0) delete bagData.users[interaction.user.id][productId];
      await saveBagData();
      await safeReply(interaction, `تم استخدام **${name}** بنجاح. المتبقي: **${Math.max(0, remaining)}**`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('bag_give_amount_')) {
      const match = interaction.customId.match(/^bag_give_amount_(\d+)_(.+)$/);
      if (!match) { await safeReply(interaction, 'تعذر تحديد بيانات عملية الإعطاء.'); return; }
      const [, targetId, productId] = match, quantityText = interaction.fields.getTextInputValue('quantity').trim();
      if (!/^\d+$/.test(quantityText) || !Number.isSafeInteger(Number(quantityText)) || Number(quantityText) < 1) {
        await safeReply(interaction, 'أدخل كمية صحيحة أكبر من صفر.'); return;
      }
      const quantity = Number(quantityText), source = bagData.users[interaction.user.id]?.[productId];
      if (!source || Number(source.quantity) < quantity) { await safeReply(interaction, 'الكمية المطلوبة غير متوفرة في حقيبتك.'); return; }
      const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!targetMember || targetMember.user.bot) { await safeReply(interaction, 'لم يتم العثور على العضو المستلم.'); return; }
      const itemName = source.name;
      addBagItem(targetId, source, quantity);
      source.quantity -= quantity;
      if (source.quantity <= 0) delete bagData.users[interaction.user.id][productId];
      await saveBagData();
      await safeReply(interaction, `تم إعطاء **${quantity} × ${itemName}** إلى **${targetMember.user.username}** بنجاح.`);
      return;
    }

    // متجر IKEA: فتح قائمة المنتجات
    if (interaction.isStringSelectMenu() && interaction.customId === 'ikea_store_menu') {
      if (interaction.values[0] !== 'ikea') return;
      await interaction.reply({ ...ikeaProductMenu(0), ephemeral: true });
      return;
    }

    // متجر IKEA: اختيار منتج وعرض تفاصيله
    if (interaction.isStringSelectMenu() && interaction.customId === 'ikea_product_pick') {
      const product = ikeaProducts.find(item => item.id === interaction.values[0]);
      if (!product) {
        await safeReply(interaction, 'هذا المنتج لم يعد موجوداً في المتجر.');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle(product.name)
        .setDescription(`${product.description}\n\n**السعر: ${product.price}**`)
        .setImage(product.imageUrl)
        .setFooter({ text: '© SOUTH TOWN | IKEA' });

      const buyButton = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`ikea_buy_${product.id}`)
          .setLabel('شراء')
          .setEmoji('🛒')
          .setStyle(ButtonStyle.Success)
      );
      await interaction.reply({ embeds: [embed], components: [buyButton], ephemeral: true });
      return;
    }

    // متجر IKEA: شراء المنتج وإضافته إلى حقيبة العضو
    if (interaction.isButton() && interaction.customId.startsWith('ikea_buy_')) {
      const productId = interaction.customId.slice('ikea_buy_'.length);
      const product = ikeaProducts.find(item => item.id === productId);
      if (!product) {
        await safeReply(interaction, 'هذا المنتج لم يعد موجوداً في متجر IKEA.');
        return;
      }

      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب في SOUTH Bank. أنشئ حساباً بنكياً أولاً حتى تتمكن من الشراء.');
        return;
      }

      const priceText = String(product.price || '').replace(/,/g, '').trim();
      const priceMatch = priceText.match(/^(\d+(?:\.\d+)?)\s*/);
      const price = priceMatch ? Number(priceMatch[1]) : NaN;
      if (!Number.isSafeInteger(price) || price <= 0) {
        await safeReply(interaction, 'سعر هذا المنتج غير صالح للشراء. يرجى إبلاغ الإدارة لتعديل سعره إلى مبلغ صحيح بالأرقام.');
        return;
      }

      const balance = Number(account.balance) || 0;
      if (balance < price) {
        await safeReply(interaction, `رصيدك غير كافٍ لشراء هذا المنتج.\nالسعر: **${price.toLocaleString('en-US')}**\nرصيدك الحالي: **${balance.toLocaleString('en-US')}**`);
        return;
      }

      account.balance = balance - price;
      addBagItem(interaction.user.id, product, 1);
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'ikea_purchase',
        amount: price,
        description: `شراء منتج IKEA: ${String(product.name || 'منتج')}`,
        productId: product.id,
        createdAt: Date.now()
      });
      await saveBankData();
      await saveBagData();

      const receipt = makePanelEmbed(
        '__**تم شراء المنتج بنجاح!**__\n\n' +
        `__**المنتج: ${String(product.name || 'منتج')}**__\n` +
        `__**المبلغ المدفوع: ${price.toLocaleString('en-US')}**__\n` +
        '__**تمت إضافة المنتج إلى حقيبتك.**__\n' +
        `__**رصيدك المتبقي: ${account.balance.toLocaleString('en-US')}**__`
      );
      await interaction.reply({ embeds: [receipt], ephemeral: true });
      return;
    }

    // متجر IKEA: التنقل بين صفحات المنتجات
    if (interaction.isButton() && /^ikea_products_(prev|next)_\d+$/.test(interaction.customId)) {
      const match = interaction.customId.match(/^ikea_products_(prev|next)_(\d+)$/);
      const direction = match[1];
      const currentPage = Number(match[2]);
      const nextPage = currentPage + (direction === 'next' ? 1 : -1);
      await interaction.update(ikeaProductMenu(nextPage));
      return;
    }

    // =====================================
    // طلب عضويات المتجر
    // =====================================

    if (interaction.isButton() && interaction.customId.startsWith('store_buy_')) {
      const key = interaction.customId.replace('store_buy_', '');
      const membership = STORE_MEMBERSHIPS[key];

      if (!membership) {
        await safeReply(interaction, 'هذه العضوية غير موجودة.');
        return;
      }

      const member = await interaction.guild.members.fetch(interaction.user.id);

      if (hasRole(member, membership.roleId)) {
        await safeReply(
          interaction,
          `أنت تملك عضوية **${membership.name}** بالفعل.\nلا تحتاج إلى طلب هذه العضوية مرة أخرى.`
        );
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const result = await createStoreTicket(interaction, key);

      await interaction.editReply({
        content: result.existing
          ? `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}\nيرجى إكمال طلبك داخل التذكرة الحالية.`
          : `تم فتح طلب عضوية **${membership.name}** بنجاح.\nتفضل بالدخول إلى تذكرتك: ${result.channel}`
      });

      return;
    }

    // =====================================
    // زر التفعيل
    // =====================================


    // =====================================
    // نظام نقاط الإدارة
    // =====================================

    if (interaction.isStringSelectMenu() && interaction.customId === 'identities_menu') {
      const selected = interaction.values[0];

      if (selected === 'create_identity') {
        const member = await getMember(interaction);
        const identities = getUserIdentities(interaction.user.id);
        const limit = getIdentityLimit(member);
        const active = identities.filter(item => ['pending', 'approved'].includes(item.status));
        if (active.some(item => item.status === 'pending')) {
          await safeReply(interaction, 'عندك طلب شخصية قيد المراجعة. انتظر قرار الإدارة قبل إنشاء شخصية أخرى.');
          return;
        }
        if (active.length >= limit) {
          await safeReply(interaction, `وصلت للحد المسموح لك وهو **${limit} شخصيات**.`);
          return;
        }
        await interaction.showModal(twitterModal('identity_create_modal', 'إنشاء شخصية جديدة', [
          { id: 'identity_name', label: 'اسم الشخصية', max: 60 },
          { id: 'identity_age', label: 'العمر', max: 3 },
          { id: 'identity_nationality', label: 'الجنسية', max: 40 },
          { id: 'identity_birthdate', label: 'تاريخ الميلاد', max: 30, placeholder: 'مثال: 2000/01/25' }
        ]));
        return;
      }

      const identities = getUserIdentities(interaction.user.id);
      if (!identities.length) {
        await safeReply(interaction, 'ما عندك أي شخصية مسجلة حالياً. اختر إنشاء شخصية للبدء.');
        return;
      }

      if (selected === 'identity_login') {
        const choices = identities.filter(item => item.status === 'approved');
        if (!choices.length) {
          await safeReply(interaction, 'ما عندك شخصية مقبولة. أنشئ شخصية وانتظر موافقة الإدارة أولاً.');
          return;
        }
        await interaction.reply({ content: '__**اختر الشخصية التي تريد تسجيل الدخول بها:**__', components: [identityPicker('identity_login_pick', 'اختر شخصيتك', choices)], ephemeral: true });
        return;
      }

      if (selected === 'identity_logout') {
        const choices = identities.filter(item => item.status === 'approved' && item.loggedIn);
        if (!choices.length) {
          await safeReply(interaction, 'ما عندك أي شخصية مسجلة دخول حالياً.');
          return;
        }
        await interaction.reply({ content: '__**اختر الشخصية التي تريد تسجيل الخروج منها:**__', components: [identityPicker('identity_logout_pick', 'اختر شخصيتك', choices)], ephemeral: true });
        return;
      }

      if (selected === 'view_identities') {
        await interaction.reply({ content: '__**اختر الشخصية التي تريد عرض بياناتها:**__', components: [identityPicker('identity_view_pick', 'اختر شخصية', identities)], ephemeral: true });
        return;
      }
      await safeReply(interaction, 'الخيار المحدد غير معروف.');
      return;
    }

    if (interaction.isStringSelectMenu() && ['identity_login_pick','identity_logout_pick','identity_view_pick'].includes(interaction.customId)) {
      const identity = getUserIdentities(interaction.user.id).find(item => item.id === interaction.values[0]);
      if (!identity) {
        await safeReply(interaction, 'لم يتم العثور على الشخصية. افتح القائمة من جديد.');
        return;
      }
      if (interaction.customId === 'identity_login_pick') {
        if (identity.status !== 'approved') {
          await safeReply(interaction, 'لا يمكن تسجيل الدخول إلا بشخصية مقبولة من الإدارة.');
          return;
        }
        if (identity.loggedIn) {
          await safeReply(interaction, `شخصية **${identity.name}** مسجلة دخول بالفعل.`);
          return;
        }
        identity.loggedIn = true;
        identity.loggedInAt = Date.now();
        await saveIdentities();
        await safeReply(interaction, `__**تم تسجيل دخول شخصية ${identity.name} بنجاح.**__
__**تقدر الآن تستخدم لوحات الرول بلاي أثناء الرحلة.**__`);
        return;
      }
      if (interaction.customId === 'identity_logout_pick') {
        if (!identity.loggedIn) {
          await safeReply(interaction, 'هذه الشخصية مسجلة خروج بالفعل.');
          return;
        }
        identity.loggedIn = false;
        identity.loggedOutAt = Date.now();
        await saveIdentities();
        await safeReply(interaction, `__**تم تسجيل خروج شخصية ${identity.name} بنجاح.**__`);
        return;
      }
      const labels = { pending: 'قيد المراجعة', approved: 'مقبولة', rejected: 'مرفوضة' };
      const details = '__**بيانات الشخصية في SOUTH TOWN**__\n\n' +
        `__**اسم الشخصية:**__ ${identity.name}
` +
        `__**العمر:**__ ${identity.age}
` +
        `__**الجنسية:**__ ${identity.nationality}
` +
        `__**تاريخ الميلاد:**__ ${identity.birthdate}
` +
        `__**حالة الهوية:**__ ${labels[identity.status] || identity.status}
` +
        (identity.status === 'approved' ? `__**حالة الدخول:**__ ${identity.loggedIn ? 'مسجل دخول' : 'مسجل خروج'}` : '');
      await safeReply(interaction, details);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'identity_create_modal') {
      const name = interaction.fields.getTextInputValue('identity_name').trim();
      const ageText = interaction.fields.getTextInputValue('identity_age').trim();
      const nationality = interaction.fields.getTextInputValue('identity_nationality').trim();
      const birthdate = interaction.fields.getTextInputValue('identity_birthdate').trim();
      const age = Number(ageText);

      if (!name || !Number.isInteger(age) || age < 1 || age > 120 || !nationality || !birthdate) {
        await safeReply(interaction, 'تأكد من إدخال اسم صحيح وعمر من 1 إلى 120 وجميع البيانات المطلوبة.');
        return;
      }

      const member = await getMember(interaction);
      const identities = getUserIdentities(interaction.user.id);
      const limit = getIdentityLimit(member);
      const active = identities.filter(item => ['pending', 'approved'].includes(item.status));
      if (active.some(item => item.status === 'pending')) {
        await safeReply(interaction, 'عندك طلب شخصية قيد المراجعة. انتظر قرار الإدارة.');
        return;
      }
      if (active.length >= limit) {
        await safeReply(interaction, `وصلت للحد المسموح لك وهو **${limit} شخصيات**.`);
        return;
      }

      const reviewChannel = await interaction.guild.channels.fetch(IDENTITY_REVIEW_CHANNEL_ID).catch(() => null);
      if (!reviewChannel || !reviewChannel.isTextBased()) {
        await safeReply(interaction, 'تعذر العثور على روم مراجعة الهويات. يرجى إبلاغ الإدارة.');
        return;
      }

      const identity = {
        id: crypto.randomUUID(),
        userId: interaction.user.id,
        name,
        age,
        nationality,
        birthdate,
        status: 'pending',
        submittedAt: Date.now(),
        reviewedBy: null,
        reviewedAt: null,
        loggedIn: false
      };
      identities.push(identity);
      identitiesData.users[interaction.user.id] = identities;
      await saveIdentities();

      const embed = makePanelEmbed(
        '__**طلب إنشاء هوية جديدة**__\n\n' +
        `__**العضو:**__ <@${interaction.user.id}>\n` +
        `__**اسم الشخصية:**__ ${name}\n` +
        `__**العمر:**__ ${age}\n` +
        `__**الجنسية:**__ ${nationality}\n` +
        `__**تاريخ الميلاد:**__ ${birthdate}\n\n` +
        '__**يرجى مراجعة البيانات واختيار قبول أو رفض.**__'
      );

      try {
        await sendPanel(reviewChannel, {
          embeds: [embed],
          components: [identityReviewButtons(interaction.user.id, identity.id)]
        });
      } catch (error) {
        identitiesData.users[interaction.user.id] = identities.filter(item => item.id !== identity.id);
        await saveIdentities();
        throw error;
      }

      await safeReply(interaction, 'تم إرسال هويتك إلى الإدارة للمراجعة. انتظر قرار القبول أو الرفض.');
      return;
    }

    if (interaction.isButton() && /^identity_(approve|reject)_\d+(?:_[A-Za-z0-9_-]+)?$/.test(interaction.customId)) {
      const [, decision, userId, identityId] = interaction.customId.match(/^identity_(approve|reject)_(\d+)(?:_([A-Za-z0-9_-]+))?$/);
      const reviewer = await getMember(interaction);
      if (!hasRole(reviewer, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'هذا الزر مخصص للإدارة فقط.');
        return;
      }

      const identity = getUserIdentities(userId).find(item => identityId ? item.id === identityId : item.status === 'pending');
      if (!identity || identity.status !== 'pending') {
        await safeReply(interaction, 'تمت مراجعة هذا الطلب مسبقًا أو لم يعد موجودًا.');
        return;
      }

      await interaction.deferUpdate();

      identity.status = decision === 'approve' ? 'approved' : 'rejected';
      identity.reviewedBy = interaction.user.id;
      identity.reviewedAt = Date.now();

      if (decision === 'approve') {
        identity.approvedBy = interaction.user.id;
        await awardAdminPoints(interaction.user.id, 2, `قبول هوية العضو ${userId}`, interaction.user.id);
      }
      await saveIdentities();

      const statusText = decision === 'approve'
        ? `__**تم قبول الهوية بواسطة:**__ <@${interaction.user.id}>\n__**حصل الإداري على نقطتين.**__`
        : `__**تم رفض الهوية بواسطة:**__ <@${interaction.user.id}>`;

      const updatedEmbed = EmbedBuilder.from(interaction.message.embeds[0])
        .setDescription(interaction.message.embeds[0].description + '\n\n' + statusText)
        .setColor(decision === 'approve' ? '#18A558' : '#D60000');

      await interaction.editReply({ embeds: [updatedEmbed], components: [] });

      const applicant = await client.users.fetch(userId).catch(() => null);
      if (applicant) {
        await applicant.send(decision === 'approve'
          ? 'تم قبول هويتك في SOUTH TOWN. تقدر تكمل خطوات تسجيل الدخول بالرحلة.'
          : 'نعتذر، تم رفض طلب هويتك في SOUTH TOWN. يمكنك التواصل مع الإدارة لمعرفة السبب.').catch(() => {});
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'admin_points_menu') {
      const selected = interaction.values[0];
      const member = await getMember(interaction);

      if (selected === 'my_points') {
        await safeReply(interaction,
          `__**رصيد نقاطك في SOUTH TOWN**__\n\n__**عدد النقاط: ${getAdminPoints(interaction.user.id)}**__`
        );
        return;
      }

      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'هذا الخيار مخصص لحاملي رتبة إدارة النقاط فقط.');
        return;
      }

      await interaction.reply({
        content: selected === 'lookup'
          ? '__**اختر الإداري الذي تريد كشف نقاطه.**__'
          : selected === 'add'
            ? '__**اختر الإداري الذي تريد إضافة نقاط له.**__'
            : '__**اختر الإداري الذي تريد إزالة نقاط منه.**__',
        components: [adminPointsTargetMenu(selected)],
        ephemeral: true
      });
      return;
    }

    if (interaction.isUserSelectMenu() && interaction.customId.startsWith('admin_points_target_')) {
      const action = interaction.customId.replace('admin_points_target_', '');
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الخيار.');
        return;
      }

      const targetId = interaction.values[0];
      const target = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!target) {
        await safeReply(interaction, 'تعذر العثور على الإداري المحدد.');
        return;
      }

      if (!hasRole(target, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'يمكن إدارة نقاط أصحاب رتبة الإدارة المحددة فقط.');
        return;
      }

      if (action === 'lookup') {
        await interaction.update({
          content: `__**كشف نقاط الإداري**__\n\n__**الإداري:**__ ${target}\n__**مجموع النقاط:**__ ${getAdminPoints(targetId)}`,
          components: []
        });
        return;
      }

      if (action !== 'add' && action !== 'remove') {
        await safeReply(interaction, 'العملية المحددة غير صحيحة.');
        return;
      }
      await interaction.showModal(adminPointsAdjustmentModal(action, targetId));
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('admin_points_adjust_')) {
      const parts = interaction.customId.split('_');
      const action = parts[3];
      const targetId = parts.slice(4).join('_');
      const member = await getMember(interaction);

      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية تعديل نقاط الإداريين.');
        return;
      }

      const amount = Number(interaction.fields.getTextInputValue('amount').trim());
      const reason = interaction.fields.getTextInputValue('reason').trim();
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        await safeReply(interaction, 'اكتب عدد نقاط صحيحاً أكبر من صفر.');
        return;
      }
      if (!reason) {
        await safeReply(interaction, 'يرجى كتابة سبب تعديل النقاط.');
        return;
      }

      const target = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!target) {
        await safeReply(interaction, 'تعذر العثور على الإداري المحدد.');
        return;
      }

      try {
        const total = await changeAdminPoints({
          userId: targetId, amount, reason, action, actorId: interaction.user.id
        });
        await safeReply(interaction,
          `__**تم ${action === 'add' ? 'إضافة' : 'إزالة'} النقاط بنجاح.**__\n\n__**الإداري:**__ ${target}\n__**التعديل:**__ ${action === 'add' ? '+' : '-'}${amount}\n__**الرصيد الجديد:**__ ${total}\n__**السبب:**__ ${reason}`
        );
      } catch (error) {
        await safeReply(interaction, error.message);
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'games_main_menu') {
      const selected = interaction.values[0];
      if (selected === 'start_trip') {
        await interaction.showModal(twitterModal('games_start_modal', 'بدء رحلة', [
          { id: 'host_id', label: 'أيدي الهوست', max: 80 },
          { id: 'assistant_id', label: 'مساعد الهوست', max: 80 },
          { id: 'gmc', label: 'GMC', max: 80 },
          { id: 'game_time', label: 'وقت الرحلة', max: 100 },
          { id: 'alerts', label: 'تنبيهات الرحلة', max: 500, paragraph: true }
        ]));
        return;
      }
      if (selected === 'renew') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار التجديد.');
          return;
        }
        await interaction.showModal(twitterModal('games_renew_modal', 'إشعار تجديد رحلة', [
          { id: 'new_host_id', label: 'أيدي الهوست الجديد', max: 80 },
          { id: 'renew_instructions', label: 'تعليمات التجديد', max: 500, paragraph: true }
        ]));
        return;
      }
      if (selected === 'hurricane') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل هذا التنبيه.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const description = '__**• South town, Close -**__\n__**- South Town Games**__\n\nاعزائي اعضاء ساوث تاون نود إعلامكم بحدوث إعصار بالمدينة، وللحفاظ على سلامتكم يرجى من الجميع المسافرة والخروج من الرحلة، وشكرًا لكم.';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال تنبيه الإعصار.');
        return;
      }
      if (selected === 'alerts') {
        await interaction.reply({
          content: '__**- لوحة التحكم**__\n__**اختر نوع التنبيه من القائمة بالأسفل**__',
          components: [gamesAlertMenu()], ephemeral: true
        });
        return;
      }
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_renew_modal') {
      const newHostId = interaction.fields.getTextInputValue('new_host_id').trim();
      const renewInstructions = interaction.fields.getTextInputValue('renew_instructions').trim();
      if (!newHostId) {
        await safeReply(interaction, 'يرجى كتابة أيدي الهوست الجديد.');
        return;
      }
      await interaction.deferReply({ ephemeral: true });
      const state = await readGamesState();
      if (!state.activeTrip) {
        await interaction.editReply('انتهت الرحلة النشطة أو لم تعد موجودة، لم يتم إرسال إشعار التجديد.');
        return;
      }
      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }
      const renewalEmoji = await interaction.guild.emojis.fetch(GAMES_EMOJI_ID).catch(() => null);
      const emojiText = renewalEmoji ? renewalEmoji.toString() : '';
      const description =
        '__**إشعار تجديد رحلة.**__\n\n' +
        `__**- أيدي الهوست الجديد:**__ ${emojiText} ${newHostId}\n` +
        `__**- تعليمات التجديد:**__ ${renewInstructions || 'يرجى الالتزام بتعليمات التجديد.'}\n\n` +
        '__**- Last Location:**__ الخروج من الرحلة الحالية والدخول على الهوست الجديد.\n\n' +
        '__**تنبيه: أول عشر دقايق يمنع الإجرام.**__';
      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      await interaction.editReply('تم إرسال إشعار تجديد الرحلة.');
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_start_modal') {
      const hostId = interaction.fields.getTextInputValue('host_id').trim();
      const assistantId = interaction.fields.getTextInputValue('assistant_id').trim();
      const gmc = interaction.fields.getTextInputValue('gmc').trim();
      const gameTime = interaction.fields.getTextInputValue('game_time').trim();
      const alerts = interaction.fields.getTextInputValue('alerts').trim();
      await interaction.deferReply({ ephemeral: true });
      const channel = await client.channels.fetch(GAMES_START_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم إعلان بدء الرحلة.');
        return;
      }
      const description =
        '__**South Town Games.**__\n' +
        '__**- South Town Games**__\n' +
        `__**- ID HosT :**__ ${hostId}\n` +
        `__**- ID Assistant:**__ ${assistantId}\n` +
        `__**- GMC :**__ ${gmc}\n` +
        `__**-Time Game :**__ ${gameTime}\n\n` +
        '__**الرجاء الاتزام بالقوانين : - Alerts**__\n' +
        '__**(1) - اضافة الهوست للمقدرة على التجوين**__\n' +
        '__**(2) - عدم التجوين قبل الوقت**__\n' +
        '__**(3) - عدم ازعاج الهوست**__\n' +
        '__**(4) - الالتزام بجميع القوانين**__' +
        (alerts ? `\n\n__**تنبيهات الرحلة: ${alerts}**__` : '');
      const sent = await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      try {
        const emoji = await interaction.guild.emojis.fetch(GAMES_EMOJI_ID);
        if (emoji) await sent.react(emoji);
      } catch (error) {
        console.error('تعذر إضافة إيموجي الرحلة:', error.message);
      }
      await saveGamesState({ activeTrip: { hostId, assistantId, gmc, gameTime, alerts, hostName: interaction.member?.displayName || interaction.user.globalName || interaction.user.username, messageId: sent.id, channelId: GAMES_START_CHANNEL_ID, startedAt: Date.now(), startedBy: interaction.user.id } });
      await awardAdminPoints(interaction.user.id, 5, 'إقامة قيم', interaction.user.id);
      await interaction.editReply('تم إعلان بدء الرحلة وتسجيلها كرحلة نشطة، وإضافة 5 نقاط لك.');
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'games_alert_menu') {
      const selected = interaction.values[0];

      if (selected === 'kick_vote') {
        await interaction.showModal(twitterModal(
          'games_kick_vote_modal',
          'تصويت طرد لاعب',
          [
            { id: 'player_name', label: 'اسم اللاعب', max: 80 },
            { id: 'player_id', label: 'آيدي اللاعب', max: 30 },
            { id: 'kick_reason', label: 'سبب التصويت', max: 500, paragraph: true }
          ]
        ));
        return;
      }

      if (selected === 'continue_trip') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار استمرار الرحلة.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const description =
          '__**اشعار تنبيه استمرار**__\n\n' +
          '__**11 - التنبيه: ننبهكم اعزائي ركاب الطائرة باستمرار الرحله.**__\n\n' +
          '__**- متمنين لكم التوفيق.**__';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال إشعار استمرار الرحلة.');
        return;
      }

      if (selected === 'start_trip_alert') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار بدء الرحلة.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const hostName = state.activeTrip.hostName || 'الهوست';
        const description =
          '__**اشعار تنبيه بداء رحله**__\n\n' +
          `__**- التنبيه ( فكينا القيم هوست ${hostName} :)**__\n\n` +
          '__**- متمنين لكم التوفيق.**__';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال إشعار تنبيه بدء الرحلة.');
        return;
      }

      if (selected === 'admin_alert') {
        await interaction.showModal(twitterModal(
          'games_admin_alert_modal',
          'تنبيه إداري',
          [
            { id: 'admin_alert_text', label: 'اكتب نص التنبيه', max: 1000, paragraph: true }
          ]
        ));
        return;
      }

      const names = { continue_trip: 'استمرار الرحله', start_trip_alert: 'بداء رحله', admin_alert: 'تنبيه اداري' };
      await safeReply(interaction, `اخترت: **${names[selected] || 'تنبيه'}**. لم يتم تحديد الإجراء الخاص بهذا النوع بعد.`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_admin_alert_modal') {
      const alertText = interaction.fields.getTextInputValue('admin_alert_text').trim();

      if (!alertText) {
        await safeReply(interaction, 'يرجى كتابة نص التنبيه الإداري.');
        return;
      }

      await interaction.deferReply({ ephemeral: true });
      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }

      const description =
        '__**اشعار : تنبيه اداري**__\n\n' +
        `__**التنبيه (${alertText})**__\n\n` +
        '__**متمنين لكم التوفيق**__';

      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      await interaction.editReply('تم إرسال إشعار التنبيه الإداري.');
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_kick_vote_modal') {
      const playerName = interaction.fields.getTextInputValue('player_name').trim();
      const playerId = interaction.fields.getTextInputValue('player_id').trim();
      const kickReason = interaction.fields.getTextInputValue('kick_reason').trim();

      if (!playerName || !playerId || !kickReason) {
        await safeReply(interaction, 'يرجى تعبئة جميع بيانات تصويت طرد اللاعب.');
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }

      const description =
        '__**SOUTH TOWN**__\n\n' +
        '__**التصويت على طرد لاعب**__\n\n' +
        '__**نود إعلامكم بوجود تصويت على طرد أحد اللاعبين من القيم، وذلك بسبب مخالفته أو تخريبه داخل المدينة.**__\n\n' +
        `__**اسم اللاعب:**__ ${playerName}\n\n` +
        `__**آيدي اللاعب:**__ ${playerId}\n\n` +
        `__**سبب التصويت:**__ ${kickReason}\n\n` +
        '__**يرجى من جميع اللاعبين التوجه إلى القيم والمشاركة في التصويت على اللاعب.**__\n\n' +
        '__**SOUTH TOWN GAMES**__';

      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });

      await interaction.editReply('تم إرسال بانل تصويت طرد اللاعب في روم التنبيهات.');
      return;
    }

    if (interaction.isButton() && interaction.customId === 'activate_member') {
      const modal = new ModalBuilder()
        .setCustomId('activation_form')
        .setTitle('تفعيل العضوية');

      const input = new TextInputBuilder()
        .setCustomId('psn_id')
        .setLabel('اكتب ايديك سوني')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(30);

      modal.addComponents(
        new ActionRowBuilder().addComponents(input)
      );

      await interaction.showModal(modal);
      return;
    }

    // =====================================
    // نموذج التفعيل
    // =====================================

    if (interaction.isModalSubmit() && interaction.customId === 'activation_form') {
      const psnId = interaction.fields
        .getTextInputValue('psn_id')
        .trim();

      if (!psnId) {
        await safeReply(interaction, 'اكتب ايدي سوني صحيح.');
        return;
      }

      try {
        const member = await interaction.guild.members.fetch(interaction.user.id);

        await member.setNickname(psnId);
        await member.roles.remove(REMOVE_ROLE_ID);
        await member.roles.add(ADD_ROLE_ID);

        await safeReply(
          interaction,
          `تم تفعيل عضويتك بنجاح.\nايدي السوني: **${psnId}**`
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
      const allChannels = await guild.channels.fetch();

      const existing = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === 'founder' &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existing) {
        await interaction.editReply({
          content: `عندك تذكرة فاوندرية مفتوحة بالفعل: ${existing}`
        });
        return;
      }

      const number = await getNextTicketNumber('founder', allChannels);

      const ticketChannel = await guild.channels.create({
        name: `founder-${number}`,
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

      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذكرة طَلب الفاوندرية لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طَلبك بالتفصيل وإنتظار الرد، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
        '__**٢- نتمنى لكُم التوفيق والامتنان الكامِل.**__'
      );

      await sendPanel(ticketChannel, {
        content: `<@${interaction.user.id}> <@&${FOUNDER_ROLE_ID}>`,
        embeds: [embed],
        components: founderTicketButtons(false, true),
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
    // اختيار نوع التذكرة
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
            ? `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}`
            : `تم فتح تذكرة المتجر بنجاح: ${result.channel}`
        });

        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const guild = interaction.guild;
      const config = TICKET_TYPES[selected];
      const allChannels = await guild.channels.fetch();

      const existing = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === selected &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existing) {
        await interaction.editReply({
          content: `عندك تذكرة مفتوحة بالفعل: ${existing}`
        });
        return;
      }

      const number = await getNextTicketNumber(
        config.prefix,
        allChannels
      );

      const ticketName = `${config.prefix}-${number}`;

      let staffRole;

      if (selected === 'management') {
        staffRole = REVIEW_ROLE_ID;
      } else if (selected === 'add_item') {
        staffRole = ITEM_ROLE_ID;
      } else {
        staffRole = SUPPORT_ROLE_ID;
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
            id: staffRole,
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

      let description;
      let title;

      if (selected === 'complaint') {
        title = '__**SOUTH TOWN | Complaint**__';

        description =
          '__**مرحبا بك داخل تذكرة الشكاوى لدى ساوث.**__\n\n' +
          '__**1 - يرجى عزيزي العضو شرح الشكوى بالكامل مع توضيح تفاصيل المشكلة.**__\n\n' +
          '__**2 - يرجى إرفاق الأدلة والصور إن وجدت.**__\n\n' +
          '__**3 - يُرجى عدم الإزعاج أو منشن الإدارة بشكل متكرر، وسيتم الرد عليك بأقرب وقت.**__\n\n' +
          '__**نتمنى لكم التوفيق والامتنان الكامل.**__';
      } else if (selected === 'management') {
        title = '__**SOUTH TOWN | High Management**__';

        description =
          '__**- مَرحبا بِكَم داخِل تَذكِرة الإدارة العُليا لدى ساوث.**__\n\n' +
          '__**- يُرجى كتابة سَبب فتح التذكرة بوضوح، وفتح التذكرة بدون سبب واضح يُؤدي إلى باند (ساعة).**__';
      } else if (selected === 'add_item') {
        title = '__**SOUTH TOWN | Add Item**__';

        description =
          '__**مرحبا بك داخل تذكرة الأغراض لدى ساوث.**__\n\n' +
          '__**يُرجى عزيزي العضو كتابة إسم الغرض والمشكلة الي صارت معك بالتفصيل مع إرسال الدليل إن وجد.**__\n\n' +
          '__**نتمنى لكُم التوفيق والامتنان الكامِل.**__';
      } else {
        title = '__**SOUTH TOWN | Support**__';

        description =
          '__**مرحبا بك داخل تذكرة طاقم الإدارة والدعم لدى ساوث.**__\n\n' +
          '__**1 - يُرجى عزيزي العضو كتابة مُبتغاك بالكامل سواء مساعدة أو رتبة معينة وإنتظار الاداري المطلوب.**__\n\n' +
          '__**2 - نتمنى لكم التوفيق والامتنان الكامل.**__';
      }

      const embed = makePanelEmbed(description, title);

      await sendPanel(ticketChannel, {
        content: `<@${interaction.user.id}> <@&${staffRole}>`,
        embeds: [embed],
        components: openTicketButtons(false),
        allowedMentions: {
          users: [interaction.user.id],
          roles: [staffRole]
        }
      });

      await interaction.editReply({
        content: `تم فتح تذكرتك بنجاح: ${ticketChannel}`
      });

      return;
    }

    // =====================================
    // تحقق القناة لأزرار التذاكر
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
          'هذا الزر مخصص لطاقم التذكرة.'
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

      const founder = data.type === 'founder';
      const founderOpen =
        interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: founder
          ? founderTicketButtons(true, founderOpen)
          : openTicketButtons(true)
      });

      const embed = makePanelEmbed(
        `__**عزيزي العضو لقد تم إستلام تذكرتك من قبل الاداري ${interaction.user} يرجى الالتزام بالقواعد وإحترام اداري طاقم ساوث.**__\n\n` +
        '__**- طاقم ساوث يتمنى لك كامل التوفيق المهني والتقني.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
      });

      await awardAdminPoints(interaction.user.id, 2, 'استلام تذكرة', interaction.user.id);
      await safeReply(interaction, 'تم استلام التذكرة وإضافة نقطتين إلى رصيدك.');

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

      const founder = data.type === 'founder';
      const founderOpen =
        interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: founder
          ? founderTicketButtons(false, founderOpen)
          : openTicketButtons(false)
      });

      const embed = makePanelEmbed(
        `__**تم ترك التذكرة من قبل الاداري ${interaction.user}**__\n\n` +
        '__**عزيزي العضو انتظر حتى يأتي احد اعضاء طاقم الادارة ليستكمل في خدمتك.**__\n\n' +
        '__**مع تحيات ادارة ساوث.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
      });

      await interaction.followUp({
        content: 'تم فك استلام التذكرة.',
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تحويل تذكرة الفاوندرية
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

      if (interaction.channel.parentId !== FOUNDER_CATEGORY_ID) {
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

      const embed = makePanelEmbed(
        '__**تم تحويل التذكرة إلى المسؤولين بنجاح.**__\n\n' +
        '__**أصبحت التذكرة الآن مخصصة للمسؤولين، ولم تعد رتبة الفاوندرية قادرة على مشاهدتها.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        await safeReply(
          interaction,
          'إغلاق التذكرة مخصص لطاقم التذكرة.'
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

      if (['management', 'add_item', 'store'].includes(data.type)) {
        await interaction.reply({
          content: data.type === 'store'
            ? 'تم إغلاق تذكرة المتجر وحذفها مباشرة.'
            : data.type === 'add_item'
              ? 'تم إغلاق تذكرة الأغراض وحذفها مباشرة.'
              : 'تم إغلاق تذكرة الإدارة العليا وحذفها.',
          ephemeral: true
        });

        await interaction.channel.delete(
          `Ticket closed by ${interaction.user.tag}`
        );

        return;
      }

      const config = TICKET_TYPES[data.type];

      if (!config?.reviewCategory) {
        await safeReply(
          interaction,
          'لا توجد فئة مراجعة محددة لهذا النوع من التذاكر.'
        );
        return;
      }

      data.status = 'closed';

      await interaction.channel.setParent(config.reviewCategory);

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
        '__**عزيزي الاداري يرجى تحديد اذا كان عمل الاداري سليم او غير سليم.**__'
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

      await sendPanel(interaction.channel, {
        embeds: [reviewEmbed],
        components: [evaluationRow, deleteRow]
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

      const embed = makePanelEmbed(
        result === 'good'
          ? `__**تم تقييم عمل الإداري بأنه سليم بواسطة ${interaction.user}.**__`
          : `__**تم تقييم عمل الإداري بأنه غير سليم بواسطة ${interaction.user}.**__`
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        `Ticket deleted by ${interaction.user.tag}`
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
          'هذه القائمة مخصصة لطاقم التذكرة فقط.'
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
        const modal = twitterModal(
          'support_rename_modal',
          'تغيير اسم التذكرة',
          [
            {
              id: 'new_ticket_name',
              label: 'اكتب اسم التذكرة الجديد',
              max: 90
            }
          ]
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
          content: `نرجو منك الحضور إلى تذكرتك <@${data.owner}>`,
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

      const embed = makePanelEmbed(
        `__**تمت إضافة <@${userId}> إلى التذكرة.**__`
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        `تم تغيير اسم التذكرة إلى **${newName}**.`
      );

      return;
    }

    // =====================================
    // تويتر: القائمة الرئيسية
    // =====================================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'twitter_menu'
    ) {
      const selected = interaction.values[0];
      const accounts = getUserAccounts(interaction.user.id);
      const active = getActiveAccount(interaction.user.id);

      if (selected === 'create') {
        const member = await interaction.guild.members.fetch(
          interaction.user.id
        );

        const unlimited = TWITTER_MEMBERSHIP_ROLES.some(
          role => hasRole(member, role)
        );

        if (!unlimited && accounts.length >= 2) {
          await safeReply(
            interaction,
            'وصلت للحد الأقصى، تقدر تنشئ حسابين فقط بدون عضوية.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_create',
            'إنشاء حساب تويتر',
            [
              {
                id: 'username',
                label: 'اسم المستخدم بدون @',
                max: 20
              },
              {
                id: 'display',
                label: 'الاسم الظاهر',
                max: 32
              },
              {
                id: 'password',
                label: 'كلمة المرور',
                max: 64
              },
              {
                id: 'bio',
                label: 'النبذة التعريفية',
                max: 160,
                required: false,
                paragraph: true
              }
            ]
          )
        );

        return;
      }

      if (selected === 'login') {
        await interaction.showModal(
          twitterModal(
            'twitter_login',
            'تسجيل دخول تويتر',
            [
              {
                id: 'username',
                label: 'اسم المستخدم',
                max: 20
              },
              {
                id: 'password',
                label: 'كلمة المرور',
                max: 64
              }
            ]
          )
        );

        return;
      }

      if (selected === 'advertise') {
        await safeReply(
          interaction,
          'ميزة الإعلان التجاري ستكون متاحة قريباً.'
        );
        return;
      }

      if (selected === 'profile') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك إلى حساب تويتر أولاً.'
          );
          return;
        }

        const followers = twitterData.follows.filter(
          item => item.following === active.id
        ).length;

        const following = twitterData.follows.filter(
          item => item.follower === active.id
        ).length;

        const embed = twitterEmbed(
          `__**الاسم:**__ ${active.displayName}\n` +
          `__**المستخدم:**__ @${active.username}\n` +
          `__**النبذة:**__ ${active.bio || 'لا توجد نبذة'}\n\n` +
          `__**المتابعون:**__ ${followers}\n` +
          `__**يتابع:**__ ${following}\n` +
          `__**التغريدات:**__ ${twitterData.tweets.filter(t => t.accountId === active.id).length}`,
          '__**الملف الشخصي**__'
        );

        await interaction.reply({
          embeds: [embed],
          ephemeral: true
        });

        return;
      }

      if (selected === 'edit_profile') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_edit_profile',
            'تعديل البروفايل',
            [
              {
                id: 'display',
                label: 'الاسم الظاهر',
                max: 32
              },
              {
                id: 'bio',
                label: 'النبذة التعريفية',
                max: 160,
                required: false,
                paragraph: true
              },
              {
                id: 'avatar',
                label: 'رابط الصورة HTTPS (اختياري)',
                max: 300,
                required: false
              }
            ]
          )
        );

        return;
      }

      if (selected === 'tweet') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_tweet',
            'نشر تغريدة',
            [
              {
                id: 'content',
                label: 'محتوى التغريدة (280 حرف)',
                max: 280,
                paragraph: true
              },
              {
                id: 'image',
                label: 'رابط صورة HTTPS (اختياري)',
                max: 300,
                required: false
              },
              {
                id: 'poll',
                label: 'خيارات الاستطلاع مفصولة بعلامة | (اختياري)',
                max: 300,
                required: false
              }
            ]
          )
        );

        return;
      }

      if (selected === 'my_tweets') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const mine = twitterData.tweets
          .filter(tweet => tweet.accountId === active.id)
          .slice(-10)
          .reverse();

        if (!mine.length) {
          await safeReply(
            interaction,
            'ما عندك تغريدات حتى الآن.'
          );
          return;
        }

        const description = mine.map((tweet, index) =>
          `__**${index + 1}.**__ ${tweet.content.slice(0, 150)}\n__**❤️ ${tweet.likes.length} إعجاب**__`
        ).join('\n\n');

        await interaction.reply({
          embeds: [
            twitterEmbed(description, '__**آخر تغريداتي**__')
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'notifications') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const notifications = twitterData.notifications
          .filter(item => item.accountId === active.id)
          .slice(-10)
          .reverse();

        if (!notifications.length) {
          await safeReply(
            interaction,
            'ما عندك إشعارات حالياً.'
          );
          return;
        }

        for (const item of notifications) {
          item.read = true;
        }

        await saveTwitter();

        await interaction.reply({
          embeds: [
            twitterEmbed(
              notifications.map(item => `• ${item.text}`).join('\n'),
              '__**إشعارات تويتر**__'
            )
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'search') {
        await interaction.showModal(
          twitterModal(
            'twitter_search',
            'البحث في تويتر',
            [
              {
                id: 'query',
                label: 'اكتب كلمة البحث',
                max: 100
              }
            ]
          )
        );

        return;
      }

      if (selected === 'explore') {
        const popular = [...twitterData.tweets]
          .sort((a, b) => b.likes.length - a.likes.length)
          .slice(0, 5);

        if (!popular.length) {
          await safeReply(
            interaction,
            'لا توجد تغريدات في الاستكشاف حالياً.'
          );
          return;
        }

        const description = popular.map((tweet, index) => {
          const account = getAccount(tweet.accountId);

          return `__**${index + 1}. ${account ? account.displayName : 'حساب محذوف'}**__\n` +
            `${tweet.content.slice(0, 180)}\n` +
            `__**❤️ ${tweet.likes.length}**__`;
        }).join('\n\n');

        await interaction.reply({
          embeds: [
            twitterEmbed(
              description,
              '__**🔥 الاستكشاف والترند**__'
            )
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'settings') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('twitter_switch')
            .setLabel('تبديل الحساب')
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId('twitter_password')
            .setLabel('تغيير كلمة المرور')
            .setStyle(ButtonStyle.Secondary),

          new ButtonBuilder()
            .setCustomId('twitter_delete')
            .setLabel('حذف الحساب')
            .setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({
          content: `إعدادات الحساب **@${active.username}**`,
          components: [row],
          ephemeral: true
        });

        return;
      }

      if (selected === 'logout') {
        if (!active) {
          await safeReply(
            interaction,
            'ما عندك حساب مسجل دخوله.'
          );
          return;
        }

        active.active = false;
        await saveTwitter();

        await safeReply(
          interaction,
          'تم تسجيل الخروج من حساب تويتر.'
        );

        return;
      }
    }

    // =====================================
    // تويتر: إنشاء حساب
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_create'
    ) {
      const username = interaction.fields
        .getTextInputValue('username')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');

      const displayName = interaction.fields
        .getTextInputValue('display')
        .trim();

      const password = interaction.fields
        .getTextInputValue('password');

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      if (username.length < 3 || username.length > 20) {
        await safeReply(
          interaction,
          'اسم المستخدم يجب أن يكون من 3 إلى 20 حرفًا إنجليزيًا أو رقمًا أو _.'
        );
        return;
      }

      if (displayName.length < 1 || password.length < 6) {
        await safeReply(
          interaction,
          'تأكد من كتابة الاسم، وكلمة مرور لا تقل عن 6 أحرف.'
        );
        return;
      }

      if (
        twitterData.accounts.some(
          account => account.username === username
        )
      ) {
        await safeReply(
          interaction,
          'اسم المستخدم محجوز، اختر اسمًا آخر.'
        );
        return;
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      const unlimited = TWITTER_MEMBERSHIP_ROLES.some(
        role => hasRole(member, role)
      );

      const currentAccounts = getUserAccounts(interaction.user.id);

      if (!unlimited && currentAccounts.length >= 2) {
        await safeReply(
          interaction,
          'وصلت للحد الأقصى وهو حسابان.'
        );
        return;
      }

      const secured = hashPassword(password);

      const account = {
        id: makeTwitterId(),
        ownerId: interaction.user.id,
        username,
        displayName,
        bio,
        avatar: '',
        salt: secured.salt,
        passwordHash: secured.hash,
        active: true,
        createdAt: Date.now()
      };

      for (const old of currentAccounts) {
        old.active = false;
      }

      twitterData.accounts.push(account);
      await saveTwitter();

      await safeReply(
        interaction,
        `تم إنشاء حسابك بنجاح!\nاسم المستخدم: **@${username}**\nأنت الآن مسجل الدخول.`
      );

      return;
    }

    // =====================================
    // تويتر: تسجيل الدخول
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_login'
    ) {
      const username = interaction.fields
        .getTextInputValue('username')
        .trim()
        .toLowerCase();

      const password = interaction.fields
        .getTextInputValue('password');

      const account = twitterData.accounts.find(
        item => item.username === username
      );

      if (
        !account ||
        account.ownerId !== interaction.user.id ||
        !verifyPassword(password, account)
      ) {
        await safeReply(
          interaction,
          'بيانات الدخول غير صحيحة أو الحساب لا يتبع لحسابك في ديسكورد.'
        );
        return;
      }

      await setActiveAccount(
        interaction.user.id,
        account.id
      );

      await safeReply(
        interaction,
        `تم تسجيل الدخول بنجاح إلى **@${account.username}**.`
      );

      return;
    }

    // =====================================
    // تويتر: تعديل الملف الشخصي
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_edit_profile'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const display = interaction.fields
        .getTextInputValue('display')
        .trim();

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      const avatar = interaction.fields
        .getTextInputValue('avatar')
        .trim();

      if (avatar && !/^https:\/\//i.test(avatar)) {
        await safeReply(
          interaction,
          'رابط الصورة يجب أن يبدأ بـ https://'
        );
        return;
      }

      if (!display) {
        await safeReply(
          interaction,
          'اكتب اسمًا ظاهرًا صحيحًا.'
        );
        return;
      }

      active.displayName = display;
      active.bio = bio;

      if (avatar) {
        active.avatar = avatar;
      }

      await saveTwitter();

      await safeReply(
        interaction,
        'تم تحديث البروفايل بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: نشر تغريدة
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_tweet'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const content = interaction.fields
        .getTextInputValue('content')
        .trim();

      const image = interaction.fields
        .getTextInputValue('image')
        .trim();

      const pollText = interaction.fields
        .getTextInputValue('poll')
        .trim();

      if (!content) {
        await safeReply(
          interaction,
          'لا يمكن نشر تغريدة فارغة.'
        );
        return;
      }

      if (image && !/^https:\/\//i.test(image)) {
        await safeReply(
          interaction,
          'رابط الصورة يجب أن يبدأ بـ https://'
        );
        return;
      }

      let poll = null;

      if (pollText) {
        const options = pollText
          .split('|')
          .map(item => item.trim())
          .filter(Boolean);

        if (options.length < 2 || options.length > 4) {
          await safeReply(
            interaction,
            'الاستطلاع يجب أن يحتوي على خيارين إلى أربعة خيارات مفصولة بعلامة |'
          );
          return;
        }

        if (options.some(option => option.length > 80)) {
          await safeReply(
            interaction,
            'كل خيار في الاستطلاع يجب ألا يتجاوز 80 حرفًا.'
          );
          return;
        }

        poll = {
          options,
          votes: []
        };
      }

      await interaction.deferReply({
        ephemeral: true
      });

      const tweet = {
        id: makeTwitterId(),
        accountId: active.id,
        content,
        image: image || '',
        poll,
        likes: [],
        replies: [],
        createdAt: Date.now(),
        messageId: null
      };

      twitterData.tweets.push(tweet);
      await saveTwitter();

      try {
        const sent = await sendTweet(tweet);

        await interaction.editReply(
          `تم نشر تغريدتك بنجاح: ${sent.url}`
        );
      } catch (error) {
        twitterData.tweets = twitterData.tweets.filter(
          item => item.id !== tweet.id
        );

        await saveTwitter();
        throw error;
      }

      return;
    }

    // =====================================
    // تويتر: البحث
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_search'
    ) {
      const query = interaction.fields
        .getTextInputValue('query')
        .trim()
        .toLowerCase();

      const results = twitterData.tweets
        .filter(tweet => {
          const account = getAccount(tweet.accountId);

          return tweet.content.toLowerCase().includes(query) ||
            account?.username.toLowerCase().includes(query) ||
            account?.displayName.toLowerCase().includes(query);
        })
        .slice(-8)
        .reverse();

      if (!results.length) {
        await safeReply(
          interaction,
          'لم يتم العثور على نتائج.'
        );
        return;
      }

      const description = results.map(tweet => {
        const account = getAccount(tweet.accountId);

        return `__**${account ? account.displayName : 'حساب محذوف'}**__\n` +
          `${tweet.content.slice(0, 180)}\n` +
          `__**❤️ ${tweet.likes.length}**__`;
      }).join('\n\n');

      await interaction.reply({
        embeds: [
          twitterEmbed(
            description,
            `__**نتائج البحث: ${query}**__`
          )
        ],
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تويتر: الإعجاب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_like_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_like_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet) {
        await safeReply(
          interaction,
          'هذه التغريدة غير موجودة.'
        );
        return;
      }

      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      if (tweet.likes.includes(active.id)) {
        tweet.likes = tweet.likes.filter(
          id => id !== active.id
        );

        await safeReply(
          interaction,
          'تم إزالة إعجابك.'
        );
      } else {
        tweet.likes.push(active.id);

        const author = getAccount(tweet.accountId);

        if (author && author.id !== active.id) {
          await addTwitterNotification(
            author.id,
            `قام @${active.username} بالإعجاب بتغريدتك.`
          );
        }

        await safeReply(
          interaction,
          'تم تسجيل إعجابك.'
        );
      }

      await saveTwitter();
      await refreshTweet(tweet);

      return;
    }

    // =====================================
    // تويتر: الرد على تغريدة
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_reply_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_reply_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet) {
        await safeReply(
          interaction,
          'هذه التغريدة غير موجودة.'
        );
        return;
      }

      if (!getActiveAccount(interaction.user.id)) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      const modal = twitterModal(
        `twitter_reply_${tweetId}`,
        'الرد على التغريدة',
        [
          {
            id: 'reply',
            label: 'اكتب ردك',
            max: 280,
            paragraph: true
          }
        ]
      );

      await interaction.showModal(modal);
      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith('twitter_reply_')
    ) {
      const tweetId = interaction.customId.replace(
        'twitter_reply_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      const active = getActiveAccount(interaction.user.id);

      if (!tweet || !active) {
        await safeReply(
          interaction,
          'التغريدة غير موجودة أو لم تسجل الدخول.'
        );
        return;
      }

      const reply = interaction.fields
        .getTextInputValue('reply')
        .trim();

      if (!reply) {
        await safeReply(
          interaction,
          'اكتب الرد أولاً.'
        );
        return;
      }

      tweet.replies.push({
        id: makeTwitterId(),
        accountId: active.id,
        content: reply,
        createdAt: Date.now()
      });

      const author = getAccount(tweet.accountId);

      if (author && author.id !== active.id) {
        await addTwitterNotification(
          author.id,
          `قام @${active.username} بالرد على تغريدتك.`
        );
      }

      await saveTwitter();

      await safeReply(
        interaction,
        'تم نشر ردك بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: التصويت وتغيير التصويت
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_vote_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_vote_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet || !tweet.poll) {
        await safeReply(
          interaction,
          'لا يوجد استطلاع في هذه التغريدة.'
        );
        return;
      }

      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      const menu = new StringSelectMenuBuilder()
        .setCustomId(`twitter_vote_${tweetId}`)
        .setPlaceholder('اختر إجابتك')
        .addOptions(
          tweet.poll.options.map((option, index) => ({
            label: option.slice(0, 100),
            value: String(index)
          }))
        );

      await interaction.reply({
        content: 'اختر إجابتك. تقدر تغيّر تصويتك في أي وقت.',
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId.startsWith('twitter_vote_')
    ) {
      const tweetId = interaction.customId.replace(
        'twitter_vote_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      const active = getActiveAccount(interaction.user.id);

      if (!tweet || !tweet.poll || !active) {
        await safeReply(
          interaction,
          'التغريدة غير موجودة أو لم تسجل الدخول.'
        );
        return;
      }

      const option = Number(interaction.values[0]);

      if (
        !Number.isInteger(option) ||
        option < 0 ||
        option >= tweet.poll.options.length
      ) {
        await safeReply(
          interaction,
          'الخيار المحدد غير صحيح.'
        );
        return;
      }

      // حذف التصويت السابق للحساب نفسه قبل حفظ التصويت الجديد
      tweet.poll.votes = tweet.poll.votes.filter(
        vote => vote.accountId !== active.id
      );

      tweet.poll.votes.push({
        accountId: active.id,
        option
      });

      await saveTwitter();

      await interaction.update({
        content: `تم تسجيل تصويتك: **${tweet.poll.options[option]}**`,
        components: []
      });

      await refreshTweet(tweet);

      return;
    }

    // =====================================
    // تويتر: تبديل الحساب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_switch'
    ) {
      const accounts = getUserAccounts(interaction.user.id);

      if (!accounts.length) {
        await safeReply(
          interaction,
          'لا توجد حسابات مرتبطة بك.'
        );
        return;
      }

      const menu = new StringSelectMenuBuilder()
        .setCustomId('twitter_switch_select')
        .setPlaceholder('اختر الحساب')
        .addOptions(
          accounts.map(account => ({
            label: `@${account.username}`,
            description: account.displayName,
            value: account.id
          }))
        );

      await interaction.reply({
        content: 'اختر الحساب الذي تريد استخدامه:',
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'twitter_switch_select'
    ) {
      const accountId = interaction.values[0];
      const account = getAccount(accountId);

      if (
        !account ||
        account.ownerId !== interaction.user.id
      ) {
        await safeReply(
          interaction,
          'هذا الحساب لا يتبع لك.'
        );
        return;
      }

      await setActiveAccount(
        interaction.user.id,
        accountId
      );

      await interaction.update({
        content: `تم التبديل إلى **@${account.username}**.`,
        components: []
      });

      return;
    }

    // =====================================
    // تويتر: تغيير كلمة المرور
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_password'
    ) {
      await interaction.showModal(
        twitterModal(
          'twitter_change_password',
          'تغيير كلمة المرور',
          [
            {
              id: 'old_password',
              label: 'كلمة المرور الحالية',
              max: 64
            },
            {
              id: 'new_password',
              label: 'كلمة المرور الجديدة',
              max: 64
            }
          ]
        )
      );

      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_change_password'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const oldPassword = interaction.fields
        .getTextInputValue('old_password');

      const newPassword = interaction.fields
        .getTextInputValue('new_password');

      if (!verifyPassword(oldPassword, active)) {
        await safeReply(
          interaction,
          'كلمة المرور الحالية غير صحيحة.'
        );
        return;
      }

      if (newPassword.length < 6) {
        await safeReply(
          interaction,
          'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف.'
        );
        return;
      }

      const secured = hashPassword(newPassword);

      active.salt = secured.salt;
      active.passwordHash = secured.hash;

      await saveTwitter();

      await safeReply(
        interaction,
        'تم تغيير كلمة المرور بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: حذف الحساب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('twitter_delete_confirm')
          .setLabel('نعم، احذف الحساب')
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId('twitter_delete_cancel')
          .setLabel('إلغاء')
          .setStyle(ButtonStyle.Secondary)
      );

      await interaction.reply({
        content: `هل أنت متأكد من حذف الحساب **@${active.username}**؟`,
        components: [row],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete_cancel'
    ) {
      await interaction.update({
        content: 'تم إلغاء حذف الحساب.',
        components: []
      });

      return;
    }

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete_confirm'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'لم يتم العثور على حساب نشط.'
        );
        return;
      }

      const id = active.id;

      twitterData.accounts = twitterData.accounts.filter(
        account => account.id !== id
      );

      twitterData.tweets = twitterData.tweets.filter(
        tweet => tweet.accountId !== id
      );

      twitterData.follows = twitterData.follows.filter(
        follow =>
          follow.follower !== id &&
          follow.following !== id
      );

      twitterData.notifications = twitterData.notifications.filter(
        notification => notification.accountId !== id
      );

      await saveTwitter();

      await interaction.update({
        content: 'تم حذف حسابك وجميع تغريداته.',
        components: []
      });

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
  console.error(
    'خطأ: لم يتم العثور على TOKEN في متغيرات Railway.'
  );

  process.exit(1);
}

client.login(process.env.TOKEN).catch(error => {
  console.error('فشل تسجيل دخول البوت:', error);
});

              : '__**مبروك! أكملت جميع نوبات العمل الخمس بنجاح.**__\n\n' +
                '__**جاري إيداع راتبك في حسابك البنكي.**__',
            '__**SOUTH TOWN | نظام العمل والنوبات**__'
          );
          await workMessage.edit({ embeds: [progressEmbed] });
        }

        const currentAccount = bankData.users[message.author.id];
        if (!currentAccount) {
          await workMessage.edit({
            embeds: [makePanelEmbed('__**تعذر إيداع راتبك لأن حسابك البنكي غير موجود. يرجى مراجعة الإدارة.**__')]
          });
          return;
        }

        currentAccount.balance = (Number(currentAccount.balance) || 0) + 2500;
        bankData.transactions.push({
          userId: message.author.id,
          type: 'work_salary',
          amount: 2500,
          description: 'راتب خمس نوبات عمل - ' + job.name,
          createdAt: Date.now()
        });
        await saveBankData();

        const completedEmbed = makePanelEmbed(
          '__**عزيزي العضو، تم إنهاء العمل بنجاح!**__\n\n' +
          '__**عدد النوبات المنجزة:**__ 5 / 5\n' +
          '__**الوظيفة:**__ ' + job.name + '\n' +
          '__**الراتب المستلم:**__ 2,500$\n' +
          '__**تم إيداع الراتب في حسابك البنكي بنجاح.**__\n' +
          '__**رصيدك الحالي:**__ ' + currentAccount.balance.toLocaleString('en-US') + '    if (message.content.trim() === '-ابداء') {
      if (!hasAdminCommandRole) {
        await message.reply('ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ManageChannels)) {
        await message.reply('البوت يحتاج صلاحية Manage Channels لإنشاء الأقسام والرومات.');
        return;
      }

      const jobsToCreate = [
        { key: 'pizza', display: 'Pizza', category: 'ST | Pizza' },
        { key: 'fishing', display: 'Fishing', category: 'ST | Fishing' },
        { key: 'wood', display: 'Wood', category: 'ST | Wood' },
        { key: 'mining', display: 'Mining', category: 'ST | Mining' }
      ];

      await message.reply('بدأ إنشاء أقسام ورومات الوظائف...');

      const created = [];
      const skipped = [];

      for (const job of jobsToCreate) {
        let category = message.guild.channels.cache.find(channel =>
          channel.type === ChannelType.GuildCategory &&
          channel.name.toLowerCase() === job.category.toLowerCase()
        );

        if (!category) {
          category = await message.guild.channels.create({
            name: job.category,
            type: ChannelType.GuildCategory,
            reason: 'إنشاء قسم وظيفة في SOUTH TOWN'
          });
          created.push(job.category);
        } else {
          skipped.push(job.category);
        }

        const channelNames = [
          `st║${job.key} ﹣ rules`,
          `st║${job.key}﹣location`,
          `st║${job.key}`
        ];

        for (const channelName of channelNames) {
          const exists = message.guild.channels.cache.find(channel =>
            channel.type === ChannelType.GuildText &&
            channel.parentId === category.id &&
            channel.name.toLowerCase() === channelName.toLowerCase()
          );

          if (exists) continue;

          await message.guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            parent: category.id,
            reason: 'إنشاء رومات وظيفة في SOUTH TOWN'
          });
        }
      }

      await message.channel.send(
        '__**تم تجهيز أقسام الوظائف بنجاح.**__\n' +
        '__**الوظائف التي تم تجهيزها: Pizza و Fishing و Wood و Mining.**__\n' +
        '__**قسم Taxi لم يتم لمسه لأنه مجهز مسبقاً.**__'
      );
      return;
    }

    // لوحة الوظائف
    if (message.content.trim() === '-لوحة-وظائف') {
      const embed = makePanelEmbed(
        '__**من خلال القائمة في الأسفل يمكنك اختيار الوظيفة التي تريدها.**__\n\n' +
        '__**An important note that the use of any cheating method is prohibited. If this is explored, the most severe penalties will be followed.**__',
        '__**نظام الوظائف**__\n__**Job System**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('south_jobs_menu')
          .setPlaceholder('اختر الوظيفة التي تريدها')
          .addOptions(
            { label: 'سائق تكسي', description: 'وظيفة سائق تكسي', value: 'taxi', emoji: '🚕' },
            { label: 'توصيل بيتزا', description: 'وظيفة توصيل البيتزا', value: 'pizza', emoji: '🍕' },
            { label: 'صيد سمك', description: 'وظيفة صيد سمك', value: 'fishing', emoji: '🎣' },
            { label: 'تجميع خشب', description: 'وظيفة تجميع الخشب', value: 'wood', emoji: '🪵' },
            { label: 'استخراج معادن', description: 'وظيفة استخراج المعادن', value: 'mining', emoji: '⛏️' }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });
      return;
    }

    // لوحة العقارات في الروم المخصص
    if (message.content.trim() === '-لوحة-العقار') {
      const targetChannel = await client.channels.fetch(REAL_ESTATE_CHANNEL_ID).catch(() => null);
      if (!targetChannel || !targetChannel.isTextBased() || !targetChannel.send) {
        await message.reply('تعذر العثور على روم العقارات المحدد. تأكد من آيدي الروم وصلاحية البوت.');
        return;
      }

      const embed = makePanelEmbed(
        '__**نظام الشقق والمنازل**__\n\n' +
        '__**يرجى الضغط على القائمة الموجودة في الأسفل لعرض قائمة المنازل والشقق المتاحة لديك، حيث ستظهر لك جميع الخيارات المتوفرة للسكن وبعد ظهور القائمة يجب عليك اختيار المنزل أو الشقة التي ترغب بها والتي تناسبك لإكمال العملية بكل سهولة.**__\n\n' +
        '__**❗ Please press the bottom menu to display the List of available apartments and houses. Then select the property you want to continue.**__',
        '__**🏢 | Real Estate System**__'
      );
      await sendPanel(targetChannel, {
        embeds: [embed],
        components: [availablePropertyMenu(0)]
      });
      await message.reply('تم إرسال لوحة العقارات في الروم المحدد بنجاح.');
      return;
    }

    // لوحة نظام الهاتف
    if (message.content.trim() === '-لوحة-الجوال') {
      const embed = makePanelEmbed(
        '__**من خلال هذا النظام يمكنك التحكم في العقارات وتويتر والمقرات وجهات الاتصال والبنك بكل سهولة.**__\n\n' +
        '__**اختر الخدمة التي تريد استخدامها من الخيارات أدناه.**__',
        '__**📱 | Phone System**__'
      );
      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('phone_open_real_estate').setLabel('العقارات').setEmoji('🏢').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('phone_open_contacts').setLabel('جهات الاتصال').setEmoji('👥').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('phone_open_bank').setLabel('البنك').setEmoji('🏦').setStyle(ButtonStyle.Success)
      );
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('phone_more_services')
          .setPlaceholder('اختر خدمة أخرى من الهاتف')
          .addOptions(
            { label: 'تويتر', description: 'التحكم في حساب تويتر', value: 'twitter', emoji: '📝' },
            { label: 'المقرات', description: 'خدمات المقرات', value: 'headquarters', emoji: '🏠' },
            { label: 'مخالفاتي', description: 'عرض المخالفات', value: 'violations', emoji: '⚠️' }
          )
      );
      await sendPanel(message.channel, { embeds: [embed], components: [buttons, menu] });
      return;
    }

    // لوحة SOUTH Bank
    if (message.content.trim() === '-لوحة-بنك') {
      const embed = makePanelEmbed(
        '__**أهلاً بك عزيزي العضو في ساوث بنك يمكنك اختيار الإجراءات المطلوبه من خلال القائمة في الاسفل**__\n\n' +
        '__**مع أطيب التحيات لكم.**__',
        '__**SOUTH Bank**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('south_bank_menu')
          .setPlaceholder('اختر الخدمة البنكية المطلوبة')
          .addOptions(
            {
              label: 'إنشاء حساب',
              description: 'إنشاء حساب بنكي جديد',
              value: 'create_bank_account',
              emoji: '🏦'
            },
            {
              label: 'كشف الحساب',
              description: 'عرض كشف حسابك البنكي',
              value: 'bank_statement',
              emoji: '📄'
            },
            {
              label: 'تحويل مال',
              description: 'تحويل الأموال إلى عضو آخر',
              value: 'bank_transfer',
              emoji: '💸'
            }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });

      return;
    }

    // إضافة غرض للحقيبة من قبل الإدارة
    if (message.content.startsWith('-إضافة-غرض')) {
      const canManageItems = message.member?.roles?.cache?.has(ADMIN_POINTS_ROLE_ID) || message.member?.roles?.cache?.has(ITEM_ROLE_ID);
      if (!canManageItems) {
        await message.reply('ما عندك صلاحية إضافة أغراض للحقيبة.');
        return;
      }
      const parts = message.content.split('|').map(value => value.trim());
      const target = message.mentions.users.first();
      const name = parts[1] || '';
      const quantity = Number(parts[2]);
      const imageUrl = parts[3] || '';
      if (!target || target.bot || !name || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000) {
        await message.reply('الاستخدام: -إضافة-غرض @العضو | اسم الغرض | الكمية | رابط الصورة (اختياري)');
        return;
      }
      if (imageUrl) {
        try {
          const parsed = new URL(imageUrl);
          if (parsed.protocol !== 'https:') throw new Error('invalid protocol');
        } catch {
          await message.reply('رابط الصورة غير صحيح. استخدم رابط HTTPS أو اتركه فارغاً.');
          return;
        }
      }
      const item = { id: crypto.randomUUID(), name: name.slice(0, 80), imageUrl, price: 'إضافة إدارية' };
      addBagItem(target.id, item, quantity);
      await saveBagData();
      await message.reply(`تمت إضافة **${quantity} × ${item.name}** إلى حقيبة <@${target.id}> بنجاح.`);
      return;
    }

    // لوحة الحقيبة
    if (['-لوحة-الحقيبة', '-لوحة-الحقيقة'].includes(message.content.trim())) {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل لوحة الحَقيبة لدى ساوث تاون.**__\n\n' +
        '__**- مِن هُنا تقدر تعرض أغراضك وتعطيها لأي شخص وتستخدم العناصر الي معك.**__'
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [bagMenu()]
      });
      return;
    }

    // لوحة التكتات
    if (message.content === '-لوحة-التكتات') {
      const embed = makePanelEmbed(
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
        '__**❤️ - تسعى إدارة السيرفر لخدمة جميع اللاعبين وتتمنى لكم التوفيق.**__',
        "__**ST's Tickets**__"
      );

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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ]
      });

      return;
    }

    // لوحة المتجر
    if (message.content === '-لوحة-المتجر') {
      for (const [key, membership] of Object.entries(STORE_MEMBERSHIPS)) {
        await sendPanel(message.channel, {
          embeds: [createMembershipEmbed(membership)],
          components: [createMembershipButton(key, membership)]
        });
      }

      return;
    }

    // قوانين المتجر
    if (message.content === '-لوحة-قوانين-المتجر') {
      const embed = makePanelEmbed(
        '__**قوانين وسياسة المتجر**__\n\n' +
        '__**1 - يُمنع استرجاع المبلغ بعد الشراء، إلا في الحالات التي تستوجب الاسترداد وفق الأنظمة المعمول بها.**__\n\n' +
        '__**2 - يرجى التأكد من المنتج والرتبة أو الميزة قبل الشراء.**__\n\n' +
        '__**3 - يُمنع استغلال المتجر أو التحايل على الدفع.**__\n\n' +
        '__**4 - المتجر لا يتحمل مسؤولية شراء منتج بالخطأ، مع مراعاة الحقوق النظامية.**__\n\n' +
        '__**5 - في حال وجود مشكلة بالمنتج أو عدم استلامه، يرجى فتح تذكرة.**__\n\n' +
        '__**6 - يُمنع طلب التعويض أو الاسترداد دون سبب واضح ومثبت.**__\n\n' +
        '__**7 - يجب الالتزام بقوانين السيرفر، والشراء لا يعفي من العقوبات.**__\n\n' +
        '__**8 - يحق للإدارة اتخاذ الإجراءات المناسبة عند إساءة استخدام المتجر.**__\n\n' +
        '__**ملاحظة: موافقتك على الشراء تعني موافقتك على سياسة المتجر، دون الإخلال بحقوقك النظامية.**__',
        '__**SOUTH TOWN | Store Rules**__'
      );

      await sendPanel(message.channel, {
        content: '@everyone',
        embeds: [embed],
        allowedMentions: { parse: ['everyone'] }
      });

      return;
    }

    // لوحة الفاوندرية
    if (message.content === '-لوحة-الفاوندرية') {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذاكر طلب الفاوندرية لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طلبك بالتفصيل وإنتظار الرد، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ]
      });

      return;
    }

    // لوحة تويتر - مع الصورة المعتمدة
    if (message.content === '-لوحة-تويتر') {
      const embed = new EmbedBuilder()
        .setColor('#1DA1F2')
        .setTitle('__**SOUTH TOWN | Twitter**__')
        .setDescription(
          '__**مرحباً بك في تويتر ساوث تاون.**__\n\n' +
          '__**من هنا تقدر تنشئ حسابك وتشارك تغريداتك وتتفاعل مع بقية الأعضاء.**__\n\n' +
          '__**الخدمات المتاحة:**__\n' +
          '__**📝 إنشاء حساب**__\n' +
          '__**✍️ نشر التغريدات**__\n' +
          '__**❤️ الإعجاب والردود**__\n' +
          '__**📊 استطلاعات الرأي**__\n' +
          '__**🔎 البحث والاستكشاف**__\n' +
          '__**🔔 الإشعارات**__\n\n' +
          '__**اختر الخدمة من القائمة بالأسفل.**__'
        )
        .setFooter({ text: 'SOUTH TOWN TWITTER' });

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [twitterMenu()]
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

// =====================================
// التفاعلات والأزرار والقوائم
// =====================================

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_jobs_menu') {
      const jobs = {
        taxi: { name: 'سائق تكسي', description: 'وظيفة سائق تكسي', roleId: '1586167897808445460' },
        pizza: { name: 'توصيل بيتزا', description: 'وظيفة توصيل البيتزا', roleId: '1586168065006247936' },
        fishing: { name: 'صيد سمك', description: 'وظيفة صيد سمك', roleId: '1586168296481497199' },
        wood: { name: 'تجميع خشب', description: 'وظيفة تجميع الخشب', roleId: '1586168606968774768' },
        mining: { name: 'استخراج معادن', description: 'وظيفة استخراج المعادن', roleId: '1586169058091339787' }
      };
      const selectedJob = jobs[interaction.values[0]];
      if (!selectedJob) {
        await safeReply(interaction, 'الخيار المحدد غير صحيح.');
        return;
      }

      const member = await getMember(interaction);
      if (!member || !member.roles?.add || !member.roles?.remove) {
        await safeReply(interaction, 'تعذر الوصول إلى رتبك. حاول مرة أخرى.');
        return;
      }

      const allJobRoleIds = Object.values(jobs).map(job => job.roleId);
      const rolesToRemove = allJobRoleIds.filter(roleId =>
        roleId !== selectedJob.roleId && member.roles.cache.has(roleId)
      );

      try {
        if (rolesToRemove.length) await member.roles.remove(rolesToRemove, 'تغيير وظيفة العضو في SOUTH TOWN');
        if (!member.roles.cache.has(selectedJob.roleId)) {
          await member.roles.add(selectedJob.roleId, 'اختيار وظيفة في SOUTH TOWN');
        }
      } catch (error) {
        console.error('تعذر تحديث رتبة الوظيفة:', error);
        await safeReply(interaction, 'ما قدرت أغيّر رتبتك. تأكد أن رتبة البوت أعلى من رتب الوظائف ولديه صلاحية Manage Roles.');
        return;
      }

      await interaction.reply({
        embeds: [makePanelEmbed(
          '__**تم تعيينك في وظيفة ' + selectedJob.name + ' بنجاح!**__\n' +
          '__**تم استبدال أي رتبة وظيفية سابقة برتبتك الجديدة.**__',
          '__**Job System | تم اختيار الوظيفة**__'
        )],
        ephemeral: true
      });
      return;
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'اظافة-عقار') {
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const name = interaction.options.getString('property_name', true).trim();
      const type = interaction.options.getString('property_type', true);
      const description = interaction.options.getString('property_description', true).trim();
      const priceText = interaction.options.getString('property_price', true).trim();
      const imageUrl = interaction.options.getString('image_url', true).trim();
      const price = parseRealEstatePrice(priceText);

      let parsedUrl;
      try { parsedUrl = new URL(imageUrl); } catch {
        await safeReply(interaction, 'رابط صورة العقار غير صحيح.');
        return;
      }
      if (parsedUrl.protocol !== 'https:') {
        await safeReply(interaction, 'رابط صورة العقار يجب أن يبدأ بـ https://');
        return;
      }
      if (!name || !description || !['apartment', 'house'].includes(type) || !Number.isSafeInteger(price)) {
        await safeReply(interaction, 'تأكد من إدخال اسم ووصف صحيحين، وسعر صحيح بالأرقام فقط أكبر من صفر.');
        return;
      }

      const property = {
        id: crypto.randomUUID(),
        name: name.slice(0, 100),
        type,
        description: description.slice(0, 3500),
        price,
        imageUrl,
        ownerId: null,
        addedBy: interaction.user.id,
        addedAt: Date.now(),
        purchasedAt: null
      };
      realEstateData.properties.push(property);
      await saveRealEstateData();

      let panelUpdated = false;
      try {
        await refreshRealEstatePanel();
        panelUpdated = true;
      } catch (panelError) {
        console.error('تعذر تحديث قائمة العقارات تلقائياً:', panelError);
      }

      await safeReply(interaction,
        `تمت إضافة العقار **${property.name}** بنجاح إلى نظام العقارات.\nالنوع: **${type === 'house' ? 'منزل' : 'شقة'}**\nالسعر: **${price.toLocaleString('en-US')}**\n${panelUpdated ? 'وتم تحديث قائمة العقارات في الروم تلقائياً.' : 'أُضيف العقار، لكن تعذر تحديث اللوحة. أعد إرسال -لوحة-العقار بعد التأكد من صلاحيات البوت.'}`
      );
      return;
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'ايكيا') {
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const productName = interaction.options.getString('product_name', true).trim();
      const productDescription = interaction.options.getString('product_description', true).trim();
      const imageUrl = interaction.options.getString('image_url', true).trim();
      const productPrice = interaction.options.getString('product_price', true).trim();

      let parsedImageUrl;
      try {
        parsedImageUrl = new URL(imageUrl);
      } catch {
        await safeReply(interaction, 'رابط الصورة غير صحيح.');
        return;
      }

      if (parsedImageUrl.protocol !== 'https:') {
        await safeReply(interaction, 'رابط الصورة يجب أن يبدأ بـ https://');
        return;
      }

      if (!productName || !productDescription || !productPrice) {
        await safeReply(interaction, 'يرجى تعبئة اسم المنتج ووصفه وسعره.');
        return;
      }

      const product = {
        id: crypto.randomUUID(),
        name: productName.slice(0, 100),
        description: productDescription.slice(0, 4000),
        imageUrl,
        price: productPrice.slice(0, 100),
        addedBy: interaction.user.id,
        addedAt: Date.now()
      };

      ikeaProducts.push(product);
      await saveIkeaProducts();

      await safeReply(interaction, `تمت إضافة المنتج **${product.name}** إلى قائمة متجر IKEA بنجاح.\nالسعر: **${product.price}**`);
      return;
    }
    // فتح خدمات الهاتف
    if (interaction.isButton() && interaction.customId === 'phone_open_real_estate') {
      const embed = makePanelEmbed(
        '__**مرحباً بك في نظام العقارات. يمكنك استعراض العقارات المتاحة أو مشاهدة ممتلكاتك المسجلة باسمك.**__',
        '__**🏢 | Real Estate System**__'
      );
      await interaction.reply({ embeds: [embed], components: [realEstateMenu()], ephemeral: true });
      return;
    }

    if (interaction.isButton() && interaction.customId === 'phone_open_bank') {
      const embed = makePanelEmbed(
        '__**أهلاً بك في SOUTH Bank، اختر الخدمة البنكية المطلوبة من القائمة أدناه.**__',
        '__**SOUTH Bank**__'
      );
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('south_bank_menu').setPlaceholder('اختر الخدمة البنكية المطلوبة').addOptions(
          { label: 'إنشاء حساب', description: 'إنشاء حساب بنكي جديد', value: 'create_bank_account', emoji: '🏦' },
          { label: 'كشف الحساب', description: 'عرض كشف حسابك البنكي', value: 'bank_statement', emoji: '📄' },
          { label: 'تحويل مال', description: 'تحويل الأموال إلى عضو آخر', value: 'bank_transfer', emoji: '💸' }
        )
      );
      await interaction.reply({ embeds: [embed], components: [menu], ephemeral: true });
      return;
    }

    if (interaction.isButton() && interaction.customId === 'phone_open_contacts') {
      await safeReply(interaction, 'خدمة جهات الاتصال ستُفعّل ضمن تحديثات نظام الهاتف القادمة.');
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'phone_more_services') {
      const selected = interaction.values[0];
      if (selected === 'twitter') {
        const embed = new EmbedBuilder().setColor('#1DA1F2').setTitle('SOUTH TOWN | Twitter')
          .setDescription('__**اختر خدمة تويتر من القائمة أدناه.**__');
        await interaction.reply({ embeds: [embed], components: [twitterMenu()], ephemeral: true });
        return;
      }
      const labels = { headquarters: 'المقرات', violations: 'المخالفات' };
      await safeReply(interaction, `خدمة **${labels[selected] || 'الهاتف'}** ستُفعّل ضمن تحديثات نظام الهاتف القادمة.`);
      return;
    }

    // قائمة العقارات: استعراض المتاح أو عرض الممتلكات
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_real_estate_menu') {
      const selected = interaction.values[0];
      if (selected === 'browse') {
        const available = realEstateData.properties.filter(property => !property.ownerId);
        const embed = makePanelEmbed(
          available.length
            ? `__**العقارات المتاحة حالياً: ${available.length}**__\nاختر العقار الذي ترغب بشرائه من القائمة أدناه.`
            : '__**لا توجد عقارات متاحة للبيع حالياً.**__',
          '__**قائمة العقارات المتاحة**__'
        );
        const row = availablePropertyMenu(0);
        await interaction.reply({ embeds: [embed], components: row ? [row] : [], ephemeral: true });
        return;
      }
      if (selected === 'owned') {
        const owned = realEstateData.properties.filter(property => property.ownerId === interaction.user.id);
        const description = owned.length
          ? owned.map((property, index) => `__**${index + 1}. ${property.name} — ${property.price.toLocaleString('en-US')}**__`).join('\n')
          : '__**لا توجد عقارات مسجلة باسمك حتى الآن.**__';
        await interaction.reply({ embeds: [makePanelEmbed(description, '__**ممتلكاتي العقارية**__')], ephemeral: true });
        return;
      }
    }

    // اختيار عقار لعرض تفاصيله قبل الشراء
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_real_estate_pick') {
      if (interaction.values[0] === 'no_properties') {
        await safeReply(interaction, 'لا توجد عقارات متاحة حالياً. تابعنا بعد إضافة العقارات من أمر /اظافة-عقار.');
        return;
      }
      const property = realEstateData.properties.find(item => item.id === interaction.values[0] && !item.ownerId);
      if (!property) {
        await safeReply(interaction, 'هذا العقار لم يعد متاحاً للبيع.');
        return;
      }
      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle(property.name)
        .setDescription(
          `${property.description}\n\n**النوع: ${property.type === 'house' ? 'منزل' : 'شقة'}**\n**السعر: ${Number(property.price).toLocaleString('en-US')}**`
        )
        .setImage(property.imageUrl)
        .setFooter({ text: 'SOUTH TOWN | Real Estate' });
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`south_property_buy_${property.id}`)
          .setLabel('تأكيد الشراء').setEmoji('🏠').setStyle(ButtonStyle.Success)
      );
      await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
      return;
    }

    // شراء العقار: خصم المبلغ وتسجيل الملكية وكشف الحساب
    if (interaction.isButton() && interaction.customId.startsWith('south_property_buy_')) {
      const propertyId = interaction.customId.slice('south_property_buy_'.length);
      const property = realEstateData.properties.find(item => item.id === propertyId);
      if (!property || property.ownerId) {
        await safeReply(interaction, 'عذراً، هذا العقار تم بيعه مسبقاً ولم يعد متاحاً.');
        return;
      }
      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب في SOUTH Bank. أنشئ حساباً بنكياً أولاً حتى تتمكن من شراء العقار.');
        return;
      }
      const price = parseRealEstatePrice(property.price);
      if (!Number.isSafeInteger(price)) {
        await safeReply(interaction, 'سعر العقار غير صالح. يرجى إبلاغ الإدارة.');
        return;
      }
      const balance = Number(account.balance) || 0;
      if (balance < price) {
        await safeReply(interaction, `رصيدك غير كافٍ لشراء هذا العقار.\nالسعر: **${price.toLocaleString('en-US')}**\nرصيدك الحالي: **${balance.toLocaleString('en-US')}**`);
        return;
      }

      account.balance = balance - price;
      property.ownerId = interaction.user.id;
      property.purchasedAt = Date.now();
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'real_estate_purchase',
        amount: price,
        description: `شراء عقار: ${property.name}`,
        propertyId: property.id,
        createdAt: Date.now()
      });
      await saveBankData();
      await saveRealEstateData();

      const receipt = makePanelEmbed(
        `__**تم شراء العقار وتسجيله باسمك بنجاح!**__\n\n__**العقار:**__ ${property.name}\n__**المبلغ المدفوع:**__ ${price.toLocaleString('en-US')}\n__**رقم الآيبان:**__ ${String(account.iban || 'غير متوفر')}\n\n━━━━━━━━━━━━━━━━\n\n__**${property.name}**__\n__**النوع:**__ ${property.type === 'house' ? 'منزل' : 'شقة'}\n__**السعر:**__ ${price.toLocaleString('en-US')}`,
        '__**إيصال شراء عقار**__'
      );
      await interaction.update({ embeds: [receipt], components: [] });
      return;
    }

    // SOUTH Bank: اختيار الخدمة البنكية
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_bank_menu') {
      const selected = interaction.values[0];

      if (selected === 'create_bank_account') {
        if (bankData.users[interaction.user.id]) {
          await safeReply(interaction, 'لديك حساب بنكي مسجل بالفعل.');
          return;
        }

        const modal = new ModalBuilder()
          .setCustomId('south_bank_create_account_modal')
          .setTitle('إنشاء حساب بنكي');
        const nameInput = new TextInputBuilder()
          .setCustomId('account_name')
          .setLabel('اسم الحساب')
          .setPlaceholder('اكتب اسم الحساب')
          .setStyle(TextInputStyle.Short)
          .setMinLength(2)
          .setMaxLength(32)
          .setRequired(true);
        const passwordInput = new TextInputBuilder()
          .setCustomId('account_password')
          .setLabel('كلمة سر الحساب (4 أرقام)')
          .setPlaceholder('مثال: 1234')
          .setStyle(TextInputStyle.Short)
          .setMinLength(4)
          .setMaxLength(4)
          .setRequired(true);
        modal.addComponents(
          new ActionRowBuilder().addComponents(nameInput),
          new ActionRowBuilder().addComponents(passwordInput)
        );
        await interaction.showModal(modal);
        return;
      }

      if (selected === 'bank_statement') {
        const account = bankData.users[interaction.user.id];
        if (!account) {
          await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
          return;
        }
        const embed = makePanelEmbed(
          '__**عزيزي العضو أهلاً بك في قائمة كشف الحساب، يمكنك اختيار ما تريد في القائمة في الأسفل.**__'
        );
        const menu = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId('south_bank_statement_menu')
            .setPlaceholder('اختر الخدمة المطلوبة')
            .addOptions(
              { label: 'الرصيد', description: 'عرض رصيد حسابك البنكي', value: 'show_bank_balance', emoji: '💰' },
              { label: 'كشف حساب', description: 'عرض آخر الحركات المالية في حسابك', value: 'show_bank_transactions', emoji: '📄' }
            )
        );
        await interaction.reply({ embeds: [embed], components: [menu], ephemeral: true });
        return;
      }

      if (selected === 'bank_transfer') {
        const senderAccount = bankData.users[interaction.user.id];
        if (!senderAccount) {
          await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
          return;
        }
        const modal = new ModalBuilder()
          .setCustomId('south_bank_transfer_modal')
          .setTitle('تحويل مال');
        const ibanInput = new TextInputBuilder()
          .setCustomId('target_iban')
          .setLabel('رقم الآيبان الخاص بالمستلم')
          .setPlaceholder('أدخل رقم الآيبان المكون من 10 خانات')
          .setStyle(TextInputStyle.Short)
          .setMinLength(10)
          .setMaxLength(10)
          .setRequired(true);
        const amountInput = new TextInputBuilder()
          .setCustomId('transfer_amount')
          .setLabel('المبلغ المراد تحويله')
          .setPlaceholder('أدخل المبلغ بالأرقام')
          .setStyle(TextInputStyle.Short)
          .setMinLength(1)
          .setMaxLength(12)
          .setRequired(true);
        modal.addComponents(
          new ActionRowBuilder().addComponents(ibanInput),
          new ActionRowBuilder().addComponents(amountInput)
        );
        await interaction.showModal(modal);
        return;
      }
    }

    // SOUTH Bank: خيارات كشف الحساب
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_bank_statement_menu') {
      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
        return;
      }
      const selected = interaction.values[0];
      if (selected === 'show_bank_balance') {
        const accountName = String(account.accountName || '');
        const balanceEmbed = makePanelEmbed(
          '__**كشف رصيد الحساب البنكي**__\n\n' +
          '__**اسم الحساب: ' + accountName + '**__\n' +
          '__**رقم الآيبان: ' + String(account.iban || 'غير متوفر') + '**__\n' +
          '__**الرصيد الحالي: ' + (Number(account.balance) || 0).toLocaleString('en-US') + '**__'
        );
        await interaction.reply({ embeds: [balanceEmbed], ephemeral: true });
        return;
      }
      if (selected === 'show_bank_transactions') {
        const transactions = bankData.transactions
          .filter(transaction => transaction.userId === interaction.user.id)
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 10);
        const transactionLines = transactions.length
          ? transactions.map((transaction, index) => {
              const type = transaction.type === 'initial_deposit' ? 'إيداع افتتاحي'
                : transaction.type === 'transfer_in' ? 'حوالة واردة'
                : transaction.type === 'transfer_out' ? 'حوالة صادرة'
                : String(transaction.description || 'عملية بنكية');
              const amount = Number(transaction.amount) || 0;
              const date = new Date(transaction.createdAt).toLocaleString('ar-KW');
              return '__**' + (index + 1) + '- ' + type + ' | ' + amount.toLocaleString('en-US') + ' | ' + date + '**__';
            }).join('\n')
          : '__**لا توجد عمليات بنكية مسجلة حتى الآن.**__';
        const statementEmbed = makePanelEmbed(
          '__**كشف حسابك البنكي (آخر 10 عمليات)**__\n\n' +
          '__**رقم الآيبان: ' + String(account.iban || 'غير متوفر') + '**__\n\n' +
          transactionLines + '\n\n' +
          '__**الرصيد الحالي: ' + (Number(account.balance) || 0).toLocaleString('en-US') + '**__'
        );
        await interaction.reply({ embeds: [statementEmbed], ephemeral: true });
        return;
      }
    }
    // SOUTH Bank: تنفيذ التحويل بين الحسابات باستخدام الآيبان
    if (interaction.isModalSubmit() && interaction.customId === 'south_bank_transfer_modal') {
      const senderId = interaction.user.id;
      const senderAccount = bankData.users[senderId];
      if (!senderAccount) {
        await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
        return;
      }

      const targetIban = interaction.fields.getTextInputValue('target_iban').trim().toUpperCase();
      const amountText = interaction.fields.getTextInputValue('transfer_amount').trim();
      if (!/^[A-Z0-9]{10}$/.test(targetIban)) {
        await safeReply(interaction, 'رقم الآيبان يجب أن يتكون من 10 خانات من الحروف الإنجليزية والأرقام.');
        return;
      }
      if (!/^\d+$/.test(amountText)) {
        await safeReply(interaction, 'المبلغ يجب أن يكون أرقاماً صحيحة فقط وبدون كسور.');
        return;
      }

      const amount = Number(amountText);
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        await safeReply(interaction, 'أدخل مبلغاً صحيحاً أكبر من صفر.');
        return;
      }

      const recipientEntry = Object.entries(bankData.users).find(
        ([userId, account]) => userId !== senderId && account?.iban === targetIban
      );
      if (!recipientEntry) {
        await safeReply(interaction, 'لم يتم العثور على حساب بهذا الآيبان. تأكد من الرقم وحاول مرة أخرى.');
        return;
      }

      const [recipientId, recipientAccount] = recipientEntry;
      const senderBalance = Number(senderAccount.balance) || 0;
      if (amount > senderBalance) {
        await safeReply(interaction, 'رصيدك غير كافٍ لإتمام التحويل. رصيدك الحالي: ' + senderBalance.toLocaleString('en-US'));
        return;
      }

      const now = Date.now();
      senderAccount.balance = senderBalance - amount;
      recipientAccount.balance = (Number(recipientAccount.balance) || 0) + amount;
      bankData.transactions.push(
        {
          userId: senderId,
          type: 'transfer_out',
          amount,
          description: 'حوالة صادرة إلى ' + String(recipientAccount.accountName || 'حساب بنكي'),
          counterpartyIban: targetIban,
          createdAt: now
        },
        {
          userId: recipientId,
          type: 'transfer_in',
          amount,
          description: 'حوالة واردة من ' + String(senderAccount.accountName || 'حساب بنكي'),
          counterpartyIban: String(senderAccount.iban || ''),
          createdAt: now
        }
      );
      await saveBankData();

      const transferEmbed = makePanelEmbed(
        '__**تم تحويل المال بنجاح!**__\n\n' +
        '__**المبلغ المحول: ' + amount.toLocaleString('en-US') + '**__\n' +
        '__**إلى الآيبان: ' + targetIban + '**__\n' +
        '__**اسم المستلم: ' + String(recipientAccount.accountName || 'غير معروف') + '**__\n' +
        '__**رصيدك المتبقي: ' + senderAccount.balance.toLocaleString('en-US') + '**__'
      );
      await interaction.reply({ embeds: [transferEmbed], ephemeral: true });
      return;
    }

    // SOUTH Bank: حفظ الحساب وإيداع الرصيد الافتتاحي
    if (interaction.isModalSubmit() && interaction.customId === 'south_bank_create_account_modal') {
      if (bankData.users[interaction.user.id]) {
        await safeReply(interaction, 'لديك حساب بنكي مسجل بالفعل.');
        return;
      }
      const accountName = interaction.fields.getTextInputValue('account_name').trim();
      const password = interaction.fields.getTextInputValue('account_password').trim();
      if (accountName.length < 2 || accountName.length > 32) {
        await safeReply(interaction, 'اسم الحساب يجب أن يكون من خانتين إلى 32 خانة.');
        return;
      }
      if (!/^\d{4}$/.test(password)) {
        await safeReply(interaction, 'كلمة السر يجب أن تتكون من 4 أرقام فقط.');
        return;
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const now = Date.now();
      const usedIbans = new Set(
        Object.values(bankData.users).map(account => account?.iban).filter(Boolean)
      );
      const iban = generateUniqueBankIban(usedIbans);
      bankData.users[interaction.user.id] = {
        accountName,
        iban,
        passwordSalt: salt,
        passwordHash: bankPasswordHash(password, salt),
        balance: 5000,
        createdAt: now
      };
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'initial_deposit',
        amount: 5000,
        description: 'إيداع افتتاحي عند إنشاء الحساب',
        createdAt: now
      });
      await saveBankData();
      const safeName = accountName.replace(/[\`*_{}\[\]()#+\-.!|>~]/g, '');
      const successEmbed = makePanelEmbed(
        '__**تم إنشاء حسابك البنكي بنجاح!**__\n\n' +
        '__**تم إيداع مبلغ 5000 في حسابك.**__\n\n' +
        '__**اسم الحساب: ' + safeName + '**__\n' +
        '__**رقم الآيبان: ' + iban + '**__\n' +
        '__**رصيدك الحالي: 5000**__'
      );
      await interaction.reply({ embeds: [successEmbed], ephemeral: true });
      return;
    }
    // لوحة الإسعاف: الردود الخاصة بالعضو
    if (interaction.isStringSelectMenu() && interaction.customId === 'resuscitation_menu') {
      const selected = interaction.values[0];

      if (selected === 'resuscitate') {
        const embed = makePanelEmbed(
          '__**عزيزي العضو، تم إنعاشك بنجاح، الحمدلله على سلامتك.**__\n\n' +
          '__**نتمنى لكم الصحة.**__'
        );

        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }

      if (selected === 'decompose') {
        bagData.users[interaction.user.id] = {};
        await saveBagData();
        const embed = makePanelEmbed(
          '__**عزيزي العضو، لقد تم تحللك بنجاح.**__\n\n' +
          '__**تمت إزالة جميع أغراض حقيبتك.**__\n\n' +
          '__**نتمنى لكم الصحة.**__'
        );
        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }
    }

    // نظام الحقيبة: عرض الأغراض داخل الخانات في صورة الحقيبة
    if (interaction.isStringSelectMenu() && interaction.customId === 'bag_menu') {
      const selected = interaction.values[0], items = getBagItems(interaction.user.id);
      if (selected === 'show_items') {
        const image = await renderBagImage(interaction.user.id);
        await interaction.reply({ content: items.length ? '__**هذه محتويات حقيبتك الحالية.**__' : '__**حقيبتك فارغة حالياً.**__',
          files: [new AttachmentBuilder(image, { name: 'south-town-bag.png' })], ephemeral: true });
        return;
      }
      if (!items.length) { await safeReply(interaction, 'حقيبتك فارغة، لا توجد أغراض لتنفيذ هذا الإجراء.'); return; }
      if (selected === 'use_item') {
        await interaction.reply({ content: '__**اختر العنصر الذي تريد استخدامه. سيتم خصم قطعة واحدة من الكمية.**__',
          components: [bagItemPicker('bag_use_pick', 'اختر العنصر للاستخدام', items)], ephemeral: true });
        return;
      }
      if (selected === 'give_item') {
        await interaction.reply({ content: '__**اختر العضو الذي تريد إعطاءه غرضاً من حقيبتك.**__',
          components: [new ActionRowBuilder().addComponents(new UserSelectMenuBuilder().setCustomId('bag_give_target').setPlaceholder('اختر العضو').setMinValues(1).setMaxValues(1))], ephemeral: true });
        return;
      }
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'bag_give_target') {
      const targetId = interaction.values[0];
      if (targetId === interaction.user.id) { await safeReply(interaction, 'لا يمكنك إعطاء غرض لنفسك.'); return; }
      const items = getBagItems(interaction.user.id);
      if (!items.length) { await safeReply(interaction, 'لم تعد لديك أغراض في الحقيبة.'); return; }
      await interaction.reply({ content: '__**اختر الغرض الذي تريد إعطاءه للعضو المحدد.**__',
        components: [bagItemPicker(`bag_give_pick_${targetId}`, 'اختر الغرض', items)], ephemeral: true });
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('bag_give_pick_')) {
      const targetId = interaction.customId.slice('bag_give_pick_'.length), productId = interaction.values[0];
      const item = bagData.users[interaction.user.id]?.[productId];
      if (!item || Number(item.quantity) < 1) { await safeReply(interaction, 'هذا الغرض لم يعد متوفراً في حقيبتك.'); return; }
      const modal = new ModalBuilder().setCustomId(`bag_give_amount_${targetId}_${productId}`).setTitle('تحديد كمية الغرض');
      const input = new TextInputBuilder().setCustomId('quantity').setLabel('الكمية المراد إعطاؤها').setPlaceholder('أدخل عدداً صحيحاً').setStyle(TextInputStyle.Short).setMinLength(1).setMaxLength(5).setRequired(true);
      modal.addComponents(new ActionRowBuilder().addComponents(input));
      await interaction.showModal(modal);
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'bag_use_pick') {
      const productId = interaction.values[0], item = bagData.users[interaction.user.id]?.[productId];
      if (!item || Number(item.quantity) < 1) { await safeReply(interaction, 'هذا العنصر لم يعد متوفراً في حقيبتك.'); return; }
      const name = item.name;
      item.quantity -= 1;
      const remaining = item.quantity;
      if (remaining <= 0) delete bagData.users[interaction.user.id][productId];
      await saveBagData();
      await safeReply(interaction, `تم استخدام **${name}** بنجاح. المتبقي: **${Math.max(0, remaining)}**`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('bag_give_amount_')) {
      const match = interaction.customId.match(/^bag_give_amount_(\d+)_(.+)$/);
      if (!match) { await safeReply(interaction, 'تعذر تحديد بيانات عملية الإعطاء.'); return; }
      const [, targetId, productId] = match, quantityText = interaction.fields.getTextInputValue('quantity').trim();
      if (!/^\d+$/.test(quantityText) || !Number.isSafeInteger(Number(quantityText)) || Number(quantityText) < 1) {
        await safeReply(interaction, 'أدخل كمية صحيحة أكبر من صفر.'); return;
      }
      const quantity = Number(quantityText), source = bagData.users[interaction.user.id]?.[productId];
      if (!source || Number(source.quantity) < quantity) { await safeReply(interaction, 'الكمية المطلوبة غير متوفرة في حقيبتك.'); return; }
      const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!targetMember || targetMember.user.bot) { await safeReply(interaction, 'لم يتم العثور على العضو المستلم.'); return; }
      const itemName = source.name;
      addBagItem(targetId, source, quantity);
      source.quantity -= quantity;
      if (source.quantity <= 0) delete bagData.users[interaction.user.id][productId];
      await saveBagData();
      await safeReply(interaction, `تم إعطاء **${quantity} × ${itemName}** إلى **${targetMember.user.username}** بنجاح.`);
      return;
    }

    // متجر IKEA: فتح قائمة المنتجات
    if (interaction.isStringSelectMenu() && interaction.customId === 'ikea_store_menu') {
      if (interaction.values[0] !== 'ikea') return;
      await interaction.reply({ ...ikeaProductMenu(0), ephemeral: true });
      return;
    }

    // متجر IKEA: اختيار منتج وعرض تفاصيله
    if (interaction.isStringSelectMenu() && interaction.customId === 'ikea_product_pick') {
      const product = ikeaProducts.find(item => item.id === interaction.values[0]);
      if (!product) {
        await safeReply(interaction, 'هذا المنتج لم يعد موجوداً في المتجر.');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle(product.name)
        .setDescription(`${product.description}\n\n**السعر: ${product.price}**`)
        .setImage(product.imageUrl)
        .setFooter({ text: '© SOUTH TOWN | IKEA' });

      const buyButton = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`ikea_buy_${product.id}`)
          .setLabel('شراء')
          .setEmoji('🛒')
          .setStyle(ButtonStyle.Success)
      );
      await interaction.reply({ embeds: [embed], components: [buyButton], ephemeral: true });
      return;
    }

    // متجر IKEA: شراء المنتج وإضافته إلى حقيبة العضو
    if (interaction.isButton() && interaction.customId.startsWith('ikea_buy_')) {
      const productId = interaction.customId.slice('ikea_buy_'.length);
      const product = ikeaProducts.find(item => item.id === productId);
      if (!product) {
        await safeReply(interaction, 'هذا المنتج لم يعد موجوداً في متجر IKEA.');
        return;
      }

      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب في SOUTH Bank. أنشئ حساباً بنكياً أولاً حتى تتمكن من الشراء.');
        return;
      }

      const priceText = String(product.price || '').replace(/,/g, '').trim();
      const priceMatch = priceText.match(/^(\d+(?:\.\d+)?)\s*/);
      const price = priceMatch ? Number(priceMatch[1]) : NaN;
      if (!Number.isSafeInteger(price) || price <= 0) {
        await safeReply(interaction, 'سعر هذا المنتج غير صالح للشراء. يرجى إبلاغ الإدارة لتعديل سعره إلى مبلغ صحيح بالأرقام.');
        return;
      }

      const balance = Number(account.balance) || 0;
      if (balance < price) {
        await safeReply(interaction, `رصيدك غير كافٍ لشراء هذا المنتج.\nالسعر: **${price.toLocaleString('en-US')}**\nرصيدك الحالي: **${balance.toLocaleString('en-US')}**`);
        return;
      }

      account.balance = balance - price;
      addBagItem(interaction.user.id, product, 1);
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'ikea_purchase',
        amount: price,
        description: `شراء منتج IKEA: ${String(product.name || 'منتج')}`,
        productId: product.id,
        createdAt: Date.now()
      });
      await saveBankData();
      await saveBagData();

      const receipt = makePanelEmbed(
        '__**تم شراء المنتج بنجاح!**__\n\n' +
        `__**المنتج: ${String(product.name || 'منتج')}**__\n` +
        `__**المبلغ المدفوع: ${price.toLocaleString('en-US')}**__\n` +
        '__**تمت إضافة المنتج إلى حقيبتك.**__\n' +
        `__**رصيدك المتبقي: ${account.balance.toLocaleString('en-US')}**__`
      );
      await interaction.reply({ embeds: [receipt], ephemeral: true });
      return;
    }

    // متجر IKEA: التنقل بين صفحات المنتجات
    if (interaction.isButton() && /^ikea_products_(prev|next)_\d+$/.test(interaction.customId)) {
      const match = interaction.customId.match(/^ikea_products_(prev|next)_(\d+)$/);
      const direction = match[1];
      const currentPage = Number(match[2]);
      const nextPage = currentPage + (direction === 'next' ? 1 : -1);
      await interaction.update(ikeaProductMenu(nextPage));
      return;
    }

    // =====================================
    // طلب عضويات المتجر
    // =====================================

    if (interaction.isButton() && interaction.customId.startsWith('store_buy_')) {
      const key = interaction.customId.replace('store_buy_', '');
      const membership = STORE_MEMBERSHIPS[key];

      if (!membership) {
        await safeReply(interaction, 'هذه العضوية غير موجودة.');
        return;
      }

      const member = await interaction.guild.members.fetch(interaction.user.id);

      if (hasRole(member, membership.roleId)) {
        await safeReply(
          interaction,
          `أنت تملك عضوية **${membership.name}** بالفعل.\nلا تحتاج إلى طلب هذه العضوية مرة أخرى.`
        );
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const result = await createStoreTicket(interaction, key);

      await interaction.editReply({
        content: result.existing
          ? `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}\nيرجى إكمال طلبك داخل التذكرة الحالية.`
          : `تم فتح طلب عضوية **${membership.name}** بنجاح.\nتفضل بالدخول إلى تذكرتك: ${result.channel}`
      });

      return;
    }

    // =====================================
    // زر التفعيل
    // =====================================


    // =====================================
    // نظام نقاط الإدارة
    // =====================================

    if (interaction.isStringSelectMenu() && interaction.customId === 'identities_menu') {
      const selected = interaction.values[0];

      if (selected === 'create_identity') {
        const member = await getMember(interaction);
        const identities = getUserIdentities(interaction.user.id);
        const limit = getIdentityLimit(member);
        const active = identities.filter(item => ['pending', 'approved'].includes(item.status));
        if (active.some(item => item.status === 'pending')) {
          await safeReply(interaction, 'عندك طلب شخصية قيد المراجعة. انتظر قرار الإدارة قبل إنشاء شخصية أخرى.');
          return;
        }
        if (active.length >= limit) {
          await safeReply(interaction, `وصلت للحد المسموح لك وهو **${limit} شخصيات**.`);
          return;
        }
        await interaction.showModal(twitterModal('identity_create_modal', 'إنشاء شخصية جديدة', [
          { id: 'identity_name', label: 'اسم الشخصية', max: 60 },
          { id: 'identity_age', label: 'العمر', max: 3 },
          { id: 'identity_nationality', label: 'الجنسية', max: 40 },
          { id: 'identity_birthdate', label: 'تاريخ الميلاد', max: 30, placeholder: 'مثال: 2000/01/25' }
        ]));
        return;
      }

      const identities = getUserIdentities(interaction.user.id);
      if (!identities.length) {
        await safeReply(interaction, 'ما عندك أي شخصية مسجلة حالياً. اختر إنشاء شخصية للبدء.');
        return;
      }

      if (selected === 'identity_login') {
        const choices = identities.filter(item => item.status === 'approved');
        if (!choices.length) {
          await safeReply(interaction, 'ما عندك شخصية مقبولة. أنشئ شخصية وانتظر موافقة الإدارة أولاً.');
          return;
        }
        await interaction.reply({ content: '__**اختر الشخصية التي تريد تسجيل الدخول بها:**__', components: [identityPicker('identity_login_pick', 'اختر شخصيتك', choices)], ephemeral: true });
        return;
      }

      if (selected === 'identity_logout') {
        const choices = identities.filter(item => item.status === 'approved' && item.loggedIn);
        if (!choices.length) {
          await safeReply(interaction, 'ما عندك أي شخصية مسجلة دخول حالياً.');
          return;
        }
        await interaction.reply({ content: '__**اختر الشخصية التي تريد تسجيل الخروج منها:**__', components: [identityPicker('identity_logout_pick', 'اختر شخصيتك', choices)], ephemeral: true });
        return;
      }

      if (selected === 'view_identities') {
        await interaction.reply({ content: '__**اختر الشخصية التي تريد عرض بياناتها:**__', components: [identityPicker('identity_view_pick', 'اختر شخصية', identities)], ephemeral: true });
        return;
      }
      await safeReply(interaction, 'الخيار المحدد غير معروف.');
      return;
    }

    if (interaction.isStringSelectMenu() && ['identity_login_pick','identity_logout_pick','identity_view_pick'].includes(interaction.customId)) {
      const identity = getUserIdentities(interaction.user.id).find(item => item.id === interaction.values[0]);
      if (!identity) {
        await safeReply(interaction, 'لم يتم العثور على الشخصية. افتح القائمة من جديد.');
        return;
      }
      if (interaction.customId === 'identity_login_pick') {
        if (identity.status !== 'approved') {
          await safeReply(interaction, 'لا يمكن تسجيل الدخول إلا بشخصية مقبولة من الإدارة.');
          return;
        }
        if (identity.loggedIn) {
          await safeReply(interaction, `شخصية **${identity.name}** مسجلة دخول بالفعل.`);
          return;
        }
        identity.loggedIn = true;
        identity.loggedInAt = Date.now();
        await saveIdentities();
        await safeReply(interaction, `__**تم تسجيل دخول شخصية ${identity.name} بنجاح.**__
__**تقدر الآن تستخدم لوحات الرول بلاي أثناء الرحلة.**__`);
        return;
      }
      if (interaction.customId === 'identity_logout_pick') {
        if (!identity.loggedIn) {
          await safeReply(interaction, 'هذه الشخصية مسجلة خروج بالفعل.');
          return;
        }
        identity.loggedIn = false;
        identity.loggedOutAt = Date.now();
        await saveIdentities();
        await safeReply(interaction, `__**تم تسجيل خروج شخصية ${identity.name} بنجاح.**__`);
        return;
      }
      const labels = { pending: 'قيد المراجعة', approved: 'مقبولة', rejected: 'مرفوضة' };
      const details = '__**بيانات الشخصية في SOUTH TOWN**__\n\n' +
        `__**اسم الشخصية:**__ ${identity.name}
` +
        `__**العمر:**__ ${identity.age}
` +
        `__**الجنسية:**__ ${identity.nationality}
` +
        `__**تاريخ الميلاد:**__ ${identity.birthdate}
` +
        `__**حالة الهوية:**__ ${labels[identity.status] || identity.status}
` +
        (identity.status === 'approved' ? `__**حالة الدخول:**__ ${identity.loggedIn ? 'مسجل دخول' : 'مسجل خروج'}` : '');
      await safeReply(interaction, details);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'identity_create_modal') {
      const name = interaction.fields.getTextInputValue('identity_name').trim();
      const ageText = interaction.fields.getTextInputValue('identity_age').trim();
      const nationality = interaction.fields.getTextInputValue('identity_nationality').trim();
      const birthdate = interaction.fields.getTextInputValue('identity_birthdate').trim();
      const age = Number(ageText);

      if (!name || !Number.isInteger(age) || age < 1 || age > 120 || !nationality || !birthdate) {
        await safeReply(interaction, 'تأكد من إدخال اسم صحيح وعمر من 1 إلى 120 وجميع البيانات المطلوبة.');
        return;
      }

      const member = await getMember(interaction);
      const identities = getUserIdentities(interaction.user.id);
      const limit = getIdentityLimit(member);
      const active = identities.filter(item => ['pending', 'approved'].includes(item.status));
      if (active.some(item => item.status === 'pending')) {
        await safeReply(interaction, 'عندك طلب شخصية قيد المراجعة. انتظر قرار الإدارة.');
        return;
      }
      if (active.length >= limit) {
        await safeReply(interaction, `وصلت للحد المسموح لك وهو **${limit} شخصيات**.`);
        return;
      }

      const reviewChannel = await interaction.guild.channels.fetch(IDENTITY_REVIEW_CHANNEL_ID).catch(() => null);
      if (!reviewChannel || !reviewChannel.isTextBased()) {
        await safeReply(interaction, 'تعذر العثور على روم مراجعة الهويات. يرجى إبلاغ الإدارة.');
        return;
      }

      const identity = {
        id: crypto.randomUUID(),
        userId: interaction.user.id,
        name,
        age,
        nationality,
        birthdate,
        status: 'pending',
        submittedAt: Date.now(),
        reviewedBy: null,
        reviewedAt: null,
        loggedIn: false
      };
      identities.push(identity);
      identitiesData.users[interaction.user.id] = identities;
      await saveIdentities();

      const embed = makePanelEmbed(
        '__**طلب إنشاء هوية جديدة**__\n\n' +
        `__**العضو:**__ <@${interaction.user.id}>\n` +
        `__**اسم الشخصية:**__ ${name}\n` +
        `__**العمر:**__ ${age}\n` +
        `__**الجنسية:**__ ${nationality}\n` +
        `__**تاريخ الميلاد:**__ ${birthdate}\n\n` +
        '__**يرجى مراجعة البيانات واختيار قبول أو رفض.**__'
      );

      try {
        await sendPanel(reviewChannel, {
          embeds: [embed],
          components: [identityReviewButtons(interaction.user.id, identity.id)]
        });
      } catch (error) {
        identitiesData.users[interaction.user.id] = identities.filter(item => item.id !== identity.id);
        await saveIdentities();
        throw error;
      }

      await safeReply(interaction, 'تم إرسال هويتك إلى الإدارة للمراجعة. انتظر قرار القبول أو الرفض.');
      return;
    }

    if (interaction.isButton() && /^identity_(approve|reject)_\d+(?:_[A-Za-z0-9_-]+)?$/.test(interaction.customId)) {
      const [, decision, userId, identityId] = interaction.customId.match(/^identity_(approve|reject)_(\d+)(?:_([A-Za-z0-9_-]+))?$/);
      const reviewer = await getMember(interaction);
      if (!hasRole(reviewer, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'هذا الزر مخصص للإدارة فقط.');
        return;
      }

      const identity = getUserIdentities(userId).find(item => identityId ? item.id === identityId : item.status === 'pending');
      if (!identity || identity.status !== 'pending') {
        await safeReply(interaction, 'تمت مراجعة هذا الطلب مسبقًا أو لم يعد موجودًا.');
        return;
      }

      await interaction.deferUpdate();

      identity.status = decision === 'approve' ? 'approved' : 'rejected';
      identity.reviewedBy = interaction.user.id;
      identity.reviewedAt = Date.now();

      if (decision === 'approve') {
        identity.approvedBy = interaction.user.id;
        await awardAdminPoints(interaction.user.id, 2, `قبول هوية العضو ${userId}`, interaction.user.id);
      }
      await saveIdentities();

      const statusText = decision === 'approve'
        ? `__**تم قبول الهوية بواسطة:**__ <@${interaction.user.id}>\n__**حصل الإداري على نقطتين.**__`
        : `__**تم رفض الهوية بواسطة:**__ <@${interaction.user.id}>`;

      const updatedEmbed = EmbedBuilder.from(interaction.message.embeds[0])
        .setDescription(interaction.message.embeds[0].description + '\n\n' + statusText)
        .setColor(decision === 'approve' ? '#18A558' : '#D60000');

      await interaction.editReply({ embeds: [updatedEmbed], components: [] });

      const applicant = await client.users.fetch(userId).catch(() => null);
      if (applicant) {
        await applicant.send(decision === 'approve'
          ? 'تم قبول هويتك في SOUTH TOWN. تقدر تكمل خطوات تسجيل الدخول بالرحلة.'
          : 'نعتذر، تم رفض طلب هويتك في SOUTH TOWN. يمكنك التواصل مع الإدارة لمعرفة السبب.').catch(() => {});
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'admin_points_menu') {
      const selected = interaction.values[0];
      const member = await getMember(interaction);

      if (selected === 'my_points') {
        await safeReply(interaction,
          `__**رصيد نقاطك في SOUTH TOWN**__\n\n__**عدد النقاط: ${getAdminPoints(interaction.user.id)}**__`
        );
        return;
      }

      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'هذا الخيار مخصص لحاملي رتبة إدارة النقاط فقط.');
        return;
      }

      await interaction.reply({
        content: selected === 'lookup'
          ? '__**اختر الإداري الذي تريد كشف نقاطه.**__'
          : selected === 'add'
            ? '__**اختر الإداري الذي تريد إضافة نقاط له.**__'
            : '__**اختر الإداري الذي تريد إزالة نقاط منه.**__',
        components: [adminPointsTargetMenu(selected)],
        ephemeral: true
      });
      return;
    }

    if (interaction.isUserSelectMenu() && interaction.customId.startsWith('admin_points_target_')) {
      const action = interaction.customId.replace('admin_points_target_', '');
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الخيار.');
        return;
      }

      const targetId = interaction.values[0];
      const target = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!target) {
        await safeReply(interaction, 'تعذر العثور على الإداري المحدد.');
        return;
      }

      if (!hasRole(target, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'يمكن إدارة نقاط أصحاب رتبة الإدارة المحددة فقط.');
        return;
      }

      if (action === 'lookup') {
        await interaction.update({
          content: `__**كشف نقاط الإداري**__\n\n__**الإداري:**__ ${target}\n__**مجموع النقاط:**__ ${getAdminPoints(targetId)}`,
          components: []
        });
        return;
      }

      if (action !== 'add' && action !== 'remove') {
        await safeReply(interaction, 'العملية المحددة غير صحيحة.');
        return;
      }
      await interaction.showModal(adminPointsAdjustmentModal(action, targetId));
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('admin_points_adjust_')) {
      const parts = interaction.customId.split('_');
      const action = parts[3];
      const targetId = parts.slice(4).join('_');
      const member = await getMember(interaction);

      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية تعديل نقاط الإداريين.');
        return;
      }

      const amount = Number(interaction.fields.getTextInputValue('amount').trim());
      const reason = interaction.fields.getTextInputValue('reason').trim();
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        await safeReply(interaction, 'اكتب عدد نقاط صحيحاً أكبر من صفر.');
        return;
      }
      if (!reason) {
        await safeReply(interaction, 'يرجى كتابة سبب تعديل النقاط.');
        return;
      }

      const target = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!target) {
        await safeReply(interaction, 'تعذر العثور على الإداري المحدد.');
        return;
      }

      try {
        const total = await changeAdminPoints({
          userId: targetId, amount, reason, action, actorId: interaction.user.id
        });
        await safeReply(interaction,
          `__**تم ${action === 'add' ? 'إضافة' : 'إزالة'} النقاط بنجاح.**__\n\n__**الإداري:**__ ${target}\n__**التعديل:**__ ${action === 'add' ? '+' : '-'}${amount}\n__**الرصيد الجديد:**__ ${total}\n__**السبب:**__ ${reason}`
        );
      } catch (error) {
        await safeReply(interaction, error.message);
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'games_main_menu') {
      const selected = interaction.values[0];
      if (selected === 'start_trip') {
        await interaction.showModal(twitterModal('games_start_modal', 'بدء رحلة', [
          { id: 'host_id', label: 'أيدي الهوست', max: 80 },
          { id: 'assistant_id', label: 'مساعد الهوست', max: 80 },
          { id: 'gmc', label: 'GMC', max: 80 },
          { id: 'game_time', label: 'وقت الرحلة', max: 100 },
          { id: 'alerts', label: 'تنبيهات الرحلة', max: 500, paragraph: true }
        ]));
        return;
      }
      if (selected === 'renew') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار التجديد.');
          return;
        }
        await interaction.showModal(twitterModal('games_renew_modal', 'إشعار تجديد رحلة', [
          { id: 'new_host_id', label: 'أيدي الهوست الجديد', max: 80 },
          { id: 'renew_instructions', label: 'تعليمات التجديد', max: 500, paragraph: true }
        ]));
        return;
      }
      if (selected === 'hurricane') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل هذا التنبيه.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const description = '__**• South town, Close -**__\n__**- South Town Games**__\n\nاعزائي اعضاء ساوث تاون نود إعلامكم بحدوث إعصار بالمدينة، وللحفاظ على سلامتكم يرجى من الجميع المسافرة والخروج من الرحلة، وشكرًا لكم.';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال تنبيه الإعصار.');
        return;
      }
      if (selected === 'alerts') {
        await interaction.reply({
          content: '__**- لوحة التحكم**__\n__**اختر نوع التنبيه من القائمة بالأسفل**__',
          components: [gamesAlertMenu()], ephemeral: true
        });
        return;
      }
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_renew_modal') {
      const newHostId = interaction.fields.getTextInputValue('new_host_id').trim();
      const renewInstructions = interaction.fields.getTextInputValue('renew_instructions').trim();
      if (!newHostId) {
        await safeReply(interaction, 'يرجى كتابة أيدي الهوست الجديد.');
        return;
      }
      await interaction.deferReply({ ephemeral: true });
      const state = await readGamesState();
      if (!state.activeTrip) {
        await interaction.editReply('انتهت الرحلة النشطة أو لم تعد موجودة، لم يتم إرسال إشعار التجديد.');
        return;
      }
      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }
      const renewalEmoji = await interaction.guild.emojis.fetch(GAMES_EMOJI_ID).catch(() => null);
      const emojiText = renewalEmoji ? renewalEmoji.toString() : '';
      const description =
        '__**إشعار تجديد رحلة.**__\n\n' +
        `__**- أيدي الهوست الجديد:**__ ${emojiText} ${newHostId}\n` +
        `__**- تعليمات التجديد:**__ ${renewInstructions || 'يرجى الالتزام بتعليمات التجديد.'}\n\n` +
        '__**- Last Location:**__ الخروج من الرحلة الحالية والدخول على الهوست الجديد.\n\n' +
        '__**تنبيه: أول عشر دقايق يمنع الإجرام.**__';
      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      await interaction.editReply('تم إرسال إشعار تجديد الرحلة.');
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_start_modal') {
      const hostId = interaction.fields.getTextInputValue('host_id').trim();
      const assistantId = interaction.fields.getTextInputValue('assistant_id').trim();
      const gmc = interaction.fields.getTextInputValue('gmc').trim();
      const gameTime = interaction.fields.getTextInputValue('game_time').trim();
      const alerts = interaction.fields.getTextInputValue('alerts').trim();
      await interaction.deferReply({ ephemeral: true });
      const channel = await client.channels.fetch(GAMES_START_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم إعلان بدء الرحلة.');
        return;
      }
      const description =
        '__**South Town Games.**__\n' +
        '__**- South Town Games**__\n' +
        `__**- ID HosT :**__ ${hostId}\n` +
        `__**- ID Assistant:**__ ${assistantId}\n` +
        `__**- GMC :**__ ${gmc}\n` +
        `__**-Time Game :**__ ${gameTime}\n\n` +
        '__**الرجاء الاتزام بالقوانين : - Alerts**__\n' +
        '__**(1) - اضافة الهوست للمقدرة على التجوين**__\n' +
        '__**(2) - عدم التجوين قبل الوقت**__\n' +
        '__**(3) - عدم ازعاج الهوست**__\n' +
        '__**(4) - الالتزام بجميع القوانين**__' +
        (alerts ? `\n\n__**تنبيهات الرحلة: ${alerts}**__` : '');
      const sent = await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      try {
        const emoji = await interaction.guild.emojis.fetch(GAMES_EMOJI_ID);
        if (emoji) await sent.react(emoji);
      } catch (error) {
        console.error('تعذر إضافة إيموجي الرحلة:', error.message);
      }
      await saveGamesState({ activeTrip: { hostId, assistantId, gmc, gameTime, alerts, hostName: interaction.member?.displayName || interaction.user.globalName || interaction.user.username, messageId: sent.id, channelId: GAMES_START_CHANNEL_ID, startedAt: Date.now(), startedBy: interaction.user.id } });
      await awardAdminPoints(interaction.user.id, 5, 'إقامة قيم', interaction.user.id);
      await interaction.editReply('تم إعلان بدء الرحلة وتسجيلها كرحلة نشطة، وإضافة 5 نقاط لك.');
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'games_alert_menu') {
      const selected = interaction.values[0];

      if (selected === 'kick_vote') {
        await interaction.showModal(twitterModal(
          'games_kick_vote_modal',
          'تصويت طرد لاعب',
          [
            { id: 'player_name', label: 'اسم اللاعب', max: 80 },
            { id: 'player_id', label: 'آيدي اللاعب', max: 30 },
            { id: 'kick_reason', label: 'سبب التصويت', max: 500, paragraph: true }
          ]
        ));
        return;
      }

      if (selected === 'continue_trip') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار استمرار الرحلة.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const description =
          '__**اشعار تنبيه استمرار**__\n\n' +
          '__**11 - التنبيه: ننبهكم اعزائي ركاب الطائرة باستمرار الرحله.**__\n\n' +
          '__**- متمنين لكم التوفيق.**__';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال إشعار استمرار الرحلة.');
        return;
      }

      if (selected === 'start_trip_alert') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار بدء الرحلة.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const hostName = state.activeTrip.hostName || 'الهوست';
        const description =
          '__**اشعار تنبيه بداء رحله**__\n\n' +
          `__**- التنبيه ( فكينا القيم هوست ${hostName} :)**__\n\n` +
          '__**- متمنين لكم التوفيق.**__';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال إشعار تنبيه بدء الرحلة.');
        return;
      }

      if (selected === 'admin_alert') {
        await interaction.showModal(twitterModal(
          'games_admin_alert_modal',
          'تنبيه إداري',
          [
            { id: 'admin_alert_text', label: 'اكتب نص التنبيه', max: 1000, paragraph: true }
          ]
        ));
        return;
      }

      const names = { continue_trip: 'استمرار الرحله', start_trip_alert: 'بداء رحله', admin_alert: 'تنبيه اداري' };
      await safeReply(interaction, `اخترت: **${names[selected] || 'تنبيه'}**. لم يتم تحديد الإجراء الخاص بهذا النوع بعد.`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_admin_alert_modal') {
      const alertText = interaction.fields.getTextInputValue('admin_alert_text').trim();

      if (!alertText) {
        await safeReply(interaction, 'يرجى كتابة نص التنبيه الإداري.');
        return;
      }

      await interaction.deferReply({ ephemeral: true });
      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }

      const description =
        '__**اشعار : تنبيه اداري**__\n\n' +
        `__**التنبيه (${alertText})**__\n\n` +
        '__**متمنين لكم التوفيق**__';

      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      await interaction.editReply('تم إرسال إشعار التنبيه الإداري.');
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_kick_vote_modal') {
      const playerName = interaction.fields.getTextInputValue('player_name').trim();
      const playerId = interaction.fields.getTextInputValue('player_id').trim();
      const kickReason = interaction.fields.getTextInputValue('kick_reason').trim();

      if (!playerName || !playerId || !kickReason) {
        await safeReply(interaction, 'يرجى تعبئة جميع بيانات تصويت طرد اللاعب.');
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }

      const description =
        '__**SOUTH TOWN**__\n\n' +
        '__**التصويت على طرد لاعب**__\n\n' +
        '__**نود إعلامكم بوجود تصويت على طرد أحد اللاعبين من القيم، وذلك بسبب مخالفته أو تخريبه داخل المدينة.**__\n\n' +
        `__**اسم اللاعب:**__ ${playerName}\n\n` +
        `__**آيدي اللاعب:**__ ${playerId}\n\n` +
        `__**سبب التصويت:**__ ${kickReason}\n\n` +
        '__**يرجى من جميع اللاعبين التوجه إلى القيم والمشاركة في التصويت على اللاعب.**__\n\n' +
        '__**SOUTH TOWN GAMES**__';

      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });

      await interaction.editReply('تم إرسال بانل تصويت طرد اللاعب في روم التنبيهات.');
      return;
    }

    if (interaction.isButton() && interaction.customId === 'activate_member') {
      const modal = new ModalBuilder()
        .setCustomId('activation_form')
        .setTitle('تفعيل العضوية');

      const input = new TextInputBuilder()
        .setCustomId('psn_id')
        .setLabel('اكتب ايديك سوني')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(30);

      modal.addComponents(
        new ActionRowBuilder().addComponents(input)
      );

      await interaction.showModal(modal);
      return;
    }

    // =====================================
    // نموذج التفعيل
    // =====================================

    if (interaction.isModalSubmit() && interaction.customId === 'activation_form') {
      const psnId = interaction.fields
        .getTextInputValue('psn_id')
        .trim();

      if (!psnId) {
        await safeReply(interaction, 'اكتب ايدي سوني صحيح.');
        return;
      }

      try {
        const member = await interaction.guild.members.fetch(interaction.user.id);

        await member.setNickname(psnId);
        await member.roles.remove(REMOVE_ROLE_ID);
        await member.roles.add(ADD_ROLE_ID);

        await safeReply(
          interaction,
          `تم تفعيل عضويتك بنجاح.\nايدي السوني: **${psnId}**`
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
      const allChannels = await guild.channels.fetch();

      const existing = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === 'founder' &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existing) {
        await interaction.editReply({
          content: `عندك تذكرة فاوندرية مفتوحة بالفعل: ${existing}`
        });
        return;
      }

      const number = await getNextTicketNumber('founder', allChannels);

      const ticketChannel = await guild.channels.create({
        name: `founder-${number}`,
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

      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذكرة طَلب الفاوندرية لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طَلبك بالتفصيل وإنتظار الرد، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
        '__**٢- نتمنى لكُم التوفيق والامتنان الكامِل.**__'
      );

      await sendPanel(ticketChannel, {
        content: `<@${interaction.user.id}> <@&${FOUNDER_ROLE_ID}>`,
        embeds: [embed],
        components: founderTicketButtons(false, true),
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
    // اختيار نوع التذكرة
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
            ? `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}`
            : `تم فتح تذكرة المتجر بنجاح: ${result.channel}`
        });

        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const guild = interaction.guild;
      const config = TICKET_TYPES[selected];
      const allChannels = await guild.channels.fetch();

      const existing = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === selected &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existing) {
        await interaction.editReply({
          content: `عندك تذكرة مفتوحة بالفعل: ${existing}`
        });
        return;
      }

      const number = await getNextTicketNumber(
        config.prefix,
        allChannels
      );

      const ticketName = `${config.prefix}-${number}`;

      let staffRole;

      if (selected === 'management') {
        staffRole = REVIEW_ROLE_ID;
      } else if (selected === 'add_item') {
        staffRole = ITEM_ROLE_ID;
      } else {
        staffRole = SUPPORT_ROLE_ID;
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
            id: staffRole,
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

      let description;
      let title;

      if (selected === 'complaint') {
        title = '__**SOUTH TOWN | Complaint**__';

        description =
          '__**مرحبا بك داخل تذكرة الشكاوى لدى ساوث.**__\n\n' +
          '__**1 - يرجى عزيزي العضو شرح الشكوى بالكامل مع توضيح تفاصيل المشكلة.**__\n\n' +
          '__**2 - يرجى إرفاق الأدلة والصور إن وجدت.**__\n\n' +
          '__**3 - يُرجى عدم الإزعاج أو منشن الإدارة بشكل متكرر، وسيتم الرد عليك بأقرب وقت.**__\n\n' +
          '__**نتمنى لكم التوفيق والامتنان الكامل.**__';
      } else if (selected === 'management') {
        title = '__**SOUTH TOWN | High Management**__';

        description =
          '__**- مَرحبا بِكَم داخِل تَذكِرة الإدارة العُليا لدى ساوث.**__\n\n' +
          '__**- يُرجى كتابة سَبب فتح التذكرة بوضوح، وفتح التذكرة بدون سبب واضح يُؤدي إلى باند (ساعة).**__';
      } else if (selected === 'add_item') {
        title = '__**SOUTH TOWN | Add Item**__';

        description =
          '__**مرحبا بك داخل تذكرة الأغراض لدى ساوث.**__\n\n' +
          '__**يُرجى عزيزي العضو كتابة إسم الغرض والمشكلة الي صارت معك بالتفصيل مع إرسال الدليل إن وجد.**__\n\n' +
          '__**نتمنى لكُم التوفيق والامتنان الكامِل.**__';
      } else {
        title = '__**SOUTH TOWN | Support**__';

        description =
          '__**مرحبا بك داخل تذكرة طاقم الإدارة والدعم لدى ساوث.**__\n\n' +
          '__**1 - يُرجى عزيزي العضو كتابة مُبتغاك بالكامل سواء مساعدة أو رتبة معينة وإنتظار الاداري المطلوب.**__\n\n' +
          '__**2 - نتمنى لكم التوفيق والامتنان الكامل.**__';
      }

      const embed = makePanelEmbed(description, title);

      await sendPanel(ticketChannel, {
        content: `<@${interaction.user.id}> <@&${staffRole}>`,
        embeds: [embed],
        components: openTicketButtons(false),
        allowedMentions: {
          users: [interaction.user.id],
          roles: [staffRole]
        }
      });

      await interaction.editReply({
        content: `تم فتح تذكرتك بنجاح: ${ticketChannel}`
      });

      return;
    }

    // =====================================
    // تحقق القناة لأزرار التذاكر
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
          'هذا الزر مخصص لطاقم التذكرة.'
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

      const founder = data.type === 'founder';
      const founderOpen =
        interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: founder
          ? founderTicketButtons(true, founderOpen)
          : openTicketButtons(true)
      });

      const embed = makePanelEmbed(
        `__**عزيزي العضو لقد تم إستلام تذكرتك من قبل الاداري ${interaction.user} يرجى الالتزام بالقواعد وإحترام اداري طاقم ساوث.**__\n\n` +
        '__**- طاقم ساوث يتمنى لك كامل التوفيق المهني والتقني.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
      });

      await awardAdminPoints(interaction.user.id, 2, 'استلام تذكرة', interaction.user.id);
      await safeReply(interaction, 'تم استلام التذكرة وإضافة نقطتين إلى رصيدك.');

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

      const founder = data.type === 'founder';
      const founderOpen =
        interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: founder
          ? founderTicketButtons(false, founderOpen)
          : openTicketButtons(false)
      });

      const embed = makePanelEmbed(
        `__**تم ترك التذكرة من قبل الاداري ${interaction.user}**__\n\n` +
        '__**عزيزي العضو انتظر حتى يأتي احد اعضاء طاقم الادارة ليستكمل في خدمتك.**__\n\n' +
        '__**مع تحيات ادارة ساوث.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
      });

      await interaction.followUp({
        content: 'تم فك استلام التذكرة.',
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تحويل تذكرة الفاوندرية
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

      if (interaction.channel.parentId !== FOUNDER_CATEGORY_ID) {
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

      const embed = makePanelEmbed(
        '__**تم تحويل التذكرة إلى المسؤولين بنجاح.**__\n\n' +
        '__**أصبحت التذكرة الآن مخصصة للمسؤولين، ولم تعد رتبة الفاوندرية قادرة على مشاهدتها.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        await safeReply(
          interaction,
          'إغلاق التذكرة مخصص لطاقم التذكرة.'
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

      if (['management', 'add_item', 'store'].includes(data.type)) {
        await interaction.reply({
          content: data.type === 'store'
            ? 'تم إغلاق تذكرة المتجر وحذفها مباشرة.'
            : data.type === 'add_item'
              ? 'تم إغلاق تذكرة الأغراض وحذفها مباشرة.'
              : 'تم إغلاق تذكرة الإدارة العليا وحذفها.',
          ephemeral: true
        });

        await interaction.channel.delete(
          `Ticket closed by ${interaction.user.tag}`
        );

        return;
      }

      const config = TICKET_TYPES[data.type];

      if (!config?.reviewCategory) {
        await safeReply(
          interaction,
          'لا توجد فئة مراجعة محددة لهذا النوع من التذاكر.'
        );
        return;
      }

      data.status = 'closed';

      await interaction.channel.setParent(config.reviewCategory);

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
        '__**عزيزي الاداري يرجى تحديد اذا كان عمل الاداري سليم او غير سليم.**__'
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

      await sendPanel(interaction.channel, {
        embeds: [reviewEmbed],
        components: [evaluationRow, deleteRow]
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

      const embed = makePanelEmbed(
        result === 'good'
          ? `__**تم تقييم عمل الإداري بأنه سليم بواسطة ${interaction.user}.**__`
          : `__**تم تقييم عمل الإداري بأنه غير سليم بواسطة ${interaction.user}.**__`
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        `Ticket deleted by ${interaction.user.tag}`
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
          'هذه القائمة مخصصة لطاقم التذكرة فقط.'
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
        const modal = twitterModal(
          'support_rename_modal',
          'تغيير اسم التذكرة',
          [
            {
              id: 'new_ticket_name',
              label: 'اكتب اسم التذكرة الجديد',
              max: 90
            }
          ]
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
          content: `نرجو منك الحضور إلى تذكرتك <@${data.owner}>`,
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

      const embed = makePanelEmbed(
        `__**تمت إضافة <@${userId}> إلى التذكرة.**__`
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        `تم تغيير اسم التذكرة إلى **${newName}**.`
      );

      return;
    }

    // =====================================
    // تويتر: القائمة الرئيسية
    // =====================================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'twitter_menu'
    ) {
      const selected = interaction.values[0];
      const accounts = getUserAccounts(interaction.user.id);
      const active = getActiveAccount(interaction.user.id);

      if (selected === 'create') {
        const member = await interaction.guild.members.fetch(
          interaction.user.id
        );

        const unlimited = TWITTER_MEMBERSHIP_ROLES.some(
          role => hasRole(member, role)
        );

        if (!unlimited && accounts.length >= 2) {
          await safeReply(
            interaction,
            'وصلت للحد الأقصى، تقدر تنشئ حسابين فقط بدون عضوية.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_create',
            'إنشاء حساب تويتر',
            [
              {
                id: 'username',
                label: 'اسم المستخدم بدون @',
                max: 20
              },
              {
                id: 'display',
                label: 'الاسم الظاهر',
                max: 32
              },
              {
                id: 'password',
                label: 'كلمة المرور',
                max: 64
              },
              {
                id: 'bio',
                label: 'النبذة التعريفية',
                max: 160,
                required: false,
                paragraph: true
              }
            ]
          )
        );

        return;
      }

      if (selected === 'login') {
        await interaction.showModal(
          twitterModal(
            'twitter_login',
            'تسجيل دخول تويتر',
            [
              {
                id: 'username',
                label: 'اسم المستخدم',
                max: 20
              },
              {
                id: 'password',
                label: 'كلمة المرور',
                max: 64
              }
            ]
          )
        );

        return;
      }

      if (selected === 'advertise') {
        await safeReply(
          interaction,
          'ميزة الإعلان التجاري ستكون متاحة قريباً.'
        );
        return;
      }

      if (selected === 'profile') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك إلى حساب تويتر أولاً.'
          );
          return;
        }

        const followers = twitterData.follows.filter(
          item => item.following === active.id
        ).length;

        const following = twitterData.follows.filter(
          item => item.follower === active.id
        ).length;

        const embed = twitterEmbed(
          `__**الاسم:**__ ${active.displayName}\n` +
          `__**المستخدم:**__ @${active.username}\n` +
          `__**النبذة:**__ ${active.bio || 'لا توجد نبذة'}\n\n` +
          `__**المتابعون:**__ ${followers}\n` +
          `__**يتابع:**__ ${following}\n` +
          `__**التغريدات:**__ ${twitterData.tweets.filter(t => t.accountId === active.id).length}`,
          '__**الملف الشخصي**__'
        );

        await interaction.reply({
          embeds: [embed],
          ephemeral: true
        });

        return;
      }

      if (selected === 'edit_profile') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_edit_profile',
            'تعديل البروفايل',
            [
              {
                id: 'display',
                label: 'الاسم الظاهر',
                max: 32
              },
              {
                id: 'bio',
                label: 'النبذة التعريفية',
                max: 160,
                required: false,
                paragraph: true
              },
              {
                id: 'avatar',
                label: 'رابط الصورة HTTPS (اختياري)',
                max: 300,
                required: false
              }
            ]
          )
        );

        return;
      }

      if (selected === 'tweet') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_tweet',
            'نشر تغريدة',
            [
              {
                id: 'content',
                label: 'محتوى التغريدة (280 حرف)',
                max: 280,
                paragraph: true
              },
              {
                id: 'image',
                label: 'رابط صورة HTTPS (اختياري)',
                max: 300,
                required: false
              },
              {
                id: 'poll',
                label: 'خيارات الاستطلاع مفصولة بعلامة | (اختياري)',
                max: 300,
                required: false
              }
            ]
          )
        );

        return;
      }

      if (selected === 'my_tweets') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const mine = twitterData.tweets
          .filter(tweet => tweet.accountId === active.id)
          .slice(-10)
          .reverse();

        if (!mine.length) {
          await safeReply(
            interaction,
            'ما عندك تغريدات حتى الآن.'
          );
          return;
        }

        const description = mine.map((tweet, index) =>
          `__**${index + 1}.**__ ${tweet.content.slice(0, 150)}\n__**❤️ ${tweet.likes.length} إعجاب**__`
        ).join('\n\n');

        await interaction.reply({
          embeds: [
            twitterEmbed(description, '__**آخر تغريداتي**__')
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'notifications') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const notifications = twitterData.notifications
          .filter(item => item.accountId === active.id)
          .slice(-10)
          .reverse();

        if (!notifications.length) {
          await safeReply(
            interaction,
            'ما عندك إشعارات حالياً.'
          );
          return;
        }

        for (const item of notifications) {
          item.read = true;
        }

        await saveTwitter();

        await interaction.reply({
          embeds: [
            twitterEmbed(
              notifications.map(item => `• ${item.text}`).join('\n'),
              '__**إشعارات تويتر**__'
            )
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'search') {
        await interaction.showModal(
          twitterModal(
            'twitter_search',
            'البحث في تويتر',
            [
              {
                id: 'query',
                label: 'اكتب كلمة البحث',
                max: 100
              }
            ]
          )
        );

        return;
      }

      if (selected === 'explore') {
        const popular = [...twitterData.tweets]
          .sort((a, b) => b.likes.length - a.likes.length)
          .slice(0, 5);

        if (!popular.length) {
          await safeReply(
            interaction,
            'لا توجد تغريدات في الاستكشاف حالياً.'
          );
          return;
        }

        const description = popular.map((tweet, index) => {
          const account = getAccount(tweet.accountId);

          return `__**${index + 1}. ${account ? account.displayName : 'حساب محذوف'}**__\n` +
            `${tweet.content.slice(0, 180)}\n` +
            `__**❤️ ${tweet.likes.length}**__`;
        }).join('\n\n');

        await interaction.reply({
          embeds: [
            twitterEmbed(
              description,
              '__**🔥 الاستكشاف والترند**__'
            )
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'settings') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('twitter_switch')
            .setLabel('تبديل الحساب')
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId('twitter_password')
            .setLabel('تغيير كلمة المرور')
            .setStyle(ButtonStyle.Secondary),

          new ButtonBuilder()
            .setCustomId('twitter_delete')
            .setLabel('حذف الحساب')
            .setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({
          content: `إعدادات الحساب **@${active.username}**`,
          components: [row],
          ephemeral: true
        });

        return;
      }

      if (selected === 'logout') {
        if (!active) {
          await safeReply(
            interaction,
            'ما عندك حساب مسجل دخوله.'
          );
          return;
        }

        active.active = false;
        await saveTwitter();

        await safeReply(
          interaction,
          'تم تسجيل الخروج من حساب تويتر.'
        );

        return;
      }
    }

    // =====================================
    // تويتر: إنشاء حساب
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_create'
    ) {
      const username = interaction.fields
        .getTextInputValue('username')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');

      const displayName = interaction.fields
        .getTextInputValue('display')
        .trim();

      const password = interaction.fields
        .getTextInputValue('password');

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      if (username.length < 3 || username.length > 20) {
        await safeReply(
          interaction,
          'اسم المستخدم يجب أن يكون من 3 إلى 20 حرفًا إنجليزيًا أو رقمًا أو _.'
        );
        return;
      }

      if (displayName.length < 1 || password.length < 6) {
        await safeReply(
          interaction,
          'تأكد من كتابة الاسم، وكلمة مرور لا تقل عن 6 أحرف.'
        );
        return;
      }

      if (
        twitterData.accounts.some(
          account => account.username === username
        )
      ) {
        await safeReply(
          interaction,
          'اسم المستخدم محجوز، اختر اسمًا آخر.'
        );
        return;
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      const unlimited = TWITTER_MEMBERSHIP_ROLES.some(
        role => hasRole(member, role)
      );

      const currentAccounts = getUserAccounts(interaction.user.id);

      if (!unlimited && currentAccounts.length >= 2) {
        await safeReply(
          interaction,
          'وصلت للحد الأقصى وهو حسابان.'
        );
        return;
      }

      const secured = hashPassword(password);

      const account = {
        id: makeTwitterId(),
        ownerId: interaction.user.id,
        username,
        displayName,
        bio,
        avatar: '',
        salt: secured.salt,
        passwordHash: secured.hash,
        active: true,
        createdAt: Date.now()
      };

      for (const old of currentAccounts) {
        old.active = false;
      }

      twitterData.accounts.push(account);
      await saveTwitter();

      await safeReply(
        interaction,
        `تم إنشاء حسابك بنجاح!\nاسم المستخدم: **@${username}**\nأنت الآن مسجل الدخول.`
      );

      return;
    }

    // =====================================
    // تويتر: تسجيل الدخول
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_login'
    ) {
      const username = interaction.fields
        .getTextInputValue('username')
        .trim()
        .toLowerCase();

      const password = interaction.fields
        .getTextInputValue('password');

      const account = twitterData.accounts.find(
        item => item.username === username
      );

      if (
        !account ||
        account.ownerId !== interaction.user.id ||
        !verifyPassword(password, account)
      ) {
        await safeReply(
          interaction,
          'بيانات الدخول غير صحيحة أو الحساب لا يتبع لحسابك في ديسكورد.'
        );
        return;
      }

      await setActiveAccount(
        interaction.user.id,
        account.id
      );

      await safeReply(
        interaction,
        `تم تسجيل الدخول بنجاح إلى **@${account.username}**.`
      );

      return;
    }

    // =====================================
    // تويتر: تعديل الملف الشخصي
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_edit_profile'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const display = interaction.fields
        .getTextInputValue('display')
        .trim();

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      const avatar = interaction.fields
        .getTextInputValue('avatar')
        .trim();

      if (avatar && !/^https:\/\//i.test(avatar)) {
        await safeReply(
          interaction,
          'رابط الصورة يجب أن يبدأ بـ https://'
        );
        return;
      }

      if (!display) {
        await safeReply(
          interaction,
          'اكتب اسمًا ظاهرًا صحيحًا.'
        );
        return;
      }

      active.displayName = display;
      active.bio = bio;

      if (avatar) {
        active.avatar = avatar;
      }

      await saveTwitter();

      await safeReply(
        interaction,
        'تم تحديث البروفايل بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: نشر تغريدة
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_tweet'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const content = interaction.fields
        .getTextInputValue('content')
        .trim();

      const image = interaction.fields
        .getTextInputValue('image')
        .trim();

      const pollText = interaction.fields
        .getTextInputValue('poll')
        .trim();

      if (!content) {
        await safeReply(
          interaction,
          'لا يمكن نشر تغريدة فارغة.'
        );
        return;
      }

      if (image && !/^https:\/\//i.test(image)) {
        await safeReply(
          interaction,
          'رابط الصورة يجب أن يبدأ بـ https://'
        );
        return;
      }

      let poll = null;

      if (pollText) {
        const options = pollText
          .split('|')
          .map(item => item.trim())
          .filter(Boolean);

        if (options.length < 2 || options.length > 4) {
          await safeReply(
            interaction,
            'الاستطلاع يجب أن يحتوي على خيارين إلى أربعة خيارات مفصولة بعلامة |'
          );
          return;
        }

        if (options.some(option => option.length > 80)) {
          await safeReply(
            interaction,
            'كل خيار في الاستطلاع يجب ألا يتجاوز 80 حرفًا.'
          );
          return;
        }

        poll = {
          options,
          votes: []
        };
      }

      await interaction.deferReply({
        ephemeral: true
      });

      const tweet = {
        id: makeTwitterId(),
        accountId: active.id,
        content,
        image: image || '',
        poll,
        likes: [],
        replies: [],
        createdAt: Date.now(),
        messageId: null
      };

      twitterData.tweets.push(tweet);
      await saveTwitter();

      try {
        const sent = await sendTweet(tweet);

        await interaction.editReply(
          `تم نشر تغريدتك بنجاح: ${sent.url}`
        );
      } catch (error) {
        twitterData.tweets = twitterData.tweets.filter(
          item => item.id !== tweet.id
        );

        await saveTwitter();
        throw error;
      }

      return;
    }

    // =====================================
    // تويتر: البحث
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_search'
    ) {
      const query = interaction.fields
        .getTextInputValue('query')
        .trim()
        .toLowerCase();

      const results = twitterData.tweets
        .filter(tweet => {
          const account = getAccount(tweet.accountId);

          return tweet.content.toLowerCase().includes(query) ||
            account?.username.toLowerCase().includes(query) ||
            account?.displayName.toLowerCase().includes(query);
        })
        .slice(-8)
        .reverse();

      if (!results.length) {
        await safeReply(
          interaction,
          'لم يتم العثور على نتائج.'
        );
        return;
      }

      const description = results.map(tweet => {
        const account = getAccount(tweet.accountId);

        return `__**${account ? account.displayName : 'حساب محذوف'}**__\n` +
          `${tweet.content.slice(0, 180)}\n` +
          `__**❤️ ${tweet.likes.length}**__`;
      }).join('\n\n');

      await interaction.reply({
        embeds: [
          twitterEmbed(
            description,
            `__**نتائج البحث: ${query}**__`
          )
        ],
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تويتر: الإعجاب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_like_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_like_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet) {
        await safeReply(
          interaction,
          'هذه التغريدة غير موجودة.'
        );
        return;
      }

      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      if (tweet.likes.includes(active.id)) {
        tweet.likes = tweet.likes.filter(
          id => id !== active.id
        );

        await safeReply(
          interaction,
          'تم إزالة إعجابك.'
        );
      } else {
        tweet.likes.push(active.id);

        const author = getAccount(tweet.accountId);

        if (author && author.id !== active.id) {
          await addTwitterNotification(
            author.id,
            `قام @${active.username} بالإعجاب بتغريدتك.`
          );
        }

        await safeReply(
          interaction,
          'تم تسجيل إعجابك.'
        );
      }

      await saveTwitter();
      await refreshTweet(tweet);

      return;
    }

    // =====================================
    // تويتر: الرد على تغريدة
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_reply_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_reply_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet) {
        await safeReply(
          interaction,
          'هذه التغريدة غير موجودة.'
        );
        return;
      }

      if (!getActiveAccount(interaction.user.id)) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      const modal = twitterModal(
        `twitter_reply_${tweetId}`,
        'الرد على التغريدة',
        [
          {
            id: 'reply',
            label: 'اكتب ردك',
            max: 280,
            paragraph: true
          }
        ]
      );

      await interaction.showModal(modal);
      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith('twitter_reply_')
    ) {
      const tweetId = interaction.customId.replace(
        'twitter_reply_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      const active = getActiveAccount(interaction.user.id);

      if (!tweet || !active) {
        await safeReply(
          interaction,
          'التغريدة غير موجودة أو لم تسجل الدخول.'
        );
        return;
      }

      const reply = interaction.fields
        .getTextInputValue('reply')
        .trim();

      if (!reply) {
        await safeReply(
          interaction,
          'اكتب الرد أولاً.'
        );
        return;
      }

      tweet.replies.push({
        id: makeTwitterId(),
        accountId: active.id,
        content: reply,
        createdAt: Date.now()
      });

      const author = getAccount(tweet.accountId);

      if (author && author.id !== active.id) {
        await addTwitterNotification(
          author.id,
          `قام @${active.username} بالرد على تغريدتك.`
        );
      }

      await saveTwitter();

      await safeReply(
        interaction,
        'تم نشر ردك بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: التصويت وتغيير التصويت
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_vote_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_vote_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet || !tweet.poll) {
        await safeReply(
          interaction,
          'لا يوجد استطلاع في هذه التغريدة.'
        );
        return;
      }

      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      const menu = new StringSelectMenuBuilder()
        .setCustomId(`twitter_vote_${tweetId}`)
        .setPlaceholder('اختر إجابتك')
        .addOptions(
          tweet.poll.options.map((option, index) => ({
            label: option.slice(0, 100),
            value: String(index)
          }))
        );

      await interaction.reply({
        content: 'اختر إجابتك. تقدر تغيّر تصويتك في أي وقت.',
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId.startsWith('twitter_vote_')
    ) {
      const tweetId = interaction.customId.replace(
        'twitter_vote_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      const active = getActiveAccount(interaction.user.id);

      if (!tweet || !tweet.poll || !active) {
        await safeReply(
          interaction,
          'التغريدة غير موجودة أو لم تسجل الدخول.'
        );
        return;
      }

      const option = Number(interaction.values[0]);

      if (
        !Number.isInteger(option) ||
        option < 0 ||
        option >= tweet.poll.options.length
      ) {
        await safeReply(
          interaction,
          'الخيار المحدد غير صحيح.'
        );
        return;
      }

      // حذف التصويت السابق للحساب نفسه قبل حفظ التصويت الجديد
      tweet.poll.votes = tweet.poll.votes.filter(
        vote => vote.accountId !== active.id
      );

      tweet.poll.votes.push({
        accountId: active.id,
        option
      });

      await saveTwitter();

      await interaction.update({
        content: `تم تسجيل تصويتك: **${tweet.poll.options[option]}**`,
        components: []
      });

      await refreshTweet(tweet);

      return;
    }

    // =====================================
    // تويتر: تبديل الحساب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_switch'
    ) {
      const accounts = getUserAccounts(interaction.user.id);

      if (!accounts.length) {
        await safeReply(
          interaction,
          'لا توجد حسابات مرتبطة بك.'
        );
        return;
      }

      const menu = new StringSelectMenuBuilder()
        .setCustomId('twitter_switch_select')
        .setPlaceholder('اختر الحساب')
        .addOptions(
          accounts.map(account => ({
            label: `@${account.username}`,
            description: account.displayName,
            value: account.id
          }))
        );

      await interaction.reply({
        content: 'اختر الحساب الذي تريد استخدامه:',
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'twitter_switch_select'
    ) {
      const accountId = interaction.values[0];
      const account = getAccount(accountId);

      if (
        !account ||
        account.ownerId !== interaction.user.id
      ) {
        await safeReply(
          interaction,
          'هذا الحساب لا يتبع لك.'
        );
        return;
      }

      await setActiveAccount(
        interaction.user.id,
        accountId
      );

      await interaction.update({
        content: `تم التبديل إلى **@${account.username}**.`,
        components: []
      });

      return;
    }

    // =====================================
    // تويتر: تغيير كلمة المرور
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_password'
    ) {
      await interaction.showModal(
        twitterModal(
          'twitter_change_password',
          'تغيير كلمة المرور',
          [
            {
              id: 'old_password',
              label: 'كلمة المرور الحالية',
              max: 64
            },
            {
              id: 'new_password',
              label: 'كلمة المرور الجديدة',
              max: 64
            }
          ]
        )
      );

      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_change_password'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const oldPassword = interaction.fields
        .getTextInputValue('old_password');

      const newPassword = interaction.fields
        .getTextInputValue('new_password');

      if (!verifyPassword(oldPassword, active)) {
        await safeReply(
          interaction,
          'كلمة المرور الحالية غير صحيحة.'
        );
        return;
      }

      if (newPassword.length < 6) {
        await safeReply(
          interaction,
          'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف.'
        );
        return;
      }

      const secured = hashPassword(newPassword);

      active.salt = secured.salt;
      active.passwordHash = secured.hash;

      await saveTwitter();

      await safeReply(
        interaction,
        'تم تغيير كلمة المرور بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: حذف الحساب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('twitter_delete_confirm')
          .setLabel('نعم، احذف الحساب')
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId('twitter_delete_cancel')
          .setLabel('إلغاء')
          .setStyle(ButtonStyle.Secondary)
      );

      await interaction.reply({
        content: `هل أنت متأكد من حذف الحساب **@${active.username}**؟`,
        components: [row],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete_cancel'
    ) {
      await interaction.update({
        content: 'تم إلغاء حذف الحساب.',
        components: []
      });

      return;
    }

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete_confirm'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'لم يتم العثور على حساب نشط.'
        );
        return;
      }

      const id = active.id;

      twitterData.accounts = twitterData.accounts.filter(
        account => account.id !== id
      );

      twitterData.tweets = twitterData.tweets.filter(
        tweet => tweet.accountId !== id
      );

      twitterData.follows = twitterData.follows.filter(
        follow =>
          follow.follower !== id &&
          follow.following !== id
      );

      twitterData.notifications = twitterData.notifications.filter(
        notification => notification.accountId !== id
      );

      await saveTwitter();

      await interaction.update({
        content: 'تم حذف حسابك وجميع تغريداته.',
        components: []
      });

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
  console.error(
    'خطأ: لم يتم العثور على TOKEN في متغيرات Railway.'
  );

  process.exit(1);
}

client.login(process.env.TOKEN).catch(error => {
  console.error('فشل تسجيل دخول البوت:', error);
});

        );
        await workMessage.edit({ embeds: [completedEmbed] });
      } catch (error) {
        console.error('خطأ في نظام العمل:', error);
        if (workMessage) {
          await workMessage.edit({
            embeds: [makePanelEmbed('__**حدث خطأ أثناء تنفيذ نوبات العمل. يرجى التواصل مع الإدارة.**__')]
          }).catch(() => {});
        } else {
          await message.reply('حدث خطأ أثناء بدء العمل. حاول مرة أخرى.');
        }
      } finally {
        activeWorkSessions.delete(message.author.id);
      }
      return;
    }

    // إنشاء أقسام ورومات الوظائف
    if (message.content.trim() === '-ابداء') {
      if (!hasAdminCommandRole) {
        await message.reply('ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ManageChannels)) {
        await message.reply('البوت يحتاج صلاحية Manage Channels لإنشاء الأقسام والرومات.');
        return;
      }

      const jobsToCreate = [
        { key: 'pizza', display: 'Pizza', category: 'ST | Pizza' },
        { key: 'fishing', display: 'Fishing', category: 'ST | Fishing' },
        { key: 'wood', display: 'Wood', category: 'ST | Wood' },
        { key: 'mining', display: 'Mining', category: 'ST | Mining' }
      ];

      await message.reply('بدأ إنشاء أقسام ورومات الوظائف...');

      const created = [];
      const skipped = [];

      for (const job of jobsToCreate) {
        let category = message.guild.channels.cache.find(channel =>
          channel.type === ChannelType.GuildCategory &&
          channel.name.toLowerCase() === job.category.toLowerCase()
        );

        if (!category) {
          category = await message.guild.channels.create({
            name: job.category,
            type: ChannelType.GuildCategory,
            reason: 'إنشاء قسم وظيفة في SOUTH TOWN'
          });
          created.push(job.category);
        } else {
          skipped.push(job.category);
        }

        const channelNames = [
          `st║${job.key} ﹣ rules`,
          `st║${job.key}﹣location`,
          `st║${job.key}`
        ];

        for (const channelName of channelNames) {
          const exists = message.guild.channels.cache.find(channel =>
            channel.type === ChannelType.GuildText &&
            channel.parentId === category.id &&
            channel.name.toLowerCase() === channelName.toLowerCase()
          );

          if (exists) continue;

          await message.guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            parent: category.id,
            reason: 'إنشاء رومات وظيفة في SOUTH TOWN'
          });
        }
      }

      await message.channel.send(
        '__**تم تجهيز أقسام الوظائف بنجاح.**__\\n' +
        '__**الوظائف التي تم تجهيزها: Pizza و Fishing و Wood و Mining.**__\\n' +
        '__**قسم Taxi لم يتم لمسه لأنه مجهز مسبقاً.**__'
      );
      return;
    }

    // لوحة الوظائف
    if (message.content.trim() === '-لوحة-وظائف') {
      const embed = makePanelEmbed(
        '__**من خلال القائمة في الأسفل يمكنك اختيار الوظيفة التي تريدها.**__\n\n' +
        '__**An important note that the use of any cheating method is prohibited. If this is explored, the most severe penalties will be followed.**__',
        '__**نظام الوظائف**__\n__**Job System**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('south_jobs_menu')
          .setPlaceholder('اختر الوظيفة التي تريدها')
          .addOptions(
            { label: 'سائق تكسي', description: 'وظيفة سائق تكسي', value: 'taxi', emoji: '🚕' },
            { label: 'توصيل بيتزا', description: 'وظيفة توصيل البيتزا', value: 'pizza', emoji: '🍕' },
            { label: 'صيد سمك', description: 'وظيفة صيد سمك', value: 'fishing', emoji: '🎣' },
            { label: 'تجميع خشب', description: 'وظيفة تجميع الخشب', value: 'wood', emoji: '🪵' },
            { label: 'استخراج معادن', description: 'وظيفة استخراج المعادن', value: 'mining', emoji: '⛏️' }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });
      return;
    }

    // لوحة العقارات في الروم المخصص
    if (message.content.trim() === '-لوحة-العقار') {
      const targetChannel = await client.channels.fetch(REAL_ESTATE_CHANNEL_ID).catch(() => null);
      if (!targetChannel || !targetChannel.isTextBased() || !targetChannel.send) {
        await message.reply('تعذر العثور على روم العقارات المحدد. تأكد من آيدي الروم وصلاحية البوت.');
        return;
      }

      const embed = makePanelEmbed(
        '__**نظام الشقق والمنازل**__\n\n' +
        '__**يرجى الضغط على القائمة الموجودة في الأسفل لعرض قائمة المنازل والشقق المتاحة لديك، حيث ستظهر لك جميع الخيارات المتوفرة للسكن وبعد ظهور القائمة يجب عليك اختيار المنزل أو الشقة التي ترغب بها والتي تناسبك لإكمال العملية بكل سهولة.**__\n\n' +
        '__**❗ Please press the bottom menu to display the List of available apartments and houses. Then select the property you want to continue.**__',
        '__**🏢 | Real Estate System**__'
      );
      await sendPanel(targetChannel, {
        embeds: [embed],
        components: [availablePropertyMenu(0)]
      });
      await message.reply('تم إرسال لوحة العقارات في الروم المحدد بنجاح.');
      return;
    }

    // لوحة نظام الهاتف
    if (message.content.trim() === '-لوحة-الجوال') {
      const embed = makePanelEmbed(
        '__**من خلال هذا النظام يمكنك التحكم في العقارات وتويتر والمقرات وجهات الاتصال والبنك بكل سهولة.**__\n\n' +
        '__**اختر الخدمة التي تريد استخدامها من الخيارات أدناه.**__',
        '__**📱 | Phone System**__'
      );
      const buttons = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('phone_open_real_estate').setLabel('العقارات').setEmoji('🏢').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('phone_open_contacts').setLabel('جهات الاتصال').setEmoji('👥').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('phone_open_bank').setLabel('البنك').setEmoji('🏦').setStyle(ButtonStyle.Success)
      );
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('phone_more_services')
          .setPlaceholder('اختر خدمة أخرى من الهاتف')
          .addOptions(
            { label: 'تويتر', description: 'التحكم في حساب تويتر', value: 'twitter', emoji: '📝' },
            { label: 'المقرات', description: 'خدمات المقرات', value: 'headquarters', emoji: '🏠' },
            { label: 'مخالفاتي', description: 'عرض المخالفات', value: 'violations', emoji: '⚠️' }
          )
      );
      await sendPanel(message.channel, { embeds: [embed], components: [buttons, menu] });
      return;
    }

    // لوحة SOUTH Bank
    if (message.content.trim() === '-لوحة-بنك') {
      const embed = makePanelEmbed(
        '__**أهلاً بك عزيزي العضو في ساوث بنك يمكنك اختيار الإجراءات المطلوبه من خلال القائمة في الاسفل**__\n\n' +
        '__**مع أطيب التحيات لكم.**__',
        '__**SOUTH Bank**__'
      );

      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('south_bank_menu')
          .setPlaceholder('اختر الخدمة البنكية المطلوبة')
          .addOptions(
            {
              label: 'إنشاء حساب',
              description: 'إنشاء حساب بنكي جديد',
              value: 'create_bank_account',
              emoji: '🏦'
            },
            {
              label: 'كشف الحساب',
              description: 'عرض كشف حسابك البنكي',
              value: 'bank_statement',
              emoji: '📄'
            },
            {
              label: 'تحويل مال',
              description: 'تحويل الأموال إلى عضو آخر',
              value: 'bank_transfer',
              emoji: '💸'
            }
          )
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [menu]
      });

      return;
    }

    // إضافة غرض للحقيبة من قبل الإدارة
    if (message.content.startsWith('-إضافة-غرض')) {
      const canManageItems = message.member?.roles?.cache?.has(ADMIN_POINTS_ROLE_ID) || message.member?.roles?.cache?.has(ITEM_ROLE_ID);
      if (!canManageItems) {
        await message.reply('ما عندك صلاحية إضافة أغراض للحقيبة.');
        return;
      }
      const parts = message.content.split('|').map(value => value.trim());
      const target = message.mentions.users.first();
      const name = parts[1] || '';
      const quantity = Number(parts[2]);
      const imageUrl = parts[3] || '';
      if (!target || target.bot || !name || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000) {
        await message.reply('الاستخدام: -إضافة-غرض @العضو | اسم الغرض | الكمية | رابط الصورة (اختياري)');
        return;
      }
      if (imageUrl) {
        try {
          const parsed = new URL(imageUrl);
          if (parsed.protocol !== 'https:') throw new Error('invalid protocol');
        } catch {
          await message.reply('رابط الصورة غير صحيح. استخدم رابط HTTPS أو اتركه فارغاً.');
          return;
        }
      }
      const item = { id: crypto.randomUUID(), name: name.slice(0, 80), imageUrl, price: 'إضافة إدارية' };
      addBagItem(target.id, item, quantity);
      await saveBagData();
      await message.reply(`تمت إضافة **${quantity} × ${item.name}** إلى حقيبة <@${target.id}> بنجاح.`);
      return;
    }

    // لوحة الحقيبة
    if (['-لوحة-الحقيبة', '-لوحة-الحقيقة'].includes(message.content.trim())) {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل لوحة الحَقيبة لدى ساوث تاون.**__\n\n' +
        '__**- مِن هُنا تقدر تعرض أغراضك وتعطيها لأي شخص وتستخدم العناصر الي معك.**__'
      );

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [bagMenu()]
      });
      return;
    }

    // لوحة التكتات
    if (message.content === '-لوحة-التكتات') {
      const embed = makePanelEmbed(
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
        '__**❤️ - تسعى إدارة السيرفر لخدمة جميع اللاعبين وتتمنى لكم التوفيق.**__',
        "__**ST's Tickets**__"
      );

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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ]
      });

      return;
    }

    // لوحة المتجر
    if (message.content === '-لوحة-المتجر') {
      for (const [key, membership] of Object.entries(STORE_MEMBERSHIPS)) {
        await sendPanel(message.channel, {
          embeds: [createMembershipEmbed(membership)],
          components: [createMembershipButton(key, membership)]
        });
      }

      return;
    }

    // قوانين المتجر
    if (message.content === '-لوحة-قوانين-المتجر') {
      const embed = makePanelEmbed(
        '__**قوانين وسياسة المتجر**__\n\n' +
        '__**1 - يُمنع استرجاع المبلغ بعد الشراء، إلا في الحالات التي تستوجب الاسترداد وفق الأنظمة المعمول بها.**__\n\n' +
        '__**2 - يرجى التأكد من المنتج والرتبة أو الميزة قبل الشراء.**__\n\n' +
        '__**3 - يُمنع استغلال المتجر أو التحايل على الدفع.**__\n\n' +
        '__**4 - المتجر لا يتحمل مسؤولية شراء منتج بالخطأ، مع مراعاة الحقوق النظامية.**__\n\n' +
        '__**5 - في حال وجود مشكلة بالمنتج أو عدم استلامه، يرجى فتح تذكرة.**__\n\n' +
        '__**6 - يُمنع طلب التعويض أو الاسترداد دون سبب واضح ومثبت.**__\n\n' +
        '__**7 - يجب الالتزام بقوانين السيرفر، والشراء لا يعفي من العقوبات.**__\n\n' +
        '__**8 - يحق للإدارة اتخاذ الإجراءات المناسبة عند إساءة استخدام المتجر.**__\n\n' +
        '__**ملاحظة: موافقتك على الشراء تعني موافقتك على سياسة المتجر، دون الإخلال بحقوقك النظامية.**__',
        '__**SOUTH TOWN | Store Rules**__'
      );

      await sendPanel(message.channel, {
        content: '@everyone',
        embeds: [embed],
        allowedMentions: { parse: ['everyone'] }
      });

      return;
    }

    // لوحة الفاوندرية
    if (message.content === '-لوحة-الفاوندرية') {
      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذاكر طلب الفاوندرية لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طلبك بالتفصيل وإنتظار الرد، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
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

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [
          new ActionRowBuilder().addComponents(menu)
        ]
      });

      return;
    }

    // لوحة تويتر - مع الصورة المعتمدة
    if (message.content === '-لوحة-تويتر') {
      const embed = new EmbedBuilder()
        .setColor('#1DA1F2')
        .setTitle('__**SOUTH TOWN | Twitter**__')
        .setDescription(
          '__**مرحباً بك في تويتر ساوث تاون.**__\n\n' +
          '__**من هنا تقدر تنشئ حسابك وتشارك تغريداتك وتتفاعل مع بقية الأعضاء.**__\n\n' +
          '__**الخدمات المتاحة:**__\n' +
          '__**📝 إنشاء حساب**__\n' +
          '__**✍️ نشر التغريدات**__\n' +
          '__**❤️ الإعجاب والردود**__\n' +
          '__**📊 استطلاعات الرأي**__\n' +
          '__**🔎 البحث والاستكشاف**__\n' +
          '__**🔔 الإشعارات**__\n\n' +
          '__**اختر الخدمة من القائمة بالأسفل.**__'
        )
        .setFooter({ text: 'SOUTH TOWN TWITTER' });

      await sendPanel(message.channel, {
        embeds: [embed],
        components: [twitterMenu()]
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

// =====================================
// التفاعلات والأزرار والقوائم
// =====================================

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_jobs_menu') {
      const jobs = {
        taxi: { name: 'سائق تكسي', description: 'وظيفة سائق تكسي', roleId: '1586167897808445460' },
        pizza: { name: 'توصيل بيتزا', description: 'وظيفة توصيل البيتزا', roleId: '1586168065006247936' },
        fishing: { name: 'صيد سمك', description: 'وظيفة صيد سمك', roleId: '1586168296481497199' },
        wood: { name: 'تجميع خشب', description: 'وظيفة تجميع الخشب', roleId: '1586168606968774768' },
        mining: { name: 'استخراج معادن', description: 'وظيفة استخراج المعادن', roleId: '1586169058091339787' }
      };
      const selectedJob = jobs[interaction.values[0]];
      if (!selectedJob) {
        await safeReply(interaction, 'الخيار المحدد غير صحيح.');
        return;
      }

      const member = await getMember(interaction);
      if (!member || !member.roles?.add || !member.roles?.remove) {
        await safeReply(interaction, 'تعذر الوصول إلى رتبك. حاول مرة أخرى.');
        return;
      }

      const allJobRoleIds = Object.values(jobs).map(job => job.roleId);
      const rolesToRemove = allJobRoleIds.filter(roleId =>
        roleId !== selectedJob.roleId && member.roles.cache.has(roleId)
      );

      try {
        if (rolesToRemove.length) await member.roles.remove(rolesToRemove, 'تغيير وظيفة العضو في SOUTH TOWN');
        if (!member.roles.cache.has(selectedJob.roleId)) {
          await member.roles.add(selectedJob.roleId, 'اختيار وظيفة في SOUTH TOWN');
        }
      } catch (error) {
        console.error('تعذر تحديث رتبة الوظيفة:', error);
        await safeReply(interaction, 'ما قدرت أغيّر رتبتك. تأكد أن رتبة البوت أعلى من رتب الوظائف ولديه صلاحية Manage Roles.');
        return;
      }

      await interaction.reply({
        embeds: [makePanelEmbed(
          '__**تم تعيينك في وظيفة ' + selectedJob.name + ' بنجاح!**__\n' +
          '__**تم استبدال أي رتبة وظيفية سابقة برتبتك الجديدة.**__',
          '__**Job System | تم اختيار الوظيفة**__'
        )],
        ephemeral: true
      });
      return;
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'اظافة-عقار') {
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const name = interaction.options.getString('property_name', true).trim();
      const type = interaction.options.getString('property_type', true);
      const description = interaction.options.getString('property_description', true).trim();
      const priceText = interaction.options.getString('property_price', true).trim();
      const imageUrl = interaction.options.getString('image_url', true).trim();
      const price = parseRealEstatePrice(priceText);

      let parsedUrl;
      try { parsedUrl = new URL(imageUrl); } catch {
        await safeReply(interaction, 'رابط صورة العقار غير صحيح.');
        return;
      }
      if (parsedUrl.protocol !== 'https:') {
        await safeReply(interaction, 'رابط صورة العقار يجب أن يبدأ بـ https://');
        return;
      }
      if (!name || !description || !['apartment', 'house'].includes(type) || !Number.isSafeInteger(price)) {
        await safeReply(interaction, 'تأكد من إدخال اسم ووصف صحيحين، وسعر صحيح بالأرقام فقط أكبر من صفر.');
        return;
      }

      const property = {
        id: crypto.randomUUID(),
        name: name.slice(0, 100),
        type,
        description: description.slice(0, 3500),
        price,
        imageUrl,
        ownerId: null,
        addedBy: interaction.user.id,
        addedAt: Date.now(),
        purchasedAt: null
      };
      realEstateData.properties.push(property);
      await saveRealEstateData();

      let panelUpdated = false;
      try {
        await refreshRealEstatePanel();
        panelUpdated = true;
      } catch (panelError) {
        console.error('تعذر تحديث قائمة العقارات تلقائياً:', panelError);
      }

      await safeReply(interaction,
        `تمت إضافة العقار **${property.name}** بنجاح إلى نظام العقارات.\\nالنوع: **${type === 'house' ? 'منزل' : 'شقة'}**\\nالسعر: **${price.toLocaleString('en-US')}**\\n${panelUpdated ? 'وتم تحديث قائمة العقارات في الروم تلقائياً.' : 'أُضيف العقار، لكن تعذر تحديث اللوحة. أعد إرسال -لوحة-العقار بعد التأكد من صلاحيات البوت.'}`
      );
      return;
    }

    if (interaction.isChatInputCommand() && interaction.commandName === 'ايكيا') {
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الأمر.');
        return;
      }

      const productName = interaction.options.getString('product_name', true).trim();
      const productDescription = interaction.options.getString('product_description', true).trim();
      const imageUrl = interaction.options.getString('image_url', true).trim();
      const productPrice = interaction.options.getString('product_price', true).trim();

      let parsedImageUrl;
      try {
        parsedImageUrl = new URL(imageUrl);
      } catch {
        await safeReply(interaction, 'رابط الصورة غير صحيح.');
        return;
      }

      if (parsedImageUrl.protocol !== 'https:') {
        await safeReply(interaction, 'رابط الصورة يجب أن يبدأ بـ https://');
        return;
      }

      if (!productName || !productDescription || !productPrice) {
        await safeReply(interaction, 'يرجى تعبئة اسم المنتج ووصفه وسعره.');
        return;
      }

      const product = {
        id: crypto.randomUUID(),
        name: productName.slice(0, 100),
        description: productDescription.slice(0, 4000),
        imageUrl,
        price: productPrice.slice(0, 100),
        addedBy: interaction.user.id,
        addedAt: Date.now()
      };

      ikeaProducts.push(product);
      await saveIkeaProducts();

      await safeReply(interaction, `تمت إضافة المنتج **${product.name}** إلى قائمة متجر IKEA بنجاح.\nالسعر: **${product.price}**`);
      return;
    }
    // فتح خدمات الهاتف
    if (interaction.isButton() && interaction.customId === 'phone_open_real_estate') {
      const embed = makePanelEmbed(
        '__**مرحباً بك في نظام العقارات. يمكنك استعراض العقارات المتاحة أو مشاهدة ممتلكاتك المسجلة باسمك.**__',
        '__**🏢 | Real Estate System**__'
      );
      await interaction.reply({ embeds: [embed], components: [realEstateMenu()], ephemeral: true });
      return;
    }

    if (interaction.isButton() && interaction.customId === 'phone_open_bank') {
      const embed = makePanelEmbed(
        '__**أهلاً بك في SOUTH Bank، اختر الخدمة البنكية المطلوبة من القائمة أدناه.**__',
        '__**SOUTH Bank**__'
      );
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('south_bank_menu').setPlaceholder('اختر الخدمة البنكية المطلوبة').addOptions(
          { label: 'إنشاء حساب', description: 'إنشاء حساب بنكي جديد', value: 'create_bank_account', emoji: '🏦' },
          { label: 'كشف الحساب', description: 'عرض كشف حسابك البنكي', value: 'bank_statement', emoji: '📄' },
          { label: 'تحويل مال', description: 'تحويل الأموال إلى عضو آخر', value: 'bank_transfer', emoji: '💸' }
        )
      );
      await interaction.reply({ embeds: [embed], components: [menu], ephemeral: true });
      return;
    }

    if (interaction.isButton() && interaction.customId === 'phone_open_contacts') {
      await safeReply(interaction, 'خدمة جهات الاتصال ستُفعّل ضمن تحديثات نظام الهاتف القادمة.');
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'phone_more_services') {
      const selected = interaction.values[0];
      if (selected === 'twitter') {
        const embed = new EmbedBuilder().setColor('#1DA1F2').setTitle('SOUTH TOWN | Twitter')
          .setDescription('__**اختر خدمة تويتر من القائمة أدناه.**__');
        await interaction.reply({ embeds: [embed], components: [twitterMenu()], ephemeral: true });
        return;
      }
      const labels = { headquarters: 'المقرات', violations: 'المخالفات' };
      await safeReply(interaction, `خدمة **${labels[selected] || 'الهاتف'}** ستُفعّل ضمن تحديثات نظام الهاتف القادمة.`);
      return;
    }

    // قائمة العقارات: استعراض المتاح أو عرض الممتلكات
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_real_estate_menu') {
      const selected = interaction.values[0];
      if (selected === 'browse') {
        const available = realEstateData.properties.filter(property => !property.ownerId);
        const embed = makePanelEmbed(
          available.length
            ? `__**العقارات المتاحة حالياً: ${available.length}**__\\nاختر العقار الذي ترغب بشرائه من القائمة أدناه.`
            : '__**لا توجد عقارات متاحة للبيع حالياً.**__',
          '__**قائمة العقارات المتاحة**__'
        );
        const row = availablePropertyMenu(0);
        await interaction.reply({ embeds: [embed], components: row ? [row] : [], ephemeral: true });
        return;
      }
      if (selected === 'owned') {
        const owned = realEstateData.properties.filter(property => property.ownerId === interaction.user.id);
        const description = owned.length
          ? owned.map((property, index) => `__**${index + 1}. ${property.name} — ${property.price.toLocaleString('en-US')}**__`).join('\\n')
          : '__**لا توجد عقارات مسجلة باسمك حتى الآن.**__';
        await interaction.reply({ embeds: [makePanelEmbed(description, '__**ممتلكاتي العقارية**__')], ephemeral: true });
        return;
      }
    }

    // اختيار عقار لعرض تفاصيله قبل الشراء
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_real_estate_pick') {
      if (interaction.values[0] === 'no_properties') {
        await safeReply(interaction, 'لا توجد عقارات متاحة حالياً. تابعنا بعد إضافة العقارات من أمر /اظافة-عقار.');
        return;
      }
      const property = realEstateData.properties.find(item => item.id === interaction.values[0] && !item.ownerId);
      if (!property) {
        await safeReply(interaction, 'هذا العقار لم يعد متاحاً للبيع.');
        return;
      }
      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle(property.name)
        .setDescription(
          `${property.description}\\n\\n**النوع: ${property.type === 'house' ? 'منزل' : 'شقة'}**\\n**السعر: ${Number(property.price).toLocaleString('en-US')}**`
        )
        .setImage(property.imageUrl)
        .setFooter({ text: 'SOUTH TOWN | Real Estate' });
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`south_property_buy_${property.id}`)
          .setLabel('تأكيد الشراء').setEmoji('🏠').setStyle(ButtonStyle.Success)
      );
      await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
      return;
    }

    // شراء العقار: خصم المبلغ وتسجيل الملكية وكشف الحساب
    if (interaction.isButton() && interaction.customId.startsWith('south_property_buy_')) {
      const propertyId = interaction.customId.slice('south_property_buy_'.length);
      const property = realEstateData.properties.find(item => item.id === propertyId);
      if (!property || property.ownerId) {
        await safeReply(interaction, 'عذراً، هذا العقار تم بيعه مسبقاً ولم يعد متاحاً.');
        return;
      }
      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب في SOUTH Bank. أنشئ حساباً بنكياً أولاً حتى تتمكن من شراء العقار.');
        return;
      }
      const price = parseRealEstatePrice(property.price);
      if (!Number.isSafeInteger(price)) {
        await safeReply(interaction, 'سعر العقار غير صالح. يرجى إبلاغ الإدارة.');
        return;
      }
      const balance = Number(account.balance) || 0;
      if (balance < price) {
        await safeReply(interaction, `رصيدك غير كافٍ لشراء هذا العقار.\\nالسعر: **${price.toLocaleString('en-US')}**\\nرصيدك الحالي: **${balance.toLocaleString('en-US')}**`);
        return;
      }

      account.balance = balance - price;
      property.ownerId = interaction.user.id;
      property.purchasedAt = Date.now();
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'real_estate_purchase',
        amount: price,
        description: `شراء عقار: ${property.name}`,
        propertyId: property.id,
        createdAt: Date.now()
      });
      await saveBankData();
      await saveRealEstateData();

      const receipt = makePanelEmbed(
        `__**تم شراء العقار وتسجيله باسمك بنجاح!**__\\n\\n__**العقار:**__ ${property.name}\\n__**المبلغ المدفوع:**__ ${price.toLocaleString('en-US')}\\n__**رقم الآيبان:**__ ${String(account.iban || 'غير متوفر')}\\n\\n━━━━━━━━━━━━━━━━\\n\\n__**${property.name}**__\\n__**النوع:**__ ${property.type === 'house' ? 'منزل' : 'شقة'}\\n__**السعر:**__ ${price.toLocaleString('en-US')}`,
        '__**إيصال شراء عقار**__'
      );
      await interaction.update({ embeds: [receipt], components: [] });
      return;
    }

    // SOUTH Bank: اختيار الخدمة البنكية
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_bank_menu') {
      const selected = interaction.values[0];

      if (selected === 'create_bank_account') {
        if (bankData.users[interaction.user.id]) {
          await safeReply(interaction, 'لديك حساب بنكي مسجل بالفعل.');
          return;
        }

        const modal = new ModalBuilder()
          .setCustomId('south_bank_create_account_modal')
          .setTitle('إنشاء حساب بنكي');
        const nameInput = new TextInputBuilder()
          .setCustomId('account_name')
          .setLabel('اسم الحساب')
          .setPlaceholder('اكتب اسم الحساب')
          .setStyle(TextInputStyle.Short)
          .setMinLength(2)
          .setMaxLength(32)
          .setRequired(true);
        const passwordInput = new TextInputBuilder()
          .setCustomId('account_password')
          .setLabel('كلمة سر الحساب (4 أرقام)')
          .setPlaceholder('مثال: 1234')
          .setStyle(TextInputStyle.Short)
          .setMinLength(4)
          .setMaxLength(4)
          .setRequired(true);
        modal.addComponents(
          new ActionRowBuilder().addComponents(nameInput),
          new ActionRowBuilder().addComponents(passwordInput)
        );
        await interaction.showModal(modal);
        return;
      }

      if (selected === 'bank_statement') {
        const account = bankData.users[interaction.user.id];
        if (!account) {
          await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
          return;
        }
        const embed = makePanelEmbed(
          '__**عزيزي العضو أهلاً بك في قائمة كشف الحساب، يمكنك اختيار ما تريد في القائمة في الأسفل.**__'
        );
        const menu = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId('south_bank_statement_menu')
            .setPlaceholder('اختر الخدمة المطلوبة')
            .addOptions(
              { label: 'الرصيد', description: 'عرض رصيد حسابك البنكي', value: 'show_bank_balance', emoji: '💰' },
              { label: 'كشف حساب', description: 'عرض آخر الحركات المالية في حسابك', value: 'show_bank_transactions', emoji: '📄' }
            )
        );
        await interaction.reply({ embeds: [embed], components: [menu], ephemeral: true });
        return;
      }

      if (selected === 'bank_transfer') {
        const senderAccount = bankData.users[interaction.user.id];
        if (!senderAccount) {
          await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
          return;
        }
        const modal = new ModalBuilder()
          .setCustomId('south_bank_transfer_modal')
          .setTitle('تحويل مال');
        const ibanInput = new TextInputBuilder()
          .setCustomId('target_iban')
          .setLabel('رقم الآيبان الخاص بالمستلم')
          .setPlaceholder('أدخل رقم الآيبان المكون من 10 خانات')
          .setStyle(TextInputStyle.Short)
          .setMinLength(10)
          .setMaxLength(10)
          .setRequired(true);
        const amountInput = new TextInputBuilder()
          .setCustomId('transfer_amount')
          .setLabel('المبلغ المراد تحويله')
          .setPlaceholder('أدخل المبلغ بالأرقام')
          .setStyle(TextInputStyle.Short)
          .setMinLength(1)
          .setMaxLength(12)
          .setRequired(true);
        modal.addComponents(
          new ActionRowBuilder().addComponents(ibanInput),
          new ActionRowBuilder().addComponents(amountInput)
        );
        await interaction.showModal(modal);
        return;
      }
    }

    // SOUTH Bank: خيارات كشف الحساب
    if (interaction.isStringSelectMenu() && interaction.customId === 'south_bank_statement_menu') {
      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
        return;
      }
      const selected = interaction.values[0];
      if (selected === 'show_bank_balance') {
        const accountName = String(account.accountName || '');
        const balanceEmbed = makePanelEmbed(
          '__**كشف رصيد الحساب البنكي**__\n\n' +
          '__**اسم الحساب: ' + accountName + '**__\n' +
          '__**رقم الآيبان: ' + String(account.iban || 'غير متوفر') + '**__\n' +
          '__**الرصيد الحالي: ' + (Number(account.balance) || 0).toLocaleString('en-US') + '**__'
        );
        await interaction.reply({ embeds: [balanceEmbed], ephemeral: true });
        return;
      }
      if (selected === 'show_bank_transactions') {
        const transactions = bankData.transactions
          .filter(transaction => transaction.userId === interaction.user.id)
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, 10);
        const transactionLines = transactions.length
          ? transactions.map((transaction, index) => {
              const type = transaction.type === 'initial_deposit' ? 'إيداع افتتاحي'
                : transaction.type === 'transfer_in' ? 'حوالة واردة'
                : transaction.type === 'transfer_out' ? 'حوالة صادرة'
                : String(transaction.description || 'عملية بنكية');
              const amount = Number(transaction.amount) || 0;
              const date = new Date(transaction.createdAt).toLocaleString('ar-KW');
              return '__**' + (index + 1) + '- ' + type + ' | ' + amount.toLocaleString('en-US') + ' | ' + date + '**__';
            }).join('\n')
          : '__**لا توجد عمليات بنكية مسجلة حتى الآن.**__';
        const statementEmbed = makePanelEmbed(
          '__**كشف حسابك البنكي (آخر 10 عمليات)**__\n\n' +
          '__**رقم الآيبان: ' + String(account.iban || 'غير متوفر') + '**__\n\n' +
          transactionLines + '\n\n' +
          '__**الرصيد الحالي: ' + (Number(account.balance) || 0).toLocaleString('en-US') + '**__'
        );
        await interaction.reply({ embeds: [statementEmbed], ephemeral: true });
        return;
      }
    }
    // SOUTH Bank: تنفيذ التحويل بين الحسابات باستخدام الآيبان
    if (interaction.isModalSubmit() && interaction.customId === 'south_bank_transfer_modal') {
      const senderId = interaction.user.id;
      const senderAccount = bankData.users[senderId];
      if (!senderAccount) {
        await safeReply(interaction, 'لا يوجد لديك حساب بنكي. يرجى إنشاء حساب أولاً.');
        return;
      }

      const targetIban = interaction.fields.getTextInputValue('target_iban').trim().toUpperCase();
      const amountText = interaction.fields.getTextInputValue('transfer_amount').trim();
      if (!/^[A-Z0-9]{10}$/.test(targetIban)) {
        await safeReply(interaction, 'رقم الآيبان يجب أن يتكون من 10 خانات من الحروف الإنجليزية والأرقام.');
        return;
      }
      if (!/^\d+$/.test(amountText)) {
        await safeReply(interaction, 'المبلغ يجب أن يكون أرقاماً صحيحة فقط وبدون كسور.');
        return;
      }

      const amount = Number(amountText);
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        await safeReply(interaction, 'أدخل مبلغاً صحيحاً أكبر من صفر.');
        return;
      }

      const recipientEntry = Object.entries(bankData.users).find(
        ([userId, account]) => userId !== senderId && account?.iban === targetIban
      );
      if (!recipientEntry) {
        await safeReply(interaction, 'لم يتم العثور على حساب بهذا الآيبان. تأكد من الرقم وحاول مرة أخرى.');
        return;
      }

      const [recipientId, recipientAccount] = recipientEntry;
      const senderBalance = Number(senderAccount.balance) || 0;
      if (amount > senderBalance) {
        await safeReply(interaction, 'رصيدك غير كافٍ لإتمام التحويل. رصيدك الحالي: ' + senderBalance.toLocaleString('en-US'));
        return;
      }

      const now = Date.now();
      senderAccount.balance = senderBalance - amount;
      recipientAccount.balance = (Number(recipientAccount.balance) || 0) + amount;
      bankData.transactions.push(
        {
          userId: senderId,
          type: 'transfer_out',
          amount,
          description: 'حوالة صادرة إلى ' + String(recipientAccount.accountName || 'حساب بنكي'),
          counterpartyIban: targetIban,
          createdAt: now
        },
        {
          userId: recipientId,
          type: 'transfer_in',
          amount,
          description: 'حوالة واردة من ' + String(senderAccount.accountName || 'حساب بنكي'),
          counterpartyIban: String(senderAccount.iban || ''),
          createdAt: now
        }
      );
      await saveBankData();

      const transferEmbed = makePanelEmbed(
        '__**تم تحويل المال بنجاح!**__\n\n' +
        '__**المبلغ المحول: ' + amount.toLocaleString('en-US') + '**__\n' +
        '__**إلى الآيبان: ' + targetIban + '**__\n' +
        '__**اسم المستلم: ' + String(recipientAccount.accountName || 'غير معروف') + '**__\n' +
        '__**رصيدك المتبقي: ' + senderAccount.balance.toLocaleString('en-US') + '**__'
      );
      await interaction.reply({ embeds: [transferEmbed], ephemeral: true });
      return;
    }

    // SOUTH Bank: حفظ الحساب وإيداع الرصيد الافتتاحي
    if (interaction.isModalSubmit() && interaction.customId === 'south_bank_create_account_modal') {
      if (bankData.users[interaction.user.id]) {
        await safeReply(interaction, 'لديك حساب بنكي مسجل بالفعل.');
        return;
      }
      const accountName = interaction.fields.getTextInputValue('account_name').trim();
      const password = interaction.fields.getTextInputValue('account_password').trim();
      if (accountName.length < 2 || accountName.length > 32) {
        await safeReply(interaction, 'اسم الحساب يجب أن يكون من خانتين إلى 32 خانة.');
        return;
      }
      if (!/^\d{4}$/.test(password)) {
        await safeReply(interaction, 'كلمة السر يجب أن تتكون من 4 أرقام فقط.');
        return;
      }
      const salt = crypto.randomBytes(16).toString('hex');
      const now = Date.now();
      const usedIbans = new Set(
        Object.values(bankData.users).map(account => account?.iban).filter(Boolean)
      );
      const iban = generateUniqueBankIban(usedIbans);
      bankData.users[interaction.user.id] = {
        accountName,
        iban,
        passwordSalt: salt,
        passwordHash: bankPasswordHash(password, salt),
        balance: 5000,
        createdAt: now
      };
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'initial_deposit',
        amount: 5000,
        description: 'إيداع افتتاحي عند إنشاء الحساب',
        createdAt: now
      });
      await saveBankData();
      const safeName = accountName.replace(/[\`*_{}\[\]()#+\-.!|>~]/g, '');
      const successEmbed = makePanelEmbed(
        '__**تم إنشاء حسابك البنكي بنجاح!**__\n\n' +
        '__**تم إيداع مبلغ 5000 في حسابك.**__\n\n' +
        '__**اسم الحساب: ' + safeName + '**__\n' +
        '__**رقم الآيبان: ' + iban + '**__\n' +
        '__**رصيدك الحالي: 5000**__'
      );
      await interaction.reply({ embeds: [successEmbed], ephemeral: true });
      return;
    }
    // لوحة الإسعاف: الردود الخاصة بالعضو
    if (interaction.isStringSelectMenu() && interaction.customId === 'resuscitation_menu') {
      const selected = interaction.values[0];

      if (selected === 'resuscitate') {
        const embed = makePanelEmbed(
          '__**عزيزي العضو، تم إنعاشك بنجاح، الحمدلله على سلامتك.**__\n\n' +
          '__**نتمنى لكم الصحة.**__'
        );

        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }

      if (selected === 'decompose') {
        bagData.users[interaction.user.id] = {};
        await saveBagData();
        const embed = makePanelEmbed(
          '__**عزيزي العضو، لقد تم تحللك بنجاح.**__\n\n' +
          '__**تمت إزالة جميع أغراض حقيبتك.**__\n\n' +
          '__**نتمنى لكم الصحة.**__'
        );
        await interaction.reply({ embeds: [embed], ephemeral: true });
        return;
      }
    }

    // نظام الحقيبة: عرض الأغراض داخل الخانات في صورة الحقيبة
    if (interaction.isStringSelectMenu() && interaction.customId === 'bag_menu') {
      const selected = interaction.values[0], items = getBagItems(interaction.user.id);
      if (selected === 'show_items') {
        const image = await renderBagImage(interaction.user.id);
        await interaction.reply({ content: items.length ? '__**هذه محتويات حقيبتك الحالية.**__' : '__**حقيبتك فارغة حالياً.**__',
          files: [new AttachmentBuilder(image, { name: 'south-town-bag.png' })], ephemeral: true });
        return;
      }
      if (!items.length) { await safeReply(interaction, 'حقيبتك فارغة، لا توجد أغراض لتنفيذ هذا الإجراء.'); return; }
      if (selected === 'use_item') {
        await interaction.reply({ content: '__**اختر العنصر الذي تريد استخدامه. سيتم خصم قطعة واحدة من الكمية.**__',
          components: [bagItemPicker('bag_use_pick', 'اختر العنصر للاستخدام', items)], ephemeral: true });
        return;
      }
      if (selected === 'give_item') {
        await interaction.reply({ content: '__**اختر العضو الذي تريد إعطاءه غرضاً من حقيبتك.**__',
          components: [new ActionRowBuilder().addComponents(new UserSelectMenuBuilder().setCustomId('bag_give_target').setPlaceholder('اختر العضو').setMinValues(1).setMaxValues(1))], ephemeral: true });
        return;
      }
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'bag_give_target') {
      const targetId = interaction.values[0];
      if (targetId === interaction.user.id) { await safeReply(interaction, 'لا يمكنك إعطاء غرض لنفسك.'); return; }
      const items = getBagItems(interaction.user.id);
      if (!items.length) { await safeReply(interaction, 'لم تعد لديك أغراض في الحقيبة.'); return; }
      await interaction.reply({ content: '__**اختر الغرض الذي تريد إعطاءه للعضو المحدد.**__',
        components: [bagItemPicker(`bag_give_pick_${targetId}`, 'اختر الغرض', items)], ephemeral: true });
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('bag_give_pick_')) {
      const targetId = interaction.customId.slice('bag_give_pick_'.length), productId = interaction.values[0];
      const item = bagData.users[interaction.user.id]?.[productId];
      if (!item || Number(item.quantity) < 1) { await safeReply(interaction, 'هذا الغرض لم يعد متوفراً في حقيبتك.'); return; }
      const modal = new ModalBuilder().setCustomId(`bag_give_amount_${targetId}_${productId}`).setTitle('تحديد كمية الغرض');
      const input = new TextInputBuilder().setCustomId('quantity').setLabel('الكمية المراد إعطاؤها').setPlaceholder('أدخل عدداً صحيحاً').setStyle(TextInputStyle.Short).setMinLength(1).setMaxLength(5).setRequired(true);
      modal.addComponents(new ActionRowBuilder().addComponents(input));
      await interaction.showModal(modal);
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'bag_use_pick') {
      const productId = interaction.values[0], item = bagData.users[interaction.user.id]?.[productId];
      if (!item || Number(item.quantity) < 1) { await safeReply(interaction, 'هذا العنصر لم يعد متوفراً في حقيبتك.'); return; }
      const name = item.name;
      item.quantity -= 1;
      const remaining = item.quantity;
      if (remaining <= 0) delete bagData.users[interaction.user.id][productId];
      await saveBagData();
      await safeReply(interaction, `تم استخدام **${name}** بنجاح. المتبقي: **${Math.max(0, remaining)}**`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('bag_give_amount_')) {
      const match = interaction.customId.match(/^bag_give_amount_(\d+)_(.+)$/);
      if (!match) { await safeReply(interaction, 'تعذر تحديد بيانات عملية الإعطاء.'); return; }
      const [, targetId, productId] = match, quantityText = interaction.fields.getTextInputValue('quantity').trim();
      if (!/^\d+$/.test(quantityText) || !Number.isSafeInteger(Number(quantityText)) || Number(quantityText) < 1) {
        await safeReply(interaction, 'أدخل كمية صحيحة أكبر من صفر.'); return;
      }
      const quantity = Number(quantityText), source = bagData.users[interaction.user.id]?.[productId];
      if (!source || Number(source.quantity) < quantity) { await safeReply(interaction, 'الكمية المطلوبة غير متوفرة في حقيبتك.'); return; }
      const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!targetMember || targetMember.user.bot) { await safeReply(interaction, 'لم يتم العثور على العضو المستلم.'); return; }
      const itemName = source.name;
      addBagItem(targetId, source, quantity);
      source.quantity -= quantity;
      if (source.quantity <= 0) delete bagData.users[interaction.user.id][productId];
      await saveBagData();
      await safeReply(interaction, `تم إعطاء **${quantity} × ${itemName}** إلى **${targetMember.user.username}** بنجاح.`);
      return;
    }

    // متجر IKEA: فتح قائمة المنتجات
    if (interaction.isStringSelectMenu() && interaction.customId === 'ikea_store_menu') {
      if (interaction.values[0] !== 'ikea') return;
      await interaction.reply({ ...ikeaProductMenu(0), ephemeral: true });
      return;
    }

    // متجر IKEA: اختيار منتج وعرض تفاصيله
    if (interaction.isStringSelectMenu() && interaction.customId === 'ikea_product_pick') {
      const product = ikeaProducts.find(item => item.id === interaction.values[0]);
      if (!product) {
        await safeReply(interaction, 'هذا المنتج لم يعد موجوداً في المتجر.');
        return;
      }

      const embed = new EmbedBuilder()
        .setColor('#D60000')
        .setTitle(product.name)
        .setDescription(`${product.description}\n\n**السعر: ${product.price}**`)
        .setImage(product.imageUrl)
        .setFooter({ text: '© SOUTH TOWN | IKEA' });

      const buyButton = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`ikea_buy_${product.id}`)
          .setLabel('شراء')
          .setEmoji('🛒')
          .setStyle(ButtonStyle.Success)
      );
      await interaction.reply({ embeds: [embed], components: [buyButton], ephemeral: true });
      return;
    }

    // متجر IKEA: شراء المنتج وإضافته إلى حقيبة العضو
    if (interaction.isButton() && interaction.customId.startsWith('ikea_buy_')) {
      const productId = interaction.customId.slice('ikea_buy_'.length);
      const product = ikeaProducts.find(item => item.id === productId);
      if (!product) {
        await safeReply(interaction, 'هذا المنتج لم يعد موجوداً في متجر IKEA.');
        return;
      }

      const account = bankData.users[interaction.user.id];
      if (!account) {
        await safeReply(interaction, 'لا يوجد لديك حساب في SOUTH Bank. أنشئ حساباً بنكياً أولاً حتى تتمكن من الشراء.');
        return;
      }

      const priceText = String(product.price || '').replace(/,/g, '').trim();
      const priceMatch = priceText.match(/^(\d+(?:\.\d+)?)\s*/);
      const price = priceMatch ? Number(priceMatch[1]) : NaN;
      if (!Number.isSafeInteger(price) || price <= 0) {
        await safeReply(interaction, 'سعر هذا المنتج غير صالح للشراء. يرجى إبلاغ الإدارة لتعديل سعره إلى مبلغ صحيح بالأرقام.');
        return;
      }

      const balance = Number(account.balance) || 0;
      if (balance < price) {
        await safeReply(interaction, `رصيدك غير كافٍ لشراء هذا المنتج.\nالسعر: **${price.toLocaleString('en-US')}**\nرصيدك الحالي: **${balance.toLocaleString('en-US')}**`);
        return;
      }

      account.balance = balance - price;
      addBagItem(interaction.user.id, product, 1);
      bankData.transactions.push({
        userId: interaction.user.id,
        type: 'ikea_purchase',
        amount: price,
        description: `شراء منتج IKEA: ${String(product.name || 'منتج')}`,
        productId: product.id,
        createdAt: Date.now()
      });
      await saveBankData();
      await saveBagData();

      const receipt = makePanelEmbed(
        '__**تم شراء المنتج بنجاح!**__\n\n' +
        `__**المنتج: ${String(product.name || 'منتج')}**__\n` +
        `__**المبلغ المدفوع: ${price.toLocaleString('en-US')}**__\n` +
        '__**تمت إضافة المنتج إلى حقيبتك.**__\n' +
        `__**رصيدك المتبقي: ${account.balance.toLocaleString('en-US')}**__`
      );
      await interaction.reply({ embeds: [receipt], ephemeral: true });
      return;
    }

    // متجر IKEA: التنقل بين صفحات المنتجات
    if (interaction.isButton() && /^ikea_products_(prev|next)_\d+$/.test(interaction.customId)) {
      const match = interaction.customId.match(/^ikea_products_(prev|next)_(\d+)$/);
      const direction = match[1];
      const currentPage = Number(match[2]);
      const nextPage = currentPage + (direction === 'next' ? 1 : -1);
      await interaction.update(ikeaProductMenu(nextPage));
      return;
    }

    // =====================================
    // طلب عضويات المتجر
    // =====================================

    if (interaction.isButton() && interaction.customId.startsWith('store_buy_')) {
      const key = interaction.customId.replace('store_buy_', '');
      const membership = STORE_MEMBERSHIPS[key];

      if (!membership) {
        await safeReply(interaction, 'هذه العضوية غير موجودة.');
        return;
      }

      const member = await interaction.guild.members.fetch(interaction.user.id);

      if (hasRole(member, membership.roleId)) {
        await safeReply(
          interaction,
          `أنت تملك عضوية **${membership.name}** بالفعل.\nلا تحتاج إلى طلب هذه العضوية مرة أخرى.`
        );
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const result = await createStoreTicket(interaction, key);

      await interaction.editReply({
        content: result.existing
          ? `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}\nيرجى إكمال طلبك داخل التذكرة الحالية.`
          : `تم فتح طلب عضوية **${membership.name}** بنجاح.\nتفضل بالدخول إلى تذكرتك: ${result.channel}`
      });

      return;
    }

    // =====================================
    // زر التفعيل
    // =====================================


    // =====================================
    // نظام نقاط الإدارة
    // =====================================

    if (interaction.isStringSelectMenu() && interaction.customId === 'identities_menu') {
      const selected = interaction.values[0];

      if (selected === 'create_identity') {
        const member = await getMember(interaction);
        const identities = getUserIdentities(interaction.user.id);
        const limit = getIdentityLimit(member);
        const active = identities.filter(item => ['pending', 'approved'].includes(item.status));
        if (active.some(item => item.status === 'pending')) {
          await safeReply(interaction, 'عندك طلب شخصية قيد المراجعة. انتظر قرار الإدارة قبل إنشاء شخصية أخرى.');
          return;
        }
        if (active.length >= limit) {
          await safeReply(interaction, `وصلت للحد المسموح لك وهو **${limit} شخصيات**.`);
          return;
        }
        await interaction.showModal(twitterModal('identity_create_modal', 'إنشاء شخصية جديدة', [
          { id: 'identity_name', label: 'اسم الشخصية', max: 60 },
          { id: 'identity_age', label: 'العمر', max: 3 },
          { id: 'identity_nationality', label: 'الجنسية', max: 40 },
          { id: 'identity_birthdate', label: 'تاريخ الميلاد', max: 30, placeholder: 'مثال: 2000/01/25' }
        ]));
        return;
      }

      const identities = getUserIdentities(interaction.user.id);
      if (!identities.length) {
        await safeReply(interaction, 'ما عندك أي شخصية مسجلة حالياً. اختر إنشاء شخصية للبدء.');
        return;
      }

      if (selected === 'identity_login') {
        const choices = identities.filter(item => item.status === 'approved');
        if (!choices.length) {
          await safeReply(interaction, 'ما عندك شخصية مقبولة. أنشئ شخصية وانتظر موافقة الإدارة أولاً.');
          return;
        }
        await interaction.reply({ content: '__**اختر الشخصية التي تريد تسجيل الدخول بها:**__', components: [identityPicker('identity_login_pick', 'اختر شخصيتك', choices)], ephemeral: true });
        return;
      }

      if (selected === 'identity_logout') {
        const choices = identities.filter(item => item.status === 'approved' && item.loggedIn);
        if (!choices.length) {
          await safeReply(interaction, 'ما عندك أي شخصية مسجلة دخول حالياً.');
          return;
        }
        await interaction.reply({ content: '__**اختر الشخصية التي تريد تسجيل الخروج منها:**__', components: [identityPicker('identity_logout_pick', 'اختر شخصيتك', choices)], ephemeral: true });
        return;
      }

      if (selected === 'view_identities') {
        await interaction.reply({ content: '__**اختر الشخصية التي تريد عرض بياناتها:**__', components: [identityPicker('identity_view_pick', 'اختر شخصية', identities)], ephemeral: true });
        return;
      }
      await safeReply(interaction, 'الخيار المحدد غير معروف.');
      return;
    }

    if (interaction.isStringSelectMenu() && ['identity_login_pick','identity_logout_pick','identity_view_pick'].includes(interaction.customId)) {
      const identity = getUserIdentities(interaction.user.id).find(item => item.id === interaction.values[0]);
      if (!identity) {
        await safeReply(interaction, 'لم يتم العثور على الشخصية. افتح القائمة من جديد.');
        return;
      }
      if (interaction.customId === 'identity_login_pick') {
        if (identity.status !== 'approved') {
          await safeReply(interaction, 'لا يمكن تسجيل الدخول إلا بشخصية مقبولة من الإدارة.');
          return;
        }
        if (identity.loggedIn) {
          await safeReply(interaction, `شخصية **${identity.name}** مسجلة دخول بالفعل.`);
          return;
        }
        identity.loggedIn = true;
        identity.loggedInAt = Date.now();
        await saveIdentities();
        await safeReply(interaction, `__**تم تسجيل دخول شخصية ${identity.name} بنجاح.**__
__**تقدر الآن تستخدم لوحات الرول بلاي أثناء الرحلة.**__`);
        return;
      }
      if (interaction.customId === 'identity_logout_pick') {
        if (!identity.loggedIn) {
          await safeReply(interaction, 'هذه الشخصية مسجلة خروج بالفعل.');
          return;
        }
        identity.loggedIn = false;
        identity.loggedOutAt = Date.now();
        await saveIdentities();
        await safeReply(interaction, `__**تم تسجيل خروج شخصية ${identity.name} بنجاح.**__`);
        return;
      }
      const labels = { pending: 'قيد المراجعة', approved: 'مقبولة', rejected: 'مرفوضة' };
      const details = '__**بيانات الشخصية في SOUTH TOWN**__\n\n' +
        `__**اسم الشخصية:**__ ${identity.name}
` +
        `__**العمر:**__ ${identity.age}
` +
        `__**الجنسية:**__ ${identity.nationality}
` +
        `__**تاريخ الميلاد:**__ ${identity.birthdate}
` +
        `__**حالة الهوية:**__ ${labels[identity.status] || identity.status}
` +
        (identity.status === 'approved' ? `__**حالة الدخول:**__ ${identity.loggedIn ? 'مسجل دخول' : 'مسجل خروج'}` : '');
      await safeReply(interaction, details);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'identity_create_modal') {
      const name = interaction.fields.getTextInputValue('identity_name').trim();
      const ageText = interaction.fields.getTextInputValue('identity_age').trim();
      const nationality = interaction.fields.getTextInputValue('identity_nationality').trim();
      const birthdate = interaction.fields.getTextInputValue('identity_birthdate').trim();
      const age = Number(ageText);

      if (!name || !Number.isInteger(age) || age < 1 || age > 120 || !nationality || !birthdate) {
        await safeReply(interaction, 'تأكد من إدخال اسم صحيح وعمر من 1 إلى 120 وجميع البيانات المطلوبة.');
        return;
      }

      const member = await getMember(interaction);
      const identities = getUserIdentities(interaction.user.id);
      const limit = getIdentityLimit(member);
      const active = identities.filter(item => ['pending', 'approved'].includes(item.status));
      if (active.some(item => item.status === 'pending')) {
        await safeReply(interaction, 'عندك طلب شخصية قيد المراجعة. انتظر قرار الإدارة.');
        return;
      }
      if (active.length >= limit) {
        await safeReply(interaction, `وصلت للحد المسموح لك وهو **${limit} شخصيات**.`);
        return;
      }

      const reviewChannel = await interaction.guild.channels.fetch(IDENTITY_REVIEW_CHANNEL_ID).catch(() => null);
      if (!reviewChannel || !reviewChannel.isTextBased()) {
        await safeReply(interaction, 'تعذر العثور على روم مراجعة الهويات. يرجى إبلاغ الإدارة.');
        return;
      }

      const identity = {
        id: crypto.randomUUID(),
        userId: interaction.user.id,
        name,
        age,
        nationality,
        birthdate,
        status: 'pending',
        submittedAt: Date.now(),
        reviewedBy: null,
        reviewedAt: null,
        loggedIn: false
      };
      identities.push(identity);
      identitiesData.users[interaction.user.id] = identities;
      await saveIdentities();

      const embed = makePanelEmbed(
        '__**طلب إنشاء هوية جديدة**__\n\n' +
        `__**العضو:**__ <@${interaction.user.id}>\n` +
        `__**اسم الشخصية:**__ ${name}\n` +
        `__**العمر:**__ ${age}\n` +
        `__**الجنسية:**__ ${nationality}\n` +
        `__**تاريخ الميلاد:**__ ${birthdate}\n\n` +
        '__**يرجى مراجعة البيانات واختيار قبول أو رفض.**__'
      );

      try {
        await sendPanel(reviewChannel, {
          embeds: [embed],
          components: [identityReviewButtons(interaction.user.id, identity.id)]
        });
      } catch (error) {
        identitiesData.users[interaction.user.id] = identities.filter(item => item.id !== identity.id);
        await saveIdentities();
        throw error;
      }

      await safeReply(interaction, 'تم إرسال هويتك إلى الإدارة للمراجعة. انتظر قرار القبول أو الرفض.');
      return;
    }

    if (interaction.isButton() && /^identity_(approve|reject)_\d+(?:_[A-Za-z0-9_-]+)?$/.test(interaction.customId)) {
      const [, decision, userId, identityId] = interaction.customId.match(/^identity_(approve|reject)_(\d+)(?:_([A-Za-z0-9_-]+))?$/);
      const reviewer = await getMember(interaction);
      if (!hasRole(reviewer, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'هذا الزر مخصص للإدارة فقط.');
        return;
      }

      const identity = getUserIdentities(userId).find(item => identityId ? item.id === identityId : item.status === 'pending');
      if (!identity || identity.status !== 'pending') {
        await safeReply(interaction, 'تمت مراجعة هذا الطلب مسبقًا أو لم يعد موجودًا.');
        return;
      }

      await interaction.deferUpdate();

      identity.status = decision === 'approve' ? 'approved' : 'rejected';
      identity.reviewedBy = interaction.user.id;
      identity.reviewedAt = Date.now();

      if (decision === 'approve') {
        identity.approvedBy = interaction.user.id;
        await awardAdminPoints(interaction.user.id, 2, `قبول هوية العضو ${userId}`, interaction.user.id);
      }
      await saveIdentities();

      const statusText = decision === 'approve'
        ? `__**تم قبول الهوية بواسطة:**__ <@${interaction.user.id}>\n__**حصل الإداري على نقطتين.**__`
        : `__**تم رفض الهوية بواسطة:**__ <@${interaction.user.id}>`;

      const updatedEmbed = EmbedBuilder.from(interaction.message.embeds[0])
        .setDescription(interaction.message.embeds[0].description + '\n\n' + statusText)
        .setColor(decision === 'approve' ? '#18A558' : '#D60000');

      await interaction.editReply({ embeds: [updatedEmbed], components: [] });

      const applicant = await client.users.fetch(userId).catch(() => null);
      if (applicant) {
        await applicant.send(decision === 'approve'
          ? 'تم قبول هويتك في SOUTH TOWN. تقدر تكمل خطوات تسجيل الدخول بالرحلة.'
          : 'نعتذر، تم رفض طلب هويتك في SOUTH TOWN. يمكنك التواصل مع الإدارة لمعرفة السبب.').catch(() => {});
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'admin_points_menu') {
      const selected = interaction.values[0];
      const member = await getMember(interaction);

      if (selected === 'my_points') {
        await safeReply(interaction,
          `__**رصيد نقاطك في SOUTH TOWN**__\n\n__**عدد النقاط: ${getAdminPoints(interaction.user.id)}**__`
        );
        return;
      }

      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'هذا الخيار مخصص لحاملي رتبة إدارة النقاط فقط.');
        return;
      }

      await interaction.reply({
        content: selected === 'lookup'
          ? '__**اختر الإداري الذي تريد كشف نقاطه.**__'
          : selected === 'add'
            ? '__**اختر الإداري الذي تريد إضافة نقاط له.**__'
            : '__**اختر الإداري الذي تريد إزالة نقاط منه.**__',
        components: [adminPointsTargetMenu(selected)],
        ephemeral: true
      });
      return;
    }

    if (interaction.isUserSelectMenu() && interaction.customId.startsWith('admin_points_target_')) {
      const action = interaction.customId.replace('admin_points_target_', '');
      const member = await getMember(interaction);
      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية استخدام هذا الخيار.');
        return;
      }

      const targetId = interaction.values[0];
      const target = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!target) {
        await safeReply(interaction, 'تعذر العثور على الإداري المحدد.');
        return;
      }

      if (!hasRole(target, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'يمكن إدارة نقاط أصحاب رتبة الإدارة المحددة فقط.');
        return;
      }

      if (action === 'lookup') {
        await interaction.update({
          content: `__**كشف نقاط الإداري**__\n\n__**الإداري:**__ ${target}\n__**مجموع النقاط:**__ ${getAdminPoints(targetId)}`,
          components: []
        });
        return;
      }

      if (action !== 'add' && action !== 'remove') {
        await safeReply(interaction, 'العملية المحددة غير صحيحة.');
        return;
      }
      await interaction.showModal(adminPointsAdjustmentModal(action, targetId));
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('admin_points_adjust_')) {
      const parts = interaction.customId.split('_');
      const action = parts[3];
      const targetId = parts.slice(4).join('_');
      const member = await getMember(interaction);

      if (!hasRole(member, ADMIN_POINTS_ROLE_ID)) {
        await safeReply(interaction, 'ما عندك صلاحية تعديل نقاط الإداريين.');
        return;
      }

      const amount = Number(interaction.fields.getTextInputValue('amount').trim());
      const reason = interaction.fields.getTextInputValue('reason').trim();
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        await safeReply(interaction, 'اكتب عدد نقاط صحيحاً أكبر من صفر.');
        return;
      }
      if (!reason) {
        await safeReply(interaction, 'يرجى كتابة سبب تعديل النقاط.');
        return;
      }

      const target = await interaction.guild.members.fetch(targetId).catch(() => null);
      if (!target) {
        await safeReply(interaction, 'تعذر العثور على الإداري المحدد.');
        return;
      }

      try {
        const total = await changeAdminPoints({
          userId: targetId, amount, reason, action, actorId: interaction.user.id
        });
        await safeReply(interaction,
          `__**تم ${action === 'add' ? 'إضافة' : 'إزالة'} النقاط بنجاح.**__\n\n__**الإداري:**__ ${target}\n__**التعديل:**__ ${action === 'add' ? '+' : '-'}${amount}\n__**الرصيد الجديد:**__ ${total}\n__**السبب:**__ ${reason}`
        );
      } catch (error) {
        await safeReply(interaction, error.message);
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'games_main_menu') {
      const selected = interaction.values[0];
      if (selected === 'start_trip') {
        await interaction.showModal(twitterModal('games_start_modal', 'بدء رحلة', [
          { id: 'host_id', label: 'أيدي الهوست', max: 80 },
          { id: 'assistant_id', label: 'مساعد الهوست', max: 80 },
          { id: 'gmc', label: 'GMC', max: 80 },
          { id: 'game_time', label: 'وقت الرحلة', max: 100 },
          { id: 'alerts', label: 'تنبيهات الرحلة', max: 500, paragraph: true }
        ]));
        return;
      }
      if (selected === 'renew') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار التجديد.');
          return;
        }
        await interaction.showModal(twitterModal('games_renew_modal', 'إشعار تجديد رحلة', [
          { id: 'new_host_id', label: 'أيدي الهوست الجديد', max: 80 },
          { id: 'renew_instructions', label: 'تعليمات التجديد', max: 500, paragraph: true }
        ]));
        return;
      }
      if (selected === 'hurricane') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل هذا التنبيه.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const description = '__**• South town, Close -**__\n__**- South Town Games**__\n\nاعزائي اعضاء ساوث تاون نود إعلامكم بحدوث إعصار بالمدينة، وللحفاظ على سلامتكم يرجى من الجميع المسافرة والخروج من الرحلة، وشكرًا لكم.';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال تنبيه الإعصار.');
        return;
      }
      if (selected === 'alerts') {
        await interaction.reply({
          content: '__**- لوحة التحكم**__\n__**اختر نوع التنبيه من القائمة بالأسفل**__',
          components: [gamesAlertMenu()], ephemeral: true
        });
        return;
      }
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_renew_modal') {
      const newHostId = interaction.fields.getTextInputValue('new_host_id').trim();
      const renewInstructions = interaction.fields.getTextInputValue('renew_instructions').trim();
      if (!newHostId) {
        await safeReply(interaction, 'يرجى كتابة أيدي الهوست الجديد.');
        return;
      }
      await interaction.deferReply({ ephemeral: true });
      const state = await readGamesState();
      if (!state.activeTrip) {
        await interaction.editReply('انتهت الرحلة النشطة أو لم تعد موجودة، لم يتم إرسال إشعار التجديد.');
        return;
      }
      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }
      const renewalEmoji = await interaction.guild.emojis.fetch(GAMES_EMOJI_ID).catch(() => null);
      const emojiText = renewalEmoji ? renewalEmoji.toString() : '';
      const description =
        '__**إشعار تجديد رحلة.**__\n\n' +
        `__**- أيدي الهوست الجديد:**__ ${emojiText} ${newHostId}\n` +
        `__**- تعليمات التجديد:**__ ${renewInstructions || 'يرجى الالتزام بتعليمات التجديد.'}\n\n` +
        '__**- Last Location:**__ الخروج من الرحلة الحالية والدخول على الهوست الجديد.\n\n' +
        '__**تنبيه: أول عشر دقايق يمنع الإجرام.**__';
      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      await interaction.editReply('تم إرسال إشعار تجديد الرحلة.');
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_start_modal') {
      const hostId = interaction.fields.getTextInputValue('host_id').trim();
      const assistantId = interaction.fields.getTextInputValue('assistant_id').trim();
      const gmc = interaction.fields.getTextInputValue('gmc').trim();
      const gameTime = interaction.fields.getTextInputValue('game_time').trim();
      const alerts = interaction.fields.getTextInputValue('alerts').trim();
      await interaction.deferReply({ ephemeral: true });
      const channel = await client.channels.fetch(GAMES_START_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم إعلان بدء الرحلة.');
        return;
      }
      const description =
        '__**South Town Games.**__\n' +
        '__**- South Town Games**__\n' +
        `__**- ID HosT :**__ ${hostId}\n` +
        `__**- ID Assistant:**__ ${assistantId}\n` +
        `__**- GMC :**__ ${gmc}\n` +
        `__**-Time Game :**__ ${gameTime}\n\n` +
        '__**الرجاء الاتزام بالقوانين : - Alerts**__\n' +
        '__**(1) - اضافة الهوست للمقدرة على التجوين**__\n' +
        '__**(2) - عدم التجوين قبل الوقت**__\n' +
        '__**(3) - عدم ازعاج الهوست**__\n' +
        '__**(4) - الالتزام بجميع القوانين**__' +
        (alerts ? `\n\n__**تنبيهات الرحلة: ${alerts}**__` : '');
      const sent = await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      try {
        const emoji = await interaction.guild.emojis.fetch(GAMES_EMOJI_ID);
        if (emoji) await sent.react(emoji);
      } catch (error) {
        console.error('تعذر إضافة إيموجي الرحلة:', error.message);
      }
      await saveGamesState({ activeTrip: { hostId, assistantId, gmc, gameTime, alerts, hostName: interaction.member?.displayName || interaction.user.globalName || interaction.user.username, messageId: sent.id, channelId: GAMES_START_CHANNEL_ID, startedAt: Date.now(), startedBy: interaction.user.id } });
      await awardAdminPoints(interaction.user.id, 5, 'إقامة قيم', interaction.user.id);
      await interaction.editReply('تم إعلان بدء الرحلة وتسجيلها كرحلة نشطة، وإضافة 5 نقاط لك.');
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'games_alert_menu') {
      const selected = interaction.values[0];

      if (selected === 'kick_vote') {
        await interaction.showModal(twitterModal(
          'games_kick_vote_modal',
          'تصويت طرد لاعب',
          [
            { id: 'player_name', label: 'اسم اللاعب', max: 80 },
            { id: 'player_id', label: 'آيدي اللاعب', max: 30 },
            { id: 'kick_reason', label: 'سبب التصويت', max: 500, paragraph: true }
          ]
        ));
        return;
      }

      if (selected === 'continue_trip') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار استمرار الرحلة.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const description =
          '__**اشعار تنبيه استمرار**__\n\n' +
          '__**11 - التنبيه: ننبهكم اعزائي ركاب الطائرة باستمرار الرحله.**__\n\n' +
          '__**- متمنين لكم التوفيق.**__';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال إشعار استمرار الرحلة.');
        return;
      }

      if (selected === 'start_trip_alert') {
        const state = await readGamesState();
        if (!state.activeTrip) {
          await safeReply(interaction, 'ما فيه رحلة نشطة حاليًا، ما تقدر ترسل إشعار بدء الرحلة.');
          return;
        }
        await interaction.deferReply({ ephemeral: true });
        const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !channel.send) {
          await interaction.editReply('تعذر العثور على روم التنبيهات.');
          return;
        }
        const hostName = state.activeTrip.hostName || 'الهوست';
        const description =
          '__**اشعار تنبيه بداء رحله**__\n\n' +
          `__**- التنبيه ( فكينا القيم هوست ${hostName} :)**__\n\n` +
          '__**- متمنين لكم التوفيق.**__';
        await sendPanel(channel, {
          content: '@everyone',
          embeds: [makePanelEmbed(description)],
          allowedMentions: { parse: ['everyone'] }
        });
        await interaction.editReply('تم إرسال إشعار تنبيه بدء الرحلة.');
        return;
      }

      if (selected === 'admin_alert') {
        await interaction.showModal(twitterModal(
          'games_admin_alert_modal',
          'تنبيه إداري',
          [
            { id: 'admin_alert_text', label: 'اكتب نص التنبيه', max: 1000, paragraph: true }
          ]
        ));
        return;
      }

      const names = { continue_trip: 'استمرار الرحله', start_trip_alert: 'بداء رحله', admin_alert: 'تنبيه اداري' };
      await safeReply(interaction, `اخترت: **${names[selected] || 'تنبيه'}**. لم يتم تحديد الإجراء الخاص بهذا النوع بعد.`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_admin_alert_modal') {
      const alertText = interaction.fields.getTextInputValue('admin_alert_text').trim();

      if (!alertText) {
        await safeReply(interaction, 'يرجى كتابة نص التنبيه الإداري.');
        return;
      }

      await interaction.deferReply({ ephemeral: true });
      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }

      const description =
        '__**اشعار : تنبيه اداري**__\n\n' +
        `__**التنبيه (${alertText})**__\n\n` +
        '__**متمنين لكم التوفيق**__';

      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });
      await interaction.editReply('تم إرسال إشعار التنبيه الإداري.');
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId === 'games_kick_vote_modal') {
      const playerName = interaction.fields.getTextInputValue('player_name').trim();
      const playerId = interaction.fields.getTextInputValue('player_id').trim();
      const kickReason = interaction.fields.getTextInputValue('kick_reason').trim();

      if (!playerName || !playerId || !kickReason) {
        await safeReply(interaction, 'يرجى تعبئة جميع بيانات تصويت طرد اللاعب.');
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const channel = await client.channels.fetch(GAMES_ALERT_CHANNEL_ID);
      if (!channel || !channel.isTextBased() || !channel.send) {
        await interaction.editReply('تعذر العثور على روم التنبيهات.');
        return;
      }

      const description =
        '__**SOUTH TOWN**__\n\n' +
        '__**التصويت على طرد لاعب**__\n\n' +
        '__**نود إعلامكم بوجود تصويت على طرد أحد اللاعبين من القيم، وذلك بسبب مخالفته أو تخريبه داخل المدينة.**__\n\n' +
        `__**اسم اللاعب:**__ ${playerName}\n\n` +
        `__**آيدي اللاعب:**__ ${playerId}\n\n` +
        `__**سبب التصويت:**__ ${kickReason}\n\n` +
        '__**يرجى من جميع اللاعبين التوجه إلى القيم والمشاركة في التصويت على اللاعب.**__\n\n' +
        '__**SOUTH TOWN GAMES**__';

      await sendPanel(channel, {
        content: '@everyone',
        embeds: [makePanelEmbed(description)],
        allowedMentions: { parse: ['everyone'] }
      });

      await interaction.editReply('تم إرسال بانل تصويت طرد اللاعب في روم التنبيهات.');
      return;
    }

    if (interaction.isButton() && interaction.customId === 'activate_member') {
      const modal = new ModalBuilder()
        .setCustomId('activation_form')
        .setTitle('تفعيل العضوية');

      const input = new TextInputBuilder()
        .setCustomId('psn_id')
        .setLabel('اكتب ايديك سوني')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(30);

      modal.addComponents(
        new ActionRowBuilder().addComponents(input)
      );

      await interaction.showModal(modal);
      return;
    }

    // =====================================
    // نموذج التفعيل
    // =====================================

    if (interaction.isModalSubmit() && interaction.customId === 'activation_form') {
      const psnId = interaction.fields
        .getTextInputValue('psn_id')
        .trim();

      if (!psnId) {
        await safeReply(interaction, 'اكتب ايدي سوني صحيح.');
        return;
      }

      try {
        const member = await interaction.guild.members.fetch(interaction.user.id);

        await member.setNickname(psnId);
        await member.roles.remove(REMOVE_ROLE_ID);
        await member.roles.add(ADD_ROLE_ID);

        await safeReply(
          interaction,
          `تم تفعيل عضويتك بنجاح.\nايدي السوني: **${psnId}**`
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
      const allChannels = await guild.channels.fetch();

      const existing = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === 'founder' &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existing) {
        await interaction.editReply({
          content: `عندك تذكرة فاوندرية مفتوحة بالفعل: ${existing}`
        });
        return;
      }

      const number = await getNextTicketNumber('founder', allChannels);

      const ticketChannel = await guild.channels.create({
        name: `founder-${number}`,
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

      const embed = makePanelEmbed(
        '__**مرحبا بك داخل تذكرة طَلب الفاوندرية لدى ساوث.**__\n\n' +
        '__**- يُرجى عزيزي العضو كتابة طَلبك بالتفصيل وإنتظار الرد، وفي حال الحاجة يتم تحويل التذكرة للمؤسسين.**__\n\n' +
        '__**٢- نتمنى لكُم التوفيق والامتنان الكامِل.**__'
      );

      await sendPanel(ticketChannel, {
        content: `<@${interaction.user.id}> <@&${FOUNDER_ROLE_ID}>`,
        embeds: [embed],
        components: founderTicketButtons(false, true),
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
    // اختيار نوع التذكرة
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
            ? `عندك تذكرة متجر مفتوحة بالفعل: ${result.channel}`
            : `تم فتح تذكرة المتجر بنجاح: ${result.channel}`
        });

        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const guild = interaction.guild;
      const config = TICKET_TYPES[selected];
      const allChannels = await guild.channels.fetch();

      const existing = allChannels.find(channel => {
        if (!channel || !isManagedTicket(channel)) return false;

        const data = getTicketData(channel);

        return data.type === selected &&
          data.owner === interaction.user.id &&
          data.status === 'open';
      });

      if (existing) {
        await interaction.editReply({
          content: `عندك تذكرة مفتوحة بالفعل: ${existing}`
        });
        return;
      }

      const number = await getNextTicketNumber(
        config.prefix,
        allChannels
      );

      const ticketName = `${config.prefix}-${number}`;

      let staffRole;

      if (selected === 'management') {
        staffRole = REVIEW_ROLE_ID;
      } else if (selected === 'add_item') {
        staffRole = ITEM_ROLE_ID;
      } else {
        staffRole = SUPPORT_ROLE_ID;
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
            id: staffRole,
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

      let description;
      let title;

      if (selected === 'complaint') {
        title = '__**SOUTH TOWN | Complaint**__';

        description =
          '__**مرحبا بك داخل تذكرة الشكاوى لدى ساوث.**__\n\n' +
          '__**1 - يرجى عزيزي العضو شرح الشكوى بالكامل مع توضيح تفاصيل المشكلة.**__\n\n' +
          '__**2 - يرجى إرفاق الأدلة والصور إن وجدت.**__\n\n' +
          '__**3 - يُرجى عدم الإزعاج أو منشن الإدارة بشكل متكرر، وسيتم الرد عليك بأقرب وقت.**__\n\n' +
          '__**نتمنى لكم التوفيق والامتنان الكامل.**__';
      } else if (selected === 'management') {
        title = '__**SOUTH TOWN | High Management**__';

        description =
          '__**- مَرحبا بِكَم داخِل تَذكِرة الإدارة العُليا لدى ساوث.**__\n\n' +
          '__**- يُرجى كتابة سَبب فتح التذكرة بوضوح، وفتح التذكرة بدون سبب واضح يُؤدي إلى باند (ساعة).**__';
      } else if (selected === 'add_item') {
        title = '__**SOUTH TOWN | Add Item**__';

        description =
          '__**مرحبا بك داخل تذكرة الأغراض لدى ساوث.**__\n\n' +
          '__**يُرجى عزيزي العضو كتابة إسم الغرض والمشكلة الي صارت معك بالتفصيل مع إرسال الدليل إن وجد.**__\n\n' +
          '__**نتمنى لكُم التوفيق والامتنان الكامِل.**__';
      } else {
        title = '__**SOUTH TOWN | Support**__';

        description =
          '__**مرحبا بك داخل تذكرة طاقم الإدارة والدعم لدى ساوث.**__\n\n' +
          '__**1 - يُرجى عزيزي العضو كتابة مُبتغاك بالكامل سواء مساعدة أو رتبة معينة وإنتظار الاداري المطلوب.**__\n\n' +
          '__**2 - نتمنى لكم التوفيق والامتنان الكامل.**__';
      }

      const embed = makePanelEmbed(description, title);

      await sendPanel(ticketChannel, {
        content: `<@${interaction.user.id}> <@&${staffRole}>`,
        embeds: [embed],
        components: openTicketButtons(false),
        allowedMentions: {
          users: [interaction.user.id],
          roles: [staffRole]
        }
      });

      await interaction.editReply({
        content: `تم فتح تذكرتك بنجاح: ${ticketChannel}`
      });

      return;
    }

    // =====================================
    // تحقق القناة لأزرار التذاكر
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
          'هذا الزر مخصص لطاقم التذكرة.'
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

      const founder = data.type === 'founder';
      const founderOpen =
        interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: founder
          ? founderTicketButtons(true, founderOpen)
          : openTicketButtons(true)
      });

      const embed = makePanelEmbed(
        `__**عزيزي العضو لقد تم إستلام تذكرتك من قبل الاداري ${interaction.user} يرجى الالتزام بالقواعد وإحترام اداري طاقم ساوث.**__\n\n` +
        '__**- طاقم ساوث يتمنى لك كامل التوفيق المهني والتقني.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
      });

      await awardAdminPoints(interaction.user.id, 2, 'استلام تذكرة', interaction.user.id);
      await safeReply(interaction, 'تم استلام التذكرة وإضافة نقطتين إلى رصيدك.');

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

      const founder = data.type === 'founder';
      const founderOpen =
        interaction.channel.parentId === FOUNDER_CATEGORY_ID;

      await interaction.update({
        components: founder
          ? founderTicketButtons(false, founderOpen)
          : openTicketButtons(false)
      });

      const embed = makePanelEmbed(
        `__**تم ترك التذكرة من قبل الاداري ${interaction.user}**__\n\n` +
        '__**عزيزي العضو انتظر حتى يأتي احد اعضاء طاقم الادارة ليستكمل في خدمتك.**__\n\n' +
        '__**مع تحيات ادارة ساوث.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
      });

      await interaction.followUp({
        content: 'تم فك استلام التذكرة.',
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تحويل تذكرة الفاوندرية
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

      if (interaction.channel.parentId !== FOUNDER_CATEGORY_ID) {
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

      const embed = makePanelEmbed(
        '__**تم تحويل التذكرة إلى المسؤولين بنجاح.**__\n\n' +
        '__**أصبحت التذكرة الآن مخصصة للمسؤولين، ولم تعد رتبة الفاوندرية قادرة على مشاهدتها.**__'
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        await safeReply(
          interaction,
          'إغلاق التذكرة مخصص لطاقم التذكرة.'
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

      if (['management', 'add_item', 'store'].includes(data.type)) {
        await interaction.reply({
          content: data.type === 'store'
            ? 'تم إغلاق تذكرة المتجر وحذفها مباشرة.'
            : data.type === 'add_item'
              ? 'تم إغلاق تذكرة الأغراض وحذفها مباشرة.'
              : 'تم إغلاق تذكرة الإدارة العليا وحذفها.',
          ephemeral: true
        });

        await interaction.channel.delete(
          `Ticket closed by ${interaction.user.tag}`
        );

        return;
      }

      const config = TICKET_TYPES[data.type];

      if (!config?.reviewCategory) {
        await safeReply(
          interaction,
          'لا توجد فئة مراجعة محددة لهذا النوع من التذاكر.'
        );
        return;
      }

      data.status = 'closed';

      await interaction.channel.setParent(config.reviewCategory);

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
        '__**عزيزي الاداري يرجى تحديد اذا كان عمل الاداري سليم او غير سليم.**__'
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

      await sendPanel(interaction.channel, {
        embeds: [reviewEmbed],
        components: [evaluationRow, deleteRow]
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

      const embed = makePanelEmbed(
        result === 'good'
          ? `__**تم تقييم عمل الإداري بأنه سليم بواسطة ${interaction.user}.**__`
          : `__**تم تقييم عمل الإداري بأنه غير سليم بواسطة ${interaction.user}.**__`
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        `Ticket deleted by ${interaction.user.tag}`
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
          'هذه القائمة مخصصة لطاقم التذكرة فقط.'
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
        const modal = twitterModal(
          'support_rename_modal',
          'تغيير اسم التذكرة',
          [
            {
              id: 'new_ticket_name',
              label: 'اكتب اسم التذكرة الجديد',
              max: 90
            }
          ]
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
          content: `نرجو منك الحضور إلى تذكرتك <@${data.owner}>`,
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

      const embed = makePanelEmbed(
        `__**تمت إضافة <@${userId}> إلى التذكرة.**__`
      );

      await sendPanel(interaction.channel, {
        embeds: [embed]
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
        `تم تغيير اسم التذكرة إلى **${newName}**.`
      );

      return;
    }

    // =====================================
    // تويتر: القائمة الرئيسية
    // =====================================

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'twitter_menu'
    ) {
      const selected = interaction.values[0];
      const accounts = getUserAccounts(interaction.user.id);
      const active = getActiveAccount(interaction.user.id);

      if (selected === 'create') {
        const member = await interaction.guild.members.fetch(
          interaction.user.id
        );

        const unlimited = TWITTER_MEMBERSHIP_ROLES.some(
          role => hasRole(member, role)
        );

        if (!unlimited && accounts.length >= 2) {
          await safeReply(
            interaction,
            'وصلت للحد الأقصى، تقدر تنشئ حسابين فقط بدون عضوية.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_create',
            'إنشاء حساب تويتر',
            [
              {
                id: 'username',
                label: 'اسم المستخدم بدون @',
                max: 20
              },
              {
                id: 'display',
                label: 'الاسم الظاهر',
                max: 32
              },
              {
                id: 'password',
                label: 'كلمة المرور',
                max: 64
              },
              {
                id: 'bio',
                label: 'النبذة التعريفية',
                max: 160,
                required: false,
                paragraph: true
              }
            ]
          )
        );

        return;
      }

      if (selected === 'login') {
        await interaction.showModal(
          twitterModal(
            'twitter_login',
            'تسجيل دخول تويتر',
            [
              {
                id: 'username',
                label: 'اسم المستخدم',
                max: 20
              },
              {
                id: 'password',
                label: 'كلمة المرور',
                max: 64
              }
            ]
          )
        );

        return;
      }

      if (selected === 'advertise') {
        await safeReply(
          interaction,
          'ميزة الإعلان التجاري ستكون متاحة قريباً.'
        );
        return;
      }

      if (selected === 'profile') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك إلى حساب تويتر أولاً.'
          );
          return;
        }

        const followers = twitterData.follows.filter(
          item => item.following === active.id
        ).length;

        const following = twitterData.follows.filter(
          item => item.follower === active.id
        ).length;

        const embed = twitterEmbed(
          `__**الاسم:**__ ${active.displayName}\n` +
          `__**المستخدم:**__ @${active.username}\n` +
          `__**النبذة:**__ ${active.bio || 'لا توجد نبذة'}\n\n` +
          `__**المتابعون:**__ ${followers}\n` +
          `__**يتابع:**__ ${following}\n` +
          `__**التغريدات:**__ ${twitterData.tweets.filter(t => t.accountId === active.id).length}`,
          '__**الملف الشخصي**__'
        );

        await interaction.reply({
          embeds: [embed],
          ephemeral: true
        });

        return;
      }

      if (selected === 'edit_profile') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_edit_profile',
            'تعديل البروفايل',
            [
              {
                id: 'display',
                label: 'الاسم الظاهر',
                max: 32
              },
              {
                id: 'bio',
                label: 'النبذة التعريفية',
                max: 160,
                required: false,
                paragraph: true
              },
              {
                id: 'avatar',
                label: 'رابط الصورة HTTPS (اختياري)',
                max: 300,
                required: false
              }
            ]
          )
        );

        return;
      }

      if (selected === 'tweet') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        await interaction.showModal(
          twitterModal(
            'twitter_tweet',
            'نشر تغريدة',
            [
              {
                id: 'content',
                label: 'محتوى التغريدة (280 حرف)',
                max: 280,
                paragraph: true
              },
              {
                id: 'image',
                label: 'رابط صورة HTTPS (اختياري)',
                max: 300,
                required: false
              },
              {
                id: 'poll',
                label: 'خيارات الاستطلاع مفصولة بعلامة | (اختياري)',
                max: 300,
                required: false
              }
            ]
          )
        );

        return;
      }

      if (selected === 'my_tweets') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const mine = twitterData.tweets
          .filter(tweet => tweet.accountId === active.id)
          .slice(-10)
          .reverse();

        if (!mine.length) {
          await safeReply(
            interaction,
            'ما عندك تغريدات حتى الآن.'
          );
          return;
        }

        const description = mine.map((tweet, index) =>
          `__**${index + 1}.**__ ${tweet.content.slice(0, 150)}\n__**❤️ ${tweet.likes.length} إعجاب**__`
        ).join('\n\n');

        await interaction.reply({
          embeds: [
            twitterEmbed(description, '__**آخر تغريداتي**__')
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'notifications') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const notifications = twitterData.notifications
          .filter(item => item.accountId === active.id)
          .slice(-10)
          .reverse();

        if (!notifications.length) {
          await safeReply(
            interaction,
            'ما عندك إشعارات حالياً.'
          );
          return;
        }

        for (const item of notifications) {
          item.read = true;
        }

        await saveTwitter();

        await interaction.reply({
          embeds: [
            twitterEmbed(
              notifications.map(item => `• ${item.text}`).join('\n'),
              '__**إشعارات تويتر**__'
            )
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'search') {
        await interaction.showModal(
          twitterModal(
            'twitter_search',
            'البحث في تويتر',
            [
              {
                id: 'query',
                label: 'اكتب كلمة البحث',
                max: 100
              }
            ]
          )
        );

        return;
      }

      if (selected === 'explore') {
        const popular = [...twitterData.tweets]
          .sort((a, b) => b.likes.length - a.likes.length)
          .slice(0, 5);

        if (!popular.length) {
          await safeReply(
            interaction,
            'لا توجد تغريدات في الاستكشاف حالياً.'
          );
          return;
        }

        const description = popular.map((tweet, index) => {
          const account = getAccount(tweet.accountId);

          return `__**${index + 1}. ${account ? account.displayName : 'حساب محذوف'}**__\n` +
            `${tweet.content.slice(0, 180)}\n` +
            `__**❤️ ${tweet.likes.length}**__`;
        }).join('\n\n');

        await interaction.reply({
          embeds: [
            twitterEmbed(
              description,
              '__**🔥 الاستكشاف والترند**__'
            )
          ],
          ephemeral: true
        });

        return;
      }

      if (selected === 'settings') {
        if (!active) {
          await safeReply(
            interaction,
            'سجل دخولك أولاً.'
          );
          return;
        }

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('twitter_switch')
            .setLabel('تبديل الحساب')
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId('twitter_password')
            .setLabel('تغيير كلمة المرور')
            .setStyle(ButtonStyle.Secondary),

          new ButtonBuilder()
            .setCustomId('twitter_delete')
            .setLabel('حذف الحساب')
            .setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({
          content: `إعدادات الحساب **@${active.username}**`,
          components: [row],
          ephemeral: true
        });

        return;
      }

      if (selected === 'logout') {
        if (!active) {
          await safeReply(
            interaction,
            'ما عندك حساب مسجل دخوله.'
          );
          return;
        }

        active.active = false;
        await saveTwitter();

        await safeReply(
          interaction,
          'تم تسجيل الخروج من حساب تويتر.'
        );

        return;
      }
    }

    // =====================================
    // تويتر: إنشاء حساب
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_create'
    ) {
      const username = interaction.fields
        .getTextInputValue('username')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');

      const displayName = interaction.fields
        .getTextInputValue('display')
        .trim();

      const password = interaction.fields
        .getTextInputValue('password');

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      if (username.length < 3 || username.length > 20) {
        await safeReply(
          interaction,
          'اسم المستخدم يجب أن يكون من 3 إلى 20 حرفًا إنجليزيًا أو رقمًا أو _.'
        );
        return;
      }

      if (displayName.length < 1 || password.length < 6) {
        await safeReply(
          interaction,
          'تأكد من كتابة الاسم، وكلمة مرور لا تقل عن 6 أحرف.'
        );
        return;
      }

      if (
        twitterData.accounts.some(
          account => account.username === username
        )
      ) {
        await safeReply(
          interaction,
          'اسم المستخدم محجوز، اختر اسمًا آخر.'
        );
        return;
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      const unlimited = TWITTER_MEMBERSHIP_ROLES.some(
        role => hasRole(member, role)
      );

      const currentAccounts = getUserAccounts(interaction.user.id);

      if (!unlimited && currentAccounts.length >= 2) {
        await safeReply(
          interaction,
          'وصلت للحد الأقصى وهو حسابان.'
        );
        return;
      }

      const secured = hashPassword(password);

      const account = {
        id: makeTwitterId(),
        ownerId: interaction.user.id,
        username,
        displayName,
        bio,
        avatar: '',
        salt: secured.salt,
        passwordHash: secured.hash,
        active: true,
        createdAt: Date.now()
      };

      for (const old of currentAccounts) {
        old.active = false;
      }

      twitterData.accounts.push(account);
      await saveTwitter();

      await safeReply(
        interaction,
        `تم إنشاء حسابك بنجاح!\nاسم المستخدم: **@${username}**\nأنت الآن مسجل الدخول.`
      );

      return;
    }

    // =====================================
    // تويتر: تسجيل الدخول
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_login'
    ) {
      const username = interaction.fields
        .getTextInputValue('username')
        .trim()
        .toLowerCase();

      const password = interaction.fields
        .getTextInputValue('password');

      const account = twitterData.accounts.find(
        item => item.username === username
      );

      if (
        !account ||
        account.ownerId !== interaction.user.id ||
        !verifyPassword(password, account)
      ) {
        await safeReply(
          interaction,
          'بيانات الدخول غير صحيحة أو الحساب لا يتبع لحسابك في ديسكورد.'
        );
        return;
      }

      await setActiveAccount(
        interaction.user.id,
        account.id
      );

      await safeReply(
        interaction,
        `تم تسجيل الدخول بنجاح إلى **@${account.username}**.`
      );

      return;
    }

    // =====================================
    // تويتر: تعديل الملف الشخصي
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_edit_profile'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const display = interaction.fields
        .getTextInputValue('display')
        .trim();

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      const avatar = interaction.fields
        .getTextInputValue('avatar')
        .trim();

      if (avatar && !/^https:\/\//i.test(avatar)) {
        await safeReply(
          interaction,
          'رابط الصورة يجب أن يبدأ بـ https://'
        );
        return;
      }

      if (!display) {
        await safeReply(
          interaction,
          'اكتب اسمًا ظاهرًا صحيحًا.'
        );
        return;
      }

      active.displayName = display;
      active.bio = bio;

      if (avatar) {
        active.avatar = avatar;
      }

      await saveTwitter();

      await safeReply(
        interaction,
        'تم تحديث البروفايل بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: نشر تغريدة
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_tweet'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const content = interaction.fields
        .getTextInputValue('content')
        .trim();

      const image = interaction.fields
        .getTextInputValue('image')
        .trim();

      const pollText = interaction.fields
        .getTextInputValue('poll')
        .trim();

      if (!content) {
        await safeReply(
          interaction,
          'لا يمكن نشر تغريدة فارغة.'
        );
        return;
      }

      if (image && !/^https:\/\//i.test(image)) {
        await safeReply(
          interaction,
          'رابط الصورة يجب أن يبدأ بـ https://'
        );
        return;
      }

      let poll = null;

      if (pollText) {
        const options = pollText
          .split('|')
          .map(item => item.trim())
          .filter(Boolean);

        if (options.length < 2 || options.length > 4) {
          await safeReply(
            interaction,
            'الاستطلاع يجب أن يحتوي على خيارين إلى أربعة خيارات مفصولة بعلامة |'
          );
          return;
        }

        if (options.some(option => option.length > 80)) {
          await safeReply(
            interaction,
            'كل خيار في الاستطلاع يجب ألا يتجاوز 80 حرفًا.'
          );
          return;
        }

        poll = {
          options,
          votes: []
        };
      }

      await interaction.deferReply({
        ephemeral: true
      });

      const tweet = {
        id: makeTwitterId(),
        accountId: active.id,
        content,
        image: image || '',
        poll,
        likes: [],
        replies: [],
        createdAt: Date.now(),
        messageId: null
      };

      twitterData.tweets.push(tweet);
      await saveTwitter();

      try {
        const sent = await sendTweet(tweet);

        await interaction.editReply(
          `تم نشر تغريدتك بنجاح: ${sent.url}`
        );
      } catch (error) {
        twitterData.tweets = twitterData.tweets.filter(
          item => item.id !== tweet.id
        );

        await saveTwitter();
        throw error;
      }

      return;
    }

    // =====================================
    // تويتر: البحث
    // =====================================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_search'
    ) {
      const query = interaction.fields
        .getTextInputValue('query')
        .trim()
        .toLowerCase();

      const results = twitterData.tweets
        .filter(tweet => {
          const account = getAccount(tweet.accountId);

          return tweet.content.toLowerCase().includes(query) ||
            account?.username.toLowerCase().includes(query) ||
            account?.displayName.toLowerCase().includes(query);
        })
        .slice(-8)
        .reverse();

      if (!results.length) {
        await safeReply(
          interaction,
          'لم يتم العثور على نتائج.'
        );
        return;
      }

      const description = results.map(tweet => {
        const account = getAccount(tweet.accountId);

        return `__**${account ? account.displayName : 'حساب محذوف'}**__\n` +
          `${tweet.content.slice(0, 180)}\n` +
          `__**❤️ ${tweet.likes.length}**__`;
      }).join('\n\n');

      await interaction.reply({
        embeds: [
          twitterEmbed(
            description,
            `__**نتائج البحث: ${query}**__`
          )
        ],
        ephemeral: true
      });

      return;
    }

    // =====================================
    // تويتر: الإعجاب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_like_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_like_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet) {
        await safeReply(
          interaction,
          'هذه التغريدة غير موجودة.'
        );
        return;
      }

      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      if (tweet.likes.includes(active.id)) {
        tweet.likes = tweet.likes.filter(
          id => id !== active.id
        );

        await safeReply(
          interaction,
          'تم إزالة إعجابك.'
        );
      } else {
        tweet.likes.push(active.id);

        const author = getAccount(tweet.accountId);

        if (author && author.id !== active.id) {
          await addTwitterNotification(
            author.id,
            `قام @${active.username} بالإعجاب بتغريدتك.`
          );
        }

        await safeReply(
          interaction,
          'تم تسجيل إعجابك.'
        );
      }

      await saveTwitter();
      await refreshTweet(tweet);

      return;
    }

    // =====================================
    // تويتر: الرد على تغريدة
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_reply_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_reply_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet) {
        await safeReply(
          interaction,
          'هذه التغريدة غير موجودة.'
        );
        return;
      }

      if (!getActiveAccount(interaction.user.id)) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      const modal = twitterModal(
        `twitter_reply_${tweetId}`,
        'الرد على التغريدة',
        [
          {
            id: 'reply',
            label: 'اكتب ردك',
            max: 280,
            paragraph: true
          }
        ]
      );

      await interaction.showModal(modal);
      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith('twitter_reply_')
    ) {
      const tweetId = interaction.customId.replace(
        'twitter_reply_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      const active = getActiveAccount(interaction.user.id);

      if (!tweet || !active) {
        await safeReply(
          interaction,
          'التغريدة غير موجودة أو لم تسجل الدخول.'
        );
        return;
      }

      const reply = interaction.fields
        .getTextInputValue('reply')
        .trim();

      if (!reply) {
        await safeReply(
          interaction,
          'اكتب الرد أولاً.'
        );
        return;
      }

      tweet.replies.push({
        id: makeTwitterId(),
        accountId: active.id,
        content: reply,
        createdAt: Date.now()
      });

      const author = getAccount(tweet.accountId);

      if (author && author.id !== active.id) {
        await addTwitterNotification(
          author.id,
          `قام @${active.username} بالرد على تغريدتك.`
        );
      }

      await saveTwitter();

      await safeReply(
        interaction,
        'تم نشر ردك بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: التصويت وتغيير التصويت
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('tw_vote_')
    ) {
      const tweetId = interaction.customId.replace(
        'tw_vote_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      if (!tweet || !tweet.poll) {
        await safeReply(
          interaction,
          'لا يوجد استطلاع في هذه التغريدة.'
        );
        return;
      }

      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك إلى تويتر أولاً.'
        );
        return;
      }

      const menu = new StringSelectMenuBuilder()
        .setCustomId(`twitter_vote_${tweetId}`)
        .setPlaceholder('اختر إجابتك')
        .addOptions(
          tweet.poll.options.map((option, index) => ({
            label: option.slice(0, 100),
            value: String(index)
          }))
        );

      await interaction.reply({
        content: 'اختر إجابتك. تقدر تغيّر تصويتك في أي وقت.',
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId.startsWith('twitter_vote_')
    ) {
      const tweetId = interaction.customId.replace(
        'twitter_vote_',
        ''
      );

      const tweet = twitterData.tweets.find(
        item => item.id === tweetId
      );

      const active = getActiveAccount(interaction.user.id);

      if (!tweet || !tweet.poll || !active) {
        await safeReply(
          interaction,
          'التغريدة غير موجودة أو لم تسجل الدخول.'
        );
        return;
      }

      const option = Number(interaction.values[0]);

      if (
        !Number.isInteger(option) ||
        option < 0 ||
        option >= tweet.poll.options.length
      ) {
        await safeReply(
          interaction,
          'الخيار المحدد غير صحيح.'
        );
        return;
      }

      // حذف التصويت السابق للحساب نفسه قبل حفظ التصويت الجديد
      tweet.poll.votes = tweet.poll.votes.filter(
        vote => vote.accountId !== active.id
      );

      tweet.poll.votes.push({
        accountId: active.id,
        option
      });

      await saveTwitter();

      await interaction.update({
        content: `تم تسجيل تصويتك: **${tweet.poll.options[option]}**`,
        components: []
      });

      await refreshTweet(tweet);

      return;
    }

    // =====================================
    // تويتر: تبديل الحساب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_switch'
    ) {
      const accounts = getUserAccounts(interaction.user.id);

      if (!accounts.length) {
        await safeReply(
          interaction,
          'لا توجد حسابات مرتبطة بك.'
        );
        return;
      }

      const menu = new StringSelectMenuBuilder()
        .setCustomId('twitter_switch_select')
        .setPlaceholder('اختر الحساب')
        .addOptions(
          accounts.map(account => ({
            label: `@${account.username}`,
            description: account.displayName,
            value: account.id
          }))
        );

      await interaction.reply({
        content: 'اختر الحساب الذي تريد استخدامه:',
        components: [
          new ActionRowBuilder().addComponents(menu)
        ],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'twitter_switch_select'
    ) {
      const accountId = interaction.values[0];
      const account = getAccount(accountId);

      if (
        !account ||
        account.ownerId !== interaction.user.id
      ) {
        await safeReply(
          interaction,
          'هذا الحساب لا يتبع لك.'
        );
        return;
      }

      await setActiveAccount(
        interaction.user.id,
        accountId
      );

      await interaction.update({
        content: `تم التبديل إلى **@${account.username}**.`,
        components: []
      });

      return;
    }

    // =====================================
    // تويتر: تغيير كلمة المرور
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_password'
    ) {
      await interaction.showModal(
        twitterModal(
          'twitter_change_password',
          'تغيير كلمة المرور',
          [
            {
              id: 'old_password',
              label: 'كلمة المرور الحالية',
              max: 64
            },
            {
              id: 'new_password',
              label: 'كلمة المرور الجديدة',
              max: 64
            }
          ]
        )
      );

      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'twitter_change_password'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const oldPassword = interaction.fields
        .getTextInputValue('old_password');

      const newPassword = interaction.fields
        .getTextInputValue('new_password');

      if (!verifyPassword(oldPassword, active)) {
        await safeReply(
          interaction,
          'كلمة المرور الحالية غير صحيحة.'
        );
        return;
      }

      if (newPassword.length < 6) {
        await safeReply(
          interaction,
          'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف.'
        );
        return;
      }

      const secured = hashPassword(newPassword);

      active.salt = secured.salt;
      active.passwordHash = secured.hash;

      await saveTwitter();

      await safeReply(
        interaction,
        'تم تغيير كلمة المرور بنجاح.'
      );

      return;
    }

    // =====================================
    // تويتر: حذف الحساب
    // =====================================

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'سجل دخولك أولاً.'
        );
        return;
      }

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('twitter_delete_confirm')
          .setLabel('نعم، احذف الحساب')
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId('twitter_delete_cancel')
          .setLabel('إلغاء')
          .setStyle(ButtonStyle.Secondary)
      );

      await interaction.reply({
        content: `هل أنت متأكد من حذف الحساب **@${active.username}**؟`,
        components: [row],
        ephemeral: true
      });

      return;
    }

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete_cancel'
    ) {
      await interaction.update({
        content: 'تم إلغاء حذف الحساب.',
        components: []
      });

      return;
    }

    if (
      interaction.isButton() &&
      interaction.customId === 'twitter_delete_confirm'
    ) {
      const active = getActiveAccount(interaction.user.id);

      if (!active) {
        await safeReply(
          interaction,
          'لم يتم العثور على حساب نشط.'
        );
        return;
      }

      const id = active.id;

      twitterData.accounts = twitterData.accounts.filter(
        account => account.id !== id
      );

      twitterData.tweets = twitterData.tweets.filter(
        tweet => tweet.accountId !== id
      );

      twitterData.follows = twitterData.follows.filter(
        follow =>
          follow.follower !== id &&
          follow.following !== id
      );

      twitterData.notifications = twitterData.notifications.filter(
        notification => notification.accountId !== id
      );

      await saveTwitter();

      await interaction.update({
        content: 'تم حذف حسابك وجميع تغريداته.',
        components: []
      });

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
  console.error(
    'خطأ: لم يتم العثور على TOKEN في متغيرات Railway.'
  );

  process.exit(1);
}

client.login(process.env.TOKEN).catch(error => {
  console.error('فشل تسجيل دخول البوت:', error);
});
