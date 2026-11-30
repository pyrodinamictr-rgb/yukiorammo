import { EMOJIS } from '../utils/emojis';
export interface MonsterZone {
  id: string;
  name: string;
  description: string;
  minLevel: number;
  maxLevel: number;
  icon: string;
  color: string;
}

export const MONSTER_ZONES: MonsterZone[] = [
  {
    id: 'zone_ash',
    name: 'Kül Ovaları',
    description: 'Kaelthor\'un alevlerinin soğuduğu, kül ve korla kaplı vahşi topraklar.',
    minLevel: 1,
    maxLevel: 5,
    icon: EMOJIS.ates,
    color: '#ff5722'
  },
  {
    id: 'zone_mines',
    name: 'Unutulmuş Madenler',
    description: 'Akkor cevherlerin ve terkedilmiş ocak iblislerinin cirit attığı derin maden dehlizleri.',
    minLevel: 5,
    maxLevel: 10,
    icon: EMOJIS.balyoz,
    color: '#ff9800'
  },
  {
    id: 'zone_mist',
    name: 'Sis Vadileri',
    description: 'Morgwen\'in son nefesinin çöktüğü, mor sislerin canlıları çürüttüğü lanetli uçurumlar.',
    minLevel: 10,
    maxLevel: 15,
    icon: EMOJIS.karanlik,
    color: '#9c27b0'
  },
  {
    id: 'zone_battlefield',
    name: 'Kanlı Savaş Alanı',
    description: 'İki ordunun yüzyıllardır kan döktüğü, ölümsüz şövalyelerin ve vahşilerin çarpıştığı meydan.',
    minLevel: 15,
    maxLevel: 25,
    icon: EMOJIS.darbe,
    color: '#d32f2f'
  },
  {
    id: 'zone_titan',
    name: 'Kadim Titan Toprakları',
    description: 'İki tanrının doğrudan çarpıştığı, kadim devlerin ve gölge varlıkların hüküm sürdüğü nihai alem.',
    minLevel: 25,
    maxLevel: 99,
    icon: EMOJIS.titanyurek,
    color: '#ffd700'
  }
];

export interface MiniBossMechanic {
  type: 'enrage' | 'drain' | 'armor_break' | 'heavy_slam' | 'heal';
  telegraphMessage: string;
  triggerHpPercent?: number; // Örn: 40
  enrageAtkMult?: number;   // Örn: 1.4
  drainPct?: number;        // Örn: 0.3
  armorBreakPct?: number;   // Örn: 0.4
}

export interface DetailedMonster {
  id: string;
  name: string;
  zoneId: string;
  minLevel: number;
  maxLevel: number;
  hp: number;
  atk: number;
  def: number;
  crit: number;
  dodge: number;
  xpReward: number;
  goldReward: number;
  icon: string;
  description: string;
  specialAttack: string;
  isRare?: boolean;
  isMiniBoss?: boolean;
  miniBossMechanic?: MiniBossMechanic;
}

