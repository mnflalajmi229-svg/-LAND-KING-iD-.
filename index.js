require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  Events,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Partials
} = require('discord.js');

const crypto = require('node:crypto');
const db = require('./db');

const { setMaxListeners } = require('node:events');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ],
  partials: [
    Partials.Channel
  ]
});

setMaxListeners(20, client);

// =================================
// LAND KING | FLIGHTS
// =================================

const insertFlight = db.prepare(`
INSERT INTO flights
(id,channel_id,captain_id,captain_psn,copilot_id,copilot_psn,flight_time,boarding_time,takeoff_time,seats)
VALUES (@id,@channel_id,@captain_id,@captain_psn,@copilot_id,@copilot_psn,@flight_time,@boarding_time,@takeoff_time,@seats)
`);

const getFlight = db.prepare('SELECT * FROM flights WHERE id=?');
const passengers = db.prepare('SELECT user_id FROM passengers WHERE flight_id=?');
const addPassenger = db.prepare('INSERT OR IGNORE INTO passengers(flight_id,user_id) VALUES (?,?)');
const removePassenger = db.prepare('DELETE FROM passengers WHERE flight_id=? AND user_id=?');

// =================================
// LAND KING | APPLICATION QUESTIONS
// =================================

const militaryQuestions = [
  'ما اسمك الثلاثي؟',
  'كم عمرك الحقيقي؟',
  'ما هي خبراتك العسكرية؟',
  'ما هو القطاع المطلوب؟',
  'هل أنت مستعد تمامًا للالتزام بكافة لوائح رئاسة أمن لاند كنق؟'
];

const crimeQuestions = [
  'ما اسمك الثلاثي؟',
  'كم عمرك الحقيقي؟',
  'ما هي خبراتك الإجرامية؟',
  'ما هي العصابة المطلوبة؟',
  'هل أنت مستعد تماماً للالتزام بكافة قوانين العصابة؟'
];

const justiceQuestions = [
  'ما اسمك الثلاثي؟',
  'كم عمرك الحقيقي؟',
  'ما هي خبراتك القانونية؟',
  'ما هو التخصص المطلوب؟',
  'هل أنت مستعد تماماً للالتزام بكافة قوانين وزارة العدل؟'
];

const mediaQuestions = [
  'ما اسمك الثلاثي؟',
  'كم عمرك الحقيقي؟',
  'ما هي خبراتك الإعلامية؟',
  'هل أنت مستعد للالتزام بجميع قوانين وأنظمة وزارة الإعلام؟'
];

const activeCrimeApplications = new Set();
const activeJusticeApplications = new Set();
const activeMediaApplications = new Set();
const activeTakeoffSessions = new Set();

client.once(Events.ClientReady, c => {
  console.log(`LAND KING BOT جاهز: ${c.user.tag}`);
});

