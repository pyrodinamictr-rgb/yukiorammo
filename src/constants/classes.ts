import { EMOJIS } from '../utils/emojis';

export interface ClassDefinition {
  id: string;
  name: string;
  faction: 'demir' | 'golge';
  role: string;
  primaryStat: 'STR' | 'INT' | 'DEX' | 'VIT';
  secondaryStat: 'STR' | 'INT' | 'DEX' | 'VIT';
  recommendation: string;
  skillName: string;
  skillDesc: string;
  icon: string;
  customEmojiKey: string;
}

export const CLASSES: Record<string, ClassDefinition> = {
  // ==========================================
  // DEMİR TACI LEJYONU SINIFLARI (5 SINIF)
  // ==========================================
  savasci: {
    id: 'savasci',
    name: 'Akkor Kül Muhafızı',
    faction: 'demir',
    role: 'Ezici Ağır Darbe ve Yüksek Dayanıklılık',
    primaryStat: 'STR',
    secondaryStat: 'VIT',
    recommendation: `${EMOJIS.str} STR artırarak fiziksel vuruş gücünü katla, ${EMOJIS.vit} VIT ile devasa can havuzuna ulaş.`,
    skillName: 'Kül Gazabı',
    skillDesc: 'Canın yarıya indiğinde saldırı gücün anında şahlanır.',
    icon: EMOJIS.savasci,
    customEmojiKey: 'savasci'
  },
  buyucu: {
    id: 'buyucu',
    name: 'Lav Kıvılcımcısı',
    faction: 'demir',
    role: 'Yıkıcı Alan ve Alev Büyüsü',
    primaryStat: 'INT',
    secondaryStat: 'DEX',
    recommendation: `${EMOJIS.int} INT ile alev büyülerini güçlendir, ${EMOJIS.dex} DEX ile büyü kritiklerini tetikle.`,
    skillName: 'Kıyamet Kıvılcımı',
    skillDesc: 'Düşmanın zırhını hiçe sayan erimiş lav patlaması yaratır.',
    icon: EMOJIS.buyucu,
    customEmojiKey: 'buyucu'
  },
  paladin: {
    id: 'paladin',
    name: 'Kutsal Ocak Siperi',
    faction: 'demir',
    role: 'Sarsılmaz Savunma ve İlahi Koruma',
    primaryStat: 'VIT',
    secondaryStat: 'STR',
    recommendation: `${EMOJIS.vit} VIT odaklı ilerleyerek darbeleri karşıla ve ilahi güçle karşılık ver.`,
    skillName: 'Akkor Kalkan',
    skillDesc: 'Gelen darbeyi emerek biriktirdiği alevi düşmana yansıtır.',
    icon: EMOJIS.paladin,
    customEmojiKey: 'paladin'
  },
  demir_kirici: {
    id: 'demir_kirici',
    name: 'Demir Yaran',
    faction: 'demir',
    role: 'Ağır Balyoz ve Zırh Parçalama',
    primaryStat: 'STR',
    secondaryStat: 'DEX',
    recommendation: `${EMOJIS.str} STR ile balyoz darbelerini ölümcül kıl, en sert zırhları tek hamlede ez.`,
    skillName: 'Kaya Kırıcı Balyoz',
    skillDesc: 'Düşmanın kalkanını tuzla buz ederek kemiklerini kırar.',
    icon: EMOJIS.balyoz,
    customEmojiKey: 'balyoz'
  },
  cehennem_suvarisi: {
    id: 'cehennem_suvarisi',
    name: 'Kızıl Süvari',
    faction: 'demir',
    role: 'Delici Mızrak ve Hızlı Hücum',
    primaryStat: 'DEX',
    secondaryStat: 'STR',
    recommendation: `${EMOJIS.dex} DEX ve ${EMOJIS.str} STR dengesiyle savaş meydanında durdurulamaz bir fırtınaya dönüş.`,
    skillName: 'Köz Hamlesi',
    skillDesc: 'Akkor mızrağıyla düşman saflarını delip geçen ölümcül bir atılım yapar.',
    icon: EMOJIS.darbe,
    customEmojiKey: 'darbe'
  },

  // ==========================================
  // KARA MİRAS PAKTI SINIFLARI (5 SINIF)
  // ==========================================
  suikastci: {
    id: 'suikastci',
    name: 'Sis Bıçkını',
    faction: 'golge',
    role: 'Görünmezlik ve Ölümcül Kritik',
    primaryStat: 'DEX',
    secondaryStat: 'STR',
    recommendation: `${EMOJIS.dex} DEX ağırlıklı giderek darbelerden ustaca sıyrıl ve kritik hasar çıkar.`,
    skillName: 'Gölgelerden Vuruş',
    skillDesc: 'Mor sisin içinden aniden belirip savunmasız noktaya saplar.',
    icon: EMOJIS.suikastci,
    customEmojiKey: 'suikastci'
  },
  warlock: {
    id: 'warlock',
    name: 'Hiçlik Ruhbiçeri',
    faction: 'golge',
    role: 'Ruh Çalma ve Karanlık Lanet',
    primaryStat: 'INT',
    secondaryStat: 'VIT',
    recommendation: `${EMOJIS.int} INT artırarak karanlık lanetlerini ve düşmandan çaldığın canı zirveye taşı.`,
    skillName: 'Ruh Sömürüsü',
    skillDesc: 'Düşmanın yaşam özünü koparıp anında kendi bedenine katar.',
    icon: EMOJIS.warlock,
    customEmojiKey: 'warlock'
  },
  okcu: {
    id: 'okcu',
    name: 'Kuzgun İnfazcısı',
    faction: 'golge',
    role: 'Menzilli Keskin Nişancı',
    primaryStat: 'DEX',
    secondaryStat: 'VIT',
    recommendation: `${EMOJIS.dex} DEX ile hedefleri uzaktan gözünden vur, karanlıkta güvenli mesafede kal.`,
    skillName: 'Gece Oku',
    skillDesc: 'Zırhı delip geçen zehirli ve kanatıcı gölge oku salar.',
    icon: EMOJIS.okcu,
    customEmojiKey: 'okcu'
  },
  golge_tirpancisi: {
    id: 'golge_tirpancisi',
    name: 'Gölge Tırpancısı',
    faction: 'golge',
    role: 'Geniş Alan Biçme ve Ecel Laneti',
    primaryStat: 'STR',
    secondaryStat: 'INT',
    recommendation: `${EMOJIS.str} STR ve ${EMOJIS.int} INT birleşimiyle kadim tırpanını savur, ruhları topla.`,
    skillName: 'Ecel Biçimi',
    skillDesc: 'Geniş bir kavisle tırpanını savurarak düşmanın canını sarsar.',
    icon: EMOJIS.karanlik,
    customEmojiKey: 'karanlik'
  },
  gece_yirticisi: {
    id: 'gece_yirticisi',
    name: 'Gece Avcısı',
    faction: 'golge',
    role: 'Vahşi Pençe ve Kan Banyosu',
    primaryStat: 'DEX',
    secondaryStat: 'VIT',
    recommendation: `${EMOJIS.dex} DEX ile kurbanını köşeye sıkıştır ve kanama hasarını katla.`,
    skillName: 'Karanlık Pençesi',
    skillDesc: 'Göz açıp kapayıncaya dek kurbanın boğazına vahşi bir yara açar.',
    icon: EMOJIS.yaralama,
    customEmojiKey: 'yaralama'
  }
};
