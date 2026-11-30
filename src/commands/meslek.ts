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

function ensureLifeskills(userId: string) {
  let row = db.prepare('SELECT * FROM user_lifeskills WHERE user_id = ?').get(userId) as any;
  if (!row) {
    db.prepare(`
      INSERT INTO user_lifeskills (user_id, mining_level, mining_xp, fishing_level, fishing_xp, gathering_level, gathering_xp, last_mining, last_fishing, last_gathering)
      VALUES (?, 1, 0, 1, 0, 1, 0, 0, 0, 0)
    `).run(userId);
    row = db.prepare('SELECT * FROM user_lifeskills WHERE user_id = ?').get(userId) as any;
  }
  return row;
}

// ==========================================
// ⛏️ 1. MADENCİLİK SİSTEMİ (!maden)
// ==========================================
export async function handleMaden(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Madene inmeden önce bir fraksiyona katılmalısın: `!basla`' });
  }

  const lifeskills = ensureLifeskills(userId);
  const now = Math.floor(Date.now() / 1000);
  const cooldown = 45; // 45 saniye
  const timePassed = now - (lifeskills.last_mining || 0);

  if (timePassed < cooldown) {
    const remaining = cooldown - timePassed;
    return message.reply({
      content: `⛏️ **Kolların yorgun!** Kazmanı dinlendiriyorsun.\nYeniden maden kazmak için: **${remaining} saniye** bekle.`
    });
  }

  const bannerPath = await generateBanner('maden');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  let veinName = 'Kül Taşı Damarı';
  let veinIcon = '🪨';
  if (lifeskills.mining_level >= 10) {
    veinName = 'Kadim Titanyum ve Yakut Damarı';
    veinIcon = '🌋💎';
  } else if (lifeskills.mining_level >= 6) {
    veinName = 'Akkor Yakut Damarı';
    veinIcon = '💎';
  } else if (lifeskills.mining_level >= 3) {
    veinName = 'Dövme Demir Damarı';
    veinIcon = '⛏️';
  }

  const initialEmbed = new EmbedBuilder()
    .setColor('#f59e0b')
    .setTitle(`⛏️ KADİM MADEN DEHLİZİ: ${message.author.username.toUpperCase()}`)
    .setDescription(
      safeDescription(
        `Derin karanlık dehlizlerde meşalenin ışığında parıldayan bir maden damarı buldun!\n\n` +
        `📊 **Madencilik Seviyen:** \`Seviye ${lifeskills.mining_level}\` *(XP: ${lifeskills.mining_xp} / ${lifeskills.mining_level * 60})*\n` +
        `${veinIcon} **Tespit Edilen Damar:** **${veinName}**\n\n` +
        `*Aşağıdaki butona basarak kazmanı savur ve cevherleri çıkar:*`
      )
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Madencilik • Ölüm riski yok • Zanaat materyalleri ve altın çıkar' });

  const digBtn = new ButtonBuilder()
    .setCustomId('mine_dig')
    .setLabel('Kazmayı Vur!')
    .setEmoji('⛏️')
    .setStyle(ButtonStyle.Success);

  const prospectBtn = new ButtonBuilder()
    .setCustomId('mine_prospect')
    .setLabel('Derin Cevher Ara')
    .setEmoji('🔍')
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(digBtn, prospectBtn);

  const mineMsg = await message.reply({
    embeds: [initialEmbed],
    components: [row],
    files: [attachment]
  });

  const collector = mineMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 30000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: 'Bu senin maden damarın değil!', ephemeral: true }).catch(() => {});
      return;
    }

    await interaction.deferUpdate().catch(() => {});
    collector.stop();

    // Madencilik Hesabı
    const isProspect = interaction.customId === 'mine_prospect';
    const roll = Math.floor(Math.random() * 20) + 1 + lifeskills.mining_level;
    const goldFound = Math.floor(Math.random() * 30) + 20 + (lifeskills.mining_level * 5);
    const xpEarned = Math.floor(Math.random() * 15) + 20;

    let lootItemName = 'Kül Taşı Parçası';
    let lootQty = Math.floor(Math.random() * 2) + 1;
    let lootRarity = 'Nadir';

    if (roll >= 22 || (isProspect && roll >= 18)) {
      lootItemName = 'Kadim Titanyum Cevheri';
      lootRarity = 'Kadim Titan';
      lootQty = 1;
    } else if (roll >= 16) {
      lootItemName = 'Akkor Yakut Kristali';
      lootRarity = 'Efsanevi';
      lootQty = 1;
    } else if (roll >= 10) {
      lootItemName = 'Dövme Demir Külçesi';
      lootRarity = 'Epik';
      lootQty = Math.floor(Math.random() * 2) + 1;
    }

    // Materyali envantere ekle
    const existingMat = db.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_name = ? AND item_type = 'materyal'").get(userId, lootItemName) as any;
    if (existingMat) {
      db.prepare('UPDATE inventory SET quantity = quantity + ? WHERE id = ?').run(lootQty, existingMat.id);
    } else {
      db.prepare(`
        INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity, equipped, description, icon)
        VALUES (?, ?, 'materyal', ?, ?, 0, 'Demirci ve zanaat üretiminde kullanılır.', '⛏️')
      `).run(userId, lootItemName, lootRarity, lootQty);
    }

    // Altın & Lifeskill Güncelle
    db.prepare('UPDATE users SET gold = gold + ? WHERE id = ?').run(goldFound, userId);

    let newMiningXp = lifeskills.mining_xp + xpEarned;
    let newMiningLvl = lifeskills.mining_level;
    let lvlUpNotice = '';

    const reqXp = newMiningLvl * 60;
    if (newMiningXp >= reqXp) {
      newMiningLvl += 1;
      newMiningXp -= reqXp;
      lvlUpNotice = `\n\n🎉 **MADENCİLİK SEVİYESİ ATLADIN! [Seviye ${newMiningLvl}]**\nArtık daha değerli cevherler bulabilirsin!`;
    }

    db.prepare(`
      UPDATE user_lifeskills 
      SET mining_level = ?, mining_xp = ?, last_mining = ? 
      WHERE user_id = ?
    `).run(newMiningLvl, newMiningXp, now, userId);

    const resultEmbed = new EmbedBuilder()
      .setColor('#f59e0b')
      .setTitle(`⛏️ MADEN KAZISI BAŞARILI!`)
      .setDescription(
        safeDescription(
          `**${message.author.username}**, kazmanı sarp kayalara var gücünle indirdin ve damarı patlattın!\n\n` +
          `💰 **Kazanılan Kül Altını:** \`+${goldFound}\` ${EMOJIS.altin} Altın\n` +
          `✨ **Madencilik Deneyimi:** \`+${xpEarned}\` XP\n` +
          `💎 **Çıkarılan Cevher:** \`+${lootQty}\` **${lootItemName}** [${lootRarity}]\n` +
          `*(Çantana eklendi: \`!envanter\` | Üretimde kullan: \`!uret\`)*` +
          lvlUpNotice
        )
      )
      .setImage('attachment://banner.png')
      .setFooter({ text: 'Yukiora MMO • Bir sonraki kazı için 45 saniye bekle' });

    await mineMsg.edit({
      embeds: [resultEmbed],
      components: []
    }).catch(() => {});
  });
}