// =================================
// LAND KING | SLASH COMMANDS & FLIGHT BUTTONS
// =================================

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isChatInputCommand()) {
      const cmd = interaction.commandName;

      if (cmd === 'flight-create') {
        const id = crypto.randomBytes(3).toString('hex').toUpperCase();

        const captain = interaction.options.getUser('captain');
        const copilot = interaction.options.getUser('copilot');

        const data = {
          id,
          channel_id: interaction.channelId,
          captain_id: captain.id,
          captain_psn: interaction.options.getString('captain_psn'),
          copilot_id: copilot.id,
          copilot_psn: interaction.options.getString('copilot_psn'),
          flight_time: interaction.options.getString('flight_time'),
          boarding_time: interaction.options.getString('boarding_time'),
          takeoff_time: interaction.options.getString('takeoff_time'),
          seats: interaction.options.getInteger('seats')
        };

        insertFlight.run(data);

        const embed = new EmbedBuilder()
          .setColor(0xD4AF37)
          .setTitle('✈️ إعلان رسمي لانطلاق رحلة إلى دولة LAND KING')
          .setDescription(
            `**رقم الرحلة:** ${id}\n\n` +
            `**كابتن الطائرة:** <@${captain.id}>\n` +
            `**معرّف السوني:** ${data.captain_psn}\n\n` +
            `**مساعد كابتن الطائرة:** <@${copilot.id}>\n` +
            `**معرّف السوني:** ${data.copilot_psn}\n\n` +
            `**موعد الرحلة:** ${data.flight_time}\n` +
            `**موعد صعود الطائرة (التجوين):** ${data.boarding_time}\n` +
            `**موعد بدء الرحلة (الإقلاع):** ${data.takeoff_time}\n\n` +
            `**تنويهات:**\n` +
            `• يمنع إزعاج الكابتن أثناء الرحلة.\n` +
            `• يرجى ضبط الحالة على متصل لتلقي الدعوة.\n` +
            `• يمنع استخدام المايك داخل الطائرة حفاظًا على النظام.\n` +
            `• يرجى مراجعة قسم طريقة الركوب.\n\n` +
            `نتمنى لكم رحلة هادئة وآمنة في سماء لاند كنق.`
          )
          .setFooter({ text: 'LAND KING AIRLINES' });

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(`flight_join:${id}`)
            .setLabel('حجز مقعد')
            .setStyle(ButtonStyle.Success),

          new ButtonBuilder()
            .setCustomId(`flight_leave:${id}`)
            .setLabel('إلغاء الحجز')
            .setStyle(ButtonStyle.Secondary),

          new ButtonBuilder()
            .setCustomId(`flight_list:${id}`)
            .setLabel('قائمة الركاب')
            .setStyle(ButtonStyle.Primary)
        );

        await interaction.reply({
          embeds: [embed],
          components: [row]
        });

        const msg = await interaction.fetchReply();

        db.prepare('UPDATE flights SET message_id=? WHERE id=?')
          .run(msg.id, id);

      } else if (cmd === 'flight-close') {
        const id = interaction.options.getString('flight_id').toUpperCase();
        const f = getFlight.get(id);

        if (!f) {
          return interaction.reply({
            content: 'لم يتم العثور على الرحلة.',
            ephemeral: true
          });
        }

        db.prepare('UPDATE flights SET closed=1 WHERE id=?').run(id);

        return interaction.reply({
          content: `تم إغلاق حجوزات الرحلة ${id}.`,
          ephemeral: true
        });

      } else if (cmd === 'points') {
        const user = interaction.options.getUser('member') || interaction.user;

        const row = db.prepare(
          'SELECT points FROM points WHERE user_id=?'
        ).get(user.id);

        return interaction.reply({
          content: `نقاط <@${user.id}>: **${row?.points || 0}** نقطة.`,
          ephemeral: true
        });

      } else if (cmd === 'points-add') {
        const user = interaction.options.getUser('member');
        const amount = interaction.options.getInteger('amount');

        db.prepare(`
          INSERT INTO points(user_id,points) VALUES (?,?)
          ON CONFLICT(user_id) DO UPDATE SET points=points+excluded.points
        `).run(user.id, amount);

        return interaction.reply({
          content: `تمت إضافة ${amount} نقطة إلى <@${user.id}>.`,
          ephemeral: true
        });
      }
    }

    if (interaction.isButton()) {
      if (interaction.customId.startsWith('ticket_')) return;

      const [action, id] = interaction.customId.split(':');
      const f = getFlight.get(id);

      if (!f) {
        return interaction.reply({
          content: 'هذه الرحلة غير موجودة.',
          ephemeral: true
        });
      }

      if (action === 'flight_list') {
        const list = passengers.all(id);

        const names = list.length
          ? list.map(p => `<@${p.user_id}>`).join('\n')
          : 'لا يوجد ركاب مسجلون حتى الآن.';

        return interaction.reply({
          content: `**ركاب الرحلة ${id} (${list.length}):**\n${names}`,
          ephemeral: true
        });
      }

      if (f.closed) {
        return interaction.reply({
          content: 'الحجز مغلق لهذه الرحلة.',
          ephemeral: true
        });
      }

      if (action === 'flight_join') {
        const count = passengers.all(id).length;
        const seats = f.seats;

        if (count >= seats) {
          return interaction.reply({
            content: 'اكتملت المقاعد.',
            ephemeral: true
          });
        }

        const result = addPassenger.run(id, interaction.user.id);

        return interaction.reply({
          content: result.changes
            ? 'تم حجز مقعدك بنجاح.'
            : 'أنت حاجز مسبقًا.',
          ephemeral: true
        });
      }

      if (action === 'flight_leave') {
        const result = removePassenger.run(id, interaction.user.id);

        return interaction.reply({
          content: result.changes
            ? 'تم إلغاء حجزك.'
            : 'ليس لديك حجز في هذه الرحلة.',
          ephemeral: true
        });
      }
    }

  } catch (e) {
    console.error(e);

    const msg = {
      content: 'صار خطأ أثناء تنفيذ الأمر. راجع سجل البوت.',
      ephemeral: true
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(msg).catch(() => {});
    } else {
      await interaction.reply(msg).catch(() => {});
    }
  }
});

