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
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.Reaction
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

const getFlight = db.prepare(`
  SELECT * FROM flights WHERE id = ?
`);

const passengers = db.prepare(`
  SELECT user_id FROM passengers WHERE flight_id = ?
`);

const addPassenger = db.prepare(`
  INSERT OR IGNORE INTO passengers (flight_id, user_id)
  VALUES (?, ?)
`);

const removePassenger = db.prepare(`
  DELETE FROM passengers
  WHERE flight_id = ? AND user_id = ?
`);


const activeMilitaryApplications = new Set();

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
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#D6AD55')
            .setTitle('LAND KING | تسجيل الدخول')
            .setDescription('❌ أنت مسجل دخول بالفعل.')
            .setTimestamp()
        ]
      });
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
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#D6AD55')
            .setTitle('LAND KING | تسجيل الخروج')
            .setDescription('❌ أنت غير مسجل دخول حالياً.')
            .setTimestamp()
        ]
      });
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
    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | إغلاق الرحلة')
          .setDescription('❌ لا توجد رحلة مفتوحة حالياً.')
          .setTimestamp()
      ]
    });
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
    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | تفعيل عضو')
          .setDescription('❌ الاستخدام الصحيح:\n`-تفعيل @العضو الاسم الجديد`')
          .setTimestamp()
      ]
    });
  }
if (!message.guild.members.me.permissions.has('ManageNicknames')) {
  return message.reply({
    embeds: [
      new EmbedBuilder()
        .setTitle('LAND KING | نقص الصلاحيات')
        .setDescription('❌ البوت لا يملك صلاحية إدارة الأسماء.')
        .setTimestamp()
    ]
  });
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

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | تعذر التفعيل')
          .setDescription('❌ لم أستطع تغيير اسم العضو. تأكد من صلاحيات البوت وترتيب الرتب.')
          .setTimestamp()
      ]
    });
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


// ================================
// LAND KING | أزرار التكتات
// ================================