// ==========================================
// 🎣 2. BALIKÇILIK SİSTEMİ (!balik)
// ==========================================
export async function handleBalik(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Balık tutmadan önce bir fraksiyona katılmalısın: `!basla`' });
  }

  const lifeskills = ensureLifeskills(userId);
  const now = Math.floor(Date.now() / 1000);
  const cooldown = 45;
  const timePassed = now - (lifeskills.last_fishing || 0);

  if (timePassed < cooldown) {
    const remaining = cooldown - timePassed;
    return message.reply({
      content: `🎣 **Sular sakinleşiyor!** Oltanı topladın.\nYeniden olta atmak için: **${remaining} saniye** bekle.`
    });
  }

  const bannerPath = await generateBanner('balik');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  const initialEmbed = new EmbedBuilder()
    .setColor('#06b6d4')
    .setTitle(`🎣 SİSLİ LAGÜN VE LAV BALIKÇILIĞI: ${message.author.username.toUpperCase()}`)
    .setDescription(
      safeDescription(
        `Oltanı sisli ve gizemli sulara fırlattın. Şamandıran hafifçe suyun üzerinde salınıyor...\n\n` +
        `📊 **Balıkçılık Seviyen:** \`Seviye ${lifeskills.fishing_level}\` *(XP: ${lifeskills.fishing_xp} / ${lifeskills.fishing_level * 60})*\n\n` +
        `*Şamandıra aniden batınca hemen aşağıdaki butona basarak oltayı çek!*`
      )
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Balıkçılık • Efsunlu balıklar, şifalı otlar ve batık sandıklar yakala' });

  const reelBtn = new ButtonBuilder()
    .setCustomId('fish_reel')
    .setLabel('Oltayı Çek!')
    .setEmoji('🎣')
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(reelBtn);

  const fishMsg = await message.reply({
    embeds: [initialEmbed],
    components: [row],
    files: [attachment]
  });

  const collector = fishMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 30000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: 'Bu senin oltan değil!', ephemeral: true }).catch(() => {});
      return;
    }

    await interaction.deferUpdate().catch(() => {});
    collector.stop();

    const roll = Math.floor(Math.random() * 20) + 1 + lifeskills.fishing_level;
    const goldFound = Math.floor(Math.random() * 25) + 15 + (lifeskills.fishing_level * 4);
    const xpEarned = Math.floor(Math.random() * 15) + 20;

    let fishName = 'Kül Alabalığı';
    let fishRarity = 'Yaygın';
    let fishEffect = 'Yendiğinde anında +40 Can yeniler.';
    let hpGain = 40;

    if (roll >= 20) {
      fishName = 'Kadim Batık Hazine Sandığı';
      fishRarity = 'Efsanevi';
      fishEffect = 'Açıldığında içinden bolca altın ve değerli takı çıkar!';
      hpGain = 0;
    } else if (roll >= 15) {
      fishName = 'Akkor Lav Levreği';
      fishRarity = 'Epik';
      fishEffect = 'Yendiğinde anında +120 Can yeniler!';
      hpGain = 120;
    } else if (roll >= 9) {
      fishName = 'Mor Sis Yılanbalığı';
      fishRarity = 'Nadir';
      fishEffect = 'Yendiğinde anında +75 Can yeniler.';
      hpGain = 75;
    }

    // Balığı çantaya ekle (İksir gibi tüketilebilir)
    const existingFish = db.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_name = ?").get(userId, fishName) as any;
    if (existingFish) {
      db.prepare('UPDATE inventory SET quantity = quantity + 1 WHERE id = ?').run(existingFish.id);
    } else {
      db.prepare(`
        INSERT INTO inventory (user_id, item_name, item_type, rarity, hp_bonus, quantity, equipped, description, icon)
        VALUES (?, ?, 'iksir', ?, ?, 1, 0, ?, '🐟')
      `).run(userId, fishName, fishRarity, hpGain, fishEffect);
    }

    db.prepare('UPDATE users SET gold = gold + ? WHERE id = ?').run(goldFound, userId);

    let newFishXp = lifeskills.fishing_xp + xpEarned;
    let newFishLvl = lifeskills.fishing_level;
    let lvlUpNotice = '';

    const reqXp = newFishLvl * 60;
    if (newFishXp >= reqXp) {
      newFishLvl += 1;
      newFishXp -= reqXp;
      lvlUpNotice = `\n\n🎉 **BALIKÇILIK SEVİYESİ ATLADIN! [Seviye ${newFishLvl}]**\nArtık derin sulardan efsunlu canlılar çekebilirsin!`;
    }

    db.prepare(`
      UPDATE user_lifeskills 
      SET fishing_level = ?, fishing_xp = ?, last_fishing = ? 
      WHERE user_id = ?
    `).run(newFishLvl, newFishXp, now, userId);

    const resultEmbed = new EmbedBuilder()
      .setColor('#06b6d4')
      .setTitle(`🎣 OLTAYA BİR ŞEY TAKILDI!`)
      .setDescription(
        safeDescription(
          `**${message.author.username}**, oltayı tam zamanında asıldın ve sudan çıkardın!\n\n` +
          `🐟 **Tuttuğun Av:** **${fishName}** [${fishRarity}]\n` +
          `✨ *Özellik:* *${fishEffect}*\n` +
          `💰 **Kazanılan Kül Altını:** \`+${goldFound}\` ${EMOJIS.altin} Altın\n` +
          `📊 **Balıkçılık XP:** \`+${xpEarned}\` XP\n` +
          `*(Çantandan tüketebilirsin: \`!envanter\`)*` +
          lvlUpNotice
        )
      )
      .setImage('attachment://banner.png')
      .setFooter({ text: 'Yukiora MMO • Bir sonraki olta için 45 saniye bekle' });

    await fishMsg.edit({
      embeds: [resultEmbed],
      components: []
    }).catch(() => {});
  });
}

