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
import { rollDropLoot, RARITY_COLORS } from '../constants/lootTable';
import { generateBanner } from '../services/bannerService';
import { safeDescription } from '../utils/format';

interface BanditCamp {
  id: string;
  name: string;
  leader: string;
  minLevel: number;
  icon: string;
  guardCount: number;
  goldMin: number;
  goldMax: number;
  xpReward: number;
  description: string;
}

const BANDIT_CAMPS: BanditCamp[] = [
  {
    id: 'camp_ash',
    name: 'Kül Ovası Çapulcu Çadırı',
    leader: 'Kıllı Barut',
    minLevel: 1,
    icon: '🏕️',
    guardCount: 4,
    goldMin: 80,
    goldMax: 180,
    xpReward: 60,
    description: 'Yolcuları soyan acemi kül eşkıyalarının toplandığı derme çatma bir kamp.'
  },
  {
    id: 'camp_mine',
    name: 'Terkedilmiş Maden Haydut Barikatı',
    leader: 'Demir Kesen Varg',
    minLevel: 6,
    icon: '🧱',
    guardCount: 6,
    goldMin: 180,
    goldMax: 350,
    xpReward: 120,
    description: 'Eski maden ocaklarını ele geçirip kervanları haraca bağlayan silahlı çete barikatı.'
  },
  {
    id: 'camp_mist',
    name: 'Sis Kanyonu Korsan Sığınağı',
    leader: 'Kör Kaptan Malakor',
    minLevel: 13,
    icon: '🏰',
    guardCount: 8,
    goldMin: 350,
    goldMax: 700,
    xpReward: 240,
    description: 'Mor sislerin ardına gizlenmiş, çalıntı hazinelerin istiflendiği sarp korsan kalesi.'
  },
  {
    id: 'camp_volcano',
    name: 'Lav Boğazı Kanlı Kale',
    leader: 'Kara Zırhlı Gromak',
    minLevel: 21,
    icon: '🌋',
    guardCount: 12,
    goldMin: 700,
    goldMax: 1400,
    xpReward: 450,
    description: 'Tüm çoraklığın en azılı paralı askerlerinin ve haydut lordlarının üslendiği aşılmaz kale.'
  }
];

