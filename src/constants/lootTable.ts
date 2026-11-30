import { EMOJIS } from '../utils/emojis';
export type Rarity = 'Yaygın' | 'Nadir' | 'Epik' | 'Efsanevi' | 'Kadim Titan';

export interface LootItem {
  name: string;
  type: 'silah' | 'zirh' | 'yay' | 'asa' | 'yuzuk' | 'tilsim' | 'iksir' | 'materyal';
  rarity: Rarity;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  critBonus: number;
  description: string;
  icon: string;
  setId?: string;
  passiveEffect?: string;
}

export const RARITY_COLORS: Record<Rarity, string> = {
  'Yaygın': '#b0bec5',
  'Nadir': '#4caf50',
  'Epik': '#ab47bc',
  'Efsanevi': '#ffb300',
  'Kadim Titan': '#e53935'
};

export const RARITY_MIN_LEVELS: Record<Rarity, number> = {
  'Yaygın': 1,
  'Nadir': 5,
  'Epik': 15,
  'Efsanevi': 25,
  'Kadim Titan': 35
};

export function getItemRequiredLevel(item: { rarity?: string; tier?: number; minLevel?: number }): number {
  const r = (item.rarity as Rarity) || 'Yaygın';
  const base = RARITY_MIN_LEVELS[r] || 1;
  const tierBonus = (item.tier || 0);
  return (item.minLevel || base) + tierBonus;
}

