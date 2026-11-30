import { Client, GatewayIntentBits, Message } from 'discord.js';
import dotenv from 'dotenv';
import db, { initDatabase, runWithGuild, getGuildDb, closeGuildDb } from './database';
import { handleBasla } from './commands/basla';
import { handleKatil } from './commands/katil';
import { handleProfil } from './commands/profil';
import { handleAv } from './commands/av';
import { handleZindan } from './commands/zindan';
import { handleDuello } from './commands/duello';
import { handleSkorbord } from './commands/skorbord';
import { handleHikaye, handleYardim } from './commands/yardim';
import { handleStat } from './commands/stat';
import { handleDinlen } from './commands/dinlen';
import { handleSinif } from './commands/sinif';
import { handleMarket } from './commands/market';
import { handleEnvanter } from './commands/envanter';
import { handleGorev } from './commands/gorev';
import { handleBasarim } from './commands/basarim';
import { handleLiderlik } from './commands/liderlik';
import { handleIncele } from './commands/incele';
import { handleGelistir } from './commands/gelistir';
import { handleAdmin } from './commands/admin';
import { handleKoleksiyon } from './commands/koleksiyon';
import { handleBoss } from './commands/boss';
import { handlePvpSkor } from './commands/pvpskor';
import { handleIstatistik } from './commands/istatistik';
import { handleGrupZindan } from './commands/grupzindan';
import { handleFraksiyonBoss } from './commands/fraksiyonboss';
import { handleUret } from './commands/uret';
import { handleMaden, handleBalik, handleTopla } from './commands/meslek';
import { handleLonca } from './commands/lonca';
import { handleYagma } from './commands/yagma';
import { handlePet } from './commands/pet';
import { syncApplicationEmojis } from './utils/emojis';
import { GAME_BALANCE } from './config/gameBalance';

dotenv.config();

// Veritabanını başlat
initDatabase();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

// BÜTÜN EVENTLER VE BUTON COLLECTORLARI İÇİN GLOBAL SUNUCU VERİTABANI BAĞLAYICISI
const originalEmit = client.emit.bind(client);
(client as any).emit = function (event: string | symbol, ...args: any[]): boolean {
  if (event === 'interactionCreate') {
    const interaction = args[0];
    const guildId = interaction?.guildId || 'default';
    return runWithGuild(guildId, () => (originalEmit as any)(event, ...args));
  }
  if (event === 'messageCreate') {
    const message = args[0];
    const guildId = message?.guildId || 'default';
    return runWithGuild(guildId, () => (originalEmit as any)(event, ...args));
  }
  return (originalEmit as any)(event, ...args);
};

const PREFIX = '!';
const messageCooldowns = new Map<string, number>();

client.on('clientReady', async () => {
  console.log(`=========================================`);
  console.log(`⚔️  VAELKRAG MMORPG BOTU ÇEVRİMİÇİ!`);
  console.log(`👤  Giriş Yapılan Bot: ${client.user?.tag}`);
  console.log(`🌐  Aktif Sunucu Sayısı: ${client.guilds.cache.size}`);
  console.log(`=========================================`);

  // Discord Developer Portal Emojilerini Eşitle
  await syncApplicationEmojis(client);
});

// Yeni Sunucuya Katılma - Sıfırdan Bağımsız Veritabanı Oluştur
client.on('guildCreate', async (guild) => {
  console.log(`🏰 [YENİ SUNUCUYA KATILINDI]: "${guild.name}" (${guild.id})`);
  const guildDb = getGuildDb(guild.id);
  initDatabase(guildDb);
  console.log(`✨ [${guild.name}] için sıfırdan tamamen bağımsız bir Vaelkrag dünyası ve veritabanı kuruldu!`);
});

client.on('guildDelete', async (guild) => {
  console.log(`👋 [SUNUCUDAN AYRILINDI]: "${guild.name}" (${guild.id})`);
  closeGuildDb(guild.id);
});

// Global Etkileşim Zaman Aşımı Bekçisi (Discord 3 Saniye Hatasını Tamamen Önler)
client.on('interactionCreate', async (interaction) => {
  const guildId = interaction.guildId;
  await runWithGuild(guildId, async () => {
    if (interaction.isButton() || interaction.isAnySelectMenu()) {
      setTimeout(async () => {
        try {
          if (!interaction.replied && !interaction.deferred) {
            await interaction.deferUpdate().catch(() => {});
          }
        } catch (_) {}
      }, 2200);
    }
  });
});

