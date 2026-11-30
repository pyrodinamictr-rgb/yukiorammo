import { Message, EmbedBuilder } from 'discord.js';
import db from '../database';

export async function handleKatil(message: Message, args: string[]) {
  const factionArg = args[0]?.toLowerCase();

  if (!factionArg || (factionArg !== 'demir' && factionArg !== 'golge')) {
    const errorEmbed = new EmbedBuilder()
      .setColor('#8B0000')
      .setTitle('⚠️ Hatalı Fraksiyon Seçimi')
      .setDescription(
        'Safını seçmek için aşağıdaki komutlardan birini kullanmalısın:\n\n' +
        '🔴 `!katil demir` — **Demir Tacı Lejyonu** *(Alev, Çelik, Kudret)*\n' +
        '🟣 `!katil golge` — **Kara Miras Paktı** *(Sis, Sessizlik, Büyü)*\n\n' +
        'Hikayeyi yeniden okumak istersen: `!hikaye`'
      );
    return message.reply({ embeds: [errorEmbed] });
  }

  const userId = message.author.id;
  const username = message.author.username;

  // Kullanıcı zaten var mı?
  const existingUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (existingUser && existingUser.faction) {
    const currentFactionName = existingUser.faction === 'demir' ? 'Demir Tacı Lejyonu' : 'Kara Miras Paktı';
    return message.reply({
      content: `Zaten **${currentFactionName}** sancağına kan yemini ettin! Yemin bozulamaz fani!`
    });
  }

  const isDemir = factionArg === 'demir';
  const factionName = isDemir ? 'Demir Tacı Lejyonu' : 'Kara Miras Paktı';
  const factionColor = isDemir ? '#ff3b30' : '#af52de';
  const slogan = isDemir 
    ? '“Kanımız Demir, Nefesimiz Kül!”' 
    : '“Gözlerini kapa; karanlık asla yalan söylemez!”';

  // Veritabanına kaydet
  if (!existingUser) {
    db.prepare(`
      INSERT INTO users (id, username, faction, class, level, xp, hp, max_hp, gold, aether, atk, def, crit)
      VALUES (?, ?, ?, 'Çırak', 1, 0, 100, 100, 150, 0, 18, 6, 5.0)
    `).run(userId, username, factionArg);
  } else {
    db.prepare('UPDATE users SET faction = ? WHERE id = ?').run(factionArg, userId);
  }

  // Discord Rolü Verme (Varsa verir, yoksa oluşturur)
  const roleName = isDemir ? 'Demir Tacı Lejyonu' : 'Kara Miras Paktı';
  const guild = message.guild;
  if (guild) {
    try {
      let role = guild.roles.cache.find(r => r.name === roleName);
      if (!role && guild.members.me?.permissions.has('ManageRoles')) {
        role = await guild.roles.create({
          name: roleName,
          color: isDemir ? 0xd32f2f : 0x7b1fa2,
          reason: 'Vaelkrag MMORPG Fraksiyon Rolü'
        });
      }
      if (role && message.member) {
        await message.member.roles.add(role);
      }
    } catch (err) {
      console.error('Rol verme hatası:', err);
    }
  }

  const embed = new EmbedBuilder()
    .setColor(factionColor)
    .setTitle(`⚔️ KAN YEMİNİ KABUL EDİLDİ: ${factionName.toUpperCase()}`)
    .setDescription(
      `**${username}**, artık bu kadim savaşta bir nefersin!\n\n` +
      `📜 *${slogan}*\n\n` +
      `🎁 **Başlangıç Hediyesi:** \`150\` Kül Altını çantana eklendi.\n` +
      `🗡️ **Sıradaki Adım:** \n` +
      `• \`!profil\` yazarak karakter kartına bak.\n` +
      `• \`!av\` yazarak çorak topraklarda canavar avına çık ve seviye atla!\n` +
      `• \`!duello @kullanici\` ile karşı fraksiyondan birine meydan oku!`
    )
    .setFooter({ text: 'Vaelkrag Savaş Meydanı • Safını Asla Terk Etme' });

  return message.reply({ embeds: [embed] });
}
