import { EMOJIS } from '../utils/emojis';
import { LootItem } from './lootTable';

export interface CraftingRecipe {
  id: string;
  resultItem: LootItem;
  goldCost: number;
  aetherCost: number;
  requiredMaterials: {
    materialName: string;
    quantity: number;
  }[];
  description: string;
  category: 'silah' | 'zirh' | 'aksesuar' | 'set' | 'simya' | 'ascilik' | 'yoldas' | 'run';
}

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  // ==========================================
  // 🧪 1. SİMYA & İKSİRLER (İksir & Tılsım Üretimi)
  // ==========================================
  {
    id: 'craft_kucuk_iksir',
    resultItem: {
      name: 'Küçük Can İksiri',
      type: 'iksir',
      rarity: 'Yaygın',
      atkBonus: 0,
      defBonus: 0,
      hpBonus: 60,
      critBonus: 0,
      description: 'Akkor çiçeklerinden damıtılan temel can tazeleyici iksir.',
      icon: '🧪'
    },
    goldCost: 20,
    aetherCost: 0,
    requiredMaterials: [
      { materialName: 'Akkor Çiçeği', quantity: 2 }
    ],
    description: 'Doğadan topladığın çiçeklerle ucuz ve hızlı can iksiri üret.',
    category: 'simya'
  },
  {
    id: 'craft_buyuk_iksir',
    resultItem: {
      name: 'Büyük Can İksiri',
      type: 'iksir',
      rarity: 'Nadir',
      atkBonus: 0,
      defBonus: 0,
      hpBonus: 140,
      critBonus: 0,
      description: 'Morgwen mor mantarları ve mineral tozuyla kaynatılmış güçlü iksir.',
      icon: '🧪'
    },
    goldCost: 45,
    aetherCost: 0,
    requiredMaterials: [
      { materialName: 'Morgwen Mor Mantarı', quantity: 2 },
      { materialName: 'Dövme Demir Damarı', quantity: 1 }
    ],
    description: 'Zorlu zindan ve avlar için yüksek şifalı büyük iksir.',
    category: 'simya'
  },
  {
    id: 'craft_gazap_iksiri',
    resultItem: {
      name: 'Berserker Gazap İksiri',
      type: 'iksir',
      rarity: 'Nadir',
      atkBonus: 22,
      defBonus: 0,
      hpBonus: 50,
      critBonus: 4,
      description: 'Akkor köz eriyiğiyle damıtılan, saldırı gücünü artıran öfke iksiri.',
      icon: '⚗️'
    },
    goldCost: 65,
    aetherCost: 0,
    requiredMaterials: [
      { materialName: 'Akkor Çiçeği', quantity: 3 },
      { materialName: 'Dövme Demir Damarı', quantity: 1 }
    ],
    description: 'Saldırı gücünü zirveye çıkaran simyasal savaş iksiri.',
    category: 'simya'
  },
  {
    id: 'craft_hisar_iksiri',
    resultItem: {
      name: 'Demir Hisar İksiri',
      type: 'iksir',
      rarity: 'Nadir',
      atkBonus: 0,
      defBonus: 22,
      hpBonus: 80,
      critBonus: 0,
      description: 'Deri ve zırhı kaya gibi sertleştiren dayanıklılık iksiri.',
      icon: '🧪'
    },
    goldCost: 65,
    aetherCost: 0,
    requiredMaterials: [
      { materialName: 'Morgwen Mor Mantarı', quantity: 2 },
      { materialName: 'Kül Taşı Damarı', quantity: 3 }
    ],
    description: 'Zorlu düşmanlara karşı kalkanını pekiştiren savunma iksiri.',
    category: 'simya'
  },
  {
    id: 'craft_titan_iksiri',
    resultItem: {
      name: 'Kadim Titan İksiri',
      type: 'iksir',
      rarity: 'Epik',
      atkBonus: 12,
      defBonus: 18,
      hpBonus: 280,
      critBonus: 0,
      description: 'Ejderha kökleri ve akkor yakut eriyiğiyle hazırlanan muazzam iksir.',
      icon: '🏺'
    },
    goldCost: 110,
    aetherCost: 1,
    requiredMaterials: [
      { materialName: 'Ejderha Kökü', quantity: 1 },
      { materialName: 'Akkor Yakut Damarı', quantity: 1 }
    ],
    description: 'Savaşta can tazelerken savunmanı ve direncini zirveye çıkarır.',
    category: 'simya'
  },
  {
    id: 'craft_kul_muskasi',
    resultItem: {
      name: 'Kül Muskası (Ruh Sigortası)',
      type: 'tilsim',
      rarity: 'Nadir',
      atkBonus: 0,
      defBonus: 8,
      hpBonus: 60,
      critBonus: 0,
      description: 'Ölüm anında küllerinden yeniden doğmanı sağlayan kadim ruh muskası.',
      icon: '🛡️',
      passiveEffect: 'Ölüm Sigortası: Canın sıfırlandığında %35 HP ile anında diriltir.'
    },
    goldCost: 180,
    aetherCost: 2,
    requiredMaterials: [
      { materialName: 'Ruh Sarmaşığı', quantity: 2 },
      { materialName: 'Dövme Demir Damarı', quantity: 2 }
    ],
    description: 'Karakterini permadeath sıfırlanmasından koruyan 1 kerelik dirilme muskası.',
    category: 'simya'
  },

  // ==========================================
  // 🍖 2. AŞÇILIK & ZİYAFET (Buff & Yoldaş Yiyecekleri)
  // ==========================================
  {
    id: 'craft_pismis_levrek',
    resultItem: {
      name: 'Tavada Köz Balığı (Pet Yemi & Buff)',
      type: 'iksir',
      rarity: 'Nadir',
      atkBonus: 8,
      defBonus: 6,
      hpBonus: 90,
      critBonus: 0,
      description: 'Akkor otlarıyla harmanlanmış lezzetli balık. Pet beslemek için de uygundur.',
      icon: '🍲'
    },
    goldCost: 30,
    aetherCost: 0,
    requiredMaterials: [
      { materialName: 'Kül Alabalığı', quantity: 2 },
      { materialName: 'Akkor Çiçeği', quantity: 1 }
    ],
    description: 'Hem savaşa güç katar hem de yoldaş hayvanının mutluluğunu artırır.',
    category: 'ascilik'
  },
  {
    id: 'craft_lagun_yahnisi',
    resultItem: {
      name: 'Lagün Balıkçı Yahnisi (+%15 XP)',
      type: 'iksir',
      rarity: 'Nadir',
      atkBonus: 10,
      defBonus: 10,
      hpBonus: 110,
      critBonus: 2,
      description: 'Mor yılanbalığı ve dağ mantarlarıyla kaynatılan zihin açıcı yahni.',
      icon: '🥣'
    },
    goldCost: 55,
    aetherCost: 0,
    requiredMaterials: [
      { materialName: 'Mor Sis Yılanbalığı', quantity: 1 },
      { materialName: 'Morgwen Mor Mantarı', quantity: 2 }
    ],
    description: 'Hem can yeniler hem de savaşlarda zihni berraklaştırarak ekstra XP kazandırır.',
    category: 'ascilik'
  },
  {
    id: 'craft_ejderha_ziyafeti',
    resultItem: {
      name: 'Ejderha Ziyafeti (Usta Şöleni)',
      type: 'iksir',
      rarity: 'Epik',
      atkBonus: 22,
      defBonus: 18,
      hpBonus: 190,
      critBonus: 5,
      description: 'Ejderha kökleri ve nadir avlarla pişirilen kraliyet seviyesi ziyafet.',
      icon: '🍖'
    },
    goldCost: 95,
    aetherCost: 1,
    requiredMaterials: [
      { materialName: 'Ejderha Kökü', quantity: 1 },
      { materialName: 'Akkor Lav Levreği', quantity: 1 }
    ],
    description: 'Tüm istatistikleri güçlendiren ve evcil hayvana +60 Mutluluk veren şölen yemeği.',
    category: 'ascilik'
  },

  // ==========================================
  // 🔮 3. KADİM RÜNLER & MÜHÜRLER (Runecrafting)
  // ==========================================
  {
    id: 'craft_ates_runu',
    resultItem: {
      name: 'Akkor Ateş Rünü',
      type: 'tilsim',
      rarity: 'Epik',
      atkBonus: 26,
      defBonus: 0,
      hpBonus: 70,
      critBonus: 4,
      description: 'Silahın kabzasına kazınan lav rünü. Düşmanı akkor közlerle yakar.',
      icon: '🔥',
      passiveEffect: 'Lav Közü: Vuruşlarında %20 şansla düşmana ekstra alev hasarı verir.'
    },
    goldCost: 140,
    aetherCost: 1,
    requiredMaterials: [
      { materialName: 'Akkor Yakut Damarı', quantity: 2 },
      { materialName: 'Akkor Çiçeği', quantity: 3 }
    ],
    description: 'Saldırı gücünü ve vuruş etkisini alevlendirir.',
    category: 'run'
  },
  {
    id: 'craft_golge_runu',
    resultItem: {
      name: 'Morgwen Gölge Rünü',
      type: 'tilsim',
      rarity: 'Epik',
      atkBonus: 18,
      defBonus: 8,
      hpBonus: 90,
      critBonus: 9,
      description: 'Karanlık enerjiyle parıldayan rün taşı. Kritik vuruşları ölümcül kılar.',
      icon: '🔮',
      passiveEffect: 'Gölge Ruhbiçimi: Kritik vuruşlarda verilen hasarın %15\'i can olarak döner.'
    },
    goldCost: 140,
    aetherCost: 1,
    requiredMaterials: [
      { materialName: 'Ruh Sarmaşığı', quantity: 2 },
      { materialName: 'Morgwen Mor Mantarı', quantity: 2 }
    ],
    description: 'Kritik vuruş şansını ve can çalma gücünü artıran karanlık rün.',
    category: 'run'
  },
  {
    id: 'craft_titan_runu',
    resultItem: {
      name: 'Titan Koruma Rünü',
      type: 'tilsim',
      rarity: 'Epik',
      atkBonus: 5,
      defBonus: 32,
      hpBonus: 150,
      critBonus: 0,
      description: 'Zırha iliştirilen ağır titan simgesi. Gelen ezici darbeleri emer.',
      icon: '🛡️',
      passiveEffect: 'Yıkılmaz Kaya: Canın %30\'un altına indiğinde savunmanı ikiye katlar.'
    },
    goldCost: 150,
    aetherCost: 1,
    requiredMaterials: [
      { materialName: 'Dövme Demir Damarı', quantity: 3 },
      { materialName: 'Kül Taşı Damarı', quantity: 4 }
    ],
    description: 'Kusursuz dayanıklılık ve can takviyesi sağlayan savunma rünü.',
    category: 'run'
  },

  // ==========================================
  // 🐾 4. YOLDAŞ & EVCİL HAYVAN EŞYALARI
  // ==========================================
  {
    id: 'craft_yoldas_flutu',
    resultItem: {
      name: 'Kadim Yoldaş Flütü',
      type: 'materyal',
      rarity: 'Epik',
      atkBonus: 0,
      defBonus: 0,
      hpBonus: 0,
      critBonus: 0,
      description: 'Çalındığında mistik bir evcil hayvanı (Akkor Tilki, Gölge Kurdu, Ay Baykuşu vb.) sana bağlar.',
      icon: '🪈'
    },
    goldCost: 160,
    aetherCost: 1,
    requiredMaterials: [
      { materialName: 'Ruh Sarmaşığı', quantity: 2 },
      { materialName: 'Akkor Yakut Damarı', quantity: 1 }
    ],
    description: 'Yeni bir evcil hayvan / yoldaş çağırmak ve evcilleştirmek için kullanılır (!pet cagir).',
    category: 'yoldas'
  },
  {
    id: 'craft_yoldas_tasmasi',
    resultItem: {
      name: 'Büyülü Yoldaş Tasması',
      type: 'tilsim',
      rarity: 'Nadir',
      atkBonus: 8,
      defBonus: 8,
      hpBonus: 60,
      critBonus: 3,
      description: 'Yoldaşının sadakatini artıran ve sahibine ilave nitelik sağlayan efsunlu tasma.',
      icon: '🎗️',
      passiveEffect: 'Yoldaş Bağı: Aktif evcil hayvanının savaş bonusunu %20 güçlendirir.'
    },
    goldCost: 80,
    aetherCost: 0,
    requiredMaterials: [
      { materialName: 'Ruh Sarmaşığı', quantity: 1 },
      { materialName: 'Dövme Demir Damarı', quantity: 2 }
    ],
    description: 'Yoldaşınla arandaki bağı güçlendiren özel takı.',
    category: 'yoldas'
  },
  {
    id: 'craft_pet_mamasi',
    resultItem: {
      name: 'Besleyici Pet Maması (x3)',
      type: 'materyal',
      rarity: 'Yaygın',
      atkBonus: 0,
      defBonus: 0,
      hpBonus: 0,
      critBonus: 0,
      description: 'Evcil hayvanının mutluluğunu tazeleyen ve tecrübe kazandıran özel karışım.',
      icon: '🥩'
    },
    goldCost: 25,
    aetherCost: 0,
    requiredMaterials: [
      { materialName: 'Kül Alabalığı', quantity: 1 },
      { materialName: 'Akkor Çiçeği', quantity: 1 }
    ],
    description: 'Yoldaşını besleyerek sadakatini ve gücünü korur (!pet besle).',
    category: 'yoldas'
  },

  // ==========================================
  // ⚔️ 4. SETLER & DEMİRCİ ZIRHLARI
  // ==========================================
  {
    id: 'craft_kaelthor_blade',
    resultItem: {
      name: 'Kaelthor\'un Lav Kılıcı',
      type: 'silah',
      rarity: 'Efsanevi',
      atkBonus: 52,
      defBonus: 10,
      hpBonus: 120,
      critBonus: 8.0,
      description: 'Kaelthor Lav Hükümdarı Seti Parçası. Yeri sarsan akkor lav kılıcı.',
      icon: `${EMOJIS.ates}${EMOJIS.kilic}`,
      setId: 'set_kaelthor',
      passiveEffect: 'Lav Isısı: Düşman zırhını eritir.'
    },
    goldCost: 450,
    aetherCost: 3,
    requiredMaterials: [
      { materialName: 'Kaelthor Kıvılcım Çekirdeği', quantity: 2 },
      { materialName: 'Kızıl Diş Postu', quantity: 3 }
    ],
    description: 'Demir dağlarının magma damarlarından dövülen Kaelthor silahı.',
    category: 'set'
  },
  {
    id: 'craft_kaelthor_chest',
    resultItem: {
      name: 'Kaelthor\'un Lav Zırhı',
      type: 'zirh',
      rarity: 'Efsanevi',
      atkBonus: 15,
      defBonus: 48,
      hpBonus: 260,
      critBonus: 0,
      description: 'Kaelthor Lav Hükümdarı Seti Parçası. Erimiş kayalardan örülmüş göğüslük.',
      icon: `${EMOJIS.alev_patlama}${EMOJIS.blok}`,
      setId: 'set_kaelthor',
      passiveEffect: 'Ateş Kalkanı: Fiziksel darbelerin etkisini azaltır.'
    },
    goldCost: 400,
    aetherCost: 3,
    requiredMaterials: [
      { materialName: 'Kaelthor Kıvılcım Çekirdeği', quantity: 2 },
      { materialName: 'Maden Golemi Taş Kalbi', quantity: 2 }
    ],
    description: 'Ateşin efendisi için dövülmüş efsanevi zırh göğüslüğü.',
    category: 'set'
  },

  // 2. Morgwen Seti Parçası
  {
    id: 'craft_morgwen_dagger',
    resultItem: {
      name: 'Morgwen\'in Fısıltı Hançeri',
      type: 'silah',
      rarity: 'Efsanevi',
      atkBonus: 48,
      defBonus: 8,
      hpBonus: 80,
      critBonus: 16.0,
      description: 'Morgwen Gölgeler Efendisi Seti Parçası. Ruhları sessizce biçen hançer.',
      icon: `${EMOJIS.kilic}${EMOJIS.karanlik_lanet}`,
      setId: 'set_morgwen',
      passiveEffect: 'Gölge Kesisi: Kritik hasar çarpanını artırır.'
    },
    goldCost: 450,
    aetherCost: 3,
    requiredMaterials: [
      { materialName: 'Morgwen Hiçlik Özü', quantity: 2 },
      { materialName: 'Sis Kristali', quantity: 3 }
    ],
    description: 'Sis kanyonlarında fısıldayan yasak büyü hançeri.',
    category: 'set'
  },
  {
    id: 'craft_morgwen_robe',
    resultItem: {
      name: 'Morgwen\'in Gece Cübbesi',
      type: 'zirh',
      rarity: 'Efsanevi',
      atkBonus: 18,
      defBonus: 38,
      hpBonus: 190,
      critBonus: 7.0,
      description: 'Morgwen Gölgeler Efendisi Seti Parçası. Gece gökyüzünden dokunmuş cübbe.',
      icon: `${EMOJIS.karanlik}🧥`,
      setId: 'set_morgwen',
      passiveEffect: 'Gölge Kamuflajı: Kaçınma ihtimalini artırır.'
    },
    goldCost: 400,
    aetherCost: 3,
    requiredMaterials: [
      { materialName: 'Morgwen Hiçlik Özü', quantity: 2 },
      { materialName: 'Sis Kristali', quantity: 2 }
    ],
    description: 'Gölgenin anasının mor sislerinden örülmüş zırh.',
    category: 'set'
  },

  // 3. Titan Seti Parçası
  {
    id: 'craft_titan_hammer',
    resultItem: {
      name: 'Titan\'ın Ezici Çekici',
      type: 'silah',
      rarity: 'Kadim Titan',
      atkBonus: 64,
      defBonus: 22,
      hpBonus: 220,
      critBonus: 4.0,
      description: 'Kadim Titan Muhafızı Seti Parçası. Yeri göğü sarsan titan çekici.',
      icon: `${EMOJIS.simsek}${EMOJIS.balyoz}`,
      setId: 'set_titan',
      passiveEffect: 'Kaya Ezici: Vuruşta düşmanın savunmasını %25 düşürür.'
    },
    goldCost: 650,
    aetherCost: 5,
    requiredMaterials: [
      { materialName: 'Kadim Titan Titanyumu', quantity: 3 },
      { materialName: 'Maden Golemi Taş Kalbi', quantity: 3 }
    ],
    description: 'Düşen titanların ellerinden kalan sarsılmaz yıkım çekici.',
    category: 'set'
  },
  {
    id: 'craft_titan_plate',
    resultItem: {
      name: 'Titan\'ın Yıkılmaz Göğüslüğü',
      type: 'zirh',
      rarity: 'Kadim Titan',
      atkBonus: 10,
      defBonus: 62,
      hpBonus: 380,
      critBonus: 0,
      description: 'Kadim Titan Muhafızı Seti Parçası. Hiçbir kılıcın delemediği titan zırhı.',
      icon: `${EMOJIS.blok}${EMOJIS.simsek}`,
      setId: 'set_titan',
      passiveEffect: 'Sarsılmaz Beden: Kritik darbelerden %50 daha az etkilenir.'
    },
    goldCost: 600,
    aetherCost: 5,
    requiredMaterials: [
      { materialName: 'Kadim Titan Titanyumu', quantity: 3 },
      { materialName: 'Kızıl Komutan Nişanı', quantity: 2 }
    ],
    description: 'Vaelkrag\'ın taş kemiklerinden yapılmış en dayanıklı zırh.',
    category: 'set'
  },

  // 4. Boss Özgün Eşyaları (Ejderha Vharzun Eşyaları)
  {
    id: 'craft_vharzun_fang',
    resultItem: {
      name: 'Vharzun\'un Zehirli Dişi',
      type: 'silah',
      rarity: 'Kadim Titan',
      atkBonus: 68,
      defBonus: 12,
      hpBonus: 140,
      critBonus: 14.0,
      description: 'Kara Ejderha Vharzun\'un çenesinden sökülmüş zehirli kadim hançer.',
      icon: `${EMOJIS.ejderha}${EMOJIS.kilic}`,
      passiveEffect: 'Ejderha Zehri: Her vuruşta rakibe zehir hasarı uygular.'
    },
    goldCost: 700,
    aetherCost: 6,
    requiredMaterials: [
      { materialName: 'Vharzun\'un Ejderha Pulu', quantity: 4 },
      { materialName: 'Kaelthor Kıvılcım Çekirdeği', quantity: 2 }
    ],
    description: 'Vharzun\'un alev saçan nefesiyle temperlenmiş zehirli hançer.',
    category: 'silah'
  },
  {
    id: 'craft_vharzun_heart',
    resultItem: {
      name: 'Vharzun\'un Kor Kalbi Tılsımı',
      type: 'tilsim',
      rarity: 'Kadim Titan',
      atkBonus: 28,
      defBonus: 25,
      hpBonus: 300,
      critBonus: 8.0,
      description: 'Ejderha Vharzun\'un atan kadim kalbi. Ölümcül darbelerde hayatta kalmanı sağlar.',
      icon: `${EMOJIS.hp}‍${EMOJIS.ates}`,
      passiveEffect: 'Ejderha Direnci: Ölümcül darbe aldığında 1 HP ile hayatta kalma şansı verir.'
    },
    goldCost: 650,
    aetherCost: 5,
    requiredMaterials: [
      { materialName: 'Vharzun\'un Ejderha Pulu', quantity: 3 },
      { materialName: 'Morgwen Hiçlik Özü', quantity: 2 }
    ],
    description: 'Ejderhanın asırlık alevini içinde hapseden mucizevi tılsım.',
    category: 'aksesuar'
  },
  {
    id: 'craft_kuzgun_bow',
    resultItem: {
      name: 'Kuzgun Laneti Yayı',
      type: 'yay',
      rarity: 'Efsanevi',
      atkBonus: 50,
      defBonus: 8,
      hpBonus: 90,
      critBonus: 14.0,
      description: 'Kuzgun Gölge Avcısı Seti Parçası. Rüzgarı delen kadim yay.',
      icon: `${EMOJIS.yay}🪶`,
      setId: 'set_kuzgun',
      passiveEffect: 'Kuzgun Oku: Düşmanın kaçınma şansını sıfırlar.'
    },
    goldCost: 480,
    aetherCost: 3,
    requiredMaterials: [
      { materialName: 'Kuzgun Tüyü Özü', quantity: 3 },
      { materialName: 'Sis Kristali', quantity: 2 }
    ],
    description: 'Kuzgun avcılarının kadim yay zanaatı.',
    category: 'set'
  },
  {
    id: 'craft_kuzgun_hood',
    resultItem: {
      name: 'Kuzgun Kanadı Başlığı',
      type: 'zirh',
      rarity: 'Efsanevi',
      atkBonus: 16,
      defBonus: 32,
      hpBonus: 160,
      critBonus: 10.0,
      description: 'Kuzgun Gölge Avcısı Seti Parçası. Avcıyı gölgelere gizleyen başlık.',
      icon: `🪶${EMOJIS.tac}`,
      setId: 'set_kuzgun',
      passiveEffect: 'Gölge Kamuflajı: Kritik şansını yükseltir.'
    },
    goldCost: 420,
    aetherCost: 3,
    requiredMaterials: [
      { materialName: 'Kuzgun Tüyü Özü', quantity: 2 },
      { materialName: 'Kızıl Diş Postu', quantity: 2 }
    ],
    description: 'Sis vadilerinin en çevik avcılarının taktığı efsunlu başlık.',
    category: 'set'
  },
  {
    id: 'craft_titan_helm',
    resultItem: {
      name: 'Titan\'ın Titanyum Miğferi',
      type: 'zirh',
      rarity: 'Efsanevi',
      atkBonus: 12,
      defBonus: 44,
      hpBonus: 280,
      critBonus: 0,
      description: 'Kadim Titan Muhafızı Seti Parçası. Savaşçının kafasını her türlü ölümcül darbeden korur.',
      icon: `${EMOJIS.simsek}🪖`,
      setId: 'set_titan',
      passiveEffect: 'Sarsılmaz İrade: Sersemletme etkilerine karşı tam bağışıklık.'
    },
    goldCost: 440,
    aetherCost: 3,
    requiredMaterials: [
      { materialName: 'Titan Titanyum Parçası', quantity: 2 },
      { materialName: 'Maden Golemi Taş Kalbi', quantity: 2 }
    ],
    description: 'Titan madenlerinden eritilip dökülmüş sarsılmaz miğfer.',
    category: 'set'
  },
  {
    id: 'craft_morgwen_amulet',
    resultItem: {
      name: 'Morgwen\'in Ruh Gerdanlığı',
      type: 'tilsim',
      rarity: 'Efsanevi',
      atkBonus: 24,
      defBonus: 20,
      hpBonus: 220,
      critBonus: 12.0,
      description: 'Morgwen\'in ruhani enerjisini taşıyan kadim ametist gerdanlık.',
      icon: `${EMOJIS.karanlik_lanet}📿`,
      passiveEffect: 'Ruhani Kalkan: Alınan büyü hasarlarını absorbe eder.'
    },
    goldCost: 500,
    aetherCost: 4,
    requiredMaterials: [
      { materialName: 'Morgwen Hiçlik Özü', quantity: 3 },
      { materialName: 'Sis Kristali', quantity: 3 }
    ],
    description: 'Ruhların feryatlarından örülmüş büyüleyici tılsım.',
    category: 'aksesuar'
  }
];