// ================================
// LAND KING | تسجيل الدخول والخروج
// ================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  const userId = message.author.id;
  const command = message.content.trim();

  if (command === '-تسجيل-دخول') {
    const duty = db.prepare(`
      SELECT * FROM police_duty WHERE user_id = ?
    `).get(userId);

    if (duty?.logged_in === 1) {
      return message.reply('❌ أنت مسجل دخول بالفعل.');
    }

    db.prepare(`
      INSERT INTO police_duty (user_id, logged_in, login_at, logout_at)
      VALUES (?, 1, CURRENT_TIMESTAMP, NULL)
      ON CONFLICT(user_id) DO UPDATE SET
      logged_in = 1,
      login_at = CURRENT_TIMESTAMP,
      logout_at = NULL
    `).run(userId);

    db.prepare(`
      INSERT INTO points (user_id, points)
      VALUES (?, 3)
      ON CONFLICT(user_id)
      DO UPDATE SET points = points + 3
    `).run(userId);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | تسجيل الدخول')
          .setDescription(`✅ تم تسجيل دخولك بنجاح.\n👤 العضو: ${message.author}\n⭐ النقاط المضافة: 3`)
          .setTimestamp()
      ]
    });
  }

  if (command === '-تسجيل-خروج') {
    const duty = db.prepare(`
      SELECT * FROM police_duty WHERE user_id = ?
    `).get(userId);

    if (!duty || duty.logged_in !== 1) {
      return message.reply('❌ أنت غير مسجل دخول حالياً.');
    }

    db.prepare(`
      UPDATE police_duty
      SET logged_in = 0, logout_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `).run(userId);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | تسجيل الخروج')
          .setDescription(`✅ تم تسجيل خروجك بنجاح.\n👤 العضو: ${message.author}`)
          .setTimestamp()
      ]
    });
  }
});


// ================================
// LAND KING | نظام النقاط المنفصل
// ================================

function pointsPanel(title, description) {
  return new EmbedBuilder()
    .setColor('#D6AD55')
    .setTitle(`LAND KING | ${title}`)
    .setDescription(description)
    .setTimestamp();
}

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  const args = message.content.trim().split(/\s+/);
  const command = args[0];
  const target = message.mentions.users.first();
  const amount = Number(args[1]);

  // كشف النقاط العسكرية
  if (command === '-كشف-نقاط') {
    if (!target) {
      return message.reply({
        embeds: [pointsPanel('كشف النقاط العسكرية', '❌ منشن العضو المطلوب.')]
      });
    }

    const result = db.prepare(`
      SELECT points FROM points WHERE user_id = ?
    `).get(target.id);

    return message.reply({
      embeds: [
        pointsPanel(
          'كشف النقاط العسكرية',
          `👤 العضو: ${target}\n⭐ النقاط العسكرية: **${result?.points ?? 0}**`
        )
      ]
    });
  }

  // إضافة نقاط عسكرية
  if (command === '-اضافة-نقاط') {
    if (!target || !Number.isInteger(amount) || amount <= 0) {
      return message.reply({
        embeds: [pointsPanel('إضافة نقاط عسكرية', '❌ الاستخدام الصحيح:\n`-اضافة-نقاط @العضو العدد`')]
      });
    }

    db.prepare(`
      INSERT INTO points (user_id, points)
      VALUES (?, ?)
      ON CONFLICT(user_id)
      DO UPDATE SET points = points + excluded.points
    `).run(target.id, amount);

    return message.reply({
      embeds: [
        pointsPanel(
          'إضافة نقاط عسكرية',
          `✅ تمت إضافة **${amount}** نقطة عسكرية إلى ${target}.`
        )
      ]
    });
  }

  // إزالة نقاط عسكرية
  if (command === '-ازالة-نقاط') {
    if (!target || !Number.isInteger(amount) || amount <= 0) {
      return message.reply({
        embeds: [pointsPanel('إزالة نقاط عسكرية', '❌ الاستخدام الصحيح:\n`-ازالة-نقاط @العضو العدد`')]
      });
    }

    db.prepare(`
      UPDATE points
      SET points = MAX(0, points - ?)
      WHERE user_id = ?
    `).run(amount, target.id);

    return message.reply({
      embeds: [
        pointsPanel(
          'إزالة نقاط عسكرية',
          `✅ تمت إزالة **${amount}** نقطة عسكرية من ${target}.`
        )
      ]
    });
  }

  // كشف النقاط الإدارية
  if (command === '-كشف-نقاط-اداري') {
    if (!target) {
      return message.reply({
        embeds: [pointsPanel('كشف النقاط الإدارية', '❌ منشن العضو المطلوب.')]
      });
    }

    const result = db.prepare(`
      SELECT points FROM admin_points WHERE user_id = ?
    `).get(target.id);

    return message.reply({
      embeds: [
        pointsPanel(
          'كشف النقاط الإدارية',
          `👤 العضو: ${target}\n⭐ النقاط الإدارية: **${result?.points ?? 0}**`
        )
      ]
    });
  }

  // إضافة نقاط إدارية
  if (command === '-اضافة-نقاط-اداري') {
    if (!target || !Number.isInteger(amount) || amount <= 0) {
      return message.reply({
        embeds: [pointsPanel('إضافة نقاط إدارية', '❌ الاستخدام الصحيح:\n`-اضافة-نقاط-اداري @العضو العدد`')]
      });
    }

    db.prepare(`
      INSERT INTO admin_points (user_id, points)
      VALUES (?, ?)
      ON CONFLICT(user_id)
      DO UPDATE SET points = points + excluded.points
    `).run(target.id, amount);

    return message.reply({
      embeds: [
        pointsPanel(
          'إضافة نقاط إدارية',
          `✅ تمت إضافة **${amount}** نقطة إدارية إلى ${target}.`
        )
      ]
    });
  }
});
// ================================
// LAND KING | إغلاق الرحلة
// ================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;
  if (message.content.trim() !== '-اغلاق-رحله') return;

  const flight = db.prepare(`
    SELECT * FROM flights
    WHERE closed = 0
    ORDER BY created_at DESC
    LIMIT 1
  `).get();

  if (!flight) {
    return message.reply('❌ لا توجد رحلة مفتوحة حالياً.');
  }

  db.prepare(`
    UPDATE flights SET closed = 1 WHERE id = ?
  `).run(flight.id);

  return message.reply({
    embeds: [
      new EmbedBuilder()
        .setColor('#D6AD55')
        .setTitle('LAND KING | إغلاق الرحلة')
        .setDescription('✅ تم إغلاق الرحلة بنجاح.')
        .setTimestamp()
    ]
  });
});


