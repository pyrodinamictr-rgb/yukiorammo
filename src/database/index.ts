import { AsyncLocalStorage } from 'async_hooks';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

export const guildContext = new AsyncLocalStorage<string>();

export const DEFAULT_GUILD_ID = '1569291542953332746';
const GUILDS_DIR = path.join(__dirname, '..', '..', 'data', 'guilds');

if (!fs.existsSync(GUILDS_DIR)) {
  fs.mkdirSync(GUILDS_DIR, { recursive: true });
}

const dbPool = new Map<string, Database.Database>();

export function getGuildDb(guildId?: string | null): Database.Database {
  const safeId = guildId && guildId !== 'global' ? guildId : (guildContext.getStore() || DEFAULT_GUILD_ID);

  if (dbPool.has(safeId)) {
    return dbPool.get(safeId)!;
  }

  const targetPath = path.join(GUILDS_DIR, `${safeId}.db`);

  // İlk ana sunucu için var olan vaelkrag.db'yi koru ve kopyala
  if (!fs.existsSync(targetPath)) {
    const rootDbPath = path.join(__dirname, '..', '..', 'vaelkrag.db');
    if (safeId === DEFAULT_GUILD_ID && fs.existsSync(rootDbPath)) {
      try {
        fs.copyFileSync(rootDbPath, targetPath);
        console.log(`📦 [MIGRATION]: Mevcut vaelkrag.db verileri ${safeId} sunucusu için aktarıldı!`);
      } catch (e) {
        console.error('Kopya hatası:', e);
      }
    }
  }

  const newDb = new Database(targetPath);
  newDb.pragma('journal_mode = WAL');
  newDb.pragma('busy_timeout = 5000');
  newDb.pragma('foreign_keys = ON');
  initDatabase(newDb);
  dbPool.set(safeId, newDb);
  return newDb;
}

export function runWithGuild<T>(guildId: string | null | undefined, fn: () => T): T {
  const safeId = guildId && guildId !== 'global' ? guildId : DEFAULT_GUILD_ID;
  return guildContext.run(safeId, fn);
}

export function resetGuildDatabase(guildId: string): void {
  const safeId = guildId || DEFAULT_GUILD_ID;
  if (dbPool.has(safeId)) {
    const existing = dbPool.get(safeId)!;
    try {
      existing.close();
    } catch (_) {}
    dbPool.delete(safeId);
  }

  const targetPath = path.join(GUILDS_DIR, `${safeId}.db`);
  if (fs.existsSync(targetPath)) {
    try {
      fs.unlinkSync(targetPath);
    } catch (_) {}
  }
  // Yeniden sıfırdan tertemiz oluştur
  const freshDb = getGuildDb(safeId);
  initDatabase(freshDb);
  console.log(`🧹 [VERİ SIFIRLANDI]: ${safeId} sunucusunun veritabanı tamamen sıfırlandı!`);
}

export function closeGuildDb(guildId: string): void {
  if (dbPool.has(guildId)) {
    const existing = dbPool.get(guildId)!;
    try {
      existing.close();
    } catch (_) {}
    dbPool.delete(guildId);
  }
}