export const ALL_MONSTERS: DetailedMonster[] = [
  // ==================== BÖLGE 1: KÜL OVALARI (Seviye 1 - 5) ====================
  {
    id: 'ash_wolf',
    name: 'Kül Sırtlı Yaban Kurdu',
    zoneId: 'zone_ash',
    minLevel: 1,
    maxLevel: 3,
    hp: 60,
    atk: 14,
    def: 3,
    crit: 5,
    dodge: 6,
    xpReward: 35,
    goldReward: 30,
    icon: EMOJIS.kurt,
    description: 'Köz yiyerek hayatta kalan, alev saçan vahşi bir çöl kurdu.',
    specialAttack: 'Köz saçan çenesiyle gırtlağına atıldı!'
  },
  {
    id: 'lava_scorpion',
    name: 'Kızgın Lav Akrebi',
    zoneId: 'zone_ash',
    minLevel: 2,
    maxLevel: 4,
    hp: 75,
    atk: 17,
    def: 6,
    crit: 8,
    dodge: 4,
    xpReward: 45,
    goldReward: 40,
    icon: EMOJIS.akrep,
    description: 'Kabuğu erimiş demirden daha sert, kuyruğu alevli zehir akıtan akrep.',
    specialAttack: 'Akkor kuyruk iğnesini kalbine saplamaya çalıştı!'
  },
  {
    id: 'ember_jackal',
    name: 'Kor Yiyen Çakal',
    zoneId: 'zone_ash',
    minLevel: 3,
    maxLevel: 5,
    hp: 85,
    atk: 19,
    def: 5,
    crit: 10,
    dodge: 9,
    xpReward: 55,
    goldReward: 50,
    icon: EMOJIS.canavar,
    description: 'Sürüler halinde avlanan, çevik ve acımasız kor leşçisi.',
    specialAttack: 'Çevik bir sıçrayışla bacağını ısırdı!'
  },
  {
    id: 'ash_patrol',
    name: 'Kül Devriyesi İskelet',
    zoneId: 'zone_ash',
    minLevel: 4,
    maxLevel: 5,
    hp: 100,
    atk: 22,
    def: 8,
    crit: 7,
    dodge: 5,
    xpReward: 65,
    goldReward: 60,
    icon: EMOJIS.kemik,
    description: 'Kaelthor ordusundan geriye kalan, elinde paslı pala taşıyan hortlak nefer.',
    specialAttack: '️ Paslı palasıyla zırhına darbe indirdi!'
  },
  {
    id: 'rare_cursed_wolf',
    name: 'Lanetli Kül Kurdu Alfa',
    zoneId: 'zone_ash',
    minLevel: 3,
    maxLevel: 6,
    hp: 150,
    atk: 28,
    def: 10,
    crit: 15,
    dodge: 12,
    xpReward: 160,
    goldReward: 180,
    icon: EMOJIS.nadir,
    description: 'Yüzyıllık alevlerin içinde pişmiş, gözlerinden kıvılcım fışkıran alfa avcı.',
    specialAttack: 'Cehennem ateşi püskürterek yeri göğü sarstı!',
    isRare: true
  },

  // ==================== BÖLGE 2: UNUTULMUŞ MADENLER (Seviye 5 - 10) ====================
  {
    id: 'mine_wraith',
    name: 'Terkedilmiş Maden Hayaleti',
    zoneId: 'zone_mines',
    minLevel: 5,
    maxLevel: 7,
    hp: 120,
    atk: 26,
    def: 9,
    crit: 8,
    dodge: 10,
    xpReward: 85,
    goldReward: 75,
    icon: EMOJIS.gulyabani,
    description: 'Derin dehlizlerde mahsur kalmış madencilerin kin dolu ruhu.',
    specialAttack: '️ Buz gibi elleriyle göğsüne dokunup ruhunu üşüttü!'
  },
  {
    id: 'crystal_spider',
    name: 'Akkor Kristal Örümceği',
    zoneId: 'zone_mines',
    minLevel: 6,
    maxLevel: 8,
    hp: 140,
    atk: 29,
    def: 12,
    crit: 12,
    dodge: 8,
    xpReward: 105,
    goldReward: 95,
    icon: EMOJIS.ag,
    description: 'Maden tavanlarında saklanan, kristalden sivri bacaklara sahip canavar.',
    specialAttack: '️ Yapışkan alevli ağ fırlatıp üzerine çullandı!'
  },
  {
    id: 'forge_demon',
    name: 'Lanetli Demirci İblisi',
    zoneId: 'zone_mines',
    minLevel: 7,
    maxLevel: 9,
    hp: 175,
    atk: 34,
    def: 15,
    crit: 10,
    dodge: 4,
    xpReward: 130,
    goldReward: 120,
    icon: EMOJIS.balyoz,
    description: 'Eski dökümhaneleri bekleyen, elindeki devasa çekiçle kaya parçalayan iblis.',
    specialAttack: 'Kızgın balyozunu tüm gücüyle kafana indirdi!'
  },
  {
    id: 'abyss_crawler',
    name: 'Derinlik Kazıcısı Gulyabani',
    zoneId: 'zone_mines',
    minLevel: 8,
    maxLevel: 10,
    hp: 195,
    atk: 37,
    def: 14,
    crit: 11,
    dodge: 7,
    xpReward: 150,
    goldReward: 140,
    icon: EMOJIS.miniboss,
    description: 'Karanlıkta gözleri parlayan, çelik gibi pençeleriyle taş delen yaratık.',
    specialAttack: '🩸 Çelik tırnaklarıyla derin yaralar açtı!'
  },
  {
    id: 'rare_claw_lord',
    name: 'Kızıl Pençe Maden Lordu',
    zoneId: 'zone_mines',
    minLevel: 7,
    maxLevel: 11,
    hp: 280,
    atk: 46,
    def: 20,
    crit: 18,
    dodge: 10,
    xpReward: 320,
    goldReward: 350,
    icon: EMOJIS.miniboss,
    description: 'Madenin en dibindeki cevher damarlarını sömürerek devleşmiş kadim varlık.',
    specialAttack: 'Cevher patlaması yaratarak zırhını çatlattı!',
    isRare: true
  },

  // ==================== BÖLGE 3: SİS VADİLERİ (Seviye 10 - 15) ====================
  {
    id: 'mist_ghoul',
    name: 'Sis Hortlağı',
    zoneId: 'zone_mist',
    minLevel: 10,
    maxLevel: 12,
    hp: 220,
    atk: 42,
    def: 16,
    crit: 12,
    dodge: 12,
    xpReward: 180,
    goldReward: 165,
    icon: EMOJIS.karanlik_lanet,
    description: 'Morgwen\'in mor sislerinde yaşayan, etrafa çürüme saçan hortlak.',
    specialAttack: 'Mor sisin içinden ruhani bir darbe indirdi!'
  },
  {
    id: 'shadow_stalker',
    name: 'Gölge Avcısı Panter',
    zoneId: 'zone_mist',
    minLevel: 11,
    maxLevel: 13,
    hp: 240,
    atk: 46,
    def: 15,
    crit: 18,
    dodge: 15,
    xpReward: 210,
    goldReward: 190,
    icon: EMOJIS.canavar,
    description: 'Ayak sesi çıkarmayan, kurbanını sisin içinde pusuya düşüren yırtıcı.',
    specialAttack: 'Gölgelerden fırlayıp boğazını pençeledi!'
  },
  {
    id: 'soul_leech',
    name: 'Ruh Emici Tayf',
    zoneId: 'zone_mist',
    minLevel: 12,
    maxLevel: 14,
    hp: 260,
    atk: 49,
    def: 18,
    crit: 14,
    dodge: 14,
    xpReward: 240,
    goldReward: 220,
    icon: EMOJIS.karanlik_lanet,
    description: 'Fiziksel bedeni olmayan, doğrudan hedefin can enerjisini çeken gölge varlık.',
    specialAttack: '🩸 Canını emerek kendi gücüne kattı!'
  },
  {
    id: 'raven_knight',
    name: 'Kuzgun Şövalyesi',
    zoneId: 'zone_mist',
    minLevel: 13,
    maxLevel: 15,
    hp: 290,
    atk: 53,
    def: 22,
    crit: 15,
    dodge: 11,
    xpReward: 280,
    goldReward: 250,
    icon: EMOJIS.miniboss,
    description: 'Kuzgun tüylü siyah zırhıyla sis kanyonlarında devriye gezen lanetli şövalye.',
    specialAttack: '️ Kuzgun hançerini zırhının aralığına sapladı!'
  },
  {
    id: 'rare_ancient_stalker',
    name: 'Kadim Sis Avcısı Gorgon',
    zoneId: 'zone_mist',
    minLevel: 12,
    maxLevel: 16,
    hp: 420,
    atk: 65,
    def: 28,
    crit: 22,
    dodge: 16,
    xpReward: 520,
    goldReward: 500,
    icon: EMOJIS.miniboss,
    description: 'Sisin içinde bin yıldır kurban bekleyen, bakışları taşı çatlatacak kadar kadim canavar.',
    specialAttack: 'Mor hiçlik dalgasıyla tüm organlarını titretti!',
    isRare: true
  },

  // ==================== BÖLGE 4: KANLI SAVAŞ ALANI (Seviye 15 - 25) ====================
  {
    id: 'blood_warlord',
    name: 'Lanetli Savaş Lordu',
    zoneId: 'zone_battlefield',
    minLevel: 15,
    maxLevel: 18,
    hp: 340,
    atk: 60,
    def: 26,
    crit: 16,
    dodge: 9,
    xpReward: 340,
    goldReward: 300,
    icon: EMOJIS.miniboss,
    description: 'Ceset yığınları üzerinde kılıç sallayan doyumsuz savaş gazisi.',
    specialAttack: '🩸 Kanlı baltasını savurup derin kesik açtı!'
  },
  {
    id: 'night_chimera',
    name: 'Gece Yırtıcısı Chimera',
    zoneId: 'zone_battlefield',
    minLevel: 17,
    maxLevel: 20,
    hp: 380,
    atk: 66,
    def: 28,
    crit: 18,
    dodge: 12,
    xpReward: 410,
    goldReward: 360,
    icon: EMOJIS.miniboss,
    description: 'Yarasa kanatlı, yılan kuyruklu vahşi savaş meydanı yaratığı.',
    specialAttack: 'Zehirli pençeleriyle zırhını paramparça etti!'
  },
  {
    id: 'bone_crusher',
    name: 'Kemik Çiğneyen Mızrakçı',
    zoneId: 'zone_battlefield',
    minLevel: 19,
    maxLevel: 22,
    hp: 430,
    atk: 72,
    def: 32,
    crit: 15,
    dodge: 10,
    xpReward: 480,
    goldReward: 420,
    icon: EMOJIS.kemik,
    description: 'Düşmanlarının kemiklerinden yaptığı dev mızrağıyla önüne geleni deşen devasa mutant.',
    specialAttack: 'Sivri kemik mızrağını göğsüne sapladı!'
  },
  {
    id: 'dark_priest',
    name: 'Morgwen\'in Kara Rahibi',
    zoneId: 'zone_battlefield',
    minLevel: 21,
    maxLevel: 25,
    hp: 470,
    atk: 78,
    def: 34,
    crit: 20,
    dodge: 14,
    xpReward: 560,
    goldReward: 500,
    icon: EMOJIS.miniboss,
    description: 'Ölülerin ruhlarını kurban ederek tanrıçasına güç gönderen karanlık ritüel efendisi.',
    specialAttack: 'Kara kan laneti okuyarak zihnini felç etti!'
  },
  {
    id: 'rare_blood_titan',
    name: 'Kanlı Titan İntikamcısı',
    zoneId: 'zone_battlefield',
    minLevel: 18,
    maxLevel: 26,
    hp: 680,
    atk: 95,
    def: 42,
    crit: 25,
    dodge: 12,
    xpReward: 950,
    goldReward: 900,
    icon: EMOJIS.nadir,
    description: 'Savaş alanında dökülen binlerce askerin kanıyla beslenip dirilmiş devasa intikamcı.',
    specialAttack: 'Kan fırtınası kopararak ezici bir darbe vurdu!',
    isRare: true
  },

  // ==================== BÖLGE 5: KADİM TİTAN TOPRAKLARI (Seviye 25+) ====================
  {
    id: 'ancient_flame_golem',
    name: 'Titan Kalıntısı Alev Golemi',
    zoneId: 'zone_titan',
    minLevel: 25,
    maxLevel: 28,
    hp: 550,
    atk: 90,
    def: 45,
    crit: 18,
    dodge: 8,
    xpReward: 700,
    goldReward: 620,
    icon: EMOJIS.colossus,
    description: 'Kaelthor\'un bedeninden kopmuş lav kayalarıyla örülü yaşayan kale.',
    specialAttack: 'Yerden lav fışkırtarak yeri göğü sarstı!'
  },
  {
    id: 'bone_dragon',
    name: 'Kadim Kemik Ejderhası',
    zoneId: 'zone_titan',
    minLevel: 27,
    maxLevel: 31,
    hp: 620,
    atk: 100,
    def: 48,
    crit: 22,
    dodge: 15,
    xpReward: 850,
    goldReward: 750,
    icon: EMOJIS.ejderha,
    description: 'Semavat savaşında ölen kadim bir ejderhanın canlanmış fosil bedeni.',
    specialAttack: '️ Kemik kıran alev nefesiyle savaş alanını kavurdu!'
  },
  {
    id: 'corrupted_colossus',
    name: 'Bozulmuş Titan Kolosu',
    zoneId: 'zone_titan',
    minLevel: 29,
    maxLevel: 34,
    hp: 700,
    atk: 112,
    def: 52,
    crit: 20,
    dodge: 7,
    xpReward: 980,
    goldReward: 880,
    icon: EMOJIS.miniboss,
    description: 'Morgwen\'in gölge büyüsüyle lekelenmiş yüz metrelik demir bir kadim muhafız.',
    specialAttack: 'Devasa demir yumruğuyla toprağı ikiye yardı!'
  },
  {
    id: 'kaelthor_herald',
    name: 'Kaelthor\'un Habercisi Balor',
    zoneId: 'zone_titan',
    minLevel: 32,
    maxLevel: 40,
    hp: 800,
    atk: 125,
    def: 56,
    crit: 25,
    dodge: 12,
    xpReward: 1200,
    goldReward: 1100,
    icon: EMOJIS.miniboss,
    description: 'Ateş tanrısının semavattan gönderdiği son generallerden biri.',
    specialAttack: 'Kıyamet kılıcını savurarak saf alev patlaması yarattı!'
  },
  {
    id: 'rare_morgwen_shadow',
    name: 'Morgwen\'in Kadim Gölgesi',
    zoneId: 'zone_titan',
    minLevel: 30,
    maxLevel: 50,
    hp: 1100,
    atk: 150,
    def: 65,
    crit: 30,
    dodge: 20,
    xpReward: 2000,
    goldReward: 2000,
    icon: EMOJIS.miniboss,
    description: 'Gölge tanrıçasının doğrudan yeryüzüne düşen bilinci. Vaelkrag\'ın en dehşet verici yaratığı.',
    specialAttack: 'Hiçlik boyutunun kapılarını açarak ruhunu emmeye kalktı!',
    isRare: true
  }
];

