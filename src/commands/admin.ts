import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ComponentType 
} from 'discord.js';
import db, { resetGuildDatabase } from '../database';
import { EMOJIS } from '../utils/emojis';
import { WORLD_BOSS_TEMPLATES } from './boss';

// YALNIZCA BU ID YÖNETİCİ PANELİNİ KULLANABİLİR
export const SUPER_ADMIN_ID = '495405727758942209';

// Sunucu bazlı 2x etkinlik durumu
export const SERVER_EVENTS: Record<string, { doubleXpUntil: number; doubleGoldUntil: number }> = {};

export async function handleAdmin(message: Message, args: string[]) {
  // 1. KESİN YETKİ KONTROLÜ
  if (message.author.id !== SUPER_ADMIN_ID) {
    return message.reply({
      content: `${EMOJIS.olum || '💀'} **YETKİSİZ ERİŞİM!**\nBu kadim yönetim konsolu kilitlidir! Yalnızca Yüce Efendi (<@${SUPER_ADMIN_ID}>) bu paneli kullanabilir.`
    });
  }

  const subCommand = args[0]?.toLowerCase();
  const guildId = message.guild?.id || 'default';
  const guildName = message.guild?.name || 'Vaelkrag Mabedi';

  // Eğer parametresiz !admin veya !panel veya !yonetici yazıldıysa İnteraktif Paneli Aç
  if (!subCommand) {
    return renderAdminPanel(message);
  }

  const adminId = message.author.id;

  // 2. SUNUCU SIFIRLAMA KOMUTU
  if (subCommand === 'sunucusifirla' || subCommand === 'wipeserver') {
    resetGuildDatabase(guildId);

    // Fraksiyon Rollerini Otomatik Geri Çek
    let revokedCount = 0;
    if (message.guild) {
      try {
        const demirRole = message.guild.roles.cache.find(r => r.name === 'Demir Tacı Lejyonu');
        const golgeRole = message.guild.roles.cache.find(r => r.name === 'Kara Miras Paktı');

        if (demirRole) {
          for (const [_, member] of demirRole.members) {
            await member.roles.remove(demirRole).catch(() => {});
            revokedCount++;
          }
        }
        if (golgeRole) {
          for (const [_, member] of golgeRole.members) {
            await member.roles.remove(golgeRole).catch(() => {});
            revokedCount++;
          }
        }
      } catch (err) {
        console.error('Sunucu sıfırlama rol çekme hatası:', err);
      }
    }

    return message.reply({
      content: `💥 **SUNUCU VERİLERİ SIFIRLANDI!**\n**${guildName}** (${guildId}) sunucusundaki tüm oyuncu kayıtları, envanterler, bosslar ve fraksiyon puanları tamamen temizlendi ve sıfırdan başlatıldı!\n🎭 **Fraksiyon Rolleri:** Sunucudaki üyelerden tüm fraksiyon rolleri otomatik olarak geri çekildi (${revokedCount} üye).`
    });
  }

  // 3. DÜNYA BOSSU SPAWN ETME
  if (subCommand === 'bossspawn' || subCommand === 'boss') {
    const existingActive = db.prepare("SELECT * FROM world_boss WHERE status = 'active' ORDER BY id DESC LIMIT 1").get() as any;
    if (existingActive) {
      db.prepare("UPDATE world_boss SET status = 'escaped' WHERE id = ?").run(existingActive.id);
    }

    const template = WORLD_BOSS_TEMPLATES[Math.floor(Math.random() * WORLD_BOSS_TEMPLATES.length)];
    const res = db.prepare(`
      INSERT INTO world_boss (boss_id, boss_name, max_hp, current_hp, status, category, phase, created_at)
      VALUES (?, ?, ?, ?, 'active', ?, 1, strftime('%s', 'now'))
    `).run(template.id, template.name, template.maxHp, template.maxHp, template.category);

    return message.reply({
      content: `🚨 **YÜCE EFENDİ DÜNYA BOSSU ÇAĞIRDI!**\n${EMOJIS.tac || '👑'} **[${template.category.toUpperCase()}]** **${template.name}** Vaelkrag topraklarına indi! (Can: ${template.maxHp})\nSavaşa hücum edin: \`!boss\``
    });
  }

  // 4. 2X BEREKET ETKİNLİĞİ BAŞLAT
  if (subCommand === 'etkinlik' || subCommand === 'event') {
    const durationMinutes = parseInt(args[1] || '60', 10);
    const expireTime = Date.now() + durationMinutes * 60 * 1000;
    SERVER_EVENTS[guildId] = { doubleXpUntil: expireTime, doubleGoldUntil: expireTime };

    return message.reply({
      content: `⚡ **KUTSAL BEREKET SAATİ BAŞLADI!**\nÖnümüzdeki **${durationMinutes} dakika** boyunca bu sunucuda tüm canavar avları ve zindanlarda **2X XP ve 2X ALTIN** geçerli!`
    });
  }

  // 5. Fraksiyon Savaş Skoru Düzenleme
  if (subCommand === 'skor') {
    const factionKey = args[1]?.toLowerCase();
    const amount = parseInt(args[2], 10);

    if ((factionKey !== 'demir' && factionKey !== 'golge') || isNaN(amount)) {
      return message.reply({ content: 'Kullanım: `!admin skor [demir|golge] [miktar]`' });
    }

    db.prepare('UPDATE faction_stats SET score = score + ? WHERE faction = ?').run(amount, factionKey);
    db.prepare('INSERT INTO audit_logs (admin_id, action, details) VALUES (?, ?, ?)')
      .run(adminId, 'UPDATE_SCORE', `${factionKey} fraksiyonuna ${amount} puan eklendi.`);

    return message.reply({ content: `${EMOJIS.onay || '✅'} **${factionKey.toUpperCase()}** fraksiyonuna \`+${amount}\` Savaş Puanı eklendi!` });
  }

  // Oyuncu bazlı komutlar
  const targetUser = message.mentions.users.first();
  if (!targetUser) {
    return message.reply({ 
      content: 'İşlem yapılacak oyuncuyu etiketlemelisin! Örnek: `!admin altin @kullanici 500`\nPanel için: `!admin`' 
    });
  }

  const targetId = targetUser.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId) as any;

  if (!user) {
    return message.reply({ content: 'Bu kullanıcının bu sunucuda henüz bir kaydı bulunmuyor.' });
  }

  const valueArg = parseInt(args[2] || '0', 10);

  switch (subCommand) {
    case 'altin':
    case 'gold': {
      if (isNaN(valueArg)) return message.reply({ content: 'Geçerli bir miktar girin!' });
      db.prepare('UPDATE users SET gold = MAX(0, gold + ?) WHERE id = ?').run(valueArg, targetId);
      db.prepare('INSERT INTO audit_logs (admin_id, target_id, action, details) VALUES (?, ?, ?, ?)')
        .run(adminId, targetId, 'ADD_GOLD', `${valueArg} altın eklendi.`);
      return message.reply({ content: `${EMOJIS.onay || '✅'} **${targetUser.username}** hesabına \`${valueArg}\` Kül Altını işlendi.` });
    }

    case 'xp': {
      if (isNaN(valueArg)) return message.reply({ content: 'Geçerli bir XP miktarı girin!' });
      db.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').run(valueArg, targetId);
      db.prepare('INSERT INTO audit_logs (admin_id, target_id, action, details) VALUES (?, ?, ?, ?)')
        .run(adminId, targetId, 'ADD_XP', `${valueArg} XP eklendi.`);
      return message.reply({ content: `${EMOJIS.onay || '✅'} **${targetUser.username}** hesabına \`${valueArg}\` XP eklendi.` });
    }

    case 'aether': {
      if (isNaN(valueArg)) return message.reply({ content: 'Geçerli bir Aether miktarı girin!' });
      db.prepare('UPDATE users SET aether = MAX(0, aether + ?) WHERE id = ?').run(valueArg, targetId);
      db.prepare('INSERT INTO audit_logs (admin_id, target_id, action, details) VALUES (?, ?, ?, ?)')
        .run(adminId, targetId, 'ADD_AETHER', `${valueArg} Aether eklendi.`);
      return message.reply({ content: `${EMOJIS.onay || '✅'} **${targetUser.username}** hesabına \`${valueArg}\` Aether eklendi.` });
    }

    case 'level':
    case 'seviye': {
      if (isNaN(valueArg) || valueArg <= 0) return message.reply({ content: 'Geçerli bir seviye girin!' });
      db.prepare('UPDATE users SET level = ?, max_hp = 100 + (? * 20), hp = 100 + (? * 20) WHERE id = ?')
        .run(valueArg, valueArg, valueArg, targetId);
      db.prepare('INSERT INTO audit_logs (admin_id, target_id, action, details) VALUES (?, ?, ?, ?)')
        .run(adminId, targetId, 'SET_LEVEL', `Seviye ${valueArg} yapıldı.`);
      return message.reply({ content: `${EMOJIS.onay || '✅'} **${targetUser.username}** seviyesi \`${valueArg}\` olarak ayarlandı.` });
    }

    case 'stat': {
      const statName = args[2]?.toLowerCase();
      const amount = parseInt(args[3] || '0', 10);
      if (!['str', 'int', 'dex', 'vit'].includes(statName) || isNaN(amount) || amount === 0) {
        return message.reply({ content: 'Kullanım: `!admin stat @kullanici [str|int|dex|vit] [miktar]`' });
      }
      db.prepare(`UPDATE users SET ${statName} = ${statName} + ? WHERE id = ?`).run(amount, targetId);
      return message.reply({ content: `${EMOJIS.onay || '✅'} **${targetUser.username}** oyuncusuna \`+${amount} ${statName.toUpperCase()}\` eklendi!` });
    }

    case 'fraksiyon': {
      const newFaction = args[2]?.toLowerCase();
      if (newFaction !== 'demir' && newFaction !== 'golge') {
        return message.reply({ content: 'Fraksiyon `demir` veya `golge` olmalıdır!' });
      }
      db.prepare('UPDATE users SET faction = ? WHERE id = ?').run(newFaction, targetId);
      db.prepare('INSERT INTO audit_logs (admin_id, target_id, action, details) VALUES (?, ?, ?, ?)')
        .run(adminId, targetId, 'CHANGE_FACTION', `Fraksiyon ${newFaction} yapıldı.`);
      return message.reply({ content: `${EMOJIS.onay || '✅'} **${targetUser.username}** fraksiyonu **${newFaction.toUpperCase()}** olarak değiştirildi.` });
    }

    case 'sifirla': {
      db.prepare('DELETE FROM inventory WHERE user_id = ?').run(targetId);
      db.prepare('DELETE FROM daily_quests WHERE user_id = ?').run(targetId);
      db.prepare(`
        UPDATE users 
        SET level = 1, xp = 0, hp = 100, max_hp = 100, gold = 200, aether = 0,
            str = 10, int = 10, dex = 10, vit = 10, atk = 20, def = 8, crit = 5.0,
            stat_points = 0, class = NULL, faction = NULL, rules_accepted = 1, tutorial_step = 2,
            monsters_killed = 0, dungeons_cleared = 0, duels_won = 0, duels_lost = 0
        WHERE id = ?
      `).run(targetId);
      db.prepare('INSERT INTO audit_logs (admin_id, target_id, action, details) VALUES (?, ?, ?, ?)')
        .run(adminId, targetId, 'RESET_PLAYER', 'Karakter sıfırlandı.');

      // Discord fraksiyon rollerini geri çek
      if (message.guild) {
        try {
          const member = await message.guild.members.fetch(targetId).catch(() => null);
          if (member) {
            const demirRole = message.guild.roles.cache.find(r => r.name === 'Demir Tacı Lejyonu');
            const golgeRole = message.guild.roles.cache.find(r => r.name === 'Kara Miras Paktı');
            if (demirRole && member.roles.cache.has(demirRole.id)) await member.roles.remove(demirRole).catch(() => {});
            if (golgeRole && member.roles.cache.has(golgeRole.id)) await member.roles.remove(golgeRole).catch(() => {});
          }
        } catch (_) {}
      }

      return message.reply({ content: `${EMOJIS.olum || '💀'} **${targetUser.username}** kullanıcısının karakteri, envanteri ve fraksiyon rolleri sıfırlandı!` });
    }

    default:
      return message.reply({ content: 'Bilinmeyen komut. Yönetici paneli için: `!admin`' });
  }
}

