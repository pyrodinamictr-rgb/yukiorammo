import { Message, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import db from '../database';
import { EMOJIS } from '../utils/emojis';
import { CLASSES } from '../constants/classes';
import { ALL_MONSTERS } from '../constants/monsters';
import { generateBanner } from '../services/bannerService';

export async function handleIstatistik(message: Message) {
  const targetUser = message.mentions.users.first() || message.author;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(targetUser.id) as any;

  if (!user || !user.faction) {
    const isSelf = targetUser.id === message.author.id;
    return message.reply({
      content: isSelf 
        ? 'Henüz bir fraksiyona katılmadın fani! Başlamak için `!basla` yazmalısın.' 
        : 'Bu fani henüz hiçbir sancağa kan yemini etmemiş!'
    });
  }

  const userClass = user.class && CLASSES[user.class] ? CLASSES[user.class].name : 'Acemi Savaşçı';
  const factionName = user.faction === 'demir' ? `${EMOJIS.demir} Demir Tacı Lejyonu` : `${EMOJIS.golge} Kara Miras Paktı`;

  // PvP Bilgileri
  const wins = user.duels_won || 0;
  const losses = user.duels_lost || 0;
  const totalDuels = wins + losses;
  const winRate = totalDuels > 0 ? Math.round((wins / totalDuels) * 100) : 0;
  const streak = user.pvp_win_streak || 0;
  const maxStreak = user.pvp_max_streak || 0;

  // Koleksiyon & Av Bilgileri
  const totalKills = user.monsters_killed || 0;
  const discoveredTypes = (db.prepare('SELECT COUNT(*) as count FROM monster_kills WHERE user_id = ?').get(targetUser.id) as any)?.count || 0;
  const totalMonsters = ALL_MONSTERS.length;
  const dungeonsCleared = user.dungeons_cleared || 0;

  // Dünya Bossu Bilgileri
  const bossBattles = user.boss_battles_joined || 0;
  const bossDamage = user.boss_damage_dealt || 0;

  // Başarım Sayısı
  const achievementsCount = (db.prepare('SELECT COUNT(*) as count FROM player_achievements WHERE user_id = ?').get(targetUser.id) as any)?.count || 0;

  const bannerPath = await generateBanner('basarim');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const embed = new EmbedBuilder()
    .setColor(user.faction === 'demir' ? '#ff3b30' : '#af52de')
    .setTitle(`${EMOJIS.koleksiyon} KAPSAMLI OYUNCU İSTATİSTİK RAPORU`)
    .setDescription(
      `### 👤 **${targetUser.username}** [${user.title || 'Yolcu'}]\n` +
      `🚩 **Fraksiyon:** ${factionName}\n` +
      `🛡️ **Sınıf:** ${userClass} • **Seviye:** ${user.level} *(${user.xp}/${user.level * 100} XP)*\n\n` +
      `──────────────────────────────\n` +
      `### ${EMOJIS.kurt} AV VE ZİNDAN KARNESİ\n` +
      `• ${EMOJIS.kilic} **Toplam Katledilen Canavar:** \`${totalKills}\`\n` +
      `• ${EMOJIS.koleksiyon} **Yaratık Koleksiyonu:** \`${discoveredTypes} / ${totalMonsters}\` Tür Keşfedildi\n` +
      `• ${EMOJIS.zindan} **Temizlenen Titan Zindanı:** \`${dungeonsCleared}\`\n` +
      `• ${EMOJIS.boss} **Dünya Bossu Katılımı:** \`${bossBattles}\` Sefer\n` +
      `• ${EMOJIS.ates} **Toplam Boss Hasarı:** \`${bossDamage}\` Hasar\n\n` +
      `──────────────────────────────\n` +
      `### ${EMOJIS.duello} PVP & ARENA KARNESİ\n` +
      `• ${EMOJIS.duello} **Toplam Düello:** \`${totalDuels}\`\n` +
      `• ${EMOJIS.zafer} **Galibiyet:** \`${wins}\` • ${EMOJIS.olum} **Mağlubiyet:** \`${losses}\`\n` +
      `• ${EMOJIS.yildiz} **Kazanma Oranı:** \`%${winRate}\`\n` +
      `• ${EMOJIS.ates} **Mevcut Seri:** \`${streak}\` • ${EMOJIS.tac} **En Yüksek Seri:** \`${maxStreak}\`\n\n` +
      `──────────────────────────────\n` +
      `### ${EMOJIS.sandik} SERVET & ŞEREF\n` +
      `• ${EMOJIS.altin} **Kül Altını:** \`${user.gold}\`\n` +
      `• ${EMOJIS.aether} **İlahi İlik (Aether):** \`${user.aether}\`\n` +
      `• ${EMOJIS.basarim} **Kazanılan Başarım:** \`${achievementsCount}\` Adet`
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Yukiora MMO • Profil kartı için: !profil | Koleksiyon: !koleksiyon' });

  return message.reply({ embeds: [embed], files: [attachment] });
}