// ==========================================
// 💀 BÖLGE MİNİ BOSSLARI (MINI BOSSES) — 19 ADET
// ==========================================
export const MINI_BOSSES: DetailedMonster[] = [
  // --- KÜL OVALARI MİNİ BOSSLARI (Seviye 1-5) ---
  {
    id: 'mini_kizil_dis',
    name: 'Kızıl Diş (Alfa Kurt)',
    zoneId: 'zone_ash',
    minLevel: 1,
    maxLevel: 5,
    hp: 190,
    atk: 30,
    def: 10,
    crit: 14,
    dodge: 8,
    xpReward: 160,
    goldReward: 140,
    icon: EMOJIS.miniboss,
    description: 'Kül Kurtlarının alfa lideri. Gözleri alev kırmızısı parıldayan kana susamış canavar.',
    specialAttack: '🩸 Kızıl çenesiyle gırtlağına atılarak kanatıcı darbe indirdi!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'enrage',
      triggerHpPercent: 35,
      enrageAtkMult: 1.45,
      telegraphMessage: '️ **Kızıl Diş kudurmuş bir öfkeyle uludu! Gözleri alev aldı; saldırı gücü tavan yaptı!**'
    }
  },
  {
    id: 'mini_lav_derisi',
    name: 'Lav Derisi Akrep Kral',
    zoneId: 'zone_ash',
    minLevel: 2,
    maxLevel: 5,
    hp: 230,
    atk: 28,
    def: 18,
    crit: 10,
    dodge: 4,
    xpReward: 180,
    goldReward: 160,
    icon: EMOJIS.miniboss,
    description: 'Magma ile kaplanmış zırhı kıran kalın kabuklu devasa çöl akrebi.',
    specialAttack: 'Magma akıtan zehirli kuyruğunu siperine vurdu!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'armor_break',
      armorBreakPct: 0.35,
      telegraphMessage: '️ **Lav Derisi kıskaçlarını taşa sürterek zırh delici pozisyon aldı!**'
    }
  },
  {
    id: 'mini_kor_yutan',
    name: 'Kor Yutan Kadim İblis',
    zoneId: 'zone_ash',
    minLevel: 3,
    maxLevel: 5,
    hp: 250,
    atk: 34,
    def: 12,
    crit: 12,
    dodge: 6,
    xpReward: 200,
    goldReward: 180,
    icon: EMOJIS.miniboss,
    description: 'Ateşten beslenen kadim bir kor varlığı. Ateş darbeleriyle canını yeniler.',
    specialAttack: '️ Yanan göğsünden alev topları fırlattı!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'heal',
      triggerHpPercent: 30,
      telegraphMessage: '️ **Kor Yutan çevredeki alevleri içine çekerek Can yenilemeye başladı!**'
    }
  },
  {
    id: 'mini_demir_boynuz',
    name: 'Demir Boynuzlu Canavar',
    zoneId: 'zone_ash',
    minLevel: 4,
    maxLevel: 5,
    hp: 280,
    atk: 32,
    def: 22,
    crit: 8,
    dodge: 3,
    xpReward: 220,
    goldReward: 200,
    icon: EMOJIS.miniboss,
    description: 'Ağır çelik gibi sert boynuzlarıyla önüne çıkan her şeyi ezen vahşi dev.',
    specialAttack: 'Devasa demir boynuzlarıyla hücuma kalkarak seni havaya savurdu!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'heavy_slam',
      telegraphMessage: '️ **Demir Boynuz yeri eşelemeye başladı! Bir sonraki tur ölümcül hücum geliyor! Siper al!**'
    }
  },

  // --- UNUTULMUŞ MADENLER MİNİ BOSSLARI (Seviye 5-10) ---
  {
    id: 'mini_maden_celladi',
    name: 'Maden Celladı',
    zoneId: 'zone_mines',
    minLevel: 5,
    maxLevel: 10,
    hp: 360,
    atk: 45,
    def: 22,
    crit: 15,
    dodge: 6,
    xpReward: 320,
    goldReward: 280,
    icon: EMOJIS.miniboss,
    description: 'Eski madencilerin lanetli zombi muhafızı; paslı koca kazmasıyla kemik kırar.',
    specialAttack: '️ Paslı kazmasını iki eliyle kafana doğru savurdu!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'armor_break',
      armorBreakPct: 0.40,
      telegraphMessage: '️ **Maden Celladı kazmasını bileyerek ölümcül infaz darbesine hazırlanıyor!**'
    }
  },
  {
    id: 'mini_kirik_cekic',
    name: 'Kırık Çekiç Kaya Golemi',
    zoneId: 'zone_mines',
    minLevel: 6,
    maxLevel: 10,
    hp: 430,
    atk: 48,
    def: 28,
    crit: 6,
    dodge: 2,
    xpReward: 360,
    goldReward: 300,
    icon: EMOJIS.miniboss,
    description: 'Devasa kaya kütlelerinden oluşmuş, maden dehlizlerini sarsan taş golem.',
    specialAttack: '🪨 Koca taş yumruğunu yere çarparak tavanı üzerine yıktı!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'heavy_slam',
      telegraphMessage: '️ **Kırık Çekiç koca kollarını havaya kaldırdı! Deprem yaratacak dev darbe geliyor!**'
    }
  },
  {
    id: 'mini_derinlik_avcisi',
    name: 'Derinlik Avcısı Yırtıcı',
    zoneId: 'zone_mines',
    minLevel: 7,
    maxLevel: 10,
    hp: 390,
    atk: 52,
    def: 20,
    crit: 18,
    dodge: 12,
    xpReward: 380,
    goldReward: 320,
    icon: EMOJIS.miniboss,
    description: 'Madenlerin zifiri karanlığında yaşayan, kör ama ultra keskin işitmeli yırtıcı.',
    specialAttack: 'Karanlıktan fırlayarak şahdamarına pençe attı!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'drain',
      drainPct: 0.25,
      telegraphMessage: '️ **Derinlik Avcısı karanlığa karıştı; can çalma saldırısına hazırlanıyor!**'
    }
  },
  {
    id: 'mini_akkor_iblis',
    name: 'Akkor Maden Efendisi',
    zoneId: 'zone_mines',
    minLevel: 8,
    maxLevel: 10,
    hp: 440,
    atk: 50,
    def: 24,
    crit: 12,
    dodge: 5,
    xpReward: 420,
    goldReward: 350,
    icon: EMOJIS.miniboss,
    description: 'Cevher ocaklarından çıkan, erimiş altından beslenen lav ifriti.',
    specialAttack: 'Erimiş cevher püskürterek zırhını eritti!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'enrage',
      triggerHpPercent: 30,
      enrageAtkMult: 1.5,
      telegraphMessage: '️ **Akkor Maden Efendisi lav kazanına döndü! Öfke alevleri tüm mağarayı sardı!**'
    }
  },

  // --- SİS VADİLERİ MİNİ BOSSLARI (Seviye 10-15) ---
  {
    id: 'mini_sis_ana',
    name: 'Sis Ana (Hortlaklar Kraliçesi)',
    zoneId: 'zone_mist',
    minLevel: 10,
    maxLevel: 15,
    hp: 550,
    atk: 65,
    def: 28,
    crit: 15,
    dodge: 14,
    xpReward: 550,
    goldReward: 480,
    icon: EMOJIS.miniboss,
    description: 'Sis hortlaklarının efendisi; mor sis örtüsüyle düşmanlarının aklını çeler.',
    specialAttack: 'Hortlak çığlığı atarak ruhunu dondurdu!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'drain',
      drainPct: 0.30,
      telegraphMessage: '️ **Sis Ana etrafında mor hortlak halkası oluşturdu! Yaşam gücünü sömürecek!**'
    }
  },
  {
    id: 'mini_ruh_dilencisi',
    name: 'Ruh Dilencisi Varlık',
    zoneId: 'zone_mist',
    minLevel: 11,
    maxLevel: 15,
    hp: 520,
    atk: 68,
    def: 24,
    crit: 18,
    dodge: 10,
    xpReward: 580,
    goldReward: 500,
    icon: EMOJIS.miniboss,
    description: 'Oyuncuların can gücünü emerek yaşayan asırlık hortlak varlık.',
    specialAttack: '🩸 Kemikli elleriyle kalbine dokunup canını emdi!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'drain',
      drainPct: 0.35,
      telegraphMessage: '️ **Ruh Dilencisi acı dolu bir iniltiyle kanını emmek için yaklaşıyor!**'
    }
  },
  {
    id: 'mini_mor_pence',
    name: 'Mor Pençe Gölge Canavarı',
    zoneId: 'zone_mist',
    minLevel: 12,
    maxLevel: 15,
    hp: 500,
    atk: 75,
    def: 26,
    crit: 25,
    dodge: 16,
    xpReward: 620,
    goldReward: 530,
    icon: EMOJIS.miniboss,
    description: 'Gölge suikastçılarının kadim avcısı; gölgelerden görünmeden vurup kaçar.',
    specialAttack: 'Gölgelerin içinden üç pençe darbesi savurdu!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'enrage',
      triggerHpPercent: 40,
      enrageAtkMult: 1.4,
      telegraphMessage: '️ **Mor Pençe gözlerini kısıp gölge formuna büründü! Kritik fırtınası başlıyor!**'
    }
  },
  {
    id: 'mini_kuzgun_efendisi',
    name: 'Kuzgunların Lanetli Efendisi',
    zoneId: 'zone_mist',
    minLevel: 13,
    maxLevel: 15,
    hp: 580,
    atk: 72,
    def: 32,
    crit: 20,
    dodge: 12,
    xpReward: 660,
    goldReward: 560,
    icon: EMOJIS.miniboss,
    description: 'Morgwen\'in emrindeki lanetli kuzgun şövalyelerinin en kudretlisi.',
    specialAttack: '🪶 Kanatlarını çırparak gökyüzünden kara tüy okları yağdırdı!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'armor_break',
      armorBreakPct: 0.35,
      telegraphMessage: '️ **Kuzgunların Efendisi havaya yükseldi; zırh delici tüy yağmuru başlatıyor!**'
    }
  },

  // --- KANLI SAVAŞ ALANI MİNİ BOSSLARI (Seviye 15-25) ---
  {
    id: 'mini_kizil_komutan',
    name: 'Kızıl Komutan (Hayalet General)',
    zoneId: 'zone_battlefield',
    minLevel: 15,
    maxLevel: 25,
    hp: 750,
    atk: 92,
    def: 38,
    crit: 16,
    dodge: 8,
    xpReward: 950,
    goldReward: 800,
    icon: EMOJIS.miniboss,
    description: 'Yüzyıllık savaşta can veren orduların hayalet generali; sancağını yere saplayarak savaşır.',
    specialAttack: '️ Savaş sancağıyla kaburgalarını parçalayan bir kılıç vuruşu yaptı!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'heavy_slam',
      telegraphMessage: '️ **Kızıl Komutan sancağını yere sapladı! Bütün savaş alanını sarsacak darbe geliyor!**'
    }
  },
  {
    id: 'mini_kemik_parcalayan',
    name: 'Kemik Parçalayan Titan Canavarı',
    zoneId: 'zone_battlefield',
    minLevel: 17,
    maxLevel: 25,
    hp: 850,
    atk: 98,
    def: 42,
    crit: 12,
    dodge: 5,
    xpReward: 1050,
    goldReward: 880,
    icon: EMOJIS.miniboss,
    description: 'Savaş meydanında düşen askerlerin cesetlerinden beslenen devasa kan canavarı.',
    specialAttack: 'Kemik gürzünü kafana indirerek yeri sarstı!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'enrage',
      triggerHpPercent: 35,
      enrageAtkMult: 1.5,
      telegraphMessage: '️ **Kemik Parçalayan kükreyerek öfke moduna geçti! Saldırıları iki kat yıkıcı oldu!**'
    }
  },
  {
    id: 'mini_lanetli_sampiyon',
    name: 'Lanetli Şampiyon',
    zoneId: 'zone_battlefield',
    minLevel: 19,
    maxLevel: 25,
    hp: 900,
    atk: 105,
    def: 45,
    crit: 20,
    dodge: 7,
    xpReward: 1150,
    goldReward: 950,
    icon: EMOJIS.miniboss,
    description: 'Ölümü reddeden ve kan meydanında yüzlerce düello kazanan kadim gladyatör.',
    specialAttack: '️ Çifte kılıcıyla döner vuruş yaparak zırhını yardı!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'armor_break',
      armorBreakPct: 0.45,
      telegraphMessage: '️ **Lanetli Şampiyon ölümcül düello pozisyonuna geçti! Zırhını paramparça edecek!**'
    }
  },
  {
    id: 'mini_kan_leydisi',
    name: 'Kan Leydisi Vespera',
    zoneId: 'zone_battlefield',
    minLevel: 21,
    maxLevel: 25,
    hp: 820,
    atk: 110,
    def: 36,
    crit: 24,
    dodge: 15,
    xpReward: 1200,
    goldReward: 1000,
    icon: EMOJIS.miniboss,
    description: 'Savaş meydanının kanından beslenen vampirik kadim kraliçe.',
    specialAttack: '🩸 Kan dalgaları püskürterek yaralarını tazeledi!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'drain',
      drainPct: 0.40,
      telegraphMessage: '️ **Kan Leydisi kanatlarını açtı; doğrudan damarlarındaki kanı çekmeye hazırlanıyor!**'
    }
  },

  // --- KADİM TİTAN TOPRAKLARI MİNİ BOSSLARI (Seviye 25+) ---
  {
    id: 'mini_bozulmus_koloss',
    name: 'Bozulmuş Titan Kolossusu',
    zoneId: 'zone_titan',
    minLevel: 25,
    maxLevel: 99,
    hp: 1350,
    atk: 145,
    def: 60,
    crit: 15,
    dodge: 4,
    xpReward: 1800,
    goldReward: 1600,
    icon: EMOJIS.colossus,
    description: 'Gölgeyle lekelenmiş dev titan muhafızı; her adımında yer kabuğu yarılır.',
    specialAttack: 'Titan yıldırımı çağırarak üstüne yıldırım indirdi!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'heavy_slam',
      telegraphMessage: '️ **Bozulmuş Koloss yumruğuna yıldırım yükledi! Yıkıcı titan darbesi geliyor!**'
    }
  },
  {
    id: 'mini_morgwen_gozcusu',
    name: 'Morgwen\'in Kadim Gözcüsü',
    zoneId: 'zone_titan',
    minLevel: 28,
    maxLevel: 99,
    hp: 1250,
    atk: 155,
    def: 55,
    crit: 28,
    dodge: 18,
    xpReward: 2000,
    goldReward: 1750,
    icon: EMOJIS.miniboss,
    description: 'Yasak büyülerin ve hiçliğin gözcüsü; bakışıyla ruhu dondurur.',
    specialAttack: 'Kozmik hiçlik ışını fırlatarak zihnini felç etti!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'drain',
      drainPct: 0.35,
      telegraphMessage: '️ **Gözcü üçüncü gözünü açtı! Ruhunu doğrudan hiçliğe çekecek!**'
    }
  },
  {
    id: 'mini_kaelthor_habercisi',
    name: 'Kaelthor\'un Kıvılcım Habercisi',
    zoneId: 'zone_titan',
    minLevel: 30,
    maxLevel: 99,
    hp: 1400,
    atk: 160,
    def: 58,
    crit: 22,
    dodge: 10,
    xpReward: 2200,
    goldReward: 1900,
    icon: EMOJIS.miniboss,
    description: 'Kadim lavların habercisi titan alev elementali; erimiş cevherden doğmuştur.',
    specialAttack: 'Kıyamet lav dalgası püskürterek etrafı cehenneme çevirdi!',
    isMiniBoss: true,
    miniBossMechanic: {
      type: 'enrage',
      triggerHpPercent: 35,
      enrageAtkMult: 1.5,
      telegraphMessage: '️ **Kaelthor\'un Habercisi lav çekirdeğini patlattı! Öfke sıcaklığı ikiye katlandı!**'
    }
  }
];