// ================================
// LAND KING | النقاط العسكرية
// ================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  const args = message.content.trim().split(/\s+/);
  const command = args[0];
  const target = message.mentions.users.first();

  if (command === '-كشف-نقاط') {
    if (!target) return;

    const result = db.prepare(`
      SELECT points FROM points
      WHERE guild_id = ? AND user_id = ?
    `).get(message.guild.id, target.id);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | كشف النقاط العسكرية')
          .addFields(
            { name: 'العضو', value: `${target}`, inline: true },
            { name: 'النقاط العسكرية', value: `${result?.points ?? 0}`, inline: true }
          )
          .setTimestamp()
      ]
    });
  }

  if (command === '-اضافة-نقاط') {
    const amount = Number(args[1]);

    if (!target || !Number.isInteger(amount) || amount <= 0) return;

    db.prepare(`
      INSERT INTO points (guild_id, user_id, points)
      VALUES (?, ?, ?)
      ON CONFLICT(guild_id, user_id)
      DO UPDATE SET points = points + excluded.points
    `).run(message.guild.id, target.id, amount);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | إضافة نقاط عسكرية')
          .setDescription(`✅ تمت إضافة **${amount}** نقطة عسكرية إلى ${target}.`)
          .setTimestamp()
      ]
    });
  }

  if (command === '-ازالة-نقاط') {
    const amount = Number(args[1]);

    if (!target || !Number.isInteger(amount) || amount <= 0) {
      return message.reply('❌ الاستخدام الصحيح:\n`-ازالة-نقاط @العضو العدد`');
    }

    db.prepare(`
      UPDATE points
      SET points = MAX(0, points - ?)
      WHERE guild_id = ? AND user_id = ?
    `).run(amount, message.guild.id, target.id);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | إزالة نقاط عسكرية')
          .setDescription(`✅ تمت إزالة **${amount}** نقطة عسكرية من ${target}.`)
          .setTimestamp()
      ]
    });
  }
});

