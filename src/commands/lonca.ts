import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ComponentType,
  AttachmentBuilder 
} from 'discord.js';
import db from '../database';
import { EMOJIS } from '../utils/emojis';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

const GUILD_CREATION_COST = 500;
const MAX_MEMBERS_PER_GUILD = 15;

export async function handleLonca(message: Message, args: string[] = []) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Bir loncaya katılmadan veya kurmadan önce fraksiyon seçmelisin: `!basla`' });
  }

  const subCommand = args[0]?.toLowerCase();

  // 1. LONCA KURMA: !lonca kur <İsim>
  if (subCommand === 'kur' || subCommand === 'create') {
    const guildName = args.slice(1).join(' ').trim();
    if (!guildName || guildName.length < 3 || guildName.length > 24) {
      return message.reply({
        content: `⚠️ Lütfen 3 ile 24 karakter arasında bir lonca ismi belirt!\nÖrnek: \`!lonca kur Akkor Muhafızlar\``
      });
    }

    const existingMembership = db.prepare('SELECT * FROM guild_members WHERE user_id = ?').get(userId) as any;
    if (existingMembership) {
      return message.reply({ content: 'Zaten bir loncaya üyesin! Yeni kurmak için önce mevcut loncandan ayrılmalısın: `!lonca ayril`' });
    }

    const nameCheck = db.prepare('SELECT * FROM guilds WHERE LOWER(name) = LOWER(?)').get(guildName);
    if (nameCheck) {
      return message.reply({ content: `⚠️ **${guildName}** isminde bir lonca zaten mevcut! Başka bir isim seçmelisin.` });
    }

    if (user.gold < GUILD_CREATION_COST) {
      return message.reply({
        content: `⚠️ Yetersiz altın! Bir lonca kurmak için **${GUILD_CREATION_COST}** ${EMOJIS.altin} Kül Altınına ihtiyacın var. (Mevcut Altının: ${user.gold})`
      });
    }

    // Altını kes ve loncayı oluştur
    db.prepare('UPDATE users SET gold = gold - ? WHERE id = ?').run(GUILD_CREATION_COST, userId);
    const res = db.prepare(`
      INSERT INTO guilds (name, leader_id, level, xp, gold_bank, banner_icon)
      VALUES (?, ?, 1, 0, 100, '🛡️')
    `).run(guildName, userId);

    const guildId = res.lastInsertRowid;
    db.prepare(`
      INSERT INTO guild_members (guild_id, user_id, role, donated_gold)
      VALUES (?, ?, 'leader', ?)
    `).run(guildId, userId, GUILD_CREATION_COST);

    return message.reply({
      content: `🎉 **TEBRİKLER!** **${guildName}** loncası resmen kuruldu!\nArtık arkadaşlarını davet edebilirsin: \`!lonca davet @Kullanıcı\`\nLonca paneli için: \`!lonca\``
    });
  }

  // 2. LONCA LİSTESİ: !lonca liste
  if (subCommand === 'liste' || subCommand === 'sirala') {
    const guilds = db.prepare(`
      SELECT g.*, COUNT(m.user_id) as member_count 
      FROM guilds g
      LEFT JOIN guild_members m ON g.id = m.guild_id
      GROUP BY g.id
      ORDER BY g.level DESC, g.xp DESC, g.gold_bank DESC
      LIMIT 10
    `).all() as any[];

    const bannerPath = await generateBanner('lonca');
    const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

    const lines = guilds.length > 0
      ? guilds.map((g, idx) => {
          const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `**${idx + 1}.**`;
          return `${medal} ${g.banner_icon} **${g.name}** [Seviye ${g.level}] — 👥 \`${g.member_count}/${MAX_MEMBERS_PER_GUILD}\` Üye | 💰 \`${g.gold_bank}\` Altın`;
        }).join('\n\n')
      : '*Henüz sunucuda kurulmuş bir lonca bulunmuyor. İlk loncayı sen kur: `!lonca kur <İsim>`*';

    const embed = new EmbedBuilder()
      .setColor('#8b5cf6')
      .setTitle(`🛡️ VAELKRAG EN GÜÇLÜ LONCALAR SIRALAMASI`)
      .setDescription(safeDescription(lines, 3900))
      .setImage('attachment://banner.png')
      .setFooter({ text: 'Yukiora MMO • Lonca Sistemi' });

    return message.reply({ embeds: [embed], files: [attachment] });
  }

  // 3. LONCA DAVETİ: !lonca davet @kullanici
  if (subCommand === 'davet' || subCommand === 'invite') {
    const myMembership = db.prepare('SELECT m.*, g.name as guild_name, g.id as g_id FROM guild_members m JOIN guilds g ON m.guild_id = g.id WHERE m.user_id = ?').get(userId) as any;
    if (!myMembership || (myMembership.role !== 'leader' && myMembership.role !== 'officer')) {
      return message.reply({ content: 'Loncaya yeni üye davet etmek için Lonca Lideri veya Subay olmalısın!' });
    }

    const targetUser = message.mentions.users.first();
    if (!targetUser || targetUser.bot || targetUser.id === userId) {
      return message.reply({ content: 'Lütfen loncana davet etmek istediğin bir oyuncuyu etiketle: `!lonca davet @Kullanıcı`' });
    }

    const targetMembership = db.prepare('SELECT * FROM guild_members WHERE user_id = ?').get(targetUser.id);
    if (targetMembership) {
      return message.reply({ content: `**${targetUser.username}** zaten başka bir loncaya üye!` });
    }

    const currentCount = db.prepare('SELECT COUNT(*) as count FROM guild_members WHERE guild_id = ?').get(myMembership.g_id) as any;
    if (currentCount.count >= MAX_MEMBERS_PER_GUILD) {
      return message.reply({ content: `Loncanız maksimum üye sınırına (${MAX_MEMBERS_PER_GUILD}) ulaştı!` });
    }

    const inviteEmbed = new EmbedBuilder()
      .setColor('#8b5cf6')
      .setTitle(`📜 LONCA KATILIM DAVETİ`)
      .setDescription(
        `**${targetUser.username}**, seni **${myMembership.guild_name}** loncasına katılmaya davet etti!\n\n` +
        `Bu loncaya katılarak klan pasiflerinden yararlanabilir, ortak kasayı güçlendirebilirsin.`
      )
      .setFooter({ text: '60 saniye içinde yanıt vermelisin' });

    const acceptBtn = new ButtonBuilder().setCustomId('guild_accept').setLabel('Kabul Et').setEmoji('✅').setStyle(ButtonStyle.Success);
    const declineBtn = new ButtonBuilder().setCustomId('guild_decline').setLabel('Reddet').setEmoji('❌').setStyle(ButtonStyle.Secondary);
    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(acceptBtn, declineBtn);

    const inviteMsg = await message.reply({
      content: `<@${targetUser.id}>`,
      embeds: [inviteEmbed],
      components: [row]
    });

    const collector = inviteMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 60000
    });

    collector.on('collect', async (interaction: any) => {
      if (interaction.user.id !== targetUser.id) {
        await interaction.reply({ content: 'Bu davet sana gelmedi!', ephemeral: true }).catch(() => {});
        return;
      }

      await interaction.deferUpdate().catch(() => {});
      collector.stop();

      if (interaction.customId === 'guild_accept') {
        db.prepare(`
          INSERT INTO guild_members (guild_id, user_id, role, donated_gold)
          VALUES (?, ?, 'member', 0)
        `).run(myMembership.g_id, targetUser.id);

        await inviteMsg.edit({
          content: `🎉 <@${targetUser.id}>, **${myMembership.guild_name}** loncasına katıldı!`,
          embeds: [],
          components: []
        }).catch(() => {});
      } else {
        await inviteMsg.edit({
          content: `❌ <@${targetUser.id}> daveti reddetti.`,
          embeds: [],
          components: []
        }).catch(() => {});
      }
    });
    return;
  }

  // 4. LONCA BAĞIŞI: !lonca bagis <miktar>
  if (subCommand === 'bagis' || subCommand === 'donate') {
    const amount = parseInt(args[1], 10);
    if (!amount || amount <= 0) {
      return message.reply({ content: 'Lütfen bağışlamak istediğin geçerli bir altın miktarı gir! Örnek: `!lonca bagis 100`' });
    }

    const myMembership = db.prepare('SELECT * FROM guild_members WHERE user_id = ?').get(userId) as any;
    if (!myMembership) {
      return message.reply({ content: 'Bağış yapmak için önce bir loncaya üye olmalısın!' });
    }

    if (user.gold < amount) {
      return message.reply({ content: `Yetersiz altın! Sende \`${user.gold}\` altın var.` });
    }

    db.prepare('UPDATE users SET gold = gold - ? WHERE id = ?').run(amount, userId);
    db.prepare('UPDATE guild_members SET donated_gold = donated_gold + ? WHERE user_id = ?').run(amount, userId);

    const guild = db.prepare('SELECT * FROM guilds WHERE id = ?').get(myMembership.guild_id) as any;
    let newXp = guild.xp + amount;
    let newLvl = guild.level;
    let lvlUpNotice = '';

    const reqXp = newLvl * 1000;
    if (newXp >= reqXp && newLvl < 5) {
      newLvl += 1;
      newXp -= reqXp;
      lvlUpNotice = `\n\n🎉 **LONCANIZ SEVİYE ATLADI! [Seviye ${newLvl}]**\nTüm üyelere yeni klan pasifleri açıldı!`;
    }

    db.prepare('UPDATE guilds SET gold_bank = gold_bank + ?, xp = ?, level = ? WHERE id = ?').run(amount, newXp, newLvl, myMembership.guild_id);

    return message.reply({
      content: `💰 **Lonca kasasına \`+${amount}\` Kül Altını bağışladın!**\nLoncan \`+${amount}\` XP kazandı.${lvlUpNotice}`
    });
  }

  // 5. LONCADAN AYRILMA: !lonca ayril
  if (subCommand === 'ayril' || subCommand === 'leave') {
    const myMembership = db.prepare('SELECT m.*, g.name as g_name FROM guild_members m JOIN guilds g ON m.guild_id = g.id WHERE m.user_id = ?').get(userId) as any;
    if (!myMembership) {
      return message.reply({ content: 'Zaten bir loncaya üye değilsin!' });
    }

    if (myMembership.role === 'leader') {
      const otherMembers = db.prepare('SELECT * FROM guild_members WHERE guild_id = ? AND user_id != ?').all(myMembership.guild_id, userId) as any[];
      if (otherMembers.length > 0) {
        // Liderliği başka birine devret
        db.prepare("UPDATE guild_members SET role = 'leader' WHERE user_id = ?").run(otherMembers[0].user_id);
        db.prepare('UPDATE guilds SET leader_id = ? WHERE id = ?').run(otherMembers[0].user_id, myMembership.guild_id);
      } else {
        // Kimse kalmadıysa loncayı sil
        db.prepare('DELETE FROM guilds WHERE id = ?').run(myMembership.guild_id);
      }
    }

    db.prepare('DELETE FROM guild_members WHERE user_id = ?').run(userId);
    return message.reply({ content: `🚪 **${myMembership.g_name}** loncasından ayrıldın.` });
  }

  // 6. ANA LONCA PANELİ: !lonca
  const myMembership = db.prepare(`
    SELECT m.*, g.name as guild_name, g.level as g_level, g.xp as g_xp, g.gold_bank as g_bank, g.leader_id as g_leader, g.banner_icon as g_icon
    FROM guild_members m
    JOIN guilds g ON m.guild_id = g.id
    WHERE m.user_id = ?
  `).get(userId) as any;

  const bannerPath = await generateBanner('lonca');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  // Oyuncu bir loncaya üye DEĞİLSE
  if (!myMembership) {
    const embed = new EmbedBuilder()
      .setColor('#8b5cf6')
      .setTitle(`🛡️ VAELKRAG LONCALAR BİRLİĞİ`)
      .setDescription(
        safeDescription(
          `Vaelkrag topraklarında tek başına hayatta kalmak zordur fani! Bir loncaya katılarak klan bonusları kazanabilir, klan savaşlarında yerini alabilirsin.\n\n` +
          `**Lonca Komutları:**\n` +
          `• \`!lonca kur <İsim>\` — **Kendi Loncani Kur:** 500 Altın karşılığı lonca oluştur.\n` +
          `• \`!lonca liste\` — Sunucudaki en güçlü loncaları ve seviyelerini gör.\n` +
          `• \`!lonca davet @kullanici\` — Lider veya subay olarak birini loncana al.\n` +
          `• \`!lonca bagis <miktar>\` — Lonca kasasını güçlendir ve seviye atlat.\n` +
          `• \`!lonca ayril\` — Mevcut loncandan ayrıl.\n\n` +
          `*Aşağıdaki butona basarak en iyi loncaları inceleyebilirsin:*`
        )
      )
      .setImage('attachment://banner.png')
      .setFooter({ text: 'Klanını kur • Birlikte güçlenin' });

    const listBtn = new ButtonBuilder().setCustomId('guild_quick_list').setLabel('En Güçlü Loncalar').setEmoji('🏆').setStyle(ButtonStyle.Primary);
    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(listBtn);

    return message.reply({ embeds: [embed], components: [row], files: [attachment] });
  }

  // Oyuncu bir loncaya ÜYE İSE
  const members = db.prepare(`
    SELECT m.*, u.username 
    FROM guild_members m
    JOIN users u ON m.user_id = u.id
    WHERE m.guild_id = ?
    ORDER BY CASE WHEN m.role = 'leader' THEN 1 WHEN m.role = 'officer' THEN 2 ELSE 3 END, m.donated_gold DESC
  `).all(myMembership.guild_id) as any[];

  const memberLines = members.map(m => {
    const badge = m.role === 'leader' ? '👑 [Lider]' : m.role === 'officer' ? '⚔️ [Subay]' : '🛡️ [Üye]';
    return `• ${badge} **${m.username}** — Bağış: \`${m.donated_gold}\` Altın`;
  }).join('\n');

  const PASSIVES_BY_LEVEL: Record<number, string> = {
    1: '• Lv.1: Kardeşlik Bağı (+%3 XP)',
    2: '• Lv.2: Savaş Çadırı (+5 Saldırı, +5 Savunma)',
    3: '• Lv.3: Zengin Hazine (+%10 Altın Ganimeti)',
    4: '• Lv.4: Titan Dayanışması (+80 Maksimum Can)',
    5: '• Lv.5: Efsanevi Klan Sancağı (+%5 Kritik, +%5 Şans)'
  };

  const unlockedPassives = Object.entries(PASSIVES_BY_LEVEL)
    .filter(([lvl]) => myMembership.g_level >= parseInt(lvl, 10))
    .map(([_, desc]) => desc)
    .join('\n');

  const reqXp = myMembership.g_level * 1000;

  const guildEmbed = new EmbedBuilder()
    .setColor('#8b5cf6')
    .setTitle(`${myMembership.g_icon} LONCA: ${myMembership.guild_name.toUpperCase()} [Seviye ${myMembership.g_level}]`)
    .setDescription(
      safeDescription(
        `👑 **Lonca Lideri:** <@${myMembership.g_leader}>\n` +
        `💰 **Lonca Kasası:** \`${myMembership.g_bank}\` ${EMOJIS.altin} Kül Altını\n` +
        `📊 **Lonca Deneyimi:** \`${myMembership.g_xp} / ${reqXp}\` XP\n` +
        `👥 **Üye Sayısı:** \`[${members.length} / ${MAX_MEMBERS_PER_GUILD}]\`\n\n` +
        `### ✨ Aktif Lonca Pasif Bonusları\n${unlockedPassives || '*Henüz aktif pasif yok.*'}\n\n` +
        `### 👥 Lonca Üyeleri\n${memberLines}\n\n` +
        `──────────────────────────────\n` +
        `*Bağış yapmak için: \`!lonca bagis [Miktar]\` | Davet: \`!lonca davet @üye\`*`
      )
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Yukiora MMO • Birlikten kuvvet doğar' });

  return message.reply({ embeds: [guildEmbed], files: [attachment] });
}
