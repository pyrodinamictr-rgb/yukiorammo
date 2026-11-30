import { EMOJIS } from '../utils/emojis';
import { 
  Message, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ComponentType,
  AttachmentBuilder
} from 'discord.js';
import path from 'path';
import fs from 'fs';
import db from '../database';

export async function handleBasla(message: Message) {
  const userId = message.author.id;
  const username = message.author.username;

  let user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;

  if (user && user.rules_accepted && user.faction) {
    return message.reply({
      content: `Zaten **${user.faction === 'demir' ? 'Demir Tacı Lejyonu' : 'Kara Miras Paktı'}** sancağına kan yeminini ettin fani! Karakterine bakmak için \`!profil\`, ava çıkmak için \`!av\` yazabilirsin.`
    });
  }

  // Kullanıcı yoksa temel kaydını aç
  if (!user) {
    db.prepare(`
      INSERT INTO users (id, username, level, xp, hp, max_hp, gold, aether, atk, def, crit, rules_accepted, tutorial_step)
      VALUES (?, ?, 1, 0, 100, 100, 150, 0, 18, 6, 5.0, 0, 0)
    `).run(userId, username);
  }

  // 1. ADIM: KAN YASALARI VE KURALLAR EMBEDİ
  const rulesEmbed = new EmbedBuilder()
    .setColor('#8B0000')
    .setTitle(`${EMOJIS.parsomen} BÖLÜM I: VAELKRAG KAN YASALARI (KURALLAR)`)
    .setDescription(
      `Hoş geldin fani! Vaelkrag toprakları, iki ulu tanrının cesedi üzerinde iki fraksiyonun amansız savaşına sahne olmaktadır.\n` +
      `Kılıcını çekip bu 1000 kişilik savaş meydanına adım atmadan önce **Kan Yasaları**'nı kabul etmelisin:\n\n` +
      `⚖️ **1. Yasa: Fraksiyon Sadakati**\n` +
      `Seçtiğin taraf senin ailendir. Karşı fraksiyonla rekabet meydanda (\`!duello\` ve \`!av\`) yaşanır; sunucu sohbetinde kişisel hakaret, saygısızlık ve toksiklik kesinlikle yasaktır.\n\n` +
      `${EMOJIS.blok} **2. Yasa: Adil Dövüş**\n` +
      `Bot komutlarını spamlamak veya makro/otomasyon kullanmak kadim tanrıların gazabını (kalıcı uzaklaştırma) celbeder.\n\n` +
      `🪙 **3. Yasa: Çabanın Kutsallığı**\n` +
      `Sunucu kanallarında sohbet ettikçe pasif Kül Altını ve XP kazanırsın. Fraksiyonuna katkı sağlamak senin elindedir.\n\n` +
      `*Aşağıdaki butona basarak kuralları kabul et ve kaderini belirle.*`
    )
    .setFooter({ text: 'Adım 1/3 • Kan Yasaları Onayı' });

  const bannerPath = path.join(__dirname, '..', '..', 'assets', 'images', 'banner_vaelkrag.png');
  const files: AttachmentBuilder[] = [];
  if (fs.existsSync(bannerPath)) {
    const attachment = new AttachmentBuilder(bannerPath, { name: 'banner_vaelkrag.png' });
    files.push(attachment);
    rulesEmbed.setImage('attachment://banner_vaelkrag.png');
  }

  const acceptButton = new ButtonBuilder()
    .setCustomId('accept_rules')
    .setLabel('Kan Yasalarını Kabul Ediyorum')
    .setEmoji(EMOJIS.onay)
    .setStyle(ButtonStyle.Success);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(acceptButton);

  const tutorialMsg = await message.reply({
    embeds: [rulesEmbed],
    components: [row],
    files
  });

  // Buton Dinleyicisi
  const collector = tutorialMsg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 120000
  });

  collector.on('collect', async (interaction) => {
    if (interaction.user.id !== userId) {
      await interaction.reply({ content: `${EMOJIS.olum} Bu senin başlangıç rehberin değil fani! Kendi kaydını başlatmak için \`!basla\` yazabilirsin.`, ephemeral: true }).catch(() => {});
      return;
    }

    collector.resetTimer({ time: 120000 });
    // -------------------------------------------------------------
    // ADIM 2: KURALLAR KABUL EDİLDİ -> FRAKSİYON SEÇİMİ
    // -------------------------------------------------------------
    if (interaction.customId === 'accept_rules') {
      db.prepare('UPDATE users SET rules_accepted = 1, tutorial_step = 1 WHERE id = ?').run(userId);

      const factionEmbed = new EmbedBuilder()
        .setColor('#d4af37')
        .setTitle(`${EMOJIS.darbe} BÖLÜM II: SAFINI SEÇ (KADERİN YOLU)`)
        .setDescription(
          `Kuralları kabul ettin fani! Şimdi bu dünyada kimin için kan dökeceğini seçmelisin:\n\n` +
          `${EMOJIS.demir} **DEMİR TACI LEJYONU (The Iron Forge)**\n` +
          `• *“Kanımız Demir, Nefesimiz Kül!”*\n` +
          `• Düşen tanrı Kaelthor'un lav yüreğinde çelik döven kudretli ordu.\n` +
          `• **Özellik:** Yüksek Saldırı Gücü, Ağır Zırhlar, Yangın Gücü.\n\n` +
          `${EMOJIS.golge} **KARA MİRAS PAKTI (The Crow-Dawn)**\n` +
          `• *“Gözlerini kapa; karanlık asla yalan söylemez!”*\n` +
          `• Tanrıça Morgwen'in kırık kanatları altında yaşayan gölge ustaları.\n` +
          `• **Özellik:** Yüksek Kritik Şansı, Hız, Sis Büyüleri, Ölümcül Suikast.\n\n` +
          `*Aşağıdaki butonlardan birine basarak tarafını seç. Unutma, bu seçim geri alınamaz!*`
        )
        .setFooter({ text: 'Adım 2/3 • Fraksiyon Seçimi' });

      const ironButton = new ButtonBuilder()
        .setCustomId('choose_iron')
        .setLabel('Demir Tacı Lejyonu')
        .setEmoji(EMOJIS.demir)
        .setStyle(ButtonStyle.Danger);

      const shadowButton = new ButtonBuilder()
        .setCustomId('choose_shadow')
        .setLabel('Kara Miras Paktı')
        .setEmoji(EMOJIS.golge)
        .setStyle(ButtonStyle.Primary);

      const factionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(ironButton, shadowButton);

      await interaction.update({
        embeds: [factionEmbed],
        components: [factionRow],
        files: []
      });
      return;
    }

    // -------------------------------------------------------------
    // ADIM 3: FRAKSİYON SEÇİLDİ -> BAŞLANGIÇ EKİPMANLARI & İLK GÖREV
    // -------------------------------------------------------------
    if (interaction.customId === 'choose_iron' || interaction.customId === 'choose_shadow') {
      const isDemir = interaction.customId === 'choose_iron';
      const factionKey = isDemir ? 'demir' : 'golge';
      const factionName = isDemir ? 'Demir Tacı Lejyonu' : 'Kara Miras Paktı';
      const factionColor = isDemir ? '#ff3b30' : '#af52de';

      const starterWeapon = isDemir ? 'Akkor Çırak Kılıcı' : 'Morgwen Çırak Hançeri';
      const starterArmor = isDemir ? 'Dövme Demir Göğüslük' : 'Suskun Sis Pelerini';

      // Kullanıcı kaydını doğrula (yoksa oluştur)
      db.prepare(`
        INSERT OR IGNORE INTO users (id, username, level, xp, hp, max_hp, gold, aether, atk, def, crit, rules_accepted, tutorial_step)
        VALUES (?, ?, 1, 0, 100, 100, 150, 0, 18, 6, 5.0, 1, 1)
      `).run(userId, interaction.user.username);

      db.prepare(`
        UPDATE users 
        SET faction = ?, tutorial_step = 2, atk = atk + 4, def = def + 2
        WHERE id = ?
      `).run(factionKey, userId);

      db.prepare(`
        INSERT INTO inventory (user_id, item_name, item_type, tier, atk_bonus, def_bonus, equipped)
        VALUES (?, ?, 'silah', 0, 4, 0, 1), (?, ?, 'zirh', 0, 0, 2, 1)
      `).run(userId, starterWeapon, userId, starterArmor);

      // Discord Rolü Ver
      const guild = message.guild;
      if (guild) {
        try {
          const roleName = factionName;
          let role = guild.roles.cache.find(r => r.name === roleName);
          if (!role && guild.members.me?.permissions.has('ManageRoles')) {
            role = await guild.roles.create({
              name: roleName,
              color: isDemir ? 0xd32f2f : 0x7b1fa2,
              reason: 'Vaelkrag Fraksiyon Rolü'
            });
          }
          if (role && message.member) {
            await message.member.roles.add(role);
          }
        } catch (err) {
          console.error('Rol verme hatası:', err);
        }
      }

      const welcomeEmbed = new EmbedBuilder()
        .setColor(factionColor)
        .setTitle(`${EMOJIS.zafer} TEBRİKLER! ${factionName.toUpperCase()} NEFERİ OLDUN`)
        .setDescription(
          `**${username}**, kan yeminin kabul edildi ve Discord rolün verildi!\n\n` +
          `${EMOJIS.sandik} **Başlangıç Ekipmanların Kuşandı:**\n` +
          `• ${EMOJIS.kilic} Silah: **${starterWeapon}** (+4 Saldırı)\n` +
          `• ${EMOJIS.zirh} Zırh: **${starterArmor}** (+2 Savunma)\n` +
          `• ${EMOJIS.altin} Kese: **150** Kül Altını\n\n` +
          `${EMOJIS.dex} **İLK ÖĞRETİCİ GÖREVİN:**\n` +
          `1️⃣ \`!profil\` yazarak özel çizilmiş karakter kartını incele.\n` +
          `2️⃣ \`!av\` yazarak çorak topraklara çık ve ilk yaratığını avla!\n` +
          `3️⃣ Canın azaldığında \`!dinlen\` ile kamp ateşinde iyileş!\n` +
          `4️⃣ Kazandığın stat puanlarını \`!stat\` buton paneli ile dağıt!\n\n` +
          `*Vaelkrag'ın kaderi artık senin ellerinde. Yolun açık olsun!*`
        )
        .setFooter({ text: 'Eğitim Tamamlandı! • Vaelkrag Dünyası' });

      // Fraksiyon görseli varsa ekle
      const factionImgFile = isDemir ? 'faction_demir.png' : 'faction_golge.png';
      const factionImgPath = path.join(__dirname, '..', '..', 'assets', 'images', factionImgFile);
      const finishFiles: AttachmentBuilder[] = [];
      if (fs.existsSync(factionImgPath)) {
        const attachment = new AttachmentBuilder(factionImgPath, { name: factionImgFile });
        finishFiles.push(attachment);
        welcomeEmbed.setImage(`attachment://${factionImgFile}`);
      }

      await interaction.update({
        embeds: [welcomeEmbed],
        components: [],
        files: finishFiles
      });

      collector.stop();
    }
  });

  collector.on('end', async (_, reason) => {
    if (reason === 'time') {
      try {
        await tutorialMsg.edit({ components: [] });
      } catch (_) {}
    }
  });
}