export const LOOT_POOL: LootItem[] = [
  // ==========================================
  // ⚪ 1. YAYGIN (COMMON) — 15 EŞYA
  // ==========================================
  {
    name: 'Kırık Demir Kılıç',
    type: 'silah',
    rarity: 'Yaygın',
    atkBonus: 5,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 0,
    description: 'Savaş meydanında unutulmuş çentikli bir kılıç.',
    icon: EMOJIS.kilic
  },
  {
    name: 'Yıpranmış Avcı Yayı',
    type: 'yay',
    rarity: 'Yaygın',
    atkBonus: 4,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 1.0,
    description: 'Sıradan bir çoban yayı; ipleri gergin ve sade.',
    icon: EMOJIS.yay
  },
  {
    name: 'Paslı Zincir Zırh',
    type: 'zirh',
    rarity: 'Yaygın',
    atkBonus: 0,
    defBonus: 4,
    hpBonus: 20,
    critBonus: 0,
    description: 'Koruması zayıf ama çıplak kalmaktan iyi.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Basit Bakır Yüzük',
    type: 'yuzuk',
    rarity: 'Yaygın',
    atkBonus: 2,
    defBonus: 1,
    hpBonus: 15,
    critBonus: 0.5,
    description: 'Sıradan bakırdan bükülmüş gösterişsiz bir halka.',
    icon: EMOJIS.yuzuk
  },
  {
    name: 'Kül Taşı Kolyesi',
    type: 'tilsim',
    rarity: 'Yaygın',
    atkBonus: 1,
    defBonus: 2,
    hpBonus: 20,
    critBonus: 0,
    description: 'İçinde hafif bir sıcaklık barındıran taş parçası.',
    icon: EMOJIS.tilsim
  },
  {
    name: 'Acemi Madenci Çekici',
    type: 'silah',
    rarity: 'Yaygın',
    atkBonus: 6,
    defBonus: 1,
    hpBonus: 0,
    critBonus: 0,
    description: 'Kaya kırmak için kullanılan ağır bir çekiç.',
    icon: EMOJIS.balyoz
  },
  {
    name: 'Eski Çırak Asası',
    type: 'asa',
    rarity: 'Yaygın',
    atkBonus: 6,
    defBonus: 0,
    hpBonus: 10,
    critBonus: 0.5,
    description: 'Büyü kıvılcımı saçan mütevazı bir tahta asa.',
    icon: EMOJIS.asa
  },
  {
    name: 'Körelmiş Deri Botlar',
    type: 'zirh',
    rarity: 'Yaygın',
    atkBonus: 0,
    defBonus: 3,
    hpBonus: 15,
    critBonus: 0.5,
    description: 'Yollarda aşınmış dayanıklı yolcu çizmeleri.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Sert Deri Eldiven',
    type: 'zirh',
    rarity: 'Yaygın',
    atkBonus: 1,
    defBonus: 3,
    hpBonus: 10,
    critBonus: 0,
    description: 'Silah tutuşunu sağlamlaştıran deri eldiven.',
    icon: EMOJIS.kusan
  },
  {
    name: 'Demir Tokmaklı Mızrak',
    type: 'silah',
    rarity: 'Yaygın',
    atkBonus: 7,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 1.0,
    description: 'Piyadelerin temel savunma mızrağı.',
    icon: EMOJIS.darbe
  },
  {
    name: 'Paslı Yuvarlak Kalkan',
    type: 'zirh',
    rarity: 'Yaygın',
    atkBonus: 0,
    defBonus: 5,
    hpBonus: 25,
    critBonus: 0,
    description: 'Darbe izleriyle dolu demir dövme kalkan.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Sis Kanyonu Kemik Bilekliği',
    type: 'tilsim',
    rarity: 'Yaygın',
    atkBonus: 2,
    defBonus: 1,
    hpBonus: 10,
    critBonus: 1.0,
    description: 'Küçük hayvan kemiklerinden dizilmiş tılsımlı bileklik.',
    icon: EMOJIS.tilsim
  },
  {
    name: 'Kaba Kül Hançeri',
    type: 'silah',
    rarity: 'Yaygın',
    atkBonus: 5,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 2.0,
    description: 'Hafif ve pratik bir kurban bıçağı.',
    icon: EMOJIS.kilic
  },
  {
    name: 'Kumaş Büyücü Başlığı',
    type: 'zirh',
    rarity: 'Yaygın',
    atkBonus: 2,
    defBonus: 2,
    hpBonus: 15,
    critBonus: 0.5,
    description: 'Zihni toparlamaya yardımcı olan basit kukuleta.',
    icon: EMOJIS.buyucu
  },
  {
    name: 'Dövme Demir Toka',
    type: 'yuzuk',
    rarity: 'Yaygın',
    atkBonus: 1,
    defBonus: 3,
    hpBonus: 15,
    critBonus: 0,
    description: 'Kemer tokası gibi kalın dövülmüş demir halka.',
    icon: EMOJIS.yuzuk
  },

  // ==========================================
  // 🟢 2. NADİR (RARE) — 25 EŞYA
  // ==========================================
  {
    name: 'Kül Kurdu Pençesi Hançer',
    type: 'silah',
    rarity: 'Nadir',
    atkBonus: 14,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 4.0,
    description: 'Kül kurdunun çenesinden yontulmuş köz saçan hançer.',
    icon: EMOJIS.kilic
  },
  {
    name: 'Kuzgun Kanadı Kompozit Yay',
    type: 'yay',
    rarity: 'Nadir',
    atkBonus: 12,
    defBonus: 2,
    hpBonus: 0,
    critBonus: 5.0,
    description: 'Sis kanyonu kuzgunlarının telekleriyle güçlendirilmiş.',
    icon: EMOJIS.yay
  },
  {
    name: 'Akkor Madenci Göğüslüğü',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 0,
    defBonus: 10,
    hpBonus: 60,
    critBonus: 0,
    description: 'Ateşe dayanıklı sertleştirilmiş çelik göğüslük.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Köz Kıvılcımı Asası',
    type: 'asa',
    rarity: 'Nadir',
    atkBonus: 16,
    defBonus: 0,
    hpBonus: 20,
    critBonus: 3.0,
    description: 'Lav damarlarından koparılmış akkor yakutla taçlandırılmış.',
    icon: EMOJIS.asa
  },
  {
    name: 'Lav Damarı Akkor Yüzük',
    type: 'yuzuk',
    rarity: 'Nadir',
    atkBonus: 6,
    defBonus: 4,
    hpBonus: 40,
    critBonus: 2.0,
    description: 'Parmağa takıldığında teni hafifçe ısıtan lav taşı yüzük.',
    icon: EMOJIS.yuzuk
  },
  {
    name: 'Morgwen\'in Mor Sis Tılsımı',
    type: 'tilsim',
    rarity: 'Nadir',
    atkBonus: 4,
    defBonus: 6,
    hpBonus: 50,
    critBonus: 3.0,
    description: 'İçinde dönüp duran mor bir duman hapsolmuş kadim kolye.',
    icon: '🔮'
  },
  {
    name: 'Kızıl Muhafız Savaş Baltası',
    type: 'silah',
    rarity: 'Nadir',
    atkBonus: 18,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 2.5,
    description: 'Ağır demir gövdesiyle zırhları tek darbede ezen balta.',
    icon: '🪓'
  },
  {
    name: 'Derin Maden Gözcüsü Kaskı',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 2,
    defBonus: 9,
    hpBonus: 45,
    critBonus: 1.0,
    description: 'Karanlık dehlizlerde görüş sağlayan siperli miğfer.',
    icon: '🪖'
  },
  {
    name: 'Kan Sıçramış Süvari Botları',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 3,
    defBonus: 6,
    hpBonus: 35,
    critBonus: 2.0,
    description: 'Hücum sırasında çeviklik katan demir mahmuzlu botlar.',
    icon: '👢'
  },
  {
    name: 'Sis Avcısı Çift Bıçakları',
    type: 'silah',
    rarity: 'Nadir',
    atkBonus: 15,
    defBonus: 1,
    hpBonus: 0,
    critBonus: 6.0,
    description: 'Gölgelerden saldırırken hedefe nefes aldırmayan ikiz bıçak.',
    icon: '⚔️'
  },
  {
    name: 'Alevle Dövülmüş Demir Kalkan',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 0,
    defBonus: 12,
    hpBonus: 70,
    critBonus: 0,
    description: 'Kaelthor ocaklarında üç kez soğutulmuş siper kalkanı.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Kuzgun Pençesi Kolye',
    type: 'tilsim',
    rarity: 'Nadir',
    atkBonus: 5,
    defBonus: 3,
    hpBonus: 30,
    critBonus: 3.5,
    description: 'Vahşi kuzgunların ayak pençesinden yapılmış avcı nişanı.',
    icon: EMOJIS.tilsim
  },
  {
    name: 'Sert Çelik Omuzluklar',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 1,
    defBonus: 8,
    hpBonus: 40,
    critBonus: 0,
    description: 'Kritik darbeleri savuşturmaya yarayan ağır omuzluk.',
    icon: '🦾'
  },
  {
    name: 'Gölge Oku Kundaklı Yay',
    type: 'yay',
    rarity: 'Nadir',
    atkBonus: 16,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 4.5,
    description: 'Ağır çelik oklar fırlatan minyatür bir balista.',
    icon: EMOJIS.yay
  },
  {
    name: 'Ruh Feneri Tılsımı',
    type: 'tilsim',
    rarity: 'Nadir',
    atkBonus: 6,
    defBonus: 4,
    hpBonus: 45,
    critBonus: 2.0,
    description: 'Etraftaki hortlakların varlığında mor mor parıldayan fener.',
    icon: '🏮'
  },
  {
    name: 'Kemik Kıran Savaş Tokmağı',
    type: 'silah',
    rarity: 'Nadir',
    atkBonus: 17,
    defBonus: 2,
    hpBonus: 0,
    critBonus: 1.5,
    description: 'Ağır zırhları göçertmek için tasarlanmış döküm tokmak.',
    icon: EMOJIS.balyoz
  },
  {
    name: 'Lav Akrebi Kabuğu Göğüslüğü',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 0,
    defBonus: 11,
    hpBonus: 65,
    critBonus: 0,
    description: 'Akrebin ateşe meydan okuyan sırt kitininden oyulmuş.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Karanlık Suikast Eldiveni',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 4,
    defBonus: 5,
    hpBonus: 25,
    critBonus: 3.0,
    description: 'Bilek kısmında gizli hançer yuvası bulunan suikast eldiveni.',
    icon: EMOJIS.kusan
  },
  {
    name: 'Köz Dağı Mızrağı',
    type: 'silah',
    rarity: 'Nadir',
    atkBonus: 16,
    defBonus: 2,
    hpBonus: 10,
    critBonus: 2.0,
    description: 'Sapı yanmaz demir ağaçtan kesilmiş uzun kargı.',
    icon: EMOJIS.darbe
  },
  {
    name: 'Gözcü Kuzgun Yüzüğü',
    type: 'yuzuk',
    rarity: 'Nadir',
    atkBonus: 4,
    defBonus: 3,
    hpBonus: 35,
    critBonus: 3.0,
    description: 'Kuzgun gözü şeklinde siyah zirkon kakmalı gümüş yüzük.',
    icon: EMOJIS.yuzuk
  },
  {
    name: 'Lanetli Mezar Muhafız Kalkanı',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 0,
    defBonus: 13,
    hpBonus: 75,
    critBonus: 0,
    description: 'Ölülerin uykusunu bekleyen eski şövalyelerin kalkanı.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Kül Yağmuru Asası',
    type: 'asa',
    rarity: 'Nadir',
    atkBonus: 17,
    defBonus: 0,
    hpBonus: 25,
    critBonus: 3.5,
    description: 'Gökyüzünden köz indiren küçük ateş büyüsü asası.',
    icon: EMOJIS.asa
  },
  {
    name: 'Vahşi Kurt Kürkü Pelerini',
    type: 'zirh',
    rarity: 'Nadir',
    atkBonus: 3,
    defBonus: 7,
    hpBonus: 50,
    critBonus: 1.5,
    description: 'Kül kurdu kürkünden dikilmiş soğuk ve rüzgar kesici pelerin.',
    icon: '🧥'
  },
  {
    name: 'Demir Maden Mührü Kolyesi',
    type: 'tilsim',
    rarity: 'Nadir',
    atkBonus: 4,
    defBonus: 5,
    hpBonus: 40,
    critBonus: 1.0,
    description: 'Maden ocaklarının mülkiyetini simgeleyen ağır demir damga.',
    icon: EMOJIS.tilsim
  },
  {
    name: 'Akkor Çelik Hançer',
    type: 'silah',
    rarity: 'Nadir',
    atkBonus: 15,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 4.5,
    description: 'Karanlıkta parlayan kor kırmızı çelik kesici.',
    icon: EMOJIS.kilic
  },

  // ==========================================
  // 🟣 3. EPİK (EPIC) — 25 EŞYA
  // ==========================================
  {
    name: 'Kül Yiyen Devasa Kılıç',
    type: 'silah',
    rarity: 'Epik',
    atkBonus: 28,
    defBonus: 4,
    hpBonus: 40,
    critBonus: 4.5,
    description: 'Ateşle dövülmüş, savrulduğunda etrafa köz fırtınası saçan dev kılıç.',
    icon: '🗡️🔥',
    passiveEffect: 'Alev Dalgalanması: Saldırılarda +15 Ateş Hasarı.'
  },
  {
    name: 'Morgwen\'in Sessiz Hançeri',
    type: 'silah',
    rarity: 'Epik',
    atkBonus: 26,
    defBonus: 2,
    hpBonus: 0,
    critBonus: 9.0,
    description: 'Gölge tanrıçasının kanyonlarında bilenmiş zehirli gece hançeri.',
    icon: '🗡️🌑',
    passiveEffect: 'Sessiz Felaket: Kritik hasarları %20 artırır.'
  },
  {
    name: 'Demir Şafak Lejyoner Plakası',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 0,
    defBonus: 22,
    hpBonus: 140,
    critBonus: 0,
    description: 'Kaelthor Lejyonu subaylarının giydiği geçilmez göğüs zırhı.',
    icon: '🛡️⚔️'
  },
  {
    name: 'Sislerin Lanetli Kemik Yayı',
    type: 'yay',
    rarity: 'Epik',
    atkBonus: 25,
    defBonus: 0,
    hpBonus: 30,
    critBonus: 8.0,
    description: 'Kadim gölge canavarlarının omurgasından yapılmış esnek yay.',
    icon: EMOJIS.yay
  },
  {
    name: 'Kızıl Kıyamet Büyü Asası',
    type: 'asa',
    rarity: 'Epik',
    atkBonus: 32,
    defBonus: 0,
    hpBonus: 40,
    critBonus: 5.0,
    description: 'Cehennem küllerini fırtınaya dönüştüren kudretli büyücü asası.',
    icon: EMOJIS.asa
  },
  {
    name: 'Kara Kan Paktı Yüzüğü',
    type: 'yuzuk',
    rarity: 'Epik',
    atkBonus: 14,
    defBonus: 8,
    hpBonus: 90,
    critBonus: 4.5,
    description: 'Gölge büyücülerinin kanla mühürlediği ölümcül pakt yüzüğü.',
    icon: EMOJIS.yuzuk
  },
  {
    name: 'Semavat Ateşi Muskası',
    type: 'tilsim',
    rarity: 'Epik',
    atkBonus: 12,
    defBonus: 12,
    hpBonus: 110,
    critBonus: 3.5,
    description: 'Düşen tanrı Kaelthor\'un alevli nefesinden artakalan taş parçası.',
    icon: EMOJIS.tilsim
  },
  {
    name: 'Titan Kemik Kırıcı Çekiç',
    type: 'silah',
    rarity: 'Epik',
    atkBonus: 34,
    defBonus: 6,
    hpBonus: 50,
    critBonus: 2.0,
    description: 'Bir kez vurulduğunda dağları sarsacak ağırlıkta dövülmüş dev çekiç.',
    icon: '🔨⚡'
  },
  {
    name: 'Gölge Şövalyesi Barbuta Kaskı',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 4,
    defBonus: 18,
    hpBonus: 85,
    critBonus: 2.0,
    description: 'Göz yuvalarından mor alevler fışkıran korkutucu kask.',
    icon: '🪖'
  },
  {
    name: 'Ateş Fırtınası Kalkanı',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 4,
    defBonus: 25,
    hpBonus: 130,
    critBonus: 0,
    description: 'Darbeleri karşıladığında düşmana ateş kıvılcımları yansıtır.',
    icon: '🛡️🔥'
  },
  {
    name: 'Kuzgunların Çift Katliam Hançerleri',
    type: 'silah',
    rarity: 'Epik',
    atkBonus: 29,
    defBonus: 0,
    hpBonus: 20,
    critBonus: 11.0,
    description: 'Suikastçıların aynı anda iki ciğeri delmek için kullandığı hançerler.',
    icon: '⚔️'
  },
  {
    name: 'Lav Kaburga Zırhı',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 2,
    defBonus: 24,
    hpBonus: 150,
    critBonus: 0,
    description: 'Lav golemlerinin kaburga taşlarından kesilmiş ultra hafif zırh.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Yasak Ruh Biçici Tırpan',
    type: 'silah',
    rarity: 'Epik',
    atkBonus: 33,
    defBonus: 0,
    hpBonus: 60,
    critBonus: 7.0,
    description: 'Warlockların kurban ruhlarını hapsetmek için kullandığı kanlı tırpan.',
    icon: '🌾'
  },
  {
    name: 'Sis Kraliçesi İpek Cübbesi',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 8,
    defBonus: 16,
    hpBonus: 110,
    critBonus: 5.0,
    description: 'Büyücülerin manasını gölgeyle dolduran kadim cübbe.',
    icon: '🧥'
  },
  {
    name: 'Akkor Çelik Zırh Çizmeleri',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 4,
    defBonus: 15,
    hpBonus: 75,
    critBonus: 1.5,
    description: 'Lav üzerinde yürümeyi mümkün kılan büyülü çizmeler.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Kızıl Komutan Savaş Sancağı Mızrağı',
    type: 'silah',
    rarity: 'Epik',
    atkBonus: 31,
    defBonus: 6,
    hpBonus: 45,
    critBonus: 4.0,
    description: 'Binlerce askerin kanını görmüş yırtık flamalı komutan mızrağı.',
    icon: '🚩🔱'
  },
  {
    name: 'Lanetli Hayalet Yüzüğü',
    type: 'yuzuk',
    rarity: 'Epik',
    atkBonus: 12,
    defBonus: 9,
    hpBonus: 80,
    critBonus: 6.0,
    description: 'Taşıyıcısına görünmezlik hissi ve ani refleksler bahşeder.',
    icon: EMOJIS.yuzuk
  },
  {
    name: 'Kor Kalpli Paladin Kalkanı',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 2,
    defBonus: 26,
    hpBonus: 145,
    critBonus: 0,
    description: 'Ortasında sönmeyen bir kor alev yanan adak kalkanı.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Maden Lordunun Ağır Kemeri',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 3,
    defBonus: 14,
    hpBonus: 95,
    critBonus: 1.0,
    description: 'Ağır zırh parçalarını sabitleyen titanyum tokalı kemer.',
    icon: '🥋'
  },
  {
    name: 'Gece Yırtıcısı Pençe Eldivenleri',
    type: 'silah',
    rarity: 'Epik',
    atkBonus: 27,
    defBonus: 3,
    hpBonus: 30,
    critBonus: 8.5,
    description: 'Parmak uçlarına ölümcül çelik jiletler çakılmış suikast eldiveni.',
    icon: '🥊'
  },
  {
    name: 'Ateş Ejderhası Pulu Tılsımı',
    type: 'tilsim',
    rarity: 'Epik',
    atkBonus: 15,
    defBonus: 10,
    hpBonus: 100,
    critBonus: 4.0,
    description: 'Henüz bebekken katledilmiş bir ejderhanın parlak göğüs pulu.',
    icon: '🐲📿'
  },
  {
    name: 'Kanlı Kanyon Keskin Nişancı Yayı',
    type: 'yay',
    rarity: 'Epik',
    atkBonus: 28,
    defBonus: 0,
    hpBonus: 20,
    critBonus: 10.0,
    description: 'Gözün görebildiği en uzak mesafedeki hedefi delip geçen yay.',
    icon: EMOJIS.yay
  },
  {
    name: 'Karanlık Ruh Sömüren Küre',
    type: 'asa',
    rarity: 'Epik',
    atkBonus: 30,
    defBonus: 5,
    hpBonus: 70,
    critBonus: 5.5,
    description: 'Bir değnek ucunda asılı duran mor plazma küresi.',
    icon: '🔮'
  },
  {
    name: 'Kemik Kırıcı Demir Bileklik',
    type: 'yuzuk',
    rarity: 'Epik',
    atkBonus: 11,
    defBonus: 11,
    hpBonus: 85,
    critBonus: 3.0,
    description: 'Yumruk saldırılarına ezici bir kütle kazandırır.',
    icon: EMOJIS.yuzuk
  },
  {
    name: 'Akkor Savaşçı Miğferi',
    type: 'zirh',
    rarity: 'Epik',
    atkBonus: 5,
    defBonus: 19,
    hpBonus: 90,
    critBonus: 2.0,
    description: 'Yüzü tamamen kapatan, soluk borusundan duman tüten miğfer.',
    icon: '🪖'
  },

  // ==========================================
  // 🟡 4. EFSANEVİ (LEGENDARY) — 20 EŞYA
  // ==========================================
  // Set Parçaları: Kaelthor Seti (Efsanevi)
  {
    name: 'Kaelthor\'un Akkor Miğferi',
    type: 'zirh',
    rarity: 'Efsanevi',
    atkBonus: 10,
    defBonus: 32,
    hpBonus: 180,
    critBonus: 3.0,
    description: 'Kaelthor Lav Hükümdarı Seti Parçası. İçinde tanrı alevi korunan miğfer.',
    icon: '🌋🪖',
    setId: 'set_kaelthor',
    passiveEffect: 'Ateş Görüşü: Düşmanın kaçınma şansını %10 düşürür.'
  },
  {
    name: 'Kaelthor\'un Lav Zırhı',
    type: 'zirh',
    rarity: 'Efsanevi',
    atkBonus: 15,
    defBonus: 48,
    hpBonus: 260,
    critBonus: 0,
    description: 'Kaelthor Lav Hükümdarı Seti Parçası. Erimiş kayalardan örülmüş göğüslük.',
    icon: '🌋🛡️',
    setId: 'set_kaelthor',
    passiveEffect: 'Ateş Kalkanı: Fiziksel darbelerin etkisini azaltır.'
  },
  {
    name: 'Kaelthor\'un Lav Kılıcı',
    type: 'silah',
    rarity: 'Efsanevi',
    atkBonus: 52,
    defBonus: 10,
    hpBonus: 120,
    critBonus: 8.0,
    description: 'Kaelthor Lav Hükümdarı Seti Parçası. Yeri sarsan akkor lav kılıcı.',
    icon: '🔥🗡️',
    setId: 'set_kaelthor',
    passiveEffect: 'Lav Isısı: Düşman zırhını eritir.'
  },
  {
    name: 'Kaelthor\'un Kor Yüzüğü',
    type: 'yuzuk',
    rarity: 'Efsanevi',
    atkBonus: 22,
    defBonus: 14,
    hpBonus: 160,
    critBonus: 5.0,
    description: 'Kaelthor Lav Hükümdarı Seti Parçası. Saf lav çekirdeğinden oyulmuş yüzük.',
    icon: '💍🔥',
    setId: 'set_kaelthor'
  },

  // Set Parçaları: Morgwen Seti (Efsanevi)
  {
    name: 'Morgwen\'in Sis Peçesi',
    type: 'zirh',
    rarity: 'Efsanevi',
    atkBonus: 12,
    defBonus: 28,
    hpBonus: 140,
    critBonus: 6.0,
    description: 'Morgwen Gölgeler Efendisi Seti Parçası. Yüzü karanlığa bürüyen kadim peçe.',
    icon: '🌑🪖',
    setId: 'set_morgwen'
  },
  {
    name: 'Morgwen\'in Gece Cübbesi',
    type: 'zirh',
    rarity: 'Efsanevi',
    atkBonus: 18,
    defBonus: 38,
    hpBonus: 190,
    critBonus: 7.0,
    description: 'Morgwen Gölgeler Efendisi Seti Parçası. Gece gökyüzünden dokunmuş cübbe.',
    icon: '🌑🧥',
    setId: 'set_morgwen',
    passiveEffect: 'Gölge Kamuflajı: Kaçınma ihtimalini artırır.'
  },
  {
    name: 'Morgwen\'in Fısıltı Hançeri',
    type: 'silah',
    rarity: 'Efsanevi',
    atkBonus: 48,
    defBonus: 8,
    hpBonus: 80,
    critBonus: 16.0,
    description: 'Morgwen Gölgeler Efendisi Seti Parçası. Ruhları sessizce biçen hançer.',
    icon: '🗡️🔮',
    setId: 'set_morgwen',
    passiveEffect: 'Gölge Kesisi: Kritik hasar çarpanını artırır.'
  },
  {
    name: 'Morgwen\'in Ruh Tılsımı',
    type: 'tilsim',
    rarity: 'Efsanevi',
    atkBonus: 20,
    defBonus: 16,
    hpBonus: 150,
    critBonus: 8.0,
    description: 'Morgwen Gölgeler Efendisi Seti Parçası. Gölgelerin fısıltısını ileten kolye.',
    icon: '🔮📿',
    setId: 'set_morgwen'
  },

  // Set Parçaları: Kuzgun Seti (Efsanevi)
  {
    name: 'Kuzgun Kanadı Başlığı',
    type: 'zirh',
    rarity: 'Efsanevi',
    atkBonus: 14,
    defBonus: 26,
    hpBonus: 120,
    critBonus: 8.0,
    description: 'Kuzgun Gölge Avcısı Seti Parçası. Rüzgarın yönünü fısıldayan başlık.',
    icon: '🪶🪖',
    setId: 'set_kuzgun'
  },
  {
    name: 'Kuzgunun Sis Yeleği',
    type: 'zirh',
    rarity: 'Efsanevi',
    atkBonus: 16,
    defBonus: 34,
    hpBonus: 170,
    critBonus: 7.0,
    description: 'Kuzgun Gölge Avcısı Seti Parçası. Çevik hareketleri kısıtlamayan hafif yelek.',
    icon: '🪶🥋',
    setId: 'set_kuzgun'
  },
  {
    name: 'Kuzgun Laneti Yayı',
    type: 'yay',
    rarity: 'Efsanevi',
    atkBonus: 50,
    defBonus: 6,
    hpBonus: 90,
    critBonus: 15.0,
    description: 'Kuzgun Gölge Avcısı Seti Parçası. Her oku kurbanın yüreğini arayan kadim yay.',
    icon: '🏹🪶',
    setId: 'set_kuzgun',
    passiveEffect: 'Kuzgunun Laneti: Kritik vurulduğunda ek bir ok fırlar.'
  },
  {
    name: 'Kuzgun Gözü Tılsımı',
    type: 'tilsim',
    rarity: 'Efsanevi',
    atkBonus: 18,
    defBonus: 12,
    hpBonus: 130,
    critBonus: 9.0,
    description: 'Kuzgun Gölge Avcısı Seti Parçası. Avın zayıf noktalarını parlatan mücevher.',
    icon: '👁️📿',
    setId: 'set_kuzgun'
  },

  // Bağımsız Efsanevi Eşyalar
  {
    name: 'Cehennem Kanadı Büyük Kılıcı',
    type: 'silah',
    rarity: 'Efsanevi',
    atkBonus: 54,
    defBonus: 12,
    hpBonus: 130,
    critBonus: 6.0,
    description: 'Kaelthor\'un kırılan kılıcının bir parçasından dövülmüş devasa kılıç.',
    icon: '🗡️🔥',
    passiveEffect: 'Alev İnfazı: Düşman yandığında x1.3 hasar.'
  },
  {
    name: 'Sonsuzluk Kalkanı Aegis',
    type: 'zirh',
    rarity: 'Efsanevi',
    atkBonus: 6,
    defBonus: 45,
    hpBonus: 280,
    critBonus: 0,
    description: 'Hiçbir ejderha alevinin eritemediği kutsal semavat kalkanı.',
    icon: '🛡️✨',
    passiveEffect: 'Sarsılmaz Duvar: Alınan hasarları %15 azaltır.'
  },
  {
    name: 'Karanlık Hiçlik Asası',
    type: 'asa',
    rarity: 'Efsanevi',
    atkBonus: 56,
    defBonus: 4,
    hpBonus: 110,
    critBonus: 9.0,
    description: 'Kozmik hiçliğin enerjisini toplayarak mor patlamalar yaratan asa.',
    icon: '🦯🔮'
  },
  {
    name: 'Kanlı Şampiyon Savaş Baltası',
    type: 'silah',
    rarity: 'Efsanevi',
    atkBonus: 55,
    defBonus: 8,
    hpBonus: 100,
    critBonus: 7.5,
    description: 'Kanlı Savaş Alanı\'nın ölümsüz generallerinin çift ağızlı dev baltası.',
    icon: '🪓🩸'
  },
  {
    name: 'Ateş Tanrısının Mührü Yüzüğü',
    type: 'yuzuk',
    rarity: 'Efsanevi',
    atkBonus: 24,
    defBonus: 16,
    hpBonus: 180,
    critBonus: 5.5,
    description: 'Kaelthor\'un kendi parmağında taşıdığı rivayet edilen ilahi yüzük.',
    icon: '💍🔥'
  },
  {
    name: 'Gölge Efendisinin Kalp Kolyesi',
    type: 'tilsim',
    rarity: 'Efsanevi',
    atkBonus: 22,
    defBonus: 18,
    hpBonus: 170,
    critBonus: 7.0,
    description: 'İçinde atan mor bir minyatür kalp barındıran büyüleyici kolye.',
    icon: '💜📿'
  },
  {
    name: 'Kara Titanyum Süvari Zırhı',
    type: 'zirh',
    rarity: 'Efsanevi',
    atkBonus: 10,
    defBonus: 44,
    hpBonus: 250,
    critBonus: 0,
    description: 'Eski krallıkların en seçkin şövalyelerine layık ağır zırh.',
    icon: EMOJIS.zirh
  },
  {
    name: 'Yıldız Kıran Mızrak',
    type: 'silah',
    rarity: 'Efsanevi',
    atkBonus: 51,
    defBonus: 14,
    hpBonus: 115,
    critBonus: 8.0,
    description: 'Gökyüzünden düşen bir meteorit cevherinden dövülmüş ilahi mızrak.',
    icon: '🔱⚡'
  },

  // ==========================================
  // 🔴 5. KADİM TİTAN (ANCIENT TITAN) — 15 EŞYA
  // ==========================================
  // Set Parçaları: Kadim Titan Muhafızı Seti
  {
    name: 'Titan\'ın Kırık Tacı',
    type: 'zirh',
    rarity: 'Kadim Titan',
    atkBonus: 18,
    defBonus: 45,
    hpBonus: 280,
    critBonus: 4.0,
    description: 'Kadim Titan Muhafızı Seti Parçası. Devlerin kralından kalan altın taç.',
    icon: '👑⚡',
    setId: 'set_titan',
    passiveEffect: 'Titan Direnci: Boss saldırılarına karşı %20 ek direnç sağlar.'
  },
  {
    name: 'Titan\'ın Yıkılmaz Göğüslüğü',
    type: 'zirh',
    rarity: 'Kadim Titan',
    atkBonus: 10,
    defBonus: 62,
    hpBonus: 380,
    critBonus: 0,
    description: 'Kadim Titan Muhafızı Seti Parçası. Hiçbir kılıcın delemediği titan zırhı.',
    icon: '🛡️⚡',
    setId: 'set_titan',
    passiveEffect: 'Sarsılmaz Beden: Kritik darbelerden %50 daha az etkilenir.'
  },
  {
    name: 'Titan\'ın Ezici Çekici',
    type: 'silah',
    rarity: 'Kadim Titan',
    atkBonus: 64,
    defBonus: 22,
    hpBonus: 220,
    critBonus: 4.0,
    description: 'Kadim Titan Muhafızı Seti Parçası. Yeri göğü sarsan titan çekici.',
    icon: '⚡🔨',
    setId: 'set_titan',
    passiveEffect: 'Kaya Ezici: Vuruşta düşmanın savunmasını %25 düşürür.'
  },
  {
    name: 'Titan\'ın Kadim Mührü',
    type: 'yuzuk',
    rarity: 'Kadim Titan',
    atkBonus: 32,
    defBonus: 26,
    hpBonus: 260,
    critBonus: 6.0,
    description: 'Kadim Titan Muhafızı Seti Parçası. Vaelkrag dağlarının temel mührü.',
    icon: '💍⚡',
    setId: 'set_titan'
  },

  // Bosslara Özel Efsanevi Ganimetler (Vharzun, Kaelthor, Morgwen)
  {
    name: 'Vharzun\'un Zehirli Dişi',
    type: 'silah',
    rarity: 'Kadim Titan',
    atkBonus: 68,
    defBonus: 12,
    hpBonus: 140,
    critBonus: 14.0,
    description: 'Kara Ejderha Vharzun\'un çenesinden sökülmüş zehirli kadim hançer.',
    icon: '🐉🗡️',
    passiveEffect: 'Ejderha Zehri: Her vuruşta rakibe zehir hasarı uygular.'
  },
  {
    name: 'Vharzun\'un Ejderha Derisi Zırhı',
    type: 'zirh',
    rarity: 'Kadim Titan',
    atkBonus: 15,
    defBonus: 58,
    hpBonus: 340,
    critBonus: 3.0,
    description: 'Vharzun\'un ejderha pullarından dikilmiş yanmaz zırh.',
    icon: '🐉🛡️',
    passiveEffect: 'Alev Dokunulmazlığı: Yangın ve alev darbelerine %40 direnç.'
  },
  {
    name: 'Kızıl Nefes Yüzüğü',
    type: 'yuzuk',
    rarity: 'Kadim Titan',
    atkBonus: 34,
    defBonus: 20,
    hpBonus: 240,
    critBonus: 8.0,
    description: 'Ejderhanın akciğerlerinden toplanan akkor buharla mühürlenmiş yüzük.',
    icon: '💍🔥',
    passiveEffect: 'Ejderha Nefesi: Büyü ve yetenek hasarını %20 artırır.'
  },
  {
    name: 'Vharzun\'un Kor Kalbi Tılsımı',
    type: 'tilsim',
    rarity: 'Kadim Titan',
    atkBonus: 28,
    defBonus: 25,
    hpBonus: 300,
    critBonus: 8.0,
    description: 'Ejderha Vharzun\'un atan kadim kalbi. Ölümcül darbelerde hayatta kalmanı sağlar.',
    icon: '❤️‍🔥',
    passiveEffect: 'Ejderha Direnci: Ölümcül darbe aldığında 1 HP ile hayatta kalma şansı verir.'
  },
  {
    name: 'Kaelthor\'un Küllü Yumruğu',
    type: 'silah',
    rarity: 'Kadim Titan',
    atkBonus: 72,
    defBonus: 18,
    hpBonus: 200,
    critBonus: 10.0,
    description: 'Ateş tanrısının kendi elleriyle dövdüğü ezici titan kılıcı.',
    icon: '🌋🗡️',
    passiveEffect: 'Zırh Eritici: Düşman savunmasını %35 deler geçer.'
  },
  {
    name: 'Morgwen\'in Yasak Son Fısıltısı',
    type: 'asa',
    rarity: 'Kadim Titan',
    atkBonus: 75,
    defBonus: 10,
    hpBonus: 160,
    critBonus: 15.0,
    description: 'Gölge tanrıçasının ölürken söylediği son kelimelerin taşa bürünmüş hali.',
    icon: '🌑🦯',
    passiveEffect: 'Ruh Yutan: Vurulan hasarın %15\'i kadar can çalar.'
  },
  {
    name: 'Sessizliğin Gözyaşı Kolyesi',
    type: 'tilsim',
    rarity: 'Kadim Titan',
    atkBonus: 30,
    defBonus: 30,
    hpBonus: 320,
    critBonus: 10.0,
    description: 'Sis Vadisi\'nin en derininde ağlayan tanrıça heykelinin düşürdüğü kristal.',
    icon: '💧🔮',
    passiveEffect: 'Ruhani Denge: Canın %50 altındayken savunman ikiye katlanır.'
  },
  {
    name: '✦ KIYAMETİN ÇİFTE KILICI: VAELKRAG’IN RUHU ✦',
    type: 'silah',
    rarity: 'Kadim Titan',
    atkBonus: 76,
    defBonus: 15,
    hpBonus: 180,
    critBonus: 16.0,
    description: 'İki tanrının birbirine karışmış saf ilahi kanından doğan tek ve eşsiz silah.',
    icon: '👑⚔️',
    passiveEffect: 'İlahi Hakimiyet: Düşmana karşı hem alev hem gölge hasarı verir.'
  },
  {
    name: '✦ ÖLÜ TANRININ GÖĞÜS ZIRHI ✦',
    type: 'zirh',
    rarity: 'Kadim Titan',
    atkBonus: 18,
    defBonus: 65,
    hpBonus: 420,
    critBonus: 5.0,
    description: 'Kozmik titan Kaelthor’un kırılmaz kaburga kemiğinden yontulmuştur.',
    icon: '👑🛡️',
    passiveEffect: 'Kozmik Beden: Her tur canının %5\'ini yeniler.'
  },
  {
    name: '✦ EBEDİYET YÜZÜĞÜ: TANRILARIN AKDİ ✦',
    type: 'yuzuk',
    rarity: 'Kadim Titan',
    atkBonus: 36,
    defBonus: 28,
    hpBonus: 280,
    critBonus: 14.0,
    description: 'Zamanın başlangıcında iki tanrının yaptığı ilk barış andının kutsal yüzüğü.',
    icon: '💍👑',
    passiveEffect: 'Tanrıların Akdi: Kritik vuruş çarpanını x2.2 yapar.'
  },
  {
    name: '✦ TİTAN ŞAFAĞI İLAHİ TILSIMI ✦',
    type: 'tilsim',
    rarity: 'Kadim Titan',
    atkBonus: 32,
    defBonus: 32,
    hpBonus: 360,
    critBonus: 12.0,
    description: 'Tüm evrene hayat ve yıkım dağıtan ilk kozmik kıvılcım.',
    icon: '📿👑',
    passiveEffect: 'Kozmik Işık: Savaş başladığında anında ek bir tur kazandırır.'
  },
  {
    name: 'Kadim Ölümsüzlük Mührü',
    type: 'tilsim',
    rarity: 'Kadim Titan',
    atkBonus: 15,
    defBonus: 15,
    hpBonus: 100,
    critBonus: 5.0,
    description: 'Titanların ölümsüzlük kanıyla mühürlenmiş kutsal yadigar. Ecel seni yutarken ışıldar ve canını %50 yenileyerek kesin ölümden kurtarır! (1 Kullanımlık)',
    icon: EMOJIS.titanyurek || '🌟'
  },
  {
    name: 'Kül Muskası (Ruh Sigortası)',
    type: 'tilsim',
    rarity: 'Nadir',
    atkBonus: 2,
    defBonus: 2,
    hpBonus: 25,
    critBonus: 0,
    description: 'Ölümcül darbede parçalanarak canını %35 yeniler ve seni ölümden kurtarır. (1 Kullanımlık)',
    icon: '🛡️'
  }
];