// ==========================================
// 👑 İNTERAKTİF YÖNETİCİ KONTROL PANELİ
// ==========================================
async function renderAdminPanel(message: Message) {
  const guildId = message.guild?.id || 'default';
  const guildName = message.guild?.name || 'Vaelkrag Ana Mabet';

  const generatePanelData = () => {
    const totalUsersRow = db.prepare('SELECT COUNT(*) as count FROM users').get() as any;
    const totalUsers = totalUsersRow?.count || 0;

    const demirRow = db.prepare("SELECT COUNT(*) as count FROM users WHERE faction = 'demir'").get() as any;
    const golgeRow = db.prepare("SELECT COUNT(*) as count FROM users WHERE faction = 'golge'").get() as any;

    const demirStats = db.prepare("SELECT score FROM faction_stats WHERE faction = 'demir'").get() as any;
    const golgeStats = db.prepare("SELECT score FROM faction_stats WHERE faction = 'golge'").get() as any;

    const economyRow = db.prepare('SELECT SUM(gold) as total_gold, SUM(aether) as total_aether FROM users').get() as any;
    const totalGold = economyRow?.total_gold || 0;
    const totalAether = economyRow?.total_aether || 0;

    const activeBoss = db.prepare("SELECT * FROM world_boss WHERE status = 'active' ORDER BY id DESC LIMIT 1").get() as any;

    const embed = new EmbedBuilder()
      .setColor('#d97706')
      .setTitle(`👑 VAELKRAG YÜCE LORDU YÖNETİM PANELİ`)
      .setDescription(
        `**Hoş Geldin Yüce Efendi <@${SUPER_ADMIN_ID}>!**\n` +
        `Bu panel üzerinden **${guildName}** sunucusunun tüm dünyasını ve ekonomisini yönetebilirsin.\n` +
        `🛡️ *Sunucular arası veri izolasyonu: **AKTİF** (Her sunucunun verisi tamamen bağımsızdır)*\n`
      )
      .addFields(
        {
          name: '🏰 Aktif Sunucu Bilgisi',
          value: `• **Sunucu:** \`${guildName}\`\n• **Sunucu ID:** \`${guildId}\`\n• **Veritabanı Durumu:** 🟢 Aktif & Bağlı`,
          inline: true
        },
        {
          name: '👥 Nüfus & Fraksiyon Savaşları',
          value: `• **Kayıtlı Oyuncu:** \`${totalUsers}\`\n` +
                 `• ${EMOJIS.demir || '🛡️'} **Demir Tacı:** \`${demirRow?.count || 0}\` Üye *(Skor: ${demirStats?.score || 0})*\n` +
                 `• ${EMOJIS.golge || '🔮'} **Kara Miras:** \`${golgeRow?.count || 0}\` Üye *(Skor: ${golgeStats?.score || 0})*`,
          inline: true
        },
        {
          name: '💰 Dolaşımdaki Servet',
          value: `• ${EMOJIS.altin || '🪙'} **Toplam Altın:** \`${totalGold.toLocaleString()}\`\n` +
                 `• ${EMOJIS.aether || '💎'} **Toplam Aether:** \`${totalAether.toLocaleString()}\``,
          inline: false
        },
        {
          name: '🐉 Dünya Bossu Durumu',
          value: activeBoss 
            ? `🔥 **${activeBoss.boss_name}** devrede! *(Can: \`${activeBoss.current_hp}/${activeBoss.max_hp}\`)*`
            : `🟢 Şu an aktif bir boss yok. Aşağıdaki butonla hemen çağırabilirsin.`,
          inline: false
        },
        {
          name: '📜 Hızlı Komutlar Kılavuzu',
          value: 
            `• \`!admin altin @kullanici [miktar]\` ➔ Kül Altını ekle/çıkar\n` +
            `• \`!admin aether @kullanici [miktar]\` ➔ Aether ekle/çıkar\n` +
            `• \`!admin xp @kullanici [miktar]\` ➔ XP ekle\n` +
            `• \`!admin level @kullanici [seviye]\` ➔ Seviye belirle\n` +
            `• \`!admin stat @kullanici [str|int|dex|vit] [miktar]\` ➔ Stat puanı ekle\n` +
            `• \`!admin fraksiyon @kullanici [demir|golge]\` ➔ Fraksiyon değiştir\n` +
            `• \`!admin sifirla @kullanici\` ➔ Oyuncu karakterini sıfırla\n` +
            `• \`!admin bossspawn\` ➔ Yeni Dünya Bossu spawn et\n` +
            `• \`!admin etkinlik [dakika]\` ➔ 2X XP & Altın bereket saati başlat\n` +
            `• \`!admin sunucusifirla\` ➔ Bu sunucunun tüm veritabanını sıfırla`
        }
      )
      .setFooter({ text: `Vaelkrag Supreme Control Engine • ID: ${SUPER_ADMIN_ID}` })
      .setTimestamp();

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId('admin_refresh')
        .setLabel('Yenile')
        .setEmoji(EMOJIS.yenile || '🔄')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('admin_spawn_boss')
        .setLabel('Boss Çağır')
        .setEmoji(EMOJIS.boss || '⚔️')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('admin_double_event')
        .setLabel('2x Bereket Başlat')
        .setEmoji(EMOJIS.simsek || '⚡')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('admin_wipe_guild')
        .setLabel('Sunucuyu Sıfırla')
        .setEmoji(EMOJIS.olum || '🧹')
        .setStyle(ButtonStyle.Danger)
    );

    return { embed, row };
  };

  const { embed, row } = generatePanelData();
  const panelMsg = await message.reply({ embeds: [embed], components: [row] });

  const collector = panelMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 120_000
  });

  collector.on('collect', async (interaction) => {
    // Sadece Super Admin tıklayabilir
    if (interaction.user.id !== SUPER_ADMIN_ID) {
      await interaction.reply({
        content: 'Bu butonu yalnızca Yüce Efendi kullanabilir!',
        ephemeral: true
      });
      return;
    }

    if (interaction.customId === 'admin_refresh') {
      const updated = generatePanelData();
      await interaction.update({ embeds: [updated.embed], components: [updated.row] });
      return;
    }

    if (interaction.customId === 'admin_spawn_boss') {
      const template = WORLD_BOSS_TEMPLATES[Math.floor(Math.random() * WORLD_BOSS_TEMPLATES.length)];
      db.prepare("UPDATE world_boss SET status = 'escaped' WHERE status = 'active'").run();
      db.prepare(`
        INSERT INTO world_boss (boss_id, boss_name, max_hp, current_hp, status, category, phase, created_at)
        VALUES (?, ?, ?, ?, 'active', ?, 1, strftime('%s', 'now'))
      `).run(template.id, template.name, template.maxHp, template.maxHp, template.category);

      const updated = generatePanelData();
      await interaction.update({ embeds: [updated.embed], components: [updated.row] });
      await interaction.followUp({
        content: `🚨 **${template.name}** (${template.maxHp} HP) başarıyla bu sunucuda uyandırıldı! Oyuncular \`!boss\` ile saldırabilir.`
      });
      return;
    }

    if (interaction.customId === 'admin_double_event') {
      const expireTime = Date.now() + 60 * 60 * 1000;
      SERVER_EVENTS[guildId] = { doubleXpUntil: expireTime, doubleGoldUntil: expireTime };
      await interaction.reply({
        content: `⚡ **1 SAATLİK 2X XP & ALTIN ETKİNLİĞİ AKTİF EDİLDİ!** Sunucudaki tüm avlar ve zindanlar çift ödül verecek.`
      });
      return;
    }

    if (interaction.customId === 'admin_wipe_guild') {
      const confirmRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId('admin_confirm_wipe')
          .setLabel(`Evet, ${guildName} Verilerini Sıfırla!`)
          .setEmoji('⚠️')
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId('admin_cancel_wipe')
          .setLabel('İptal')
          .setStyle(ButtonStyle.Secondary)
      );

      await interaction.reply({
        content: `🚨 **DİKKAT YÜCE EFENDİ!**\n**${guildName}** sunucusundaki tüm oyuncu seviyeleri, altınlar, envanterler ve zindan ilerlemeleri kalıcı olarak sıfırlanacak! Emin misin?`,
        components: [confirmRow],
        ephemeral: true
      });
      return;
    }

    if (interaction.customId === 'admin_confirm_wipe') {
      resetGuildDatabase(guildId);

      // Fraksiyon rollerini otomatik geri çek
      let wipedRolesCount = 0;
      if (message.guild) {
        try {
          const demirRole = message.guild.roles.cache.find(r => r.name === 'Demir Tacı Lejyonu');
          const golgeRole = message.guild.roles.cache.find(r => r.name === 'Kara Miras Paktı');
          if (demirRole) {
            for (const [_, member] of demirRole.members) {
              await member.roles.remove(demirRole).catch(() => {});
              wipedRolesCount++;
            }
          }
          if (golgeRole) {
            for (const [_, member] of golgeRole.members) {
              await member.roles.remove(golgeRole).catch(() => {});
              wipedRolesCount++;
            }
          }
        } catch (_) {}
      }

      await interaction.update({
        content: `🧹 **${guildName}** sunucusunun veritabanı tamamen sıfırlandı, fraksiyon rolleri geri çekildi (${wipedRolesCount} üye) ve tertemiz bir başlangıç yapıldı!`,
        components: []
      });
      return;
    }

    if (interaction.customId === 'admin_cancel_wipe') {
      await interaction.update({
        content: `İşlem iptal edildi. Sunucu verileri korundu.`,
        components: []
      });
      return;
    }
  });
}