function ticketPanel(title, description) {
  return new EmbedBuilder()
    .setColor('#D6AD55')
    .setTitle(`LAND KING | ${title}`)
    .setDescription(description)
    .setTimestamp();
}

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;
  if (!interaction.customId.startsWith('ticket_')) return;

  try {
    const guild = interaction.guild;

    if (!guild) {
      return interaction.reply({
        embeds: [ticketPanel('نظام التكتات', '❌ هذا الزر يعمل داخل السيرفر فقط.')],
        ephemeral: true
      });
    }

    // فتح تكت جديد
    if (ticketTypes[interaction.customId.replace('ticket_', '')]) {
      const type = interaction.customId.replace('ticket_', '');

      const existing = guild.channels.cache.find(channel =>
        channel.type === 0 &&
        channel.topic?.includes(`LAND_KING_TICKET|owner=${interaction.user.id}`) &&
        channel.topic?.includes('status=open')
      );

      if (existing) {
        return interaction.reply({
          embeds: [ticketPanel('نظام التكتات', `❌ لديك تكت مفتوح بالفعل:\n${existing}`)],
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

      const ticketEmbed = ticketPanel(
        'تكت جديد',
        `مرحباً ${interaction.user}\n\n📌 نوع التكت: **${ticketTypes[type]}**\n\nيرجى كتابة طلبك هنا.`
      );

      const controls = new ActionRowBuilder().addComponents(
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
        embeds: [ticketPanel('تم فتح التكت', `✅ تم فتح تكتك بنجاح:\n${channel}`)],
        ephemeral: true
      });
    }

    const channel = interaction.channel;

    if (!channel || !channel.topic?.startsWith('LAND_KING_TICKET|')) {
      return interaction.reply({
        embeds: [ticketPanel('نظام التكتات', '❌ هذه القناة ليست تكت تابعاً للبوت.')],
        ephemeral: true
      });
    }

    const ownerId = getTicketOwner(channel);

    // التكت خاص بصاحبه فقط
    if (interaction.user.id !== ownerId) {
      return interaction.reply({
        embeds: [ticketPanel('نظام التكتات', '❌ هذا التكت خاص بصاحبه.')],
        ephemeral: true
      });
    }

    // إغلاق التكت
    if (interaction.customId === 'ticket_close') {
      if (getTicketStatus(channel) === 'closed') {
        return interaction.reply({
          embeds: [ticketPanel('إغلاق التكت', '❌ التكت مغلق بالفعل.')],
          ephemeral: true
        });
      }

      await updateTicketTopic(channel, 'status', 'closed');

      await channel.permissionOverwrites.edit(ownerId, {
        SendMessages: false
      });

      const deleteRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_delete')
          .setLabel('حذف التكت')
          .setStyle(ButtonStyle.Danger)
      );

      return interaction.reply({
        embeds: [ticketPanel('إغلاق التكت', '🔒 تم إغلاق التكت بنجاح.')],
        components: [deleteRow]
      });
    }

    // حذف التكت
    if (interaction.customId === 'ticket_delete') {
      if (getTicketStatus(channel) !== 'closed') {
        return interaction.reply({
          embeds: [ticketPanel('حذف التكت', '❌ أغلق التكت أولاً.')],
          ephemeral: true
        });
      }

      await interaction.reply({
        embeds: [ticketPanel('حذف التكت', '🗑️ سيتم حذف التكت خلال لحظات.')]
      });

      return setTimeout(() => {
        channel.delete().catch(console.error);
      }, 3000);
    }

  } catch (error) {
    console.error('Ticket Error:', error);

    const errorPanel = ticketPanel(
      'حدث خطأ',
      '❌ حدث خطأ أثناء تنفيذ العملية.'
    );

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        embeds: [errorPanel],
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
  return message.reply({
    embeds: [
      new EmbedBuilder()
        .setColor('#D6AD55')
        .setTitle('LAND KING | نظام التقديمات')
        .setDescription('❌ لديك تقديم قيد التنفيذ بالفعل.')
        .setTimestamp()
    ]
  });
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

    await dm.send({
  embeds: [
    new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('LAND KING | تم استلام التقديم')
      .setDescription('✅ تم إرسال تقديمك بنجاح. بالتوفيق!')
      .setTimestamp()
  ]
});

  } catch (error) {
    console.error('Application Error:', error);

    await message.author.send({
  embeds: [
    new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('LAND KING | تعذر إكمال التقديم')
      .setDescription('❌ تعذر إكمال التقديم. تأكد من أن الرسائل الخاصة مفتوحة.')
      .setTimestamp()
  ]
}).catch(() => {});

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
 await message.reply({
  embeds: [
    new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('LAND KING | إنشاء رحلة')
      .setDescription('✈️ بدأ إنشاء الرحلة!\nأجب عن الأسئلة التالية بالترتيب.')
      .setTimestamp()
  ]
});

    for (const question of questions) {
      await message.channel.send({
  embeds: [
    new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('LAND KING | بيانات الرحلة')
      .setDescription(question)
      .setTimestamp()
  ]
});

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
  return message.channel.send({
    embeds: [
      new EmbedBuilder()
        .setColor('#D6AD55')
        .setTitle('LAND KING | خطأ في الرحلة')
        .setDescription('❌ منشن الهوست والمساعد غير صحيح.')
        .setTimestamp()
    ]
  });
}

if (!Number.isInteger(seats) || seats < 1 || seats > 99) {
  return message.channel.send({
    embeds: [
      new EmbedBuilder()
        .setColor('#D6AD55')
        .setTitle('LAND KING | خطأ في الرحلة')
        .setDescription('❌ عدد المقاعد يجب أن يكون من 1 إلى 99.')
        .setTimestamp()
    ]
  });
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

    await message.channel.send({
  embeds: [
    new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('LAND KING | إنشاء الرحلات')
      .setDescription(
        `✅ تم إنشاء الرحلة بنجاح!\n✈️ رقم الرحلة: \`${flightId}\``
      )
      .setTimestamp()
  ]
});

  } catch (error) {
    console.error('Flight Creation Error:', error);

    if (error?.message?.includes('time')) {
  return message.channel.send({
    embeds: [
      new EmbedBuilder()
        .setColor('#D6AD55')
        .setTitle('LAND KING | انتهاء الوقت')
        .setDescription('⌛ انتهى الوقت المحدد للإجابة، أعد أمر `-رحله`.')
        .setTimestamp()
    ]
  });
}

return message.channel.send({
  embeds: [
    new EmbedBuilder()
      .setColor('#D6AD55')
      .setTitle('LAND KING | خطأ')
      .setDescription('❌ حدث خطأ أثناء إنشاء الرحلة.')
      .setTimestamp()
  ]
});
  }
});
// ================================
// LAND KING | حجز المقاعد بالإيموجي
// ================================

client.on(Events.MessageReactionAdd, async (reaction, user) => {
  try {
    if (user.bot) return;

    if (reaction.partial) await reaction.fetch();
    if (reaction.message.partial) await reaction.message.fetch();

    const message = reaction.message;

    if (!message.guild) return;

    const flight = db.prepare(`
      SELECT * FROM flights WHERE message_id = ?
    `).get(message.id);

    if (!flight) return;

    const emoji = reaction.emoji.id
      ? `<:${reaction.emoji.name}:${reaction.emoji.id}>`
      : reaction.emoji.name;

    if (emoji !== '<:BlackCity1:1570982514460205229>') {
      return reaction.users.remove(user.id).catch(() => {});
    }

    if (flight.closed) {
      await reaction.users.remove(user.id).catch(() => {});
      return;
    }

    const alreadyBooked = db.prepare(`
      SELECT 1 FROM passengers
      WHERE flight_id = ? AND user_id = ?
    `).get(flight.id, user.id);

    if (alreadyBooked) return;

    const count = passengers.all(flight.id).length;

    if (count >= flight.seats) {
      await reaction.users.remove(user.id).catch(() => {});

      return user.send({
        embeds: [
          new EmbedBuilder()
            .setColor('#D6AD55')
            .setTitle('LAND KING | حجز الرحلات')
            .setDescription('❌ عذراً، اكتملت مقاعد هذه الرحلة.')
        ]
      }).catch(() => {});
    }

    addPassenger.run(flight.id, user.id);

    await user.send({
      embeds: [
        new EmbedBuilder()
          .setColor('#D6AD55')
          .setTitle('LAND KING | تأكيد الحجز')
          .setDescription(`✅ تم حجز مقعدك بنجاح في الرحلة رقم **${flight.id}**.`)
          .setTimestamp()
      ]
    }).catch(() => {});

  } catch (error) {
    console.error('Flight Reaction Error:', error);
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