export function initDatabase(targetDb?: Database.Database) {
  const db = targetDb || getGuildDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      faction TEXT DEFAULT NULL, -- 'demir' | 'golge'
      class TEXT DEFAULT NULL,   -- 'savasci', 'buyucu', 'suikastci', 'paladin', 'okcu', 'warlock'
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      hp INTEGER DEFAULT 100,
      max_hp INTEGER DEFAULT 100,
      gold INTEGER DEFAULT 200,
      aether INTEGER DEFAULT 0,
      str INTEGER DEFAULT 10,
      int INTEGER DEFAULT 10,
      dex INTEGER DEFAULT 10,
      vit INTEGER DEFAULT 10,
      atk INTEGER DEFAULT 20,
      def INTEGER DEFAULT 8,
      crit REAL DEFAULT 5.0,
      stat_points INTEGER DEFAULT 0,
      rules_accepted INTEGER DEFAULT 0,
      tutorial_step INTEGER DEFAULT 0,
      last_hunt INTEGER DEFAULT 0,
      last_duel INTEGER DEFAULT 0,
      last_dungeon INTEGER DEFAULT 0,
      monsters_killed INTEGER DEFAULT 0,
      dungeons_cleared INTEGER DEFAULT 0,
      duels_won INTEGER DEFAULT 0,
      duels_lost INTEGER DEFAULT 0,
      total_faction_points INTEGER DEFAULT 0,
      chat_gold_today INTEGER DEFAULT 0,
      chat_date_today TEXT DEFAULT '',
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    CREATE TABLE IF NOT EXISTS faction_stats (
      faction TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      score INTEGER DEFAULT 0,
      kills INTEGER DEFAULT 0,
      territories INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      item_name TEXT NOT NULL,
      item_type TEXT NOT NULL, -- 'silah', 'zirh', 'yuzuk', 'tilsim', 'iksir', 'yay', 'asa'
      rarity TEXT DEFAULT 'Yaygın', -- 'Yaygın', 'Nadir', 'Epik', 'Efsanevi', 'Kadim Titan'
      tier INTEGER DEFAULT 0,       -- +0, +1, +2, +3, +4, +5
      atk_bonus INTEGER DEFAULT 0,
      def_bonus INTEGER DEFAULT 0,
      hp_bonus INTEGER DEFAULT 0,
      crit_bonus REAL DEFAULT 0,
      quantity INTEGER DEFAULT 1,
      equipped INTEGER DEFAULT 0,
      description TEXT DEFAULT '',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS combat_locks (
      user_id TEXT PRIMARY KEY,
      combat_type TEXT NOT NULL,
      locked_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_quests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      quest_type TEXT NOT NULL, -- 'kill_monster', 'clear_dungeon', 'win_duel'
      title TEXT NOT NULL,
      target_count INTEGER NOT NULL,
      current_count INTEGER DEFAULT 0,
      gold_reward INTEGER NOT NULL,
      xp_reward INTEGER NOT NULL,
      aether_reward INTEGER DEFAULT 0,
      completed INTEGER DEFAULT 0,
      claimed INTEGER DEFAULT 0,
      created_date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS player_achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      achievement_id TEXT NOT NULL,
      unlocked_at INTEGER NOT NULL,
      UNIQUE(user_id, achievement_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id TEXT NOT NULL,
      target_id TEXT,
      action TEXT NOT NULL,
      details TEXT NOT NULL,
      timestamp INTEGER DEFAULT (strftime('%s', 'now'))
    );

    -- Yaratık Koleksiyonu / Beastiary Tablosu
    CREATE TABLE IF NOT EXISTS monster_kills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      monster_id TEXT NOT NULL,
      kill_count INTEGER DEFAULT 0,
      first_killed_at INTEGER DEFAULT (strftime('%s', 'now')),
      UNIQUE(user_id, monster_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- PvP Maç Geçmişi & Anti-Win Trade Tablosu
    CREATE TABLE IF NOT EXISTS pvp_match_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      challenger_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      winner_id TEXT NOT NULL,
      match_date TEXT NOT NULL,
      timestamp INTEGER DEFAULT (strftime('%s', 'now'))
    );

    -- Ortak Boss (World Boss) Tablosu
    CREATE TABLE IF NOT EXISTS world_boss (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      boss_id TEXT NOT NULL,
      boss_name TEXT NOT NULL,
      max_hp INTEGER NOT NULL,
      current_hp INTEGER NOT NULL,
      status TEXT DEFAULT 'active', -- 'active' | 'defeated' | 'escaped'
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      ended_at INTEGER DEFAULT 0
    );

    -- Ortak Boss Katılımcıları ve Hasar Dağılımı Tablosu
    CREATE TABLE IF NOT EXISTS world_boss_participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      boss_event_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      damage_dealt INTEGER DEFAULT 0,
      attacks_count INTEGER DEFAULT 0,
      reward_claimed INTEGER DEFAULT 0,
      UNIQUE(boss_event_id, user_id),
      FOREIGN KEY (boss_event_id) REFERENCES world_boss(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Zindan Grup / Co-op Partileri
    CREATE TABLE IF NOT EXISTS dungeon_parties (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dungeon_id TEXT NOT NULL,
      leader_id TEXT NOT NULL,
      member_id TEXT DEFAULT NULL,
      current_wave INTEGER DEFAULT 1,
      status TEXT DEFAULT 'open', -- 'open', 'in_combat', 'completed', 'abandoned'
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    -- Loncalar / Klanlar Tablosu
    CREATE TABLE IF NOT EXISTS guilds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      leader_id TEXT NOT NULL,
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      gold_bank INTEGER DEFAULT 0,
      banner_icon TEXT DEFAULT '🛡️',
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    CREATE TABLE IF NOT EXISTS guild_members (
      guild_id INTEGER NOT NULL,
      user_id TEXT PRIMARY KEY,
      role TEXT DEFAULT 'member', -- 'leader' | 'officer' | 'member'
      donated_gold INTEGER DEFAULT 0,
      joined_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (guild_id) REFERENCES guilds(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Meslekler / Lifeskills Tablosu (Madencilik & Balıkçılık)
    CREATE TABLE IF NOT EXISTS user_lifeskills (
      user_id TEXT PRIMARY KEY,
      mining_level INTEGER DEFAULT 1,
      mining_xp INTEGER DEFAULT 0,
      fishing_level INTEGER DEFAULT 1,
      fishing_xp INTEGER DEFAULT 0,
      last_mining INTEGER DEFAULT 0,
      last_fishing INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Haydut Kampları Yağma Tablosu
    CREATE TABLE IF NOT EXISTS user_bandit_raids (
      user_id TEXT PRIMARY KEY,
      last_raid INTEGER DEFAULT 0,
      camps_cleared INTEGER DEFAULT 0,
      total_loot_gold INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Evcil Hayvanlar (Pets & Familiars) Tablosu
    CREATE TABLE IF NOT EXISTS user_pets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      pet_type TEXT NOT NULL,
      name TEXT NOT NULL,
      custom_name TEXT,
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      happiness INTEGER DEFAULT 100,
      active INTEGER DEFAULT 0,
      rarity TEXT DEFAULT 'Nadir',
      bonus_type TEXT NOT NULL,
      bonus_val REAL NOT NULL,
      last_fed INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    INSERT OR IGNORE INTO faction_stats (faction, name, score, kills, territories) 
    VALUES 
      ('demir', 'Demir Tacı Lejyonu', 0, 0, 0),
      ('golge', 'Kara Miras Paktı', 0, 0, 0);
  `);

  // Kolon Güncellemeleri
  const userCols = [
    { name: 'class', type: 'TEXT DEFAULT NULL' },
    { name: 'str', type: 'INTEGER DEFAULT 10' },
    { name: 'int', type: 'INTEGER DEFAULT 10' },
    { name: 'dex', type: 'INTEGER DEFAULT 10' },
    { name: 'vit', type: 'INTEGER DEFAULT 10' },
    { name: 'rules_accepted', type: 'INTEGER DEFAULT 0' },
    { name: 'tutorial_step', type: 'INTEGER DEFAULT 0' },
    { name: 'last_dungeon', type: 'INTEGER DEFAULT 0' },
    { name: 'monsters_killed', type: 'INTEGER DEFAULT 0' },
    { name: 'dungeons_cleared', type: 'INTEGER DEFAULT 0' },
    { name: 'duels_won', type: 'INTEGER DEFAULT 0' },
    { name: 'duels_lost', type: 'INTEGER DEFAULT 0' },
    { name: 'total_faction_points', type: 'INTEGER DEFAULT 0' },
    { name: 'chat_gold_today', type: 'INTEGER DEFAULT 0' },
    { name: 'chat_date_today', type: "TEXT DEFAULT ''" },
    { name: 'last_rest', type: 'INTEGER DEFAULT 0' },
    { name: 'pvp_win_streak', type: 'INTEGER DEFAULT 0' },
    { name: 'pvp_max_streak', type: 'INTEGER DEFAULT 0' },
    { name: 'pvp_draws', type: 'INTEGER DEFAULT 0' },
    { name: 'daily_pvp_rewards', type: 'INTEGER DEFAULT 0' },
    { name: 'last_pvp_reward_date', type: "TEXT DEFAULT ''" },
    { name: 'boss_damage_dealt', type: 'INTEGER DEFAULT 0' },
    { name: 'boss_battles_joined', type: 'INTEGER DEFAULT 0' },
    { name: 'mini_bosses_killed', type: 'INTEGER DEFAULT 0' },
    { name: 'world_bosses_killed', type: 'INTEGER DEFAULT 0' },
    { name: 'legendary_found', type: 'INTEGER DEFAULT 0' },
    { name: 'title', type: "TEXT DEFAULT 'Yolcu'" }
  ];

  for (const col of userCols) {
    try {
      db.prepare(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`).run();
    } catch (_) {}
  }

  const invCols = [
    { name: 'rarity', type: "TEXT DEFAULT 'Yaygın'" },
    { name: 'tier', type: 'INTEGER DEFAULT 0' },
    { name: 'hp_bonus', type: 'INTEGER DEFAULT 0' },
    { name: 'crit_bonus', type: 'REAL DEFAULT 0' },
    { name: 'quantity', type: 'INTEGER DEFAULT 1' },
    { name: 'set_id', type: 'TEXT DEFAULT NULL' },
    { name: 'passive_effect', type: 'TEXT DEFAULT NULL' },
    { name: 'icon', type: 'TEXT DEFAULT NULL' },
    { name: 'description', type: "TEXT DEFAULT ''" }
  ];

  for (const col of invCols) {
    try {
      db.prepare(`ALTER TABLE inventory ADD COLUMN ${col.name} ${col.type}`).run();
    } catch (_) {}
  }

  const worldBossCols = [
    { name: 'category', type: "TEXT DEFAULT 'world'" },
    { name: 'phase', type: 'INTEGER DEFAULT 1' },
    { name: 'telegraph', type: 'TEXT DEFAULT NULL' },
    { name: 'weakness', type: 'TEXT DEFAULT NULL' }
  ];

  for (const col of worldBossCols) {
    try {
      db.prepare(`ALTER TABLE world_boss ADD COLUMN ${col.name} ${col.type}`).run();
    } catch (_) {}
  }

  const lifeskillCols = [
    { name: 'gathering_level', type: 'INTEGER DEFAULT 1' },
    { name: 'gathering_xp', type: 'INTEGER DEFAULT 0' },
    { name: 'last_gathering', type: 'INTEGER DEFAULT 0' },
    { name: 'crafting_level', type: 'INTEGER DEFAULT 1' },
    { name: 'crafting_xp', type: 'INTEGER DEFAULT 0' },
    { name: 'masterwork_count', type: 'INTEGER DEFAULT 0' }
  ];

  for (const col of lifeskillCols) {
    try {
      db.prepare(`ALTER TABLE user_lifeskills ADD COLUMN ${col.name} ${col.type}`).run();
    } catch (_) {}
  }

  const petCols = [
    { name: 'stage', type: 'INTEGER DEFAULT 1' },
    { name: 'skill_name', type: 'TEXT DEFAULT NULL' },
    { name: 'skill_desc', type: 'TEXT DEFAULT NULL' },
    { name: 'expedition_zone', type: 'TEXT DEFAULT NULL' },
    { name: 'expedition_end', type: 'INTEGER DEFAULT 0' },
    { name: 'pet_collar', type: 'TEXT DEFAULT NULL' },
    { name: 'loyalty', type: 'INTEGER DEFAULT 100' }
  ];

  for (const col of petCols) {
    try {
      db.prepare(`ALTER TABLE user_pets ADD COLUMN ${col.name} ${col.type}`).run();
    } catch (_) {}
  }
}

// Global saydam Proxy
const db = new Proxy({} as Database.Database, {
  get(_target, prop) {
    const actualDb = getGuildDb();
    const value = (actualDb as any)[prop];
    if (typeof value === 'function') {
      return value.bind(actualDb);
    }
    return value;
  }
});

export default db;