export function rollDropLoot(isDungeon: boolean = false, bonusLuck: number = 0, playerLevel: number = 1): LootItem | null {
  // Şans faktörü: bonusLuck zarı düşürerek yüksek nadirlik kapılarını aralar
  const rand = Math.max(0, Math.random() * 100 - bonusLuck);

  let targetRarity: Rarity | null = null;

  if (isDungeon) {
    if (playerLevel < 5) {
      if (rand < 40) targetRarity = 'Nadir';
      else targetRarity = 'Yaygın';
    } else if (playerLevel < 15) {
      if (rand < 15) targetRarity = 'Epik';
      else if (rand < 70) targetRarity = 'Nadir';
      else targetRarity = 'Yaygın';
    } else if (playerLevel < 25) {
      if (rand < 8) targetRarity = 'Efsanevi';
      else if (rand < 43) targetRarity = 'Epik';
      else targetRarity = 'Nadir';
    } else if (playerLevel < 35) {
      if (rand < 4) targetRarity = 'Kadim Titan';
      else if (rand < 26) targetRarity = 'Efsanevi';
      else if (rand < 76) targetRarity = 'Epik';
      else targetRarity = 'Nadir';
    } else {
      if (rand < 10) targetRarity = 'Kadim Titan';
      else if (rand < 40) targetRarity = 'Efsanevi';
      else if (rand < 85) targetRarity = 'Epik';
      else targetRarity = 'Nadir';
    }
  } else {
    // Normal Av (Düşük seviyelerde yüksek eşya enflasyonunu önler):
    if (playerLevel < 5) {
      if (rand < 12) targetRarity = 'Nadir';
      else if (rand < 80) targetRarity = 'Yaygın';
      else return null;
    } else if (playerLevel < 15) {
      if (rand < 3) targetRarity = 'Epik';
      else if (rand < 28) targetRarity = 'Nadir';
      else if (rand < 82) targetRarity = 'Yaygın';
      else return null;
    } else if (playerLevel < 25) {
      if (rand < 1.5) targetRarity = 'Efsanevi';
      else if (rand < 12) targetRarity = 'Epik';
      else if (rand < 42) targetRarity = 'Nadir';
      else if (rand < 85) targetRarity = 'Yaygın';
      else return null;
    } else if (playerLevel < 35) {
      if (rand < 0.8) targetRarity = 'Kadim Titan';
      else if (rand < 5) targetRarity = 'Efsanevi';
      else if (rand < 20) targetRarity = 'Epik';
      else if (rand < 55) targetRarity = 'Nadir';
      else if (rand < 90) targetRarity = 'Yaygın';
      else return null;
    } else {
      if (rand < 2) targetRarity = 'Kadim Titan';
      else if (rand < 10) targetRarity = 'Efsanevi';
      else if (rand < 34) targetRarity = 'Epik';
      else if (rand < 70) targetRarity = 'Nadir';
      else if (rand < 95) targetRarity = 'Yaygın';
      else return null;
    }
  }

  const matchingItems = LOOT_POOL.filter(item => item.rarity === targetRarity);
  if (matchingItems.length === 0) return null;

  const selected = matchingItems[Math.floor(Math.random() * matchingItems.length)];
  return selected;
}