// ================================
// LAND KING | عرض النقاط
// ================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  const args = message.content.trim().split(/\s+/);
  const command = args[0];

  if (command === '-نقاطي') {
    const military = db.prepare(`
      SELECT points FROM points WHERE user_id = ?
    `).get(message.author.id);

    const admin = db.prepare(`
      SELECT points FROM admin_points WHERE user_id = ?
    `).get(message.author.id);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | نقاطي')
          .setDescription(`👤 العضو: ${message.author}`)
          .addFields(
            {
              name: '⭐ النقاط العسكرية',
              value: `${military?.points ?? 0}`,
              inline: true
            },
            {
              name: '🏅 النقاط الإدارية',
              value: `${admin?.points ?? 0}`,
              inline: true
            }
          )
          .setTimestamp()
      ]
    });
  }

  if (command === '-نقاط') {
    const target = message.mentions.users.first();

    if (!target) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#D6AD55')
            .setTitle('LAND KING | نقاط العضو')
            .setDescription('❌ منشن العضو الذي تريد عرض نقاطه.')
        ]
      });
    }

    const military = db.prepare(`
      SELECT points FROM points WHERE user_id = ?
    `).get(target.id);

    const admin = db.prepare(`
      SELECT points FROM admin_points WHERE user_id = ?
    `).get(target.id);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | نقاط العضو')
          .setDescription(`👤 العضو: ${target}`)
          .addFields(
            {
              name: '⭐ النقاط العسكرية',
              value: `${military?.points ?? 0}`,
              inline: true
            },
            {
              name: '🏅 النقاط الإدارية',
              value: `${admin?.points ?? 0}`,
              inline: true
            }
          )
          .setTimestamp()
      ]
    });
  }
});


// ================================
// LAND KING | تفعيل العضو
// ================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  const args = message.content.trim().split(/\s+/);

  if (args[0] !== '-تفعيل') return;

  const target = message.mentions.members.first();
  const newName = args.slice(2).join(' ');

  if (!target || !newName) {
    return message.reply(
      '❌ الاستخدام الصحيح:\n`-تفعيل @العضو الاسم الجديد`'
    );
  }

  try {
    await target.setNickname(newName);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | تفعيل عضو')
          .setDescription(
            `✅ تم تفعيل العضو وتغيير اسمه بنجاح.\n\n👤 العضو: ${target}\n📝 الاسم الجديد: **${newName}**`
          )
          .setTimestamp()
      ]
    });
  } catch (error) {
    console.error(error);
    return message.reply('❌ لم أستطع تغيير اسم العضو. تأكد من صلاحيات البوت.');
  }
});


// ================================
// LAND KING | لوحة تكت القيادة
// ================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;
  if (message.content.trim() !== '-لوحة-تكت-قيادة') return;

  const embed = new EmbedBuilder()
    .setColor('#D6AD55')
    .setTitle('LAND KING | تكت القيادة')
    .setDescription('اضغط الزر أدناه لفتح تكت القيادة.');

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket_leadership')
      .setLabel('تكت القيادة')
      .setStyle(ButtonStyle.Primary)
  );

  return message.channel.send({
    embeds: [embed],
    components: [row]
  });
});

// ================================
// LAND KING | نظام التكتات
// ================================

const ticketTypes = {
  complaint: 'شكوى',
  help: 'مساعدة',
  leadership: 'القيادة'
};

function getTicketOwner(channel) {
  const topic = channel.topic || '';
  const match = topic.match(/LAND_KING_TICKET\|owner=(\d+)/);
  return match ? match[1] : null;
}

function getTicketStatus(channel) {
  const topic = channel.topic || '';
  const match = topic.match(/status=(open|closed)/);
  return match ? match[1] : 'open';
}

function getTicketClaim(channel) {
  const topic = channel.topic || '';
  const match = topic.match(/claimed=(\d+|none)/);
  return match ? match[1] : 'none';
}

function updateTicketTopic(channel, key, value) {
  let topic = channel.topic || '';

  if (topic.includes(`${key}=`)) {
    topic = topic.replace(
      new RegExp(`${key}=[^|]*`),
      `${key}=${value}`
    );
  } else {
    topic += `|${key}=${value}`;
  }

  return channel.setTopic(topic);
}


