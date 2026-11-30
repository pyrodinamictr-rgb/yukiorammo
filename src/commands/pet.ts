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
import { RARITY_COLORS } from '../constants/lootTable';

export interface PetTemplate {
  petType: string;
  name: string;
  rarity: 'Nadir' | 'Epik' | 'Efsanevi';
  icon: string;
  bonusType: 'gold_luck' | 'combat_atk' | 'xp_boost' | 'combat_def' | 'crit_death';
  bonusVal: number;
  bonusDesc: string;
  flavor: string;
  skillName: string;
  skillDesc: string;
  stage2Name: string;
  stage3Name: string;
}

export const PET_TEMPLATES: Record<string, PetTemplate> = {
  ember_fox: {
    petType: 'ember_fox',
    name: 'Akkor Kül Tilkisi',
    stage2Name: 'Alev Kuyruklu Kızıl Tilki',
    stage3Name: 'Kadim Lav Hükümdarı Tilki',
    rarity: 'Nadir',
    icon: '🦊',
    bonusType: 'gold_luck',
    bonusVal: 15,
    bonusDesc: '+%15 Altın & +%10 Eşya Düşürme Şansı',
    flavor: 'Kızıl közlerden doğan bu tilki, en gizli altın keselerini ve sandıkları koklar.',
    skillName: 'Alev Çalımı',
    skillDesc: 'Savaşta canavarı yakarak 2 tur boyunca %15 ilave hasar verir ve zırhını eritir.'
  },
  shadow_wolf: {
    petType: 'shadow_wolf',
    name: 'Gölge Ruhu Kurdu',
    stage2Name: 'Karanlık Pençeli Sis Kurdu',
    stage3Name: 'Kadim Hiçlik Uluyan Kurt',
    rarity: 'Epik',
    icon: '🐺',
    bonusType: 'combat_atk',
    bonusVal: 18,
    bonusDesc: '+18 Saldırı Gücü & Avda İlave Isırık Hasarı',
    flavor: 'Morgwen sislerinden çıkıp gelen sadık kurt, dövüşte hedefin boğazına atılır.',
    skillName: 'Kuduz Hamlesi',
    skillDesc: 'Düşmanın boynuna atılarak anında yüksek gerçek hasar vurur ve sersemletir.'
  },
  celestial_owl: {
    petType: 'celestial_owl',
    name: 'Kadim Ay Baykuşu',
    stage2Name: 'Gümüş Kanatlı Ruh Baykuşu',
    stage3Name: 'Gök Kubbe Hükümdarı Baykuş',
    rarity: 'Nadir',
    icon: '🦉',
    bonusType: 'xp_boost',
    bonusVal: 25,
    bonusDesc: '+%25 Ekstra XP Kazanımı',
    flavor: 'Gecenin sessiz gözcüsü, savaş meydanında düşmanın zayıf noktalarını gösterir.',
    skillName: 'Kutsal Ay Işığı',
    skillDesc: 'Dövüşte sahibinin canını anında %15 yeniler ve düşmanı kör eder.'
  },
  lava_turtle: {
    petType: 'lava_turtle',
    name: 'Magma Lav Kaplumbağası',
    stage2Name: 'Volkanik Zırhlı Kaplumbağa',
    stage3Name: 'Kadim Titan Kabuğu',
    rarity: 'Epik',
    icon: '🐢',
    bonusType: 'combat_def',
    bonusVal: 22,
    bonusDesc: '+22 Savunma & Gelen Hasarın %10\'unu Yansıtma',
    flavor: 'Kabuğu volkanik bazalttan örülmüş, sahibine sarsılmaz bir siper olan kadim varlık.',
    skillName: 'Magma Siperi',
    skillDesc: 'Gelen ölümcül bir darbenin hasarını tamamen emerek düşmana geri yansıtır.'
  },
  void_raven: {
    petType: 'void_raven',
    name: 'Hiçlik Kuzgunu',
    stage2Name: 'Morgwen Gölge Kargası',
    stage3Name: 'Ecel Kanatlı Kadim Kuzgun',
    rarity: 'Efsanevi',
    icon: '🦅',
    bonusType: 'crit_death',
    bonusVal: 12,
    bonusDesc: '+%12 Kritik Vuruş Şansı & Günde 1 Kez Ölüm Koruması',
    flavor: 'Kanatlarında hiçliğin fısıltısını taşır, sahibini ölümcül darbelerden çeker.',
    skillName: 'Ruh Parçalama',
    skillDesc: 'Düşmanın ruh özünü kopararak verilen hasarın %25\'ini can olarak sahibine aktarır.'
  }
};