// Mini Boss Ganimetleri: Seviyeye ve Şansa göre dengeli drop
export function rollMiniBossLoot(bossLevel: number = 1, bonusLuck: number = 0): { item: LootItem; material: { name: string; quantity: number } } {
  const rand = Math.max(0, Math.random() * 100 - bonusLuck);
  let targetRarity: Rarity;

  if (bossLevel < 5) {
    if (rand < 5) targetRarity = 'Epik';
    else if (rand < 85) targetRarity = 'Nadir';
    else targetRarity = 'Yaygın';
  } else if (bossLevel < 15) {
    if (rand < 25) targetRarity = 'Epik';
    else if (rand < 90) targetRarity = 'Nadir';
    else targetRarity = 'Yaygın';
  } else if (bossLevel < 25) {
    if (rand < 10) targetRarity = 'Efsanevi';
    else if (rand < 65) targetRarity = 'Epik';
    else targetRarity = 'Nadir';
  } else {
    if (rand < 10) targetRarity = 'Kadim Titan';
    else if (rand < 50) targetRarity = 'Efsanevi';
    else targetRarity = 'Epik';
  }

  const matchingItems = LOOT_POOL.filter(item => item.rarity === targetRarity);
  const item = matchingItems[Math.floor(Math.random() * matchingItems.length)] || LOOT_POOL[0];

  const materials = [
    'Kaelthor Kıvılcım Çekirdeği',
    'Morgwen Hiçlik Özü',
    'Kadim Titan Titanyumu',
    'Kızıl Diş Postu',
    'Sis Kristali',
    'Maden Golemi Taş Kalbi',
    'Kızıl Komutan Nişanı'
  ];

  const material = {
    name: materials[Math.floor(Math.random() * materials.length)],
    quantity: Math.floor(Math.random() * 2) + 1
  };

  return { item, material };
}