// لوحة التكتات

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;
  if (message.content.trim() !== '-لوحة-التكتات') return;

  const embed = new EmbedBuilder()
    .setColor('#D6AD55')
    .setTitle('LAND KING | الدعم الفني')
    .setDescription(
      'اختر نوع التكت المناسب لك من الأزرار بالأسفل.\n\n' +
      '📩 **شكوى:** لتقديم شكوى.\n' +
      '🛠️ **مساعدة:** لطلب المساعدة.\n' +
      '👑 **القيادة:** للتواصل مع القيادة.'
    );

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket_complaint')
      .setLabel('شكوى')
      .setEmoji('📩')
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId('ticket_help')
      .setLabel('مساعدة')
      .setEmoji('🛠️')
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId('ticket_leadership')
      .setLabel('القيادة')
      .setEmoji('👑')
      .setStyle(ButtonStyle.Secondary)
  );

  return message.channel.send({
    embeds: [embed],
    components: [row]
  });
});


// أزرار التكتات

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;
  if (!interaction.customId.startsWith('ticket_')) return;

  try {
    const guild = interaction.guild;

    if (!guild) {
      return interaction.reply({
        content: '❌ هذا الزر يعمل داخل السيرفر فقط.',
        ephemeral: true
      });
    }

    // فتح تكت جديد

    if (ticketTypes[interaction.customId.replace('ticket_', '')]) {
      const type = interaction.customId.replace('ticket_', '');

      const existing = guild.channels.cache.find(channel =>
        channel.type === 0 &&
        channel.topic?.includes(`LAND_KING_TICKET|owner=${interaction.user.id}`)
      );

      if (existing) {
        return interaction.reply({
          content: `❌ لديك تكت مفتوح بالفعل: ${existing}`,
          ephemeral: true
        });
      }

      const channel = await guild.channels.create({
        name: `ticket-${interaction.user.username}`
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '-')
          .slice(0, 90),
        type: 0,
        topic: `LAND_KING_TICKET|owner=${interaction.user.id}|type=${type}|status=open|claimed=none`,
        permissionOverwrites: [
          {
            id: guild.id,
            deny: ['ViewChannel']
          },
          {
            id: interaction.user.id,
            allow: [
              'ViewChannel',
              'SendMessages',
              'ReadMessageHistory',
              'AttachFiles'
            ]
          },
          {
            id: client.user.id,
            allow: [
              'ViewChannel',
              'SendMessages',
              'ReadMessageHistory',
              'ManageChannels',
              'ManageMessages'
            ]
          }
        ]
      });

      const ticketEmbed = new EmbedBuilder()
        .setColor('#D6AD55')
        .setTitle('LAND KING | تكت جديد')
        .setDescription(
          `مرحباً ${interaction.user}\n\n` +
          `📌 نوع التكت: **${ticketTypes[type]}**\n` +
          'يرجى كتابة طلبك وانتظار الرد.'
        )
        .setTimestamp();

      const controls = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_claim')
          .setLabel('استلام التكت')
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId('ticket_release')
          .setLabel('ترك الاستلام')
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId('ticket_close')
          .setLabel('إغلاق التكت')
          .setStyle(ButtonStyle.Danger)
      );

      await channel.send({
        content: `${interaction.user}`,
        embeds: [ticketEmbed],
        components: [controls]
      });

      return interaction.reply({
        content: `✅ تم فتح تكتك: ${channel}`,
        ephemeral: true
      });
    }

    const channel = interaction.channel;

    if (!channel || !channel.topic?.startsWith('LAND_KING_TICKET|')) {
      return interaction.reply({
        await interaction.reply({
  embeds: [
    new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('LAND KING | نظام التكتات')
      .setDescription('❌ هذه القناة ليست تكت تابعاً للبوت.')
      .setTimestamp()
  ],
  ephemeral: true
});

    const ownerId = getTicketOwner(channel);

    // استلام التكت

    if (interaction.customId === 'ticket_claim') {
      if (getTicketStatus(channel) === 'closed') {
        return interaction.reply({
          content: '❌ هذا التكت مغلق.',
          ephemeral: true
        });
      }

      const claimed = getTicketClaim(channel);

      if (claimed !== 'none') {
        return interaction.reply({
          content: `❌ التكت مستلم بالفعل من <@${claimed}>.`,
          ephemeral: true
        });
      }

      await updateTicketTopic(channel, 'claimed', interaction.user.id);

      return interaction.reply({
        content: `✅ تم استلام التكت بواسطة ${interaction.user}.`
      });
    }

    // ترك استلام التكت

    if (interaction.customId === 'ticket_release') {
      const claimed = getTicketClaim(channel);

      if (claimed !== interaction.user.id) {
        return interaction.reply({
          content: '❌ أنت لست مستلم هذا التكت.',
          ephemeral: true
        });
      }

      await updateTicketTopic(channel, 'claimed', 'none');

      return interaction.reply({
        content: '✅ تم ترك استلام التكت.'
      });
    }

    // إغلاق التكت

    if (interaction.customId === 'ticket_close') {
      if (getTicketStatus(channel) === 'closed') {
        return interaction.reply({
          content: '❌ التكت مغلق بالفعل.',
          ephemeral: true
        });
      }

      await updateTicketTopic(channel, 'status', 'closed');

      await channel.permissionOverwrites.edit(ownerId, {
        SendMessages: false
      }).catch(() => {});

      const closedRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_delete')
          .setLabel('حذف التكت')
          .setStyle(ButtonStyle.Danger)
      );

      return interaction.reply({
        content: '🔒 تم إغلاق التكت.',
        components: [closedRow]
      });
    }

    // حذف التكت

    if (interaction.customId === 'ticket_delete') {
      await interaction.reply({
        content: '🗑️ سيتم حذف التكت خلال لحظات.'
      });

      return setTimeout(() => {
        channel.delete().catch(console.error);
      }, 3000);
    }

  } catch (error) {
    console.error('Ticket Error:', error);

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: '❌ حدث خطأ أثناء تنفيذ العملية.',
        ephemeral: true
      }).catch(() => {});
    }
  }
});

