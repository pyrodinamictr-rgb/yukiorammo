import { Message, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import path from 'path';
import fs from 'fs';
import { EMOJIS } from '../utils/emojis';

export async function handleHikaye(message: Message) {
  const bannerFile = path.join(__dirname, '..', '..', 'assets', 'images', 'banner_vaelkrag.png');
  const files: AttachmentBuilder[] = [];
  if (fs.existsSync(bannerFile)) {
    files.push(new AttachmentBuilder(bannerFile, { name: 'banner.png' }));
  }

  const embed = new EmbedBuilder()
    .setColor('#8B0000')
    .setTitle('📖 VAELKRAG: KÜL VE GÖLGE DESTANI')
    .setDescription(
      `Gökyüzü yarıldığında ne güneş kaldı geriye, ne de ay. Ateşin kadim tanrısı **Kaelthor** ile gölgelerin anası **Morgwen**, semavatın tepesinde birbirlerinin boğazını parçalayarak yeryüzüne çakıldılar. Çarpışmanın şiddeti kıtaları ikiye böldü; gök ebediyen külle kaplandı, dünya ise iki devasa cesedin üzerinde can çekişen bir kemik tarlasına dönüştü.\n\n` +
      `Hayatta kalan faniler tanrıların toprağa sızan kanından içti ve dünya iki ayrı kadere bölündü:\n\n` +
      `${EMOJIS.demir} **DEMİR TACI LEJYONU (Alev ve Çelik):**\n` +
      `Güneşin düştüğü kızıl dağlarda kuruldu. Onlar acıyı kutsayan, tenlerine erimiş lav mühürleyen ve çeliğe boyun eğdiren zırhlı fanatiklerdi. Dünyanın ancak kutsal bir yangınla arınacağına inanırlar.\n\n` +
      `${EMOJIS.golge} **KARA MİRAS PAKTI (Sis ve Sessizlik):**\n` +
      `Uçsuz bucaksız sisli kanyonlarda yükseldi. Morgwen’in kırık kanatları altında yaşayan suikastçılar ve ruh bükenler, ışığın bir yalandan ibaret olduğunu bilir. Asıl kudret ölümün sessizliğindedir.\n\n` +
      `──────────────────────────────\n` +
      `Şimdi fani; kılıcını çek ve safını belirle!\n` +
      `👉 Oyuna interaktif başlamak için: \`!basla\``
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Vaelkrag Kan Yasaları' });

  return message.reply({ embeds: [embed], files });
}

export async function handleYardim(message: Message) {
  const bannerFile = path.join(__dirname, '..', '..', 'assets', 'images', 'banner_vaelkrag.png');
  const files: AttachmentBuilder[] = [];
  if (fs.existsSync(bannerFile)) {
    files.push(new AttachmentBuilder(bannerFile, { name: 'banner.png' }));
  }

  const embed = new EmbedBuilder()
    .setColor('#d4af37')
    .setTitle(`${EMOJIS.gorev} VAELKRAG MMORPG KOMUT REHBERİ`)
    .setDescription(
      `Vaelkrag evreninde kullanabileceğin tüm interaktif butonlu paneller:\n\n` +
      `${EMOJIS.nadir} **Başlangıç:**\n` +
      `• \`!basla\` — İnteraktif kurallar ve fraksiyon seçimi paneli.\n` +
      `• \`!sinif\` — **Sınıf Uzmanlaşma Paneli:** Savaşçı, Büyücü, Suikastçı, Paladin, Warlock, Okçu seçimi!\n\n` +
      `👤 **Karakter & Panel Yönetimi:**\n` +
      `• \`!profil\` — Yapay zeka konsept çizimli 800x450 RPG karakter kartı.\n` +
      `• \`!stat\` — **Butonlu Stat Paneli:** Sınıfına özel INT, STR, DEX, VIT tavsiyesi ve tek tıkla puan dağıtımı!\n` +
      `• \`!envanter\` — ${EMOJIS.envanter} **Çanta Paneli:** Düşen eşyaları anında \`[Kuşan]\`, set bonuslarını incele, iksir iç veya hurdaya sat!\n` +
      `• \`!uret\` — ${EMOJIS.demirci} **Kadim Zanaat Ocağı:** Boss materyalleri, İlahi İlik ve Altın ile 4 parçalı Efsanevi Set zırhları ve silahları döv!\n` +
      `• \`!gelistir\` — ${EMOJIS.demirci} **Demirci / Eşya Yükseltme (+1..+5):** Silah ve zırhlarını Kül Altını ve Aether ile efsunla!\n` +
      `• \`!incele @kullanici\` — Başka bir savaşçının detaylı ekipmanlarını, aktif setlerini ve unvanını incele.\n` +
      `• \`!market\` — ${EMOJIS.market} **Kara Borsa:** İksirler ve efsunlu takılar satın alma menüsü.\n` +
      `• \`!dinlen\` — ${EMOJIS.dinlen} Kamp ateşinde dinlenerek canını %100 yenile.\n\n` +
      `${EMOJIS.zafer} **İlerleme & Görev & Sıralama:**\n` +
      `• \`!gorev\` — ${EMOJIS.gorev} **Günlük Görevler:** Her gün yenilenen görevler, tek tıkla XP & Altın ödülünü topla!\n` +
      `• \`!basarim\` — ${EMOJIS.basarim} **Kalıcı Başarımlar:** Canavar avlama, mini boss, düello ve seviye unvanları ve dev ödüller!\n` +
      `• \`!liderlik\` — ${EMOJIS.zafer} **Kategori Sıralaması:** Seviye, Altın, PvP Zaferi ve Av istatistiklerinde ilk 10 şampiyon!\n\n` +
      `💀 **Hardcore Ölüm Sistemi & Diriliş:**\n` +
      `• Canın 0'a düştüğünde karakterin kalıcı olarak küle döner ve fraksiyon rollerin sunucudan geri çekilir!\n` +
      `• 🛡️ \`Kül Muskası (Ruh Sigortası)\`: Marketten (\`!market\`) alabileceğin tılsım, ölüm anında kırılarak seni %35 Can ile kurtarır (1 kerelik).\n` +
      `• 🌟 \`Kadim Ölümsüzlük Mührü\`: Zindanlardan ve bosslardan nadiren düşen kutsal titan yadigarı, seni %50 Can ile ecelden kurtarır!\n\n` +
      `⛏️ **Meslekler & Toplayıcılık (Sıfır Ölüm Riski):**\n` +
      `• \`!maden\` — ⛏️ **Kadim Maden Dehlizleri:** Kazma vurarak Kül Taşı, Dövme Demir, Yakut ve Titanyum çıkar!\n` +
      `• \`!balik\` — 🎣 **Sisli Lagün & Lav Balıkçılığı:** Oltanı sulara salla; şifalı balıklar ve batık hazine sandıkları yakala!\n` +
      `• \`!topla\` — 🌿 **Doğa & Bitki Toplayıcılığı:** Akkor Çiçeği, Morgwen Mantarı, Ayotu ve Ejderha Kökü topla!\n` +
      `• \`!uret\` — 🧪 **Kadim Zanaat Ocağı:** Topladığın bitki, balık ve madenlerle İksirler (Simya), Güçlendirici Yemekler (Aşçılık) ve Yoldaş Flütleri üret!\n\n` +
      `🐾 **Evcil Hayvan & Yoldaş Barınağı:**\n` +
      `• \`!pet\` — 🐾 **Kadim Yoldaşlar:** Akkor Tilki, Gölge Kurdu, Ay Baykuşu, Lav Kaplumbağası ve Hiçlik Kuzgunu edin, balıklarla besle, avda yanında savaştır!\n\n` +
      `🛡️ **Lonca & Haydut Yağması:**\n` +
      `• \`!lonca\` — 🛡️ **Klan Paneli:** \`!lonca kur <İsim>\`, \`!lonca davet @üye\`, altın bağışla ve tüm klana pasif bufflar aç!\n` +
      `• \`!yagma\` — 🗡️ **Haydut Kampları Baskını:** 4 farklı haydut kalesini yağmala, devasa çalıntı altın sandıklarını ele geçir!\n\n` +
      `${EMOJIS.yaralama} **Savaş, Boss & Nadir Loot:**\n` +
      `• \`!av\` — ${EMOJIS.atk} **5 Bölge, 25 Canavar & 19 Mini Boss:** Yaratıklarla dövüş, mini boss mekaniklerine karşı siper al, zanaat materyalleri topla!\n` +
      `• \`!koleksiyon\` — ${EMOJIS.koleksiyon} **4 Kategori Canavar Ansiklopedisi (Beastiary):** Bölgeler, Mini Bosslar, Zindan Bossları ve Dünya Bossları günlüğü.\n` +
      `• \`!boss\` — ${EMOJIS.boss} **10 Kadim Dünya Bossu:** Çok aşamalı fazlar, zayıf nokta mekanikleri ve sunucu katkı sıralaması (\`!boss siralama\`, \`!boss cagir\`).\n` +
      `• \`!zindan\` — ${EMOJIS.zindan} **8 Kademeli Zindan:** Karar odaları (gizli geçit, sunak, kapı), zindan bossları ve garantili efsanevi lootlar!\n` +
      `• \`!grupzindan @Kullanıcı\` — 👥 **2 Kişilik Kooperatif Zindan Akını:** Arkadaşınla lobi kur, devasa ortak cana karşı omuz omuza savaş!\n` +
      `• \`!fraksiyonboss\` — ${EMOJIS.demir}/${EMOJIS.golge} **Fraksiyon Zirve Bossları:** Demir Tacı ve Kara Miras'a özel 8 bossu katlet, büyük savaşa puan kazandır!\n` +
      `• \`!duello @kullanici\` — ${EMOJIS.duello} 1v1 İnteraktif Tur Tabanlı PvP düellosu başlat.\n` +
      `• \`!pvpskor\` — ${EMOJIS.duello} **PvP Arenası Karnesi:** Galibiyet, mağlubiyet, kazanma oranı, seriler ve en iyi gladyatörler sıralaması.\n` +
      `• \`!istatistik\` — 📊 **Detaylı Karakter Karnesi:** Av, Boss hasarı, PvP ve başarım karnesi.\n` +
      `• \`!skorbord\` — ${EMOJIS.demir} vs ${EMOJIS.golge} Fraksiyonlar arası büyük savaş puan durumu.\n\n` +
      `${EMOJIS.blok} **Yönetici:**\n` +
      `• \`!admin\` — Sunucu yöneticileri için ekonomi, XP, eşya ve sıfırlama komut paneli.\n\n` +
      `💬 *Sunucuda mesaj yazdıkça pasif olarak ${EMOJIS.altin} Kül Altını ve XP kazanırsın!*`
    )
    .setImage('attachment://banner.png')
    .setFooter({ text: 'Yukiora MMO • Anlık Tepkili MMORPG Motoru' });

  return message.reply({ embeds: [embed], files });
}