// ==========================================
// 🌿 3. BİTKİ & DOĞA TOPLAYICILIĞI (!topla)
// ==========================================
export async function handleTopla(message: Message) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: 'Bitki toplamadan önce bir fraksiyona katılmalısın: `!basla`' });
  }

  const lifeskills = ensureLifeskills(userId);
  const now = Math.floor(Date.now() / 1000);
  const cooldown = 45;
  const timePassed = now - (lifeskills.last_gathering || 0);

  if (timePassed < cooldown) {
    const remaining = cooldown - timePassed;
    return message.reply({
      content: `🌿 **Doğa dinleniyor!** Çantanı toparlıyorsun.\nYeniden bitki aramak için: **${remaining} saniye** bekle.`
    });
  }

  const bannerPath = await generateBanner('topla');
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });

  let zoneFlora = 'Akkor Çayırları & Kül Çiçekleri';
  let zoneIcon = '🌱';
  if ((lifeskills.gathering_level || 1) >= 10) {
    zoneFlora = 'Kadim Ejderha Vadisi & Göktaşı Çiçekleri';
    zoneIcon = '🌺✨';
  } else if ((lifeskills.gathering_level || 1) >= 6) {
    zoneFlora = 'Ay Işığı Koruluğu & Ruh Sarmaşıkları';
    zoneIcon = '🌙🌿';
  } else if ((lifeskills.gathering_level || 1) >= 3) {
    zoneFlora = 'Morgwen Sis Bataklığı & Mor Mantarlar';
    zoneIcon = '🍄';
  }

  const initialEmbed = new EmbedBuilder()
    .setColor('#10b981')
    .setTitle(`🌿 KADİM DOĞA VE BİTKİ TOPLAYICILIĞI: ${message.author.username.toUpperCase()}`)
    .setDescription(
      safeDescription(
        `Vaelkrag'ın kadim topraklarında şifalı ve mistik bitkiler arıyorsun...\n\n` +
        `📊 **Toplayıcılık Seviyen:** \`Seviye ${lifeskills.gathering_level || 1}\` *(XP: ${lifeskills.gathering_xp || 0} / ${(lifeskills.gathering_level || 1) * 60})*\n` +
        `${zoneIcon} **Bölge Florası:** **${zoneFlora}**\n\n` +
        `*Aşağıdaki butona basarak şifalı otları ve kadim kökleri topla:*`
      )
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Toplayıcılık • Simya iksirleri, yemekler ve yoldaş eşyaları için materyal topla' });

  const gatherBtn = new ButtonBuilder()
    .setCustomId('gather_herbs')
    .setLabel('Şifalı Ot Topla')
    .setEmoji('🌱')
    .setStyle(ButtonStyle.Success);

  const deepSearchBtn = new ButtonBuilder()
    .setCustomId('gather_deep')
    .setLabel('Kadim Kök Ara')
    .setEmoji('🌿')
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(gatherBtn, deepSearchBtn);

  const toplaMsg = await message.reply({
    embeds: [initialEmbed],
    components: [row],
    files: [attachment]
  });

  const collector = toplaMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 30000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: 'Bu senin bitki alanın değil!', ephemeral: true }).catch(() => {});
      return;
    }

    await interaction.deferUpdate().catch(() => {});
    collector.stop();

    const isDeep = interaction.customId === 'gather_deep';
    const gLevel = lifeskills.gathering_level || 1;
    const roll = Math.floor(Math.random() * 20) + 1 + gLevel + (isDeep ? 2 : 0);
    const goldFound = Math.floor(Math.random() * 25) + 15 + (gLevel * 4);
    const xpEarned = Math.floor(Math.random() * 15) + (isDeep ? 25 : 20);

    let herbName = 'Akkor Çiçeği';
    let herbRarity = 'Yaygın';
    let herbDesc = 'Simya iksirlerinde ve köz yemeklerinde kullanılan akkor yapraklı şifalı bitki.';
    let herbIcon = '🌱';
    let herbQty = Math.floor(Math.random() * 2) + 1;

    if (roll >= 22) {
      herbName = 'Göktaşı Çiçeği';
      herbRarity = 'Efsanevi';
      herbDesc = 'Gökyüzünden düşen yıldız tozuyla beslenen mucizevi kadim çiçek.';
      herbIcon = '🌸';
      herbQty = 1;
    } else if (roll >= 17) {
      herbName = 'Ejderha Kökü';
      herbRarity = 'Epik';
      herbDesc = 'Toprağın derinliklerine lav gibi kök salan efsanevi güçlendirici kök.';
      herbIcon = '🌺';
      herbQty = 1;
    } else if (roll >= 12) {
      herbName = 'Ruh Sarmaşığı';
      herbRarity = 'Nadir';
      herbDesc = 'Ölüm koruma tılsımları ve yoldaş çağırma flütlerinde kullanılan parıltılı asma.';
      herbIcon = '🌿';
      herbQty = Math.floor(Math.random() * 2) + 1;
    } else if (roll >= 8) {
      herbName = 'Morgwen Mor Mantarı';
      herbRarity = 'Nadir';
      herbDesc = 'Sisli bataklıklarda yetişen, zihin açıcı ve şifa kaynağı mor mantar.';
      herbIcon = '🍄';
      herbQty = Math.floor(Math.random() * 2) + 1;
    }

    // Materyali çantaya ekle
    const existingMat = db.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_name = ? AND item_type = 'materyal'").get(userId, herbName) as any;
    if (existingMat) {
      db.prepare('UPDATE inventory SET quantity = quantity + ? WHERE id = ?').run(herbQty, existingMat.id);
    } else {
      db.prepare(`
        INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity, equipped, description, icon)
        VALUES (?, ?, 'materyal', ?, ?, 0, ?, ?)
      `).run(userId, herbName, herbRarity, herbQty, herbDesc, herbIcon);
    }

    db.prepare('UPDATE users SET gold = gold + ? WHERE id = ?').run(goldFound, userId);

    let newGatherXp = (lifeskills.gathering_xp || 0) + xpEarned;
    let newGatherLvl = gLevel;
    let lvlUpNotice = '';

    const reqXp = newGatherLvl * 60;
    if (newGatherXp >= reqXp) {
      newGatherLvl += 1;
      newGatherXp -= reqXp;
      lvlUpNotice = `\n\n🎉 **TOPLAYICILIK SEVİYESİ ATLADIN! [Seviye ${newGatherLvl}]**\nArtık daha nadir ve mucizevi şifalı otlar toplayabilirsin!`;
    }

    db.prepare(`
      UPDATE user_lifeskills 
      SET gathering_level = ?, gathering_xp = ?, last_gathering = ? 
      WHERE user_id = ?
    `).run(newGatherLvl, newGatherXp, now, userId);

    const resultEmbed = new EmbedBuilder()
      .setColor('#10b981')
      .setTitle(`🌿 BİTKİ VE MATERYAL TOPLANDI!`)
      .setDescription(
        safeDescription(
          `**${message.author.username}**, dikkatle aradın ve çantanı taze bitkilerle doldurdun!\n\n` +
          `${herbIcon} **Toplanan Materyal:** \`+${herbQty}x\` **${herbName}** [**${herbRarity}**]\n` +
          `📖 *Bilgi:* *${herbDesc}*\n\n` +
          `💰 **Kazanılan Kül Altını:** \`+${goldFound}\` ${EMOJIS.altin} Altın\n` +
          `📊 **Toplayıcılık XP:** \`+${xpEarned}\` XP *(Mevcut: ${newGatherXp} / ${newGatherLvl * 60})*\n` +
          `*(Zanaat ocağında iksir veya yemek üretmek için: \`!uret\`)*` +
          lvlUpNotice
        )
      )
      .setImage('attachment://banner.png')
      .setFooter({ text: 'Yukiora MMO • Bir sonraki toplama için 45 saniye bekle' });

    await toplaMsg.edit({
      embeds: [resultEmbed],
      components: []
    }).catch(() => {});
  });
}