// ================================
// LAND KING | نظام التقديمات
// ================================

const applicationTypes = {
  '-امن': {
    title: 'التقديم على الأمن',
    questions: militaryQuestions,
    active: activeMilitaryApplications,
    type: 'الأمن'
  },
  '-اجرام': {
    title: 'التقديم على الإجرام',
    questions: crimeQuestions,
    active: activeCrimeApplications,
    type: 'الإجرام'
  },
  '-عدل': {
    title: 'التقديم على العدل',
    questions: justiceQuestions,
    active: activeJusticeApplications,
    type: 'العدل'
  },
  '-اعلامي': {
    title: 'التقديم على الإعلام',
    questions: mediaQuestions,
    active: activeMediaApplications,
    type: 'الإعلام'
  }
};

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;

  const config = applicationTypes[message.content.trim()];
  if (!config) return;

  if (config.active.has(message.author.id)) {
    return message.reply('❌ لديك تقديم قيد التنفيذ بالفعل.');
  }

  config.active.add(message.author.id);

  try {
    const dm = await message.author.createDM();

    await dm.send({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle(`LAND KING | ${config.title}`)
          .setDescription(
            'بدأ التقديم بنجاح.\n' +
            'أجب عن الأسئلة التالية بالترتيب.\n' +
            'لديك 5 دقائق للإجابة عن كل سؤال.'
          )
      ]
    });

    const answers = [];

    for (let i = 0; i < config.questions.length; i++) {
      await dm.send({
        embeds: [
          new EmbedBuilder()
            .setColor('#D6AD55')
            .setTitle(`السؤال ${i + 1}`)
            .setDescription(String(config.questions[i]))
        ]
      });

      const collected = await dm.awaitMessages({
        filter: msg => msg.author.id === message.author.id,
        max: 1,
        time: 300000,
        errors: ['time']
      });

      answers.push({
        name: `السؤال ${i + 1}`,
        value: collected.first().content.slice(0, 1024) || 'بدون إجابة'
      });
    }

    const applicationEmbed = new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle(`LAND KING | تقديم ${config.type}`)
      .setDescription(`المتقدم: ${message.author}`)
      .addFields(answers)
      .setTimestamp();

    await message.channel.send({
      embeds: [applicationEmbed]
    });

    await dm.send('✅ تم إرسال تقديمك بنجاح. بالتوفيق!');

  } catch (error) {
    console.error('Application Error:', error);

    await message.author.send(
      '❌ تعذر إكمال التقديم. تأكد من أن الرسائل الخاصة مفتوحة.'
    ).catch(() => {});

  } finally {
    config.active.delete(message.author.id);
  }
});


// ================================
// LAND KING | أمر الإقلاع
// ================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;
  if (message.content.trim() !== '-اقلاع') return;

  try {
    const embed = new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('LAND KING | إقلاع')
      .setDescription(
        '✈️ **تم الإعلان عن الإقلاع!**\n\n' +
        `👤 المسؤول: ${message.author}\n` +
        'يرجى من الجميع الاستعداد.'
      )
      .setTimestamp();

    return message.channel.send({
      content: '@everyone',
      embeds: [embed],
      allowedMentions: { parse: ['everyone'] }
    });

  } catch (error) {
    console.error(error);
    return message.reply('❌ حدث خطأ أثناء تنفيذ أمر الإقلاع.');
  }
});

