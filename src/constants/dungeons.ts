import { EMOJIS } from '../utils/emojis';
export interface DungeonChoice {
  id: string;
  name: string;
  icon: string;
  description: string;
  effectType: 'heal' | 'gold' | 'aether' | 'buff_atk' | 'weaken_boss' | 'risk_reward';
  effectValue: number;
  resultMessage: string;
}

export interface DungeonStage {
  stageNum: number;
  type: 'wave' | 'choice' | 'miniboss' | 'boss';
  title: string;
  description: string;
  enemyName?: string;
  enemyHp?: number;
  enemyAtk?: number;
  enemyDef?: number;
  enemyIcon?: string;
  choices?: DungeonChoice[];
}

export interface DungeonDefinition {
  id: string;
  name: string;
  description: string;
  minLevel: number;
  entryCost: number;
  icon: string;
  color: string;
  goldReward: number;
  xpReward: number;
  aetherReward: number;
  stages: DungeonStage[];
}

export const DUNGEONS: DungeonDefinition[] = [
  // 1. Zindan: Kül Katedrali
  {
    id: 'dungeon_ash_cathedral',
    name: 'Kül Katedrali',
    description: 'Kaelthor rahiplerinin terk edilmiş, alevlerle çevrili kutsal mabedi.',
    minLevel: 1,
    entryCost: 50,
    icon: `${EMOJIS.paladin}${EMOJIS.ates}`,
    color: '#ff5722',
    goldReward: 200,
    xpReward: 250,
    aetherReward: 2,
    stages: [
      {
        stageNum: 1,
        type: 'wave',
        title: 'Dalga 1: Katedral Avlusu',
        description: 'Köz yemiş fanatik müritler ellerinde meşalelerle üzerine hücum ediyor!',
        enemyName: 'Kül Fanatiği Müritler',
        enemyHp: 120,
        enemyAtk: 22,
        enemyDef: 8,
        enemyIcon: `${EMOJIS.hortlak}${EMOJIS.ates}`
      },
      {
        stageNum: 2,
        type: 'choice',
        title: 'Karar Noktası: Katedral Koridoru',
        description: 'Önünde iki farklı kapı uzanıyor. Hangi yolu seçeceksin fani?',
        choices: [
          {
            id: 'choice_open_door',
            name: 'Lanetli Kapıyı Aç',
            icon: EMOJIS.zindan,
            description: 'İçeride tuzak olabilir ama gizli hazineler parıldıyor.',
            effectType: 'risk_reward',
            effectValue: 70,
            resultMessage: 'Kapıyı tekmeleyerek açtın! Bir tuzak ok kolunu sıyırdı (-15 HP) ama yerde `+70` Altın buldun!'
          },
          {
            id: 'choice_holy_altar',
            name: 'Kutsal Sunak Başında Dua Et',
            icon: EMOJIS.nadir,
            description: 'Ateşin tanrısına saygı göster ve yaralarını iyileştir.',
            effectType: 'heal',
            effectValue: 60,
            resultMessage: 'Sunağa elini koydun; ilahi sıcaklık yaralarını sararak `+60` Can tazeledi!'
          }
        ]
      },
      {
        stageNum: 3,
        type: 'miniboss',
        title: 'Dalga 2: Mihrap Muhafızı',
        description: 'Katedralin çan kulesinden devasa bir alev muhafızı indi!',
        enemyName: 'Katedral Çan Muhafızı',
        enemyHp: 240,
        enemyAtk: 34,
        enemyDef: 14,
        enemyIcon: `${EMOJIS.boss}${EMOJIS.boss}`
      },
      {
        stageNum: 4,
        type: 'boss',
        title: 'Son Dalga: Baş Rahip Ignis',
        description: 'Kül Katedrali\'nin asırlık efendisi alevler içinde tahtından kalktı!',
        enemyName: 'Baş Rahip Ignis (Kül Efendisi)',
        enemyHp: 380,
        enemyAtk: 44,
        enemyDef: 18,
        enemyIcon: `${EMOJIS.tac}${EMOJIS.ates}`
      }
    ]
  },

  // 2. Zindan: Kanlı Madenler
  {
    id: 'dungeon_bloody_mines',
    name: 'Kanlı Madenler',
    description: 'Akkor cevherlerin ve terkedilmiş madenci iskeletlerinin inlediği derin dehlizler.',
    minLevel: 5,
    entryCost: 120,
    icon: `⛏️${EMOJIS.yaralama}`,
    color: '#ff9800',
    goldReward: 350,
    xpReward: 400,
    aetherReward: 2,
    stages: [
      {
        stageNum: 1,
        type: 'wave',
        title: 'Dalga 1: Maden Girişi',
        description: 'Terk edilmiş arabaların ardından zombi madenciler kazmalarıyla fırladı!',
        enemyName: 'Lanetli Madenci Sürüsü',
        enemyHp: 200,
        enemyAtk: 35,
        enemyDef: 12,
        enemyIcon: `⛏️${EMOJIS.miniboss}`
      },
      {
        stageNum: 2,
        type: 'choice',
        title: 'Karar Noktası: Çöken Dehliz',
        description: 'Maden tüneli ikiye ayrılıyor. Bir tarafta parıldayan bir cevher damarı, diğerinde gizli geçit var.',
        choices: [
          {
            id: 'choice_mine_ore',
            name: 'Akkor Cevheri Kaz',
            icon: EMOJIS.aether,
            description: 'Kazmanı vur ve değerli taşları topla.',
            effectType: 'gold',
            effectValue: 120,
            resultMessage: 'Cevher damarını parçaladın ve `+120` Kül Altını değerinde saf cevher çıkardın!'
          },
          {
            id: 'choice_secret_passage',
            name: 'Gizli Geçidi Araştır',
            icon: EMOJIS.harita,
            description: 'Karanlık dar geçitte kadim bir aether damlası olabilir.',
            effectType: 'aether',
            effectValue: 1,
            resultMessage: 'Gizli geçitte parıldayan kadim bir kristal buldun: `+1` İlahi İlik (Aether)!'
          }
        ]
      },
      {
        stageNum: 3,
        type: 'miniboss',
        title: 'Dalga 2: Maden Celladı',
        description: 'Demir kazması kanla kaplı dev bir zombi cellat yolunu kesti!',
        enemyName: 'Maden Celladı Korgar',
        enemyHp: 380,
        enemyAtk: 50,
        enemyDef: 20,
        enemyIcon: `${EMOJIS.girdap}${EMOJIS.miniboss}`
      },
      {
        stageNum: 4,
        type: 'boss',
        title: 'Son Dalga: Taş Golem Korgoth',
        description: 'Madenin tavanından devasa taş blokları birleşerek uyanıyor!',
        enemyName: 'Taş Golem Korgoth',
        enemyHp: 580,
        enemyAtk: 60,
        enemyDef: 28,
        enemyIcon: `${EMOJIS.colossus}${EMOJIS.balyoz}`
      }
    ]
  },

  // 3. Zindan: Sessiz Ruhlar Mahzeni
  {
    id: 'dungeon_silent_vault',
    name: 'Sessiz Ruhlar Mahzeni',
    description: 'Morgwen\'in fısıltılarının yankılandığı, mor sislerle örtülü kadim mezarlık.',
    minLevel: 10,
    entryCost: 220,
    icon: `🌫️${EMOJIS.olum}`,
    color: '#9c27b0',
    goldReward: 500,
    xpReward: 580,
    aetherReward: 3,
    stages: [
      {
        stageNum: 1,
        type: 'wave',
        title: 'Dalga 1: Mahzen Girişi',
        description: 'Mor sislerin içinden acı çığlıklar atarak hortlaklar süzülüyor!',
        enemyName: 'Ağlayan Sis Hortlakları',
        enemyHp: 280,
        enemyAtk: 52,
        enemyDef: 18,
        enemyIcon: EMOJIS.gulyabani
      },
      {
        stageNum: 2,
        type: 'choice',
        title: 'Karar Noktası: Ruh Sunak Odası',
        description: 'Odanın ortasında üç mum yanan karanlık bir sunak bulunuyor.',
        choices: [
          {
            id: 'choice_quench_candle',
            name: 'Karanlık Sunağı Yok Et',
            icon: EMOJIS.simsek,
            description: 'Sunağı parçalayarak zindan patronunun gücünü kır.',
            effectType: 'weaken_boss',
            effectValue: 20,
            resultMessage: 'Sunağı yerle bir ettin! Bossun savunması zayıfladı (-%20 DEF)!'
          },
          {
            id: 'choice_absorb_soul',
            name: 'Ruh Parçasını Zihnine Çek',
            icon: EMOJIS.karanlik_lanet,
            description: 'Karanlık gücü içine çekerek saldırı gücünü artır.',
            effectType: 'buff_atk',
            effectValue: 20,
            resultMessage: 'Karanlık ruhu içine çektin; saldırı gücün bu zindan için `+20` arttı!'
          }
        ]
      },
      {
        stageNum: 3,
        type: 'miniboss',
        title: 'Dalga 2: Sis Celladı',
        description: 'Kuzgun tüyleriyle kaplı gölge şövalyesi kılıcını çekti!',
        enemyName: 'Sis Celladı Morvath',
        enemyHp: 480,
        enemyAtk: 68,
        enemyDef: 24,
        enemyIcon: `${EMOJIS.okcu}${EMOJIS.kilic}`
      },
      {
        stageNum: 4,
        type: 'boss',
        title: 'Son Dalga: Ruhlar Lordu Vesper',
        description: 'Mahzenin efendisi binlerce ölü ruhu bedeninde toplayarak belirdi!',
        enemyName: 'Ruhlar Lordu Vesper',
        enemyHp: 780,
        enemyAtk: 78,
        enemyDef: 30,
        enemyIcon: `${EMOJIS.tac}${EMOJIS.karanlik}`
      }
    ]
  },

  // 4. Zindan: Kanlı Savaş Karargahı
  {
    id: 'dungeon_bloody_hq',
    name: 'Kanlı Savaş Karargahı',
    description: 'Yüzyıllık orduların çarpıştığı, ölümsüz generallerin yönettiği kale karargahı.',
    minLevel: 15,
    entryCost: 350,
    icon: `${EMOJIS.demir}${EMOJIS.demir}`,
    color: '#d32f2f',
    goldReward: 700,
    xpReward: 800,
    aetherReward: 3,
    stages: [
      {
        stageNum: 1,
        type: 'wave',
        title: 'Dalga 1: Siper Savunması',
        description: 'Ağır zırhlı iskelet muhafızlar kalkan duvarı örerek hücuma kalktı!',
        enemyName: 'Karargah Ağır Piyadeleri',
        enemyHp: 380,
        enemyAtk: 68,
        enemyDef: 28,
        enemyIcon: `${EMOJIS.blok}${EMOJIS.darbe}`
      },
      {
        stageNum: 2,
        type: 'choice',
        title: 'Karar Noktası: Cephanelik Baskını',
        description: 'Düşman cephaneliğini ele geçirdin. Nasıl değerlendireceksin?',
        choices: [
          {
            id: 'choice_loot_weapons',
            name: 'Silahlığı Yağmala',
            icon: EMOJIS.darbe,
            description: 'En keskin bıçakları kuşanarak saldırı gücünü zirveye taşı.',
            effectType: 'buff_atk',
            effectValue: 30,
            resultMessage: 'Cephanelikten efsanevi bileme taşları aldın: Saldırın bu dövüş için `+30` ATK kazandı!'
          },
          {
            id: 'choice_burn_banner',
            name: 'Savaş Flamalarını Ateşe Ver',
            icon: EMOJIS.ates,
            description: 'Düşman ordusunun moralini yerle bir et.',
            effectType: 'weaken_boss',
            effectValue: 25,
            resultMessage: 'Flamaları ateşe verdin! Karargah generali öfkelendi ama savunması çöktü (-%25 DEF)!'
          }
        ]
      },
      {
        stageNum: 3,
        type: 'miniboss',
        title: 'Dalga 2: Şeref Muhafızı Yüzbaşı',
        description: 'Çift elli ağır kılıcıyla generallerin koruması fırladı!',
        enemyName: 'Yüzbaşı Valerius',
        enemyHp: 620,
        enemyAtk: 88,
        enemyDef: 34,
        enemyIcon: `🪖${EMOJIS.darbe}`
      },
      {
        stageNum: 4,
        type: 'boss',
        title: 'Son Dalga: Kanlı Mareşal Varkor',
        description: 'Yüzlerce zafer kazanmış efsanevi general kanlı peleriniyle sahneye çıktı!',
        enemyName: 'Kanlı Mareşal Varkor',
        enemyHp: 1050,
        enemyAtk: 102,
        enemyDef: 40,
        enemyIcon: `${EMOJIS.tac}${EMOJIS.demir}`
      }
    ]
  },

  // 5. Zindan: Morgwen'in Unutulmuş Tapınağı
  {
    id: 'dungeon_morgwen_temple',
    name: 'Morgwen\'in Unutulmuş Tapınağı',
    description: 'Yasak büyülerin, hiçliğin ve gölge ritüellerinin yapıldığı kadim katedral.',
    minLevel: 20,
    entryCost: 500,
    icon: `${EMOJIS.karanlik_lanet}🏛️`,
    color: '#7b1fa2',
    goldReward: 950,
    xpReward: 1100,
    aetherReward: 4,
    stages: [
      {
        stageNum: 1,
        type: 'wave',
        title: 'Dalga 1: Ritüel Meydanı',
        description: 'Gölge tarikatı rahipleri mor ateş toplarıyla seni karşılıyor!',
        enemyName: 'Yasak Ayin Rahipleri',
        enemyHp: 480,
        enemyAtk: 85,
        enemyDef: 30,
        enemyIcon: `🧙‍♂️${EMOJIS.karanlik_lanet}`
      },
      {
        stageNum: 2,
        type: 'choice',
        title: 'Karar Noktası: Kan Havuzu Sunağı',
        description: 'Tapınağın ortasında taze kan dolu bir adak havuzu bulunuyor.',
        choices: [
          {
            id: 'choice_blood_offering',
            name: 'Kan Havuzuna Adak Ver (-30 HP)',
            icon: EMOJIS.yaralama,
            description: 'Kendi kanından damlatarak kadim ganimet sandığını aç.',
            effectType: 'risk_reward',
            effectValue: 200,
            resultMessage: 'Damarlarından bir miktar kan akıttın (-30 HP) ama havuzun dibinden `+200` Altın ve ilahi güç yükseldi!'
          },
          {
            id: 'choice_cleanse_pool',
            name: 'Kutsal Su ile Havuzu Arındır',
            icon: '💧',
            description: 'Karanlık büyüyü boz ve canını tamamen yenile.',
            effectType: 'heal',
            effectValue: 120,
            resultMessage: 'Havuzu arındırdın; şifalı buhar canını `+120` HP doldurdu!'
          }
        ]
      },
      {
        stageNum: 3,
        type: 'miniboss',
        title: 'Dalga 2: Baş Tapınak Rahibesi',
        description: 'Karanlık tanrıçanın sesini duyuran baş rahibe gölgelerden indi!',
        enemyName: 'Baş Rahibe Selene',
        enemyHp: 780,
        enemyAtk: 110,
        enemyDef: 38,
        enemyIcon: `🧙‍♀️${EMOJIS.karanlik}`
      },
      {
        stageNum: 4,
        type: 'boss',
        title: 'Son Dalga: Morgwen\'in Gölge Aynası',
        description: 'Gölge tanrıçasının kopyasını yansıtan devasa büyülü ayna canlandı!',
        enemyName: 'Morgwen\'in Gölge Aynası',
        enemyHp: 1400,
        enemyAtk: 125,
        enemyDef: 45,
        enemyIcon: `🪞${EMOJIS.tac}`
      }
    ]
  },

  // 6. Zindan: Kızıl Titan'ın Mezarı
  {
    id: 'dungeon_red_titan_tomb',
    name: 'Kızıl Titan\'ın Mezarı',
    description: 'Kaelthor ile çarpışıp yeryüzüne gömülen ilk ateş devinin lav lahiti.',
    minLevel: 25,
    entryCost: 750,
    icon: `${EMOJIS.alev_patlama}⚱️`,
    color: '#e64a19',
    goldReward: 1300,
    xpReward: 1500,
    aetherReward: 4,
    stages: [
      {
        stageNum: 1,
        type: 'wave',
        title: 'Dalga 1: Mezar Giriş Dehlizi',
        description: 'Erimiş demirden yapılmış lav akrepleri ve bekçiler üzerine atılıyor!',
        enemyName: 'Lav Bekçisi Akrepler',
        enemyHp: 600,
        enemyAtk: 105,
        enemyDef: 38,
        enemyIcon: `${EMOJIS.akrep}${EMOJIS.ates}`
      },
      {
        stageNum: 2,
        type: 'choice',
        title: 'Karar Noktası: Magma Vanası',
        description: 'Titanın lahitine giden magma akıntısını kontrol eden dev bir demir vana var.',
        choices: [
          {
            id: 'choice_shut_valve',
            name: 'Magma Vanasını Kapat',
            icon: '🛑',
            description: 'Bossun alev gücünü zayıflat.',
            effectType: 'weaken_boss',
            effectValue: 30,
            resultMessage: 'Vanayı var gücünle kapattın! Magma kesildi; Kızıl Titan\'ın saldırı gücü azaldı (-%25 ATK)!'
          },
          {
            id: 'choice_mine_titan_ore',
            name: 'Titan Titanyumunu Kaz',
            icon: '⛏️',
            description: 'Lahitin yanındaki saf kadim titanyumu topla.',
            effectType: 'aether',
            effectValue: 2,
            resultMessage: 'Saf titan cevherini çıkardın: `+2` İlahi İlik (Aether) kazandın!'
          }
        ]
      },
      {
        stageNum: 3,
        type: 'miniboss',
        title: 'Dalga 2: Lahit Kapısı Muhafızı',
        description: 'Titanın mezarını bekleyen dört kollu demir devi kükredi!',
        enemyName: 'Demir Lahit Muhafızı',
        enemyHp: 950,
        enemyAtk: 135,
        enemyDef: 46,
        enemyIcon: `${EMOJIS.colossus}${EMOJIS.darbe}`
      },
      {
        stageNum: 4,
        type: 'boss',
        title: 'Son Dalga: Kızıl Titan Ignithor',
        description: 'Magma havuzunun içinden devasa lav titanı doğruluyor!',
        enemyName: 'Kızıl Titan Ignithor',
        enemyHp: 1850,
        enemyAtk: 150,
        enemyDef: 52,
        enemyIcon: `${EMOJIS.tac}${EMOJIS.alev_patlama}`
      }
    ]
  },

  // 7. Zindan: Kara Ejderha Yuvası
  {
    id: 'dungeon_dragon_nest',
    name: 'Kara Ejderha Yuvası',
    description: 'Vaelkrag dağlarının zirvesinde, ejderha kemikleriyle çevrili alevli kanyon.',
    minLevel: 30,
    entryCost: 1000,
    icon: `${EMOJIS.ejderha}⛰️`,
    color: '#d50000',
    goldReward: 1750,
    xpReward: 2000,
    aetherReward: 5,
    stages: [
      {
        stageNum: 1,
        type: 'wave',
        title: 'Dalga 1: Yuva Etekleri',
        description: 'Kanatlı ejderha yavruları ve ateş saçan wyvernler gökten hücum ediyor!',
        enemyName: 'Kızgın Kül Wyvernleri',
        enemyHp: 750,
        enemyAtk: 125,
        enemyDef: 42,
        enemyIcon: `${EMOJIS.okcu}${EMOJIS.ates}`
      },
      {
        stageNum: 2,
        type: 'choice',
        title: 'Karar Noktası: Ejderha Yumurtası Kuluçkası',
        description: 'Bir kaya oyuğunda akkor parıldayan devasa bir ejderha yumurtası yatıyor.',
        choices: [
          {
            id: 'choice_steal_egg',
            name: 'Ejderha Yumurtasını Çal',
            icon: '🥚',
            description: 'Karaborsada bir servet değerinde (+400 Altın) ama ejderhayı çılgına çevirir!',
            effectType: 'gold',
            effectValue: 400,
            resultMessage: 'Yumurtayı çantana koydun (`+400` Altın) ama annenin öfke kükremesi yeri göğü sarstı!'
          },
          {
            id: 'choice_wear_dragon_scale',
            name: 'Kopmuş Ejderha Pullarını Zırhına Tak',
            icon: EMOJIS.blok,
            description: 'Ateşe karşı tam koruma sağla.',
            effectType: 'heal',
            effectValue: 200,
            resultMessage: 'Pulları zırhına bağladın; alev direncin arttı ve `+200` Can kazandın!'
          }
        ]
      },
      {
        stageNum: 3,
        type: 'miniboss',
        title: 'Dalga 2: Yuva Baş Muhafızı',
        description: 'Kara zırhlı kanatlı ejderha şövalyesi gökten indi!',
        enemyName: 'Ejderha Şövalyesi Ignar',
        enemyHp: 1150,
        enemyAtk: 160,
        enemyDef: 50,
        enemyIcon: `🐲${EMOJIS.darbe}`
      },
      {
        stageNum: 4,
        type: 'boss',
        title: 'Son Dalga: Yuva Anası Ejderha Pyra',
        description: 'Gökyüzü karardı; devasa kanatlarıyla dağları gölgeleyen ana ejderha yere indi!',
        enemyName: 'Yuva Anası Ejderha Pyra',
        enemyHp: 2300,
        enemyAtk: 180,
        enemyDef: 58,
        enemyIcon: `${EMOJIS.ejderha}${EMOJIS.tac}`
      }
    ]
  },

  // 8. Zindan: Yıkılmış Tanrıların Sarayı & Vaelkrag'ın Derinlikleri
  {
    id: 'dungeon_gods_palace',
    name: 'Yıkılmış Tanrıların Sarayı & Vaelkrag Derinlikleri',
    description: 'İki kadim tanrının gökten düştüğü, uzay ve zamanın yarıldığı nihai kutsal alem.',
    minLevel: 35,
    entryCost: 1500,
    icon: `${EMOJIS.tac}🌌`,
    color: '#ffd700',
    goldReward: 2500,
    xpReward: 3000,
    aetherReward: 6,
    stages: [
      {
        stageNum: 1,
        type: 'wave',
        title: 'Dalga 1: Semavat Giriş Salonu',
        description: 'Tanrıların bozulmuş ilahi muhafızları yıldırım ve karanlıkla saldırıyor!',
        enemyName: 'Bozulmuş İlahi Muhafızlar',
        enemyHp: 950,
        enemyAtk: 150,
        enemyDef: 50,
        enemyIcon: `${EMOJIS.simsek}${EMOJIS.karanlik_lanet}`
      },
      {
        stageNum: 2,
        type: 'choice',
        title: 'Karar Noktası: İki Tanrının Kutsal Sunağı',
        description: 'Kaelthor ve Morgwen\'in ilk barış yaptığı kadim mermer platform.',
        choices: [
          {
            id: 'choice_fuse_altar',
            name: 'İki Tanrının Gücünü Birleştir',
            icon: EMOJIS.simsek,
            description: 'Kozmik gücü silahına akıt (+50 ATK buff).',
            effectType: 'buff_atk',
            effectValue: 50,
            resultMessage: 'İki tanrının enerjisini kılıcına çektin: Nihai dövüş için `+50` ATK gücü kazandın!'
          },
          {
            id: 'choice_fountain_life',
            name: 'Kozmik Hayat Pınarından İç',
            icon: EMOJIS.iksir_ic,
            description: 'Canını tamamen fulle ve dayanıklılık kazan.',
            effectType: 'heal',
            effectValue: 350,
            resultMessage: 'Kozmik sudan içtin; canın tamamen doldu (`+350` HP) ve zihnin arındı!'
          }
        ]
      },
      {
        stageNum: 3,
        type: 'miniboss',
        title: 'Dalga 2: Kozmik Eşik Bekçisi',
        description: 'Zamanın ötesinden gelen devasa titan bekçi yolunu kesti!',
        enemyName: 'Kozmik Bekçi Chronos',
        enemyHp: 1600,
        enemyAtk: 195,
        enemyDef: 60,
        enemyIcon: `${EMOJIS.yenile}${EMOJIS.colossus}`
      },
      {
        stageNum: 4,
        type: 'boss',
        title: 'Son Dalga: Tanrıların Kıyamet Gölgesi',
        description: 'Kaelthor ve Morgwen\'in savaş alanındaki son ortak kalıntısı: Vaelkrag\'ın Kıyamet Gölgesi!',
        enemyName: 'Tanrıların Kıyamet Gölgesi',
        enemyHp: 3200,
        enemyAtk: 220,
        enemyDef: 68,
        enemyIcon: `${EMOJIS.tac}🌌`
      }
    ]
  }
];

export function getDungeonForLevel(level: number, dungeonId?: string): DungeonDefinition {
  if (dungeonId) {
    const found = DUNGEONS.find(d => d.id === dungeonId);
    if (found) return found;
  }

  // Oyuncunun seviyesine en uygun zindanı seç
  for (let i = DUNGEONS.length - 1; i >= 0; i--) {
    if (level >= DUNGEONS[i].minLevel) {
      return DUNGEONS[i];
    }
  }

  return DUNGEONS[0];
}