client.on('messageCreate', async (message: Message) => {
  if (message.author.bot) return;

  const guildId = message.guildId;
  await runWithGuild(guildId, async () => {
    const userId = message.author.id;

    // 1. Pasif Sohbet Ödülü (Spam Koruması, Günlük Limit & Cooldown)
    const now = Date.now();
    const lastMsgTime = messageCooldowns.get(userId) || 0;
    const config = GAME_BALANCE.CHAT_ACTIVITY;

    if (now - lastMsgTime > config.cooldownMs && message.content.length >= config.minMessageLength) {
      messageCooldowns.set(userId, now);
      const today = new Date().toISOString().split('T')[0];
      const userActivity = db.prepare('SELECT chat_gold_today, chat_date_today FROM users WHERE id = ?').get(userId) as any;

      if (userActivity) {
        const isNewDay = userActivity.chat_date_today !== today;
        const currentGoldToday = isNewDay ? 0 : (userActivity.chat_gold_today || 0);

        if (currentGoldToday < config.dailyMaxGold) {
          db.prepare(`
            UPDATE users 
            SET gold = gold + ?, xp = xp + ?, 
                chat_gold_today = ?, chat_date_today = ?
            WHERE id = ?
          `).run(config.goldReward, config.xpReward, currentGoldToday + config.goldReward, today, userId);
        }
      }
    }

    // 2. Komut Kontrolü
    if (!message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift()?.toLowerCase();

    try {
      // Yalnızca Super Admin için Yönetici Paneli (Tutorial engeli olmadan anında erişim)
      if (command === 'admin' || command === 'yonetici' || command === 'panel') {
        await handleAdmin(message, args);
        return;
      }

      // Herkese açık temel komutlar (Tutorial gerekmez)
      if (command === 'basla' || command === 'kayit' || command === 'rehber' || command === 'tutorial') {
        await handleBasla(message);
        return;
      }

    if (command === 'hikaye' || command === 'lore') {
      await handleHikaye(message);
      return;
    }

    if (command === 'yardim' || command === 'komutlar') {
      await handleYardim(message);
      return;
    }

    if (command === 'skorbord' || command === 'savas' || command === 'skor') {
      await handleSkorbord(message);
      return;
    }

    if (command === 'katil' || command === 'sec') {
      await handleKatil(message, args);
      return;
    }

    // Oyun komutları için Tutorial/Kayıt kontrolü
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    if (!user || user.tutorial_step < 2 || !user.faction) {
      message.reply({
        content: '⚠️ **Vaelkrag topraklarına henüz adım atmadın fani!**\nSavaşa katılmak, avlanmak ve karakterini görmek için önce Kan Yasalarını kabul edip tarafını seçmelisin.\n👉 **Hemen başlamak için:** `!basla` yaz!'
      });
      return;
    }

    // RPG İşlem Komutları
    switch (command) {
      case 'profil':
      case 'karakter':
        await handleProfil(message);
        break;

      case 'sinif':
      case 'class':
      case 'meslek':
        await handleSinif(message);
        break;

      case 'stat':
      case 'statlar':
        await handleStat(message, args);
        break;

      case 'market':
      case 'magaza':
      case 'shop':
        await handleMarket(message);
        break;

      case 'envanter':
      case 'canta':
      case 'inv':
        await handleEnvanter(message);
        break;

      case 'av':
      case 'saldir':
        await handleAv(message);
        break;

      case 'zindan':
      case 'dungeon':
        await handleZindan(message);
        break;

      case 'boss':
      case 'worldboss':
      case 'ortakboss':
        await handleBoss(message, args);
        break;

      case 'koleksiyon':
      case 'beastiary':
      case 'canavarlar':
        await handleKoleksiyon(message);
        break;

      case 'pvpskor':
      case 'pvp':
      case 'arena':
        await handlePvpSkor(message);
        break;

      case 'istatistik':
      case 'stats':
      case 'karne':
        await handleIstatistik(message);
        break;

      case 'duello':
      case 'vs':
        await handleDuello(message, args);
        break;

      case 'dinlen':
      case 'ates':
      case 'iyiles':
        await handleDinlen(message);
        break;

      case 'maden':
      case 'kaz':
      case 'mining':
        await handleMaden(message);
        break;

      case 'balik':
      case 'olta':
      case 'fishing':
        await handleBalik(message);
        break;

      case 'topla':
      case 'bitki':
      case 'botanik':
      case 'cicek':
      case 'herbalism':
        await handleTopla(message);
        break;

      case 'pet':
      case 'yoldas':
      case 'hayvan':
      case 'companion':
        await handlePet(message, args);
        break;

      case 'lonca':
      case 'klan':
      case 'guild':
        await handleLonca(message, args);
        break;

      case 'yagma':
      case 'haydut':
      case 'kamp':
      case 'baskin':
      case 'raidcamp':
        await handleYagma(message);
        break;

      case 'gorev':
      case 'gorevler':
      case 'quest':
        await handleGorev(message);
        break;

      case 'basarim':
      case 'basarimlar':
      case 'achievements':
        await handleBasarim(message);
        break;

      case 'liderlik':
      case 'siralama':
      case 'top':
      case 'leaderboard':
        await handleLiderlik(message);
        break;

      case 'incele':
      case 'bak':
      case 'inspect':
        await handleIncele(message);
        break;

      case 'gelistir':
      case 'upgrade':
        await handleGelistir(message);
        break;

      case 'uret':
      case 'craft':
      case 'demirci':
      case 'forge':
        await handleUret(message, args);
        break;

      case 'grupzindan':
      case 'partizindan':
      case 'raid':
      case 'kooperatif':
        await handleGrupZindan(message, args);
        break;

      case 'fraksiyonboss':
      case 'akin':
      case 'loncaboss':
      case 'fboss':
        await handleFraksiyonBoss(message, args);
        break;

      case 'admin':
        await handleAdmin(message, args);
        break;

      default:
        break;
    }
    } catch (error) {
      console.error(`Komut hatası [${command}]:`, error);
      message.reply({ content: 'Bir terslik oldu! Kadim tanrıların öfkesi sistemi sarstı.' });
    }
  });
});

// Global Hata Yakalayıcılar (Botun askıda kalmasını veya çökmesini önler)
process.on('unhandledRejection', (reason, promise) => {
  console.error('⚠️ [UnhandledRejection]:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('🔥 [UncaughtException]:', err);
});

const token = process.env.DISCORD_TOKEN;
if (!token || token === 'BURAYA_BOT_TOKENINI_YAZ') {
  console.log('⚠️ UYARI: Lütfen .env dosyasına geçerli bir DISCORD_TOKEN ekleyin!');
} else {
  client.login(token);
}
