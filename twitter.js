'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  StringSelectMenuBuilder
} = require('discord.js');

const TWITTER_CHANNEL_ID = '1583906504782647296';

const MEMBERSHIP_ROLES = [
  '1583610881558839356', // Platinum
  '1583611072902856907', // Gold
  '1583611289287270440', // Silver
  '1583611464139284672', // VIP
  '1583611779089440819'  // Boost
];

const MAX_NORMAL_ACCOUNTS = 2;
const MAX_TWEET_LENGTH = 280;
const MAX_BIO_LENGTH = 160;

function createTwitterSystem(client, dataDirectory) {
  const DATA_FILE = path.join(
    dataDirectory,
    'south-twitter-data.json'
  );

  let database = {
    accounts: [],
    sessions: {},
    tweets: []
  };

  let saveQueue = Promise.resolve();

  async function loadDatabase() {
    await fs.mkdir(dataDirectory, { recursive: true });

    try {
      const raw = await fs.readFile(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw);

      database = {
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        sessions: parsed.sessions && typeof parsed.sessions === 'object'
          ? parsed.sessions
          : {},
        tweets: Array.isArray(parsed.tweets) ? parsed.tweets : []
      };
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.error('Twitter database load error:', error);
      }

      await saveDatabase();
    }
  }

  function saveDatabase() {
    saveQueue = saveQueue.then(async () => {
      await fs.mkdir(dataDirectory, { recursive: true });

      const temporaryFile = `${DATA_FILE}.tmp`;

      await fs.writeFile(
        temporaryFile,
        JSON.stringify(database, null, 2),
        'utf8'
      );

      await fs.rename(temporaryFile, DATA_FILE);
    }).catch(error => {
      console.error('Twitter database save error:', error);
    });

    return saveQueue;
  }

  function normalizeUsername(username) {
    return String(username || '').trim().toLowerCase();
  }

  function validUsername(username) {
    return /^[a-zA-Z0-9-]{3,15}$/.test(username);
  }

  function findAccount(username) {
    const normalized = normalizeUsername(username);

    return database.accounts.find(
      account => account.username === normalized
    );
  }

  function getOwnedAccounts(discordId) {
    return database.accounts.filter(
      account => account.ownerId === discordId
    );
  }

  function getActiveAccount(discordId) {
    const username = database.sessions[discordId];

    if (!username) return null;

    const account = findAccount(username);

    if (!account || account.ownerId !== discordId) {
      delete database.sessions[discordId];
      return null;
    }

    return account;
  }

  async function canCreateUnlimitedAccounts(member) {
    return MEMBERSHIP_ROLES.some(roleId =>
      member.roles.cache.has(roleId)
    );
  }

  async function hashPassword(password, salt) {
    const passwordSalt = salt || crypto.randomBytes(16).toString('hex');

    const passwordHash = await new Promise((resolve, reject) => {
      crypto.scrypt(password, passwordSalt, 64, (error, key) => {
        if (error) reject(error);
        else resolve(key.toString('hex'));
      });
    });

    return {
      passwordSalt,
      passwordHash
    };
  }

  async function verifyPassword(password, account) {
    const result = await hashPassword(password, account.passwordSalt);

    const stored = Buffer.from(account.passwordHash, 'hex');
    const supplied = Buffer.from(result.passwordHash, 'hex');

    return stored.length === supplied.length &&
      crypto.timingSafeEqual(stored, supplied);
  }

  function createEmbed(description, title = 'SOUTH TOWN | TWITTER') {
    return new EmbedBuilder()
      .setColor('#D60000')
      .setTitle(`__**${title}**__`)
      .setDescription(description)
      .setFooter({ text: '© SOUTH TOWN | 2026' })
      .setTimestamp();
  }

  function shortDate(timestamp) {
    return new Date(timestamp).toLocaleDateString('en-GB');
  }

  function getAccountTweets(username) {
    return database.tweets
      .filter(tweet => tweet.username === username)
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  function addNotification(username, notification) {
    const account = findAccount(username);

    if (!account) return;

    if (!Array.isArray(account.notifications)) {
      account.notifications = [];
    }

    account.notifications.unshift({
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      read: false,
      ...notification
    });

    account.notifications = account.notifications.slice(0, 100);
  }

  function notifyMentions(text, sender, type, tweetId) {
    const matches = String(text || '').match(/@([a-zA-Z0-9-]{3,15})/g) || [];

    for (const match of matches) {
      const username = normalizeUsername(match.slice(1));

      if (
        username !== sender &&
        findAccount(username)
      ) {
        addNotification(username, {
          type: 'mention',
          from: sender,
          text: 'تم ذكرك في منشور.',
          tweetId
        });
      }
    }
  }

  function accountSummary(account) {
    return (
      `**@${account.username}**\n` +
      `الاسم: ${account.displayName || account.username}\n` +
      `البايو: ${account.bio || 'لا يوجد بايو'}\n` +
      `التغريدات: ${getAccountTweets(account.username).length}\n` +
      `المتابعون: ${account.followers.length}\n` +
      `يتابع: ${account.following.length}\n` +
      `تاريخ الانضمام: ${shortDate(account.createdAt)}`
    );
  }

  function profileButtons(username, viewerUsername) {
    const row = new ActionRowBuilder();

    row.addComponents(
      new ButtonBuilder()
        .setCustomId(`tw_profile_tweets_${username}`)
        .setLabel('تغريداتي')
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId(`tw_profile_following_${username}`)
        .setLabel('يتابع')
        .setStyle(ButtonStyle.Secondary),

      new ButtonBuilder()
        .setCustomId(`tw_profile_followers_${username}`)
        .setLabel('المتابعون')
        .setStyle(ButtonStyle.Secondary)
    );

    if (viewerUsername === username) {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId('tw_edit_profile')
          .setLabel('تعديل البروفايل')
          .setStyle(ButtonStyle.Success)
      );
    } else if (viewerUsername) {
      const viewer = findAccount(viewerUsername);
      const following = viewer?.following.includes(username);

      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`tw_follow_${username}`)
          .setLabel(following ? 'إلغاء المتابعة' : 'متابعة')
          .setStyle(following ? ButtonStyle.Danger : ButtonStyle.Success)
      );
    }

    return [row];
  }

  function makeBackButton(customId = 'tw_back_profile') {
    return new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(customId)
        .setLabel('رجوع')
        .setStyle(ButtonStyle.Secondary)
    );
  }

  function twitterPanel() {
    const embed = createEmbed(
      '__**مرحبا بك داخل منصة ساوث تويتر للتواصل الاجتماعي.**__\n\n' +
      '__**- يرجى اختيار ما تريده من القائمة أدناه.**__\n\n' +
      '__**الحسابات : - التغريدات :**__'
    );

    const menu = new StringSelectMenuBuilder()
      .setCustomId('tw_main_menu')
      .setPlaceholder('اختر الخدمة التي تريدها')
      .addOptions(
        {
          label: 'إنشاء حساب',
          description: 'تسجيل حساب جديد',
          value: 'register',
          emoji: '📝'
        },
        {
          label: 'تسجيل دخول',
          description: 'الدخول إلى حساب موجود',
          value: 'login',
          emoji: '🔐'
        },
        {
          label: 'بروفايلي',
          description: 'عرض حسابك الشخصي',
          value: 'profile',
          emoji: '👤'
        },
        {
          label: 'تعديل البروفايل',
          description: 'تعديل اليوزر والاسم والصورة والبايو',
          value: 'edit_profile',
          emoji: '✏️'
        },
        {
          label: 'نشر تغريدة',
          description: 'نشر تغريدة جديدة',
          value: 'tweet',
          emoji: '📝'
        },
        {
          label: 'إعلان تجاري',
          description: 'الميزة قريباً',
          value: 'advertisement',
          emoji: '📢'
        },
        {
          label: 'تغريداتي',
          description: 'عرض منشوراتك',
          value: 'my_tweets',
          emoji: '📄'
        },
        {
          label: 'الإشعارات',
          description: 'المنشن والردود والإعجابات والمتابعون',
          value: 'notifications',
          emoji: '🔔'
        },
        {
          label: 'البحث عن حساب',
          description: 'البحث باستخدام اليوزر',
          value: 'search',
          emoji: '🔎'
        },
        {
          label: 'الاستكشاف والترند',
          description: 'أكثر التغريدات والهاشتاقات تفاعلاً',
          value: 'explore',
          emoji: '🔥'
        },
        {
          label: 'إعدادات الحساب',
          description: 'تبديل الحساب وتسجيل الخروج وتغيير كلمة المرور',
          value: 'settings',
          emoji: '⚙️'
        },
        {
          label: 'حذف الحساب',
          description: 'حذف حسابك نهائياً',
          value: 'delete',
          emoji: '🗑️'
        }
      );

    return {
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(menu)]
    };
  }

  function makeModal(customId, title, fields) {
    const modal = new ModalBuilder()
      .setCustomId(customId)
      .setTitle(title);

    for (const field of fields) {
      const input = new TextInputBuilder()
        .setCustomId(field.id)
        .setLabel(field.label)
        .setStyle(field.paragraph ? TextInputStyle.Paragraph : TextInputStyle.Short)
        .setRequired(Boolean(field.required))
        .setMaxLength(field.max || 100);

      if (field.placeholder) {
        input.setPlaceholder(field.placeholder);
      }

      if (field.value) {
        input.setValue(field.value);
      }

      modal.addComponents(
        new ActionRowBuilder().addComponents(input)
      );
    }

    return modal;
  }

  async function requireAccount(interaction) {
    const account = getActiveAccount(interaction.user.id);

    if (!account) {
      await interaction.reply({
        content: 'يجب تسجيل الدخول إلى حسابك أولاً من قائمة تويتر.',
        ephemeral: true
      });

      return null;
    }

    return account;
  }

  async function showProfile(interaction, username) {
    const account = findAccount(username);

    if (!account) {
      await interaction.reply({
        content: 'لم يتم العثور على هذا الحساب.',
        ephemeral: true
      });
      return;
    }

    const viewer = getActiveAccount(interaction.user.id);

    const embed = createEmbed(
      accountSummary(account),
      `@${account.username} | PROFILE`
    );

    if (account.avatarUrl) {
      embed.setThumbnail(account.avatarUrl);
    }

    await interaction.reply({
      embeds: [embed],
      components: profileButtons(
        account.username,
        viewer?.username
      ),
      ephemeral: true
    });
  }

  function makeTweetEmbed(tweet) {
    const account = findAccount(tweet.username);

    const embed = createEmbed(
      `__**${tweet.text}**__\n\n` +
      `❤️ الإعجابات: ${tweet.likes.length}\n` +
      `💬 الردود: ${tweet.replies.length}`,
      `@${tweet.username}`
    );

    if (account?.avatarUrl) {
      embed.setThumbnail(account.avatarUrl);
    }

    if (tweet.imageUrl) {
      embed.setImage(tweet.imageUrl);
    }

    if (tweet.poll) {
      const totalVotes = Object.keys(tweet.poll.votes).length;

      const pollText = tweet.poll.options.map((option, index) => {
        const votes = Object.values(tweet.poll.votes)
          .filter(value => value === index).length;

        const percentage = totalVotes
          ? Math.round((votes / totalVotes) * 100)
          : 0;

        return `**${index + 1}. ${option}** — ${votes} صوت (${percentage}%)`;
      }).join('\n');

      embed.addFields({
        name: '📊 التصويت',
        value: `${pollText}\n\nإجمالي الأصوات: ${totalVotes}`
      });
    }

    return embed;
  }

  function tweetComponents(tweet) {
    const rows = [];

    rows.push(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`tw_like_${tweet.id}`)
          .setLabel(`إعجاب ${tweet.likes.length}`)
          .setEmoji('❤️')
          .setStyle(ButtonStyle.Secondary),

        new ButtonBuilder()
          .setCustomId(`tw_reply_${tweet.id}`)
          .setLabel('رد')
          .setEmoji('💬')
          .setStyle(ButtonStyle.Primary)
      )
    );

    if (tweet.poll) {
      const pollRow = new ActionRowBuilder();

      tweet.poll.options.forEach((option, index) => {
        pollRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`tw_vote_${tweet.id}_${index}`)
            .setLabel(option.slice(0, 80))
            .setStyle(
              ButtonStyle.Secondary
            )
        );
      });

      rows.push(pollRow);
    }

    return rows;
  }

  async function refreshTweet(tweet) {
    if (!tweet.channelId || !tweet.messageId) return;

    try {
      const channel = await client.channels.fetch(tweet.channelId);
      if (!channel || !channel.isTextBased()) return;

      const message = await channel.messages.fetch(tweet.messageId);

      await message.edit({
        embeds: [makeTweetEmbed(tweet)],
        components: tweetComponents(tweet)
      });
    } catch (error) {
      console.error('Twitter tweet refresh error:', error.message);
    }
  }

  async function publishTweet(tweet) {
    const channel = await client.channels.fetch(TWITTER_CHANNEL_ID);

    if (!channel || !channel.isTextBased()) {
      throw new Error('Twitter timeline channel is unavailable.');
    }

    const message = await channel.send({
      embeds: [makeTweetEmbed(tweet)],
      components: tweetComponents(tweet)
    });

    tweet.channelId = channel.id;
    tweet.messageId = message.id;

    await saveDatabase();
  }
    async function showTweetList(interaction, username) {
    const tweets = getAccountTweets(username).slice(0, 5);

    if (!tweets.length) {
      await interaction.reply({
        content: 'لا توجد تغريدات حتى الآن.',
        ephemeral: true
      });
      return;
    }

    const description = tweets.map((tweet, index) =>
      `**${index + 1} - ${shortDate(tweet.createdAt)}**\n` +
      `${tweet.text}\n` +
      `❤️ ${tweet.likes.length} | 💬 ${tweet.replies.length}`
    ).join('\n\n');

    await interaction.reply({
      embeds: [
        createEmbed(description, `TWEETS | @${username}`)
      ],
      components: [makeBackButton()],
      ephemeral: true
    });
  }

  async function showPeople(interaction, username, type) {
    const account = findAccount(username);

    if (!account) {
      await interaction.reply({
        content: 'الحساب غير موجود.',
        ephemeral: true
      });
      return;
    }

    const list = type === 'following'
      ? account.following
      : account.followers;

    const title = type === 'following'
      ? `الذين يتابعهم (@${username})`
      : `متابعين (@${username})`;

    const description = list.length
      ? list.map(name => `• @${name}`).join('\n')
      : 'لا توجد حسابات في هذه القائمة.';

    await interaction.reply({
      embeds: [createEmbed(description, title)],
      components: [makeBackButton()],
      ephemeral: true
    });
  }

  async function showSettings(interaction, account) {
    const owned = getOwnedAccounts(interaction.user.id);

    const accountList = owned.length
      ? owned.map(item => `@${item.username}`).join(' ، ')
      : 'لا توجد حسابات.';

    const embed = createEmbed(
      `__**مسجل دخول بحساب @${account.username}.**__\n\n` +
      `__**حساباتك: ${accountList}**__\n\n` +
      '__**يمكنك تبديل الحساب أو تسجيل الخروج أو تغيير كلمة المرور.**__',
      'ACCOUNT SETTINGS'
    );

    const rows = [];

    if (owned.length) {
      const menu = new StringSelectMenuBuilder()
        .setCustomId('tw_switch_account')
        .setPlaceholder('تبديل حساب');

      for (const item of owned.slice(0, 25)) {
        menu.addOptions({
          label: `@${item.username}`,
          value: item.username
        });
      }

      rows.push(new ActionRowBuilder().addComponents(menu));
    }

    rows.push(
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('tw_logout')
          .setLabel('تسجيل خروج')
          .setStyle(ButtonStyle.Danger),

        new ButtonBuilder()
          .setCustomId('tw_change_password')
          .setLabel('تغيير باسورد')
          .setStyle(ButtonStyle.Primary)
      )
    );

    await interaction.reply({
      embeds: [embed],
      components: rows,
      ephemeral: true
    });
  }

  async function showNotifications(interaction, account) {
    const notifications = account.notifications || [];

    if (!notifications.length) {
      await interaction.reply({
        content: 'لا توجد إشعارات جديدة.',
        ephemeral: true
      });
      return;
    }

    const description = notifications.slice(0, 10).map((item, index) => {
      item.read = true;

      return (
        `**${index + 1}. ${item.text}**\n` +
        `من: @${item.from || 'SOUTH TOWN'}\n` +
        `التاريخ: ${shortDate(item.createdAt)}`
      );
    }).join('\n\n');

    await saveDatabase();

    await interaction.reply({
      embeds: [
        createEmbed(description, `الإشعارات @${account.username}`)
      ],
      ephemeral: true
    });
  }

  async function showExplore(interaction) {
    const tweets = [...database.tweets]
      .sort((a, b) => {
        const scoreA = a.likes.length + a.replies.length * 2;
        const scoreB = b.likes.length + b.replies.length * 2;
        return scoreB - scoreA;
      })
      .slice(0, 5);

    if (!tweets.length) {
      await interaction.reply({
        content: 'لا توجد تغريدات في المنصة حتى الآن.',
        ephemeral: true
      });
      return;
    }

    const description = tweets.map((tweet, index) =>
      `**${index + 1}. @${tweet.username}**\n` +
      `${tweet.text}\n` +
      `❤️ ${tweet.likes.length} | 💬 ${tweet.replies.length}`
    ).join('\n\n');

    await interaction.reply({
      embeds: [
        createEmbed(description, '🔥 الاستكشاف والترند')
      ],
      ephemeral: true
    });
  }

  async function handleMenu(interaction) {
    const selected = interaction.values[0];

    if (selected === 'advertisement') {
      await interaction.reply({
        content: 'ميزة الإعلان التجاري ستكون متاحة قريباً.',
        ephemeral: true
      });
      return;
    }

    if (selected === 'register') {
      await interaction.showModal(
        makeModal('tw_register_modal', 'إنشاء حساب', [
          {
            id: 'username',
            label: 'اليوزر من 3 إلى 15 حرفاً',
            required: true,
            max: 15
          },
          {
            id: 'password',
            label: 'كلمة المرور - 6 خانات على الأقل',
            required: true,
            max: 100
          },
          {
            id: 'display_name',
            label: 'الاسم الظاهر',
            required: false,
            max: 32
          }
        ])
      );
      return;
    }

    if (selected === 'login') {
      await interaction.showModal(
        makeModal('tw_login_modal', 'تسجيل الدخول', [
          {
            id: 'username',
            label: 'اليوزر',
            required: true,
            max: 15
          },
          {
            id: 'password',
            label: 'كلمة المرور',
            required: true,
            max: 100
          }
        ])
      );
      return;
    }

    if (selected === 'profile') {
      const account = await requireAccount(interaction);
      if (account) await showProfile(interaction, account.username);
      return;
    }

    if (selected === 'edit_profile') {
      const account = await requireAccount(interaction);
      if (!account) return;

      await interaction.showModal(
        makeModal('tw_edit_profile_modal', 'تعديل البروفايل', [
          {
            id: 'username',
            label: 'اليوزر الجديد',
            required: true,
            max: 15,
            value: account.username
          },
          {
            id: 'display_name',
            label: 'الاسم',
            required: true,
            max: 32,
            value: account.displayName || account.username
          },
          {
            id: 'bio',
            label: 'البايو - 160 حرفاً',
            required: false,
            max: MAX_BIO_LENGTH,
            value: account.bio || ''
          },
          {
            id: 'avatar',
            label: 'رابط الصورة HTTPS أو اتركه فارغاً',
            required: false,
            max: 300,
            value: account.avatarUrl || ''
          }
        ])
      );
      return;
    }

    if (selected === 'tweet') {
      const account = await requireAccount(interaction);
      if (!account) return;

      await interaction.showModal(
        makeModal('tw_tweet_modal', 'نشر تغريدة', [
          {
            id: 'text',
            label: 'اكتب التغريدة - 280 حرفاً',
            required: true,
            max: MAX_TWEET_LENGTH,
            paragraph: true
          },
          {
            id: 'image',
            label: 'رابط صورة HTTPS اختياري',
            required: false,
            max: 300
          },
          {
            id: 'poll',
            label: 'خيارات التصويت افصل بينها بعلامة |',
            required: false,
            max: 300,
            placeholder: 'الخيار الأول | الخيار الثاني'
          }
        ])
      );
      return;
    }

    if (selected === 'my_tweets') {
      const account = await requireAccount(interaction);
      if (account) await showTweetList(interaction, account.username);
      return;
    }

    if (selected === 'notifications') {
      const account = await requireAccount(interaction);
      if (account) await showNotifications(interaction, account);
      return;
    }

    if (selected === 'search') {
      await interaction.showModal(
        makeModal('tw_search_modal', 'البحث عن حساب', [
          {
            id: 'username',
            label: 'اكتب اليوزر',
            required: true,
            max: 15
          }
        ])
      );
      return;
    }

    if (selected === 'explore') {
      await showExplore(interaction);
      return;
    }

    if (selected === 'settings') {
      const account = await requireAccount(interaction);
      if (account) await showSettings(interaction, account);
      return;
    }

    if (selected === 'delete') {
      const account = await requireAccount(interaction);
      if (!account) return;

      await interaction.reply({
        content:
          `هل أنت متأكد من حذف الحساب **@${account.username}** نهائياً؟\n` +
          'سيتم حذف تغريداته ومتابعاته وإشعاراته أيضاً.',
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId('tw_confirm_delete')
              .setLabel('نعم، احذف الحساب')
              .setStyle(ButtonStyle.Danger),

            new ButtonBuilder()
              .setCustomId('tw_cancel_delete')
              .setLabel('إلغاء')
              .setStyle(ButtonStyle.Secondary)
          )
        ],
        ephemeral: true
      });
    }
  }

  async function handleModal(interaction) {
    const id = interaction.customId;

    if (id === 'tw_register_modal') {
      const username = normalizeUsername(
        interaction.fields.getTextInputValue('username')
      );

      const password = interaction.fields.getTextInputValue('password');
      const displayName = interaction.fields
        .getTextInputValue('display_name')
        .trim();

      if (!validUsername(username)) {
        await interaction.reply({
          content: 'اليوزر يجب أن يكون من 3 إلى 15 حرفاً إنجليزياً أو أرقاماً أو شرطة (-).',
          ephemeral: true
        });
        return;
      }

      if (password.length < 6) {
        await interaction.reply({
          content: 'كلمة المرور يجب ألا تقل عن 6 خانات.',
          ephemeral: true
        });
        return;
      }

      if (findAccount(username)) {
        await interaction.reply({
          content: 'هذا اليوزر مستخدم بالفعل، اختر يوزراً آخر.',
          ephemeral: true
        });
        return;
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      const owned = getOwnedAccounts(interaction.user.id);
      const unlimited = await canCreateUnlimitedAccounts(member);

      if (!unlimited && owned.length >= MAX_NORMAL_ACCOUNTS) {
        await interaction.reply({
          content: 'وصلت للحد الأعلى، العضو العادي يستطيع إنشاء حسابين فقط.',
          ephemeral: true
        });
        return;
      }

      const hashed = await hashPassword(password);

      const account = {
        username,
        ownerId: interaction.user.id,
        passwordHash: hashed.passwordHash,
        passwordSalt: hashed.passwordSalt,
        displayName: displayName || username,
        bio: '',
        avatarUrl: '',
        createdAt: Date.now(),
        following: [],
        followers: [],
        notifications: []
      };

      database.accounts.push(account);
      database.sessions[interaction.user.id] = username;

      await saveDatabase();

      await interaction.reply({
        content: `تم انشاء الحساب @${username} وتسجيل دخولك بنجاح.`,
        ephemeral: true
      });
      return;
    }

    if (id === 'tw_login_modal') {
      const username = normalizeUsername(
        interaction.fields.getTextInputValue('username')
      );

      const password = interaction.fields.getTextInputValue('password');
      const account = findAccount(username);

      if (
        !account ||
        account.ownerId !== interaction.user.id ||
        !(await verifyPassword(password, account))
      ) {
        await interaction.reply({
          content: 'اليوزر أو كلمة المرور غير صحيحة، أو أن الحساب لا يتبع لك.',
          ephemeral: true
        });
        return;
      }

      database.sessions[interaction.user.id] = username;
      await saveDatabase();

      await interaction.reply({
        content: `تم تسجيل دخولك بحساب @${username} بنجاح.`,
        ephemeral: true
      });
      return;
    }

    if (id === 'tw_edit_profile_modal') {
      const account = await requireAccount(interaction);
      if (!account) return;

      const username = normalizeUsername(
        interaction.fields.getTextInputValue('username')
      );

      const displayName = interaction.fields
        .getTextInputValue('display_name')
        .trim();

      const bio = interaction.fields
        .getTextInputValue('bio')
        .trim();

      const avatar = interaction.fields
        .getTextInputValue('avatar')
        .trim();

      if (!validUsername(username)) {
        await interaction.reply({
          content: 'صيغة اليوزر غير صحيحة.',
          ephemeral: true
        });
        return;
      }

      const duplicate = findAccount(username);

      if (duplicate && duplicate !== account) {
        await interaction.reply({
          content: 'هذا اليوزر مستخدم بالفعل.',
          ephemeral: true
        });
        return;
      }

      if (bio.length > MAX_BIO_LENGTH) {
        await interaction.reply({
          content: 'البايو يجب ألا يتجاوز 160 حرفاً.',
          ephemeral: true
        });
        return;
      }

      if (avatar && !/^https:\/\/\S+$/i.test(avatar)) {
        await interaction.reply({
          content: 'رابط الصورة يجب أن يبدأ بـ https://',
          ephemeral: true
        });
        return;
      }

      const oldUsername = account.username;

      account.username = username;
      account.displayName = displayName;
      account.bio = bio;
      account.avatarUrl = avatar;

      database.sessions[interaction.user.id] = username;

      for (const item of database.accounts) {
        item.following = item.following.map(name =>
          name === oldUsername ? username : name
        );

        item.followers = item.followers.map(name =>
          name === oldUsername ? username : name
        );

        for (const notification of item.notifications || []) {
          if (notification.from === oldUsername) {
            notification.from = username;
          }
        }
      }

      for (const tweet of database.tweets) {
        if (tweet.username === oldUsername) {
          tweet.username = username;
        }

        if (tweet.poll?.votes?.[oldUsername] !== undefined) {
          tweet.poll.votes[username] = tweet.poll.votes[oldUsername];
          delete tweet.poll.votes[oldUsername];
        }
      }

      await saveDatabase();

      await interaction.reply({
        content: `تم تحديث بروفايلك بنجاح. يوزرك الجديد: @${username}`,
        ephemeral: true
      });
      return;
    }

    if (id === 'tw_tweet_modal') {
      const account = await requireAccount(interaction);
      if (!account) return;

      const text = interaction.fields
        .getTextInputValue('text')
        .trim();

      const imageUrl = interaction.fields
        .getTextInputValue('image')
        .trim();

      const pollInput = interaction.fields
        .getTextInputValue('poll')
        .trim();

      if (!text || text.length > MAX_TWEET_LENGTH) {
        await interaction.reply({
          content: 'التغريدة يجب أن تكون بين حرف واحد و280 حرفاً.',
          ephemeral: true
        });
        return;
      }

      if (imageUrl && !/^https:\/\/\S+$/i.test(imageUrl)) {
        await interaction.reply({
          content: 'رابط الصورة يجب أن يبدأ بـ https://',
          ephemeral: true
        });
        return;
      }

      let poll = null;

      if (pollInput) {
        const options = pollInput
          .split('|')
          .map(option => option.trim())
          .filter(Boolean);

        if (options.length < 2 || options.length > 4) {
          await interaction.reply({
            content: 'التصويت يجب أن يحتوي على خيارين إلى أربعة خيارات، وافصل بينها بعلامة |',
            ephemeral: true
          });
          return;
        }

        if (options.some(option => option.length > 80)) {
          await interaction.reply({
            content: 'كل خيار تصويت يجب ألا يتجاوز 80 حرفاً.',
            ephemeral: true
          });
          return;
        }

        poll = {
          options,
          votes: {}
        };
      }

      const tweet = {
        id: crypto.randomUUID().replace(/-/g, '').slice(0, 16),
        username: account.username,
        text,
        imageUrl,
        createdAt: Date.now(),
        likes: [],
        replies: [],
        poll,
        channelId: null,
        messageId: null
      };

      await interaction.deferReply({ ephemeral: true });

      try {
        await publishTweet(tweet);

        database.tweets.push(tweet);
        notifyMentions(text, account.username, 'mention', tweet.id);

        await saveDatabase();

        await interaction.editReply({
          content: 'تم نشر تغريدتك بنجاح في منصة ساوث تويتر.'
        });
      } catch (error) {
        console.error('Twitter publish error:', error);

        await interaction.editReply({
          content: 'تعذر نشر التغريدة. تأكد من صلاحيات البوت في قناة تويتر.'
        });
      }

      return;
    }

    if (id === 'tw_search_modal') {
      const username = normalizeUsername(
        interaction.fields.getTextInputValue('username')
      );

      const account = findAccount(username);

      if (!account) {
        await interaction.reply({
          content: 'لم يتم العثور على حساب بهذا اليوزر.',
          ephemeral: true
        });
        return;
      }

      const viewer = getActiveAccount(interaction.user.id);

      const embed = createEmbed(
        accountSummary(account),
        `@${account.username} | PROFILE`
      );

      if (account.avatarUrl) {
        embed.setThumbnail(account.avatarUrl);
      }

      await interaction.reply({
        embeds: [embed],
        components: profileButtons(
          account.username,
          viewer?.username
        ),
        ephemeral: true
      });
      return;
    }

    if (id === 'tw_change_password_modal') {
      const account = await requireAccount(interaction);
      if (!account) return;

      const currentPassword = interaction.fields
        .getTextInputValue('current_password');

      const newPassword = interaction.fields
        .getTextInputValue('new_password');

      if (!(await verifyPassword(currentPassword, account))) {
        await interaction.reply({
          content: 'كلمة المرور الحالية غير صحيحة.',
          ephemeral: true
        });
        return;
      }

      if (newPassword.length < 6) {
        await interaction.reply({
          content: 'كلمة المرور الجديدة يجب ألا تقل عن 6 خانات.',
          ephemeral: true
        });
        return;
      }

      const hashed = await hashPassword(newPassword);

      account.passwordHash = hashed.passwordHash;
      account.passwordSalt = hashed.passwordSalt;

      await saveDatabase();

      await interaction.reply({
        content: 'تم تغيير كلمة المرور بنجاح.',
        ephemeral: true
      });
      return;
    }

    if (id.startsWith('tw_reply_modal_')) {
      const account = await requireAccount(interaction);
      if (!account) return;

      const tweetId = id.replace('tw_reply_modal_', '');
      const tweet = database.tweets.find(item => item.id === tweetId);

      if (!tweet) {
        await interaction.reply({
          content: 'التغريدة غير موجودة.',
          ephemeral: true
        });
        return;
      }

      const replyText = interaction.fields
        .getTextInputValue('reply_text')
        .trim();

      if (!replyText || replyText.length > MAX_TWEET_LENGTH) {
        await interaction.reply({
          content: 'الرد يجب ألا يتجاوز 280 حرفاً وألا يكون فارغاً.',
          ephemeral: true
        });
        return;
      }

      tweet.replies.push({
        id: crypto.randomUUID(),
        username: account.username,
        text: replyText,
        createdAt: Date.now()
      });

      addNotification(tweet.username, {
        type: 'reply',
        from: account.username,
        text: `قام @${account.username} بالرد على تغريدتك.`,
        tweetId
      });

      notifyMentions(replyText, account.username, 'mention', tweetId);

      await saveDatabase();
      await refreshTweet(tweet);

      await interaction.reply({
        content: 'تم إرسال ردك بنجاح.',
        ephemeral: true
      });
    }
  }

  async function handleButton(interaction) {
    const id = interaction.customId;

    if (id === 'tw_cancel_delete') {
      await interaction.update({
        content: 'تم إلغاء عملية حذف الحساب.',
        embeds: [],
        components: []
      });
      return;
    }

    if (id === 'tw_confirm_delete') {
      const account = getActiveAccount(interaction.user.id);

      if (!account) {
        await interaction.reply({
          content: 'يجب تسجيل الدخول أولاً.',
          ephemeral: true
        });
        return;
      }

      const username = account.username;

      database.accounts = database.accounts.filter(
        item => item.username !== username
      );

      for (const item of database.accounts) {
        item.following = item.following.filter(name => name !== username);
        item.followers = item.followers.filter(name => name !== username);

        item.notifications = (item.notifications || []).filter(
          notification => notification.from !== username
        );
      }

      database.tweets = database.tweets.filter(
        tweet => tweet.username !== username
      );

      for (const tweet of database.tweets) {
        delete tweet.poll?.votes?.[username];

        tweet.likes = tweet.likes.filter(name => name !== username);
        tweet.replies = tweet.replies.filter(
          reply => reply.username !== username
        );

        await refreshTweet(tweet);
      }

      delete database.sessions[interaction.user.id];

      await saveDatabase();

      await interaction.update({
        content: `تم حذف حساب @${username} نهائياً.`,
        embeds: [],
        components: []
      });
      return;
    }

    if (id === 'tw_logout') {
      if (!getActiveAccount(interaction.user.id)) {
        await interaction.reply({
          content: 'أنت غير مسجل دخول.',
          ephemeral: true
        });
        return;
      }

      delete database.sessions[interaction.user.id];
      await saveDatabase();

      await interaction.reply({
        content: 'تم تسجيل خروجك بنجاح.',
        ephemeral: true
      });
      return;
    }

    if (id === 'tw_change_password') {
      const account = await requireAccount(interaction);
      if (!account) return;

      await interaction.showModal(
        makeModal('tw_change_password_modal', 'تغيير كلمة المرور', [
          {
            id: 'current_password',
            label: 'كلمة المرور الحالية',
            required: true,
            max: 100
          },
          {
            id: 'new_password',
            label: 'كلمة المرور الجديدة',
            required: true,
            max: 100
          }
        ])
      );
      return;
    }

    if (id.startsWith('tw_profile_')) {
      const parts = id.split('_');
      const type = parts[2];
      const username = parts.slice(3).join('_');

      if (type === 'tweets') {
        await showTweetList(interaction, username);
      } else if (type === 'following') {
        await showPeople(interaction, username, 'following');
      } else if (type === 'followers') {
        await showPeople(interaction, username, 'followers');
      }

      return;
    }

    if (id === 'tw_back_profile') {
      const account = await requireAccount(interaction);
      if (account) {
        await interaction.reply({
          embeds: [
            createEmbed(
              accountSummary(account),
              `@${account.username} | PROFILE`
            )
          ],
          components: profileButtons(account.username, account.username),
          ephemeral: true
        });
      }
      return;
    }

    if (id.startsWith('tw_follow_')) {
      const viewer = await requireAccount(interaction);
      if (!viewer) return;

      const targetUsername = id.replace('tw_follow_', '');
      const target = findAccount(targetUsername);

      if (!target) {
        await interaction.reply({
          content: 'الحساب غير موجود.',
          ephemeral: true
        });
        return;
      }

      if (viewer.username === targetUsername) {
        await interaction.reply({
          content: 'لا يمكنك متابعة حسابك.',
          ephemeral: true
        });
        return;
      }

      const alreadyFollowing = viewer.following.includes(targetUsername);

      if (alreadyFollowing) {
        viewer.following = viewer.following.filter(
          name => name !== targetUsername
        );

        target.followers = target.followers.filter(
          name => name !== viewer.username
        );
      } else {
        viewer.following.push(targetUsername);

        if (!target.followers.includes(viewer.username)) {
          target.followers.push(viewer.username);
        }

        addNotification(targetUsername, {
          type: 'follow',
          from: viewer.username,
          text: `بدأ @${viewer.username} بمتابعتك.`
        });
      }

      await saveDatabase();

      await interaction.reply({
        content: alreadyFollowing
          ? `تم إلغاء متابعة @${targetUsername}.`
          : `أصبحت تتابع @${targetUsername}.`,
        ephemeral: true
      });
      return;
    }

    if (id.startsWith('tw_like_')) {
      const account = await requireAccount(interaction);
      if (!account) return;

      const tweetId = id.replace('tw_like_', '');
      const tweet = database.tweets.find(item => item.id === tweetId);

      if (!tweet) {
        await interaction.reply({
          content: 'التغريدة غير موجودة.',
          ephemeral: true
        });
        return;
      }

      const liked = tweet.likes.includes(account.username);

      if (liked) {
        tweet.likes = tweet.likes.filter(
          name => name !== account.username
        );
      } else {
        tweet.likes.push(account.username);

        if (tweet.username !== account.username) {
          addNotification(tweet.username, {
            type: 'like',
            from: account.username,
            text: `أعجب @${account.username} بتغريدتك.`,
            tweetId
          });
        }
      }

      await saveDatabase();
      await refreshTweet(tweet);

      await interaction.reply({
        content: liked ? 'تم إلغاء الإعجاب.' : 'تم تسجيل إعجابك.',
        ephemeral: true
      });
      return;
    }

    if (id.startsWith('tw_vote_')) {
      const account = await requireAccount(interaction);
      if (!account) return;

      const parts = id.split('_');
      const optionIndex = Number(parts.pop());
      const tweetId = parts.slice(2).join('_');

      const tweet = database.tweets.find(item => item.id === tweetId);

      if (
        !tweet ||
        !tweet.poll ||
        !Number.isInteger(optionIndex) ||
        optionIndex < 0 ||
        optionIndex >= tweet.poll.options.length
      ) {
        await interaction.reply({
          content: 'خيار التصويت غير صالح أو أن الاستطلاع غير موجود.',
          ephemeral: true
        });
        return;
      }

      // يسمح بتغيير التصويت، ويظل لكل حساب صوت واحد فقط.
      const previousVote = tweet.poll.votes[account.username];

      tweet.poll.votes[account.username] = optionIndex;

      await saveDatabase();
      await refreshTweet(tweet);

      await interaction.reply({
        content: previousVote === undefined
          ? `تم تسجيل تصويتك: **${tweet.poll.options[optionIndex]}**`
          : previousVote === optionIndex
            ? 'أنت مصوّت لهذا الخيار بالفعل.'
            : `تم تغيير تصويتك إلى: **${tweet.poll.options[optionIndex]}**`,
        ephemeral: true
      });
      return;
    }

    if (id.startsWith('tw_reply_')) {
      const account = await requireAccount(interaction);
      if (!account) return;

      const tweetId = id.replace('tw_reply_', '');
      const tweet = database.tweets.find(item => item.id === tweetId);

      if (!tweet) {
        await interaction.reply({
          content: 'التغريدة غير موجودة.',
          ephemeral: true
        });
        return;
      }

      await interaction.showModal(
        makeModal(`tw_reply_modal_${tweetId}`, 'الرد على التغريدة', [
          {
            id: 'reply_text',
            label: 'اكتب ردك - 280 حرفاً',
            required: true,
            max: MAX_TWEET_LENGTH,
            paragraph: true
          }
        ])
      );
    }
  }

  async function handleSelect(interaction) {
    if (interaction.customId === 'tw_main_menu') {
      await handleMenu(interaction);
      return;
    }

    if (interaction.customId === 'tw_switch_account') {
      const username = normalizeUsername(interaction.values[0]);
      const account = findAccount(username);

      if (!account || account.ownerId !== interaction.user.id) {
        await interaction.reply({
          content: 'هذا الحساب لا يتبع لك.',
          ephemeral: true
        });
        return;
      }

      database.sessions[interaction.user.id] = username;
      await saveDatabase();

      await interaction.reply({
        content: `تم التبديل إلى الحساب @${username} بنجاح.`,
        ephemeral: true
      });
    }
  }

  client.on('messageCreate', async message => {
    if (
      message.author.bot ||
      !message.guild ||
      message.content.trim() !== '-لوحة-تويتر'
    ) {
      return;
    }

    try {
      await message.channel.send(twitterPanel());
    } catch (error) {
      console.error('Twitter panel error:', error);
      await message.reply('تعذر إرسال لوحة تويتر.');
    }
  });

  client.on('interactionCreate', async interaction => {
    try {
      if (
        interaction.isStringSelectMenu() &&
        (
          interaction.customId === 'tw_main_menu' ||
          interaction.customId === 'tw_switch_account'
        )
      ) {
        await handleSelect(interaction);
        return;
      }

      if (
        interaction.isButton() &&
        interaction.customId.startsWith('tw_')
      ) {
        await handleButton(interaction);
        return;
      }

      if (
        interaction.isModalSubmit() &&
        interaction.customId.startsWith('tw_')
      ) {
        await handleModal(interaction);
      }
    } catch (error) {
      console.error('Twitter interaction error:', error);

      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({
          content: 'حدث خطأ في تويتر. حاول مرة ثانية.',
          ephemeral: true
        }).catch(() => {});
      }
    }
  });

  loadDatabase().catch(error => {
    console.error('Twitter startup error:', error);
  });
}

module.exports = createTwitterSystem;