export async function handleYagma(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Haydut kamplarını yağmalamadan önce bir fraksiyona katılmalısın: `!basla`' });
  }

  // Raid Kaydını Kontrol Et
  let raidRecord = db.prepare('SELECT * FROM user_bandit_raids WHERE user_id = ?').get(userId) as any;
  if (!raidRecord) {
    db.prepare(`
      INSERT INTO user_bandit_raids (user_id, last_raid, camps_cleared, total_loot_gold)
      VALUES (?, 0, 0, 0)
    `).run(userId);
    raidRecord = db.prepare('SELECT * FROM user_bandit_raids WHERE user_id = ?').get(userId) as any;
  }

  const now = Math.floor(Date.now() / 1000);
  const cooldown = 600; // 10 dakika (600 saniye)
  const timePassed = now - (raidRecord.last_raid || 0);

  if (timePassed < cooldown) {
    const remainingMinutes = Math.ceil((cooldown - timePassed) / 60);
    return message.reply({
      content: `⏳ **Haydutlar tetikte!** Son baskından sonra etrafta devriyeler geziyor.\nYeni bir kampa baskın düzenlemek için: **${remainingMinutes} dakika** bekle.`
    });
  }

  // Oyuncunun seviyesine uygun en yüksek kampı seç
  const eligibleCamps = BANDIT_CAMPS.filter(c => user.level >= c.minLevel);
  const targetCamp = eligibleCamps[eligibleCamps.length - 1] || BANDIT_CAMPS[0];

  const bannerPath = await generateBanner('yagma');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const initialEmbed = new EmbedBuilder()
    .setColor('#ef4444')
    .setTitle(`🗡️ HAYDUT KAMPI BASKINI: ${targetCamp.name.toUpperCase()}`)
    .setDescription(
      safeDescription(
        `Çorak vadinin kayalıkları arasından haydut kampını gözetliyorsun!\n\n` +
        `⛺ **Hedef Kamp:** **${targetCamp.name}**\n` +
        `👑 **Haydut Başı:** **${targetCamp.leader}**\n` +
        `🛡️ **Muhafız Gücü:** \`${targetCamp.guardCount} Nöbetçi\`\n` +
        `📖 *${targetCamp.description}*\n\n` +
        `💰 **Tahmini Çalıntı Ganimet:** \`${targetCamp.goldMin} - ${targetCamp.goldMax}\` ${EMOJIS.altin} Kül Altını\n\n` +
        `──────────────────────────────\n` +
        `*Aşağıdaki taktiklerden birini seçerek baskını başlat:*`
      )
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Taktiksel Yağma • Büyük ganimet sandıkları ve çalıntı teçhizatlar' });

  const frontalBtn = new ButtonBuilder()
    .setCustomId('raid_frontal')
    .setLabel('Ön Kapıdan Hücum Et!')
    .setEmoji('⚔️')
    .setStyle(ButtonStyle.Danger);

  const stealthBtn = new ButtonBuilder()
    .setCustomId('raid_stealth')
    .setLabel('Sessizce Arkadan Sız')
    .setEmoji('🗡️')
    .setStyle(ButtonStyle.Primary);

  const sabotageBtn = new ButtonBuilder()
    .setCustomId('raid_sabotage')
    .setLabel('Kampta Yangın Çıkar!')
    .setEmoji('💣')
    .setStyle(ButtonStyle.Secondary);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(frontalBtn, stealthBtn, sabotageBtn);

  const raidMsg = await message.reply({
    embeds: [initialEmbed],
    components: [row],
    files: [attachment]
  });

  const collector = raidMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 45000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: 'Bu senin baskının değil fani!', ephemeral: true }).catch(() => {});
      return;
    }

    await interaction.deferUpdate().catch(() => {});
    collector.stop();

    const tactic = interaction.customId;
    let successChance = 75; // %75 temel başarı
    let tacticName = '';
    let tacticDesc = '';

    if (tactic === 'raid_frontal') {
      tacticName = '⚔️ ÖN KAPIDAN DOĞRUDAN HÜCUM';
      const powerBonus = Math.floor(user.atk * 0.4);
      successChance = Math.min(95, 65 + powerBonus);
      tacticDesc = `Kılıcını çekip nara atarak ana kapıyı kırdın! Muhafızlar şaşkınlıkla kılıçlarına sarıldı.`;
    } else if (tactic === 'raid_stealth') {
      tacticName = '🗡️ GÖLGELERDEN SESSİZCE SIZMA';
      const dexBonus = Math.floor(user.dex * 0.8);
      successChance = Math.min(95, 70 + dexBonus);
      tacticDesc = `Gölgeleri adımlayarak nöbetçileri arkadan tek tek etkisiz hale getirdin ve hazine çadırına sızdın.`;
    } else {
      tacticName = '💣 KAMPTA YANGIN VE KAOS ÇIKARMA';
      const intBonus = Math.floor(user.int * 0.6);
      successChance = Math.min(95, 75 + intBonus);
      tacticDesc = `Çadırlara ve cephaneliğe meşale fırlattın! Alevler yükselirken haydutlar panikle sağa sola kaçıştı.`;
    }

    const roll = Math.random() * 100;
    const isSuccess = roll <= successChance;

    if (!isSuccess) {
      // Başarısız baskın: Yaralanarak kaçış
      const penaltyHp = Math.max(10, Math.floor(user.hp * 0.25));
      const remainingHp = Math.max(1, user.hp - penaltyHp);
      db.prepare('UPDATE users SET hp = ? WHERE id = ?').run(remainingHp, userId);
      db.prepare('UPDATE user_bandit_raids SET last_raid = ? WHERE user_id = ?').run(now, userId);

      const failEmbed = new EmbedBuilder()
        .setColor('#b91c1c')
        .setTitle(`💥 BASKIN PÜSKÜRTÜLDÜ!`)
        .setDescription(
          safeDescription(
            `**${tacticName}**\n\n` +
            `${tacticDesc}\n\n` +
            `⚠️ **${targetCamp.leader}** ve ağır zırhlı korumaları seni köşeye sıkıştırdı!\n` +
            `Şiddetli çatışmada **${penaltyHp} Can** hasarı aldın ve ganimete ulaşamadan geri çekilmek zorunda kaldın.\n\n` +
            `${EMOJIS.hp} **Kalan Canın:** \`${remainingHp} / ${user.max_hp} HP\`\n` +
            `👉 Kamp ateşinde dinlen: \`!dinlen\` veya iksir iç: \`!envanter\``
          )
        )
        .setImage('attachment://banner.png')
        .setFooter({ text: 'Haydutlar toparlanana kadar 10 dakika bekle' });

      await raidMsg.edit({ embeds: [failEmbed], components: [] }).catch(() => {});
      return;
    }

    // Başarılı Baskın!
    const goldFound = Math.floor(Math.random() * (targetCamp.goldMax - targetCamp.goldMin)) + targetCamp.goldMin;
    const xpEarned = targetCamp.xpReward;

    // Ganimet Eşyası
    const droppedItem = rollDropLoot(false, 15, user.level);
    let itemDropText = '';

    if (droppedItem) {
      const itemType = (droppedItem.type === 'yay' || droppedItem.type === 'asa') ? 'silah' : droppedItem.type;
      db.prepare(`
        INSERT INTO inventory (user_id, item_name, item_type, rarity, atk_bonus, def_bonus, hp_bonus, crit_bonus, equipped, description, icon)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
      `).run(
        userId, 
        droppedItem.name, 
        itemType, 
        droppedItem.rarity, 
        droppedItem.atkBonus, 
        droppedItem.defBonus, 
        droppedItem.hpBonus, 
        droppedItem.critBonus, 
        droppedItem.description, 
        droppedItem.icon
      );

      itemDropText = `\n${EMOJIS.sandik} **Çalıntı Teçhizat Sandığı:** [**${droppedItem.name}**] (${droppedItem.rarity}) çantana eklendi!`;
    }

    // Kaçak İksir
    db.prepare(`
      INSERT INTO inventory (user_id, item_name, item_type, hp_bonus, quantity, equipped, description, icon)
      VALUES (?, 'Büyük Titan İksiri', 'iksir', 150, 1, 0, 'Haydut sandığından çalınan şifalı iksir.', '⚗️')
    `).run(userId);

    // Lonca Bonusu
    const membership = db.prepare('SELECT guild_id FROM guild_members WHERE user_id = ?').get(userId) as any;
    let guildNotice = '';
    if (membership) {
      db.prepare('UPDATE guilds SET xp = xp + 150, gold_bank = gold_bank + 100 WHERE id = ?').run(membership.guild_id);
      guildNotice = `\n🛡️ **Lonca Prim Bonusu:** Loncana \`+150 XP\` ve \`+100 Altın\` kasa primi aktarıldı!`;
    }

    db.prepare(`
      UPDATE users 
      SET gold = gold + ?, xp = xp + ? 
      WHERE id = ?
    `).run(goldFound, xpEarned, userId);

    db.prepare(`
      UPDATE user_bandit_raids 
      SET last_raid = ?, camps_cleared = camps_cleared + 1, total_loot_gold = total_loot_gold + ? 
      WHERE user_id = ?
    `).run(now, goldFound, userId);

    const victoryEmbed = new EmbedBuilder()
      .setColor('#22c55e')
      .setTitle(`🏆 HAYDUT KAMPI YAĞMALANDI!`)
      .setDescription(
        safeDescription(
          `**${tacticName}**\n\n` +
          `${tacticDesc}\n\n` +
          `💀 **${targetCamp.leader}** ve çetesi dize getirildi! Hazine sandıklarının kilitlerini parçalayıp ganimeti yüklendin:\n\n` +
          `💰 **Yağmalanan Kül Altını:** \`+${goldFound}\` ${EMOJIS.altin} Altın\n` +
          `✨ **Kazanılan Tecrübe:** \`+${xpEarned}\` XP\n` +
          `🧪 **Ele Geçirilen:** \`+1\` Büyük Titan İksiri` +
          itemDropText +
          guildNotice +
          `\n\n*(Eşyalarını görmek için: \`!envanter\` | Kamp temizleme: \`${raidRecord.camps_cleared + 1}\`)*`
        )
      )
      .setImage('attachment://banner.png')
      .setFooter({ text: 'Bir sonraki kamp baskını için 10 dakika bekle' });

    await raidMsg.edit({ embeds: [victoryEmbed], components: [] }).catch(() => {});
  });
}