export function getZoneForLevel(level: number): MonsterZone {
  for (let i = MONSTER_ZONES.length - 1; i >= 0; i--) {
    if (level >= MONSTER_ZONES[i].minLevel) {
      return MONSTER_ZONES[i];
    }
  }
  return MONSTER_ZONES[0];
}

export function pickMonsterForUser(userLevel: number, forceMiniBoss: boolean = false): DetailedMonster {
  const zone = getZoneForLevel(userLevel);
  const zoneMiniBosses = MINI_BOSSES.filter(m => m.zoneId === zone.id);
  const zoneMonsters = ALL_MONSTERS.filter(m => m.zoneId === zone.id);

  // 1. Mini Boss Karşılaşması (%18 Şans veya Zorunlu)
  if ((forceMiniBoss || Math.random() < 0.18) && zoneMiniBosses.length > 0) {
    return zoneMiniBosses[Math.floor(Math.random() * zoneMiniBosses.length)];
  }

  // 2. %12 Şansla Nadir Yaratık Karşılaşması
  const rollRare = Math.random() < 0.12;
  const rareMonsters = zoneMonsters.filter(m => m.isRare);
  if (rollRare && rareMonsters.length > 0) {
    return rareMonsters[Math.floor(Math.random() * rareMonsters.length)];
  }

  // 3. Normal Yaratıklardan Seç
  const normalMonsters = zoneMonsters.filter(m => !m.isRare);
  return normalMonsters[Math.floor(Math.random() * normalMonsters.length)] || zoneMonsters[0];
}

export function isMiniBoss(monsterId: string): boolean {
  return MINI_BOSSES.some(m => m.id === monsterId);
}
