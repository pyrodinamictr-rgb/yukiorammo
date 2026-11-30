import db from '../database';

const STALE_LOCK_SECONDS = 120; // 2 dakikadan eski kilitler askıda kalmış sayılır

export function acquireCombatLock(userId: string, combatType: string): boolean {
  const now = Math.floor(Date.now() / 1000);

  // Eski bayat kilitleri temizle
  db.prepare(`
    DELETE FROM combat_locks 
    WHERE user_id = ? AND (? - locked_at) > ?
  `).run(userId, now, STALE_LOCK_SECONDS);

  try {
    const res = db.prepare(`
      INSERT INTO combat_locks (user_id, combat_type, locked_at)
      VALUES (?, ?, ?)
    `).run(userId, combatType, now);
    return res.changes > 0;
  } catch (err: any) {
    // PRIMARY KEY UNIQUE constraint ihlali -> zaten savaşta
    return false;
  }
}

export function releaseCombatLock(userId: string): void {
  try {
    db.prepare('DELETE FROM combat_locks WHERE user_id = ?').run(userId);
  } catch (err: any) {
    console.error(`Kilit bırakma hatası (${userId}):`, err.message);
  }
}

export function isUserInCombat(userId: string): boolean {
  const now = Math.floor(Date.now() / 1000);
  const lock = db.prepare(`
    SELECT * FROM combat_locks 
    WHERE user_id = ? AND (? - locked_at) <= ?
  `).get(userId, now, STALE_LOCK_SECONDS) as any;

  return !!lock;
}