export async function handlePet(message: Message, args: string[] = []) {
  const userId = message.author.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (!user || !user.faction) {
    return message.reply({ content: `${EMOJIS.olum} Bir evcil hayvan edinmeden önce bir fraksiyona katılmalısın: \`!basla\`` });
  }

  // Komut: !pet isim <yeni isim>
  if (args[0] === 'isim' || args[0] === 'ad') {
    const newName = args.slice(1).join(' ').trim();
    if (!newName || newName.length < 2 || newName.length > 25) {
      return message.reply({ content: '⚠️ Lütfen 2 ile 25 karakter arasında geçerli bir yoldaş ismi yaz: `!pet isim Gölge`' });
    }
    const currentActive = db.prepare('SELECT id FROM user_pets WHERE user_id = ? AND active = 1').get(userId) as any;
    if (!currentActive) {
      return message.reply({ content: 'Aktif bir evcil hayvanın bulunmuyor!' });
    }
    db.prepare('UPDATE user_pets SET custom_name = ? WHERE id = ?').run(newName, currentActive.id);
    return message.reply({ content: `✨ **Yoldaşının ismi başarıyla değiştirildi:** **${newName}**! 🐾` });
  }

  // Oyuncunun petlerini çek
  const getPets = () => {
    return db.prepare('SELECT * FROM user_pets WHERE user_id = ? ORDER BY active DESC, level DESC').all(userId) as any[];
  };

  let pets = getPets();

  // İlk defa gelen oyuncuya başlangıç hediyesi (Acemi Tilki)
  if (pets.length === 0) {
    const starterTmpl = PET_TEMPLATES.ember_fox;
    db.prepare(`
      INSERT INTO user_pets (user_id, pet_type, name, custom_name, level, xp, happiness, active, rarity, bonus_type, bonus_val, stage, skill_name, skill_desc)
      VALUES (?, ?, ?, ?, 1, 0, 100, 1, ?, ?, ?, 1, ?, ?)
    `).run(userId, starterTmpl.petType, starterTmpl.name, starterTmpl.name, starterTmpl.rarity, starterTmpl.bonusType, starterTmpl.bonusVal, starterTmpl.skillName, starterTmpl.skillDesc);
    pets = getPets();
  }

  let activePet = pets.find(p => p.active === 1) || pets[0];

  const buildPetEmbed = (notice?: string) => {
    pets = getPets();
    activePet = pets.find(p => p.active === 1) || pets[0];

    const pType = activePet.pet_type || activePet.petType;
    const tmpl = PET_TEMPLATES[pType] || PET_TEMPLATES.ember_fox;
    const petColor = ((RARITY_COLORS as any)[activePet.rarity] || '#ec4899') as any;

    const happinessBar = '❤️'.repeat(Math.ceil(activePet.happiness / 20)) + '🖤'.repeat(5 - Math.ceil(activePet.happiness / 20));
    const reqXp = activePet.level * 80;

    let bonusMultiplier = 1 + ((activePet.level - 1) * 0.12);
    let effectiveBonus = Math.floor(activePet.bonus_val * bonusMultiplier);

    // Evrim Aşaması Tespiti
    let stageTitle = 'Yavru Yoldaş';
    let stageName = activePet.custom_name || tmpl.name;
    if (activePet.level >= 10) {
      stageTitle = '🌟 Kadim Titan Varlığı (Aşama 3)';
      stageName = activePet.custom_name || tmpl.stage3Name;
    } else if (activePet.level >= 5) {
      stageTitle = '⚔️ Savaşçı Yoldaş (Aşama 2)';
      stageName = activePet.custom_name || tmpl.stage2Name;
    }

    // Sefer Durumu Kontrolü
    const now = Math.floor(Date.now() / 1000);
    let expeditionStatus = 'Dinleniyor (Müsait)';
    let expeditionReady = false;
    if (activePet.expedition_end && activePet.expedition_end > 0) {
      if (now >= activePet.expedition_end) {
        expeditionStatus = '🎁 **Keşif Tamamlandı! Ödülünü topla.**';
        expeditionReady = true;
      } else {
        const remainingMin = Math.ceil((activePet.expedition_end - now) / 60);
        expeditionStatus = `🗺️ **${activePet.expedition_zone || 'Bilinmeyen Vadi'}** seferinde (\`${remainingMin} dk kaldı\`)`;
      }
    }

    const embed = new EmbedBuilder()
      .setColor(petColor)
      .setTitle(`🐾 KADİM YOLDAŞ BARINAĞI — ${stageName.toUpperCase()}`)
      .setDescription(
        safeDescription(
          `Vaelkrag'ın gizemli diyarlarında sana yoldaşlık eden sadık canlıların mabedi.\n\n` +
          `👑 **Aktif Yoldaş:** ${tmpl.icon} **${stageName}** [**${activePet.rarity.toUpperCase()}**]\n` +
          `🔰 **Evrim Kademesi:** \`${stageTitle}\`\n` +
          `⭐ **Seviye:** \`Seviye ${activePet.level} / 10\` *(XP: ${activePet.xp} / ${reqXp})*\n` +
          `💖 **Mutluluk:** \`%${activePet.happiness}\` ${happinessBar}\n` +
          `✨ **Pasif Yoldaş Bonusu:** \`${tmpl.bonusDesc}\` *(Efektif Güç: +${effectiveBonus})*\n` +
          (activePet.level >= 5 
            ? `💥 **Özel Savaş Yeteneği:** 🌟 **${tmpl.skillName}**\n*${tmpl.skillDesc}*\n` 
            : `🔒 **Savaş Yeteneği:** \`Seviye 5'te Açılır\` *(Şu an: Lv.${activePet.level})*\n`) +
          `🗺️ **Keşif Seferi:** ${expeditionStatus}\n` +
          `📜 *${tmpl.flavor}*\n\n` +
          `━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `🐾 **Sahip Olduğun Yoldaşlar (${pets.length}):**\n` +
          pets.map(p => {
            const t = PET_TEMPLATES[p.petType] || PET_TEMPLATES.ember_fox;
            return `• ${t.icon} **${p.custom_name || p.name}** (Lv.${p.level}) ${p.active ? '🌟 `[AKTİF]`' : ''} [${p.rarity}]`;
          }).join('\n') +
          (notice ? `\n\n${notice}` : '')
        )
      )
      .setImage('attachment://banner.png')
      .setFooter({ text: 'Yukiora MMO • İsim Ver: !pet isim <ad> | Sefer: Butonlar | Besle: !balik & !uret' });

    // Butonlar
    const summonFluteItem = db.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_name = 'Kadim Yoldaş Flütü' AND quantity > 0").get(userId) as any;
    
    const feedBtn = new ButtonBuilder()
      .setCustomId('pet_feed')
      .setLabel('Yoldaşını Besle')
      .setEmoji('🍖')
      .setStyle(ButtonStyle.Success);

    const expeditionBtn = new ButtonBuilder()
      .setCustomId('pet_expedition')
      .setLabel(expeditionReady ? 'Ödülü Topla!' : (activePet.expedition_end > now ? 'Keşifte...' : 'Keşif Seferine Yolla'))
      .setEmoji('🗺️')
      .setStyle(expeditionReady ? ButtonStyle.Success : (activePet.expedition_end > now ? ButtonStyle.Secondary : ButtonStyle.Primary))
      .setDisabled(activePet.expedition_end > now && !expeditionReady);

    const summonBtn = new ButtonBuilder()
      .setCustomId('pet_summon')
      .setLabel(summonFluteItem ? `Yeni Yoldaş Çağır [${summonFluteItem.quantity}]` : 'Yoldaş Çağır (Flüt Yok)')
      .setEmoji('🪈')
      .setStyle(summonFluteItem ? ButtonStyle.Primary : ButtonStyle.Secondary)
      .setDisabled(!summonFluteItem);

    const switchBtn = new ButtonBuilder()
      .setCustomId('pet_switch')
      .setLabel('Aktif Yoldaşı Değiştir')
      .setEmoji('⭐')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(pets.length <= 1);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(feedBtn, expeditionBtn, summonBtn, switchBtn);
    return { embed, rows: [row], expeditionReady };
  };

  const pType = activePet ? (activePet.pet_type || activePet.petType) : null;
  const bannerKey = pType ? `pet_${pType}` : 'pet';
  const bannerPath = await generateBanner(bannerKey);
  const attachment = new AttachmentBuilder(bannerPath, { name: 'banner.png' });
  const { embed: initialEmbed, rows: initialRows } = buildPetEmbed();

  const petMsg = await message.reply({
    embeds: [initialEmbed],
    components: initialRows,
    files: [attachment]
  });

  const collector = petMsg.createMessageComponentCollector({
    time: 120000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: 'Bu senin yoldaş barınağın değil!', ephemeral: true }).catch(() => {});
      return;
    }

    await interaction.deferUpdate().catch(() => {});
    collector.resetTimer({ time: 120000 });

    // 1. BESLEME
    if (interaction.customId === 'pet_feed') {
      const foodItems = db.prepare(`
        SELECT * FROM inventory 
        WHERE user_id = ? AND item_name IN (
          'Tavada Köz Balığı (Pet Yemi & Buff)',
          'Besleyici Pet Maması (x3)',
          'Ejderha Ziyafeti (Usta Şöleni)',
          'Lagün Balıkçı Yahnisi (+%15 XP)',
          'Köz Levrek',
          'Kül Alabalığı',
          'Akkor Lav Levreği',
          'Mor Sis Yılanbalığı'
        ) AND quantity > 0
        ORDER BY CASE 
          WHEN item_name = 'Ejderha Ziyafeti (Usta Şöleni)' THEN 1
          WHEN item_name = 'Tavada Köz Balığı (Pet Yemi & Buff)' THEN 2
          WHEN item_name = 'Besleyici Pet Maması (x3)' THEN 3
          ELSE 4 END ASC
      `).all(userId) as any[];

      if (foodItems.length === 0) {
        const { embed: noFoodEmbed, rows: noFoodRows } = buildPetEmbed('❌ **Çantanda hiç yiyecek yok!**\nBalık tutabilir (`!balik`), bitkilerle yemek veya mama üretebilirsin (`!uret`).');
        await petMsg.edit({ embeds: [noFoodEmbed], components: noFoodRows }).catch(() => {});
        return;
      }

      const food = foodItems[0];
      let gainHappy = 30;
      let gainXp = 40;

      if (food.item_name.includes('Ejderha Ziyafeti')) {
        gainHappy = 60;
        gainXp = 150;
      } else if (food.item_name.includes('Tavada Köz Balığı') || food.item_name.includes('Pet Maması')) {
        gainHappy = 45;
        gainXp = 80;
      }

      // Yiyeceği 1 azalt
      if (food.quantity > 1) {
        db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(food.id);
      } else {
        db.prepare('DELETE FROM inventory WHERE id = ?').run(food.id);
      }

      let newHappy = Math.min(100, (activePet.happiness || 80) + gainHappy);
      let newXp = (activePet.xp || 0) + gainXp;
      let newLvl = activePet.level || 1;
      let lvlUpNotice = '';

      const reqXp = newLvl * 80;
      if (newXp >= reqXp && newLvl < 10) {
        newLvl += 1;
        newXp -= reqXp;
        let newStage = newLvl >= 10 ? 3 : (newLvl >= 5 ? 2 : 1);
        db.prepare('UPDATE user_pets SET stage = ? WHERE id = ?').run(newStage, activePet.id);
        lvlUpNotice = `\n🎉 **${activePet.custom_name || activePet.name} SEVİYE ATLADI! [Seviye ${newLvl}]**` +
          (newLvl === 5 ? '\n🌟 **TEBRİKLER! YOLDAŞIN EVRİMLEŞTİ VE SAVAŞ YETENEĞİ AÇILDI!**' : '') +
          (newLvl === 10 ? '\n👑 **EFSANEVİ! YOLDAŞIN KADİM TİTAN EVRİMİNE ULAŞTI!**' : '');
      }

      db.prepare(`
        UPDATE user_pets 
        SET happiness = ?, xp = ?, level = ?, last_fed = ? 
        WHERE id = ?
      `).run(newHappy, newXp, newLvl, Math.floor(Date.now() / 1000), activePet.id);

      const notice = `🍖 **${food.item_name}** ile ${activePet.custom_name || activePet.name} doyuruldu!\n\`+${gainHappy} Mutluluk\` • \`+${gainXp} Pet XP\`${lvlUpNotice}`;
      const { embed: fedEmbed, rows: fedRows } = buildPetEmbed(notice);
      await petMsg.edit({ embeds: [fedEmbed], components: fedRows }).catch(() => {});
      return;
    }

    // 2. KEŞİF SEFERİ (EXPEDITION)
    if (interaction.customId === 'pet_expedition') {
      const now = Math.floor(Date.now() / 1000);

      // Ödül toplama zamanı geldi mi?
      if (activePet.expedition_end && activePet.expedition_end > 0 && now >= activePet.expedition_end) {
        // Ödülleri dağıt
        const goldFound = Math.floor(Math.random() * 80) + 60;
        const herbRoll = Math.random();
        let lootItemName = 'Ruh Sarmaşığı';
        let lootRarity = 'Nadir';
        let lootType = 'materyal';

        if (herbRoll > 0.7) {
          lootItemName = 'Ejderha Kökü';
          lootRarity = 'Epik';
        } else if (herbRoll > 0.4) {
          lootItemName = 'Akkor Yakut Damarı';
          lootRarity = 'Nadir';
        }

        db.prepare('UPDATE users SET gold = gold + ? WHERE id = ?').run(goldFound, userId);
        
        // Envantere materyal ekle
        const existingMat = db.prepare('SELECT id FROM inventory WHERE user_id = ? AND item_name = ?').get(userId, lootItemName) as any;
        if (existingMat) {
          db.prepare('UPDATE inventory SET quantity = quantity + 1 WHERE id = ?').run(existingMat.id);
        } else {
          db.prepare(`
            INSERT INTO inventory (user_id, item_name, item_type, rarity, quantity, description)
            VALUES (?, ?, ?, ?, 1, 'Yoldaşının keşif seferinde bulduğu değerli hazine.')
          `).run(userId, lootItemName, lootType, lootRarity);
        }

        // Seferi sıfırla ve Pet XP ver
        let newXp = (activePet.xp || 0) + 75;
        let newLvl = activePet.level || 1;
        if (newXp >= newLvl * 80 && newLvl < 10) {
          newLvl += 1;
          newXp -= (newLvl - 1) * 80;
        }

        db.prepare('UPDATE user_pets SET expedition_end = 0, expedition_zone = NULL, xp = ?, level = ? WHERE id = ?')
          .run(newXp, newLvl, activePet.id);

        const expNotice = `🎁 **SEFER TAMAMLANDI! ${activePet.custom_name || activePet.name} DÖNDÜ!**\n` +
          `💰 **Kazanılan Altın:** \`+${goldFound}\` ${EMOJIS.altin} Kül Altını\n` +
          `📦 **Bulunan Eşya:** \`1x\` **${lootItemName}** [${lootRarity}]\n` +
          `📊 **Yoldaş Deneyimi:** \`+75\` Pet XP`;

        const { embed: gatheredEmbed, rows: gatheredRows } = buildPetEmbed(expNotice);
        await petMsg.edit({ embeds: [gatheredEmbed], components: gatheredRows }).catch(() => {});
        return;
      }

      // Yeni sefer başlat (15 dakika = 900 saniye)
      const durationSec = 900;
      const zoneNames = ['Sisli Sis Vadisi', 'Kadim Kül Harabeleri', 'Ejderha Mağarası Çevresi'];
      const chosenZone = zoneNames[Math.floor(Math.random() * zoneNames.length)];

      db.prepare('UPDATE user_pets SET expedition_end = ?, expedition_zone = ? WHERE id = ?')
        .run(now + durationSec, chosenZone, activePet.id);

      const expStartNotice = `🗺️ **${activePet.custom_name || activePet.name}**, **${chosenZone}** keşfine çıktı!\n` +
        `⏳ **Süre:** 15 Dakika sonra dönerek sana şifalı bitkiler, cevherler ve altın getirecek.`;

      const { embed: expStartedEmbed, rows: expStartedRows } = buildPetEmbed(expStartNotice);
      await petMsg.edit({ embeds: [expStartedEmbed], components: expStartedRows }).catch(() => {});
      return;
    }

    // 3. YENİ YOLDAŞ ÇAĞIR (FLÜT İLE)
    if (interaction.customId === 'pet_summon') {
      const flute = db.prepare("SELECT * FROM inventory WHERE user_id = ? AND item_name = 'Kadim Yoldaş Flütü' AND quantity > 0").get(userId) as any;
      if (!flute) {
        const { embed: noFluteEmbed, rows: noFluteRows } = buildPetEmbed('❌ **Kadim Yoldaş Flütün yok!**\nZanaat ocağından (`!uret`) bitki ve yakutlarla flüt üretebilirsin.');
        await petMsg.edit({ embeds: [noFluteEmbed], components: noFluteRows }).catch(() => {});
        return;
      }

      // Flütü düş
      if (flute.quantity > 1) {
        db.prepare('UPDATE inventory SET quantity = quantity - 1 WHERE id = ?').run(flute.id);
      } else {
        db.prepare('DELETE FROM inventory WHERE id = ?').run(flute.id);
      }

      const possibleKeys = Object.keys(PET_TEMPLATES);
      const chosenKey = possibleKeys[Math.floor(Math.random() * possibleKeys.length)];
      const tmpl = PET_TEMPLATES[chosenKey];

      db.prepare(`
        INSERT INTO user_pets (user_id, pet_type, name, custom_name, level, xp, happiness, active, rarity, bonus_type, bonus_val, stage, skill_name, skill_desc)
        VALUES (?, ?, ?, ?, 1, 0, 100, 0, ?, ?, ?, 1, ?, ?)
      `).run(userId, tmpl.petType, tmpl.name, tmpl.name, tmpl.rarity, tmpl.bonusType, tmpl.bonusVal, tmpl.skillName, tmpl.skillDesc);

      const summonNotice = `✨ **KADİM FLÜTÜ ÇALDIN VE SESİ DUYAN BİR YOLDAŞ GELDİ!**\n` +
        `🎉 Yeni Yoldaşın: ${tmpl.icon} **${tmpl.name}** [**${tmpl.rarity.toUpperCase()}**] barınağına katıldı!`;

      const { embed: summonedEmbed, rows: summonedRows } = buildPetEmbed(summonNotice);
      await petMsg.edit({ embeds: [summonedEmbed], components: summonedRows }).catch(() => {});
      return;
    }

    // 4. AKTİF YOLDAŞI DEĞİŞTİR
    if (interaction.customId === 'pet_switch') {
      const allPets = getPets();
      const currentIdx = allPets.findIndex(p => p.id === activePet.id);
      const nextIdx = (currentIdx + 1) % allPets.length;
      const nextPet = allPets[nextIdx];

      db.prepare('UPDATE user_pets SET active = 0 WHERE user_id = ?').run(userId);
      db.prepare('UPDATE user_pets SET active = 1 WHERE id = ?').run(nextPet.id);

      const notice = `🌟 **Aktif yoldaşın değiştirildi:** **${nextPet.custom_name || nextPet.name}** artık savaşta seninle!`;
      const { embed: switchedEmbed, rows: switchedRows } = buildPetEmbed(notice);
      await petMsg.edit({ embeds: [switchedEmbed], components: switchedRows }).catch(() => {});
      return;
    }
  });
}