// ================================
// LAND KING | إنشاء الرحلات
// ================================

client.on(Events.MessageCreate, async message => {
  if (message.author.bot || !message.guild) return;
  if (message.content.trim() !== '-رحله') return;

  const questions = [
    '🎮 أرسل آيدي الهوست:',
    '👤 منشن الهوست:',
    '🎮 أرسل آيدي المساعد:',
    '👤 منشن المساعد:',
    '🕒 أرسل وقت الرحلة:',
    '🛫 أرسل وقت التجوين:',
    '✈️ أرسل وقت الإقلاع:',
    '💺 أرسل عدد المقاعد (من 1 إلى 99):'
  ];

  const answers = [];

  try {
    await message.reply('✈️ **بدأ إنشاء الرحلة!** أجب عن الأسئلة التالية بالترتيب.');

    for (const question of questions) {
      await message.channel.send(question);

      const collected = await message.channel.awaitMessages({
        filter: msg => msg.author.id === message.author.id,
        max: 1,
        time: 120000,
        errors: ['time']
      });

      answers.push(collected.first().content.trim());
    }

    const [
      captainPsn,
      captainMention,
      copilotPsn,
      copilotMention,
      flightTime,
      boardingTime,
      takeoffTime,
      seatsText
    ] = answers;

    const captainId = captainMention.match(/\d{17,20}/)?.[0];
    const copilotId = copilotMention.match(/\d{17,20}/)?.[0];
    const seats = Number(seatsText);

    if (!captainId || !copilotId) {
      return message.channel.send('❌ منشن الهوست والمساعد غير صحيح.');
    }

    if (!Number.isInteger(seats) || seats < 1 || seats > 99) {
      return message.channel.send('❌ عدد المقاعد يجب أن يكون من 1 إلى 99.');
    }

    const flightId = crypto.randomBytes(3)
      .toString('hex')
      .toUpperCase();

    const embed = new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('<:BlackCity1:1570982514460205229> LAND KING | رحلة جديدة')
      .setDescription(
        `🆔 **رقم الرحلة:** \`${flightId}\`\n\n` +
        `🎮 **آيدي الهوست:** ${captainPsn}\n` +
        `👤 **الهوست:** <@${captainId}>\n\n` +
        `🎮 **آيدي المساعد:** ${copilotPsn}\n` +
        `👤 **المساعد:** <@${copilotId}>\n\n` +
        `🕒 **وقت الرحلة:** ${flightTime}\n` +
        `🛫 **وقت التجوين:** ${boardingTime}\n` +
        `✈️ **وقت الإقلاع:** ${takeoffTime}\n` +
        `💺 **عدد المقاعد:** ${seats}\n\n` +
        'اضغط على إيموجي الرحلة للمشاركة.'
      )
      .setTimestamp();

    const sent = await message.channel.send({
      content: '@everyone',
      embeds: [embed],
      allowedMentions: { parse: ['everyone'] }
    });

    await sent.react('<:BlackCity1:1570982514460205229>');

    db.prepare(`
  INSERT INTO flights (
    id,
    channel_id,
    message_id,
    captain_id,
    captain_psn,
    copilot_id,
    copilot_psn,
    flight_time,
    boarding_time,
    takeoff_time,
    seats,
    closed
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
`).run(
  flightId,
  sent.channel.id,
  sent.id,
  captainId,
  captainPsn,
  copilotId,
  copilotPsn,
  flightTime,
  boardingTime,
  takeoffTime,
  seats
);

    await message.channel.send(
      `✅ تم إنشاء الرحلة بنجاح. رقم الرحلة: \`${flightId}\``
    );

  } catch (error) {
    console.error('Flight Creation Error:', error);

    if (error?.message?.includes('time')) {
      return message.channel.send('⌛ انتهى الوقت المحدد للإجابة، أعد أمر `-رحله`.');
    }

    return message.channel.send('❌ حدث خطأ أثناء إنشاء الرحلة.');
  }
});

// ================================
// LAND KING | تشغيل البوت
// ================================

client.on(Events.Error, error => {
  console.error('LAND KING Client Error:', error);
});

process.on('unhandledRejection', error => {
  console.error('LAND KING Unhandled Rejection:', error);
});

client.login(process.env.DISCORD_TOKEN);
