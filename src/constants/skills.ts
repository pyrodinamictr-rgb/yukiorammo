import { EMOJIS } from '../utils/emojis';

export interface Skill {
  id: string;
  classId: string;
  name: string;
  description: string;
  requiredLevel: number;
  damageMultiplier: number;
  defenseBonus?: number;
  healPercent?: number;
  armorPenetration?: number;
  critChanceBonus?: number;
  cooldownTurns: number;
  customEmojiKey: string;
  actionMessage: string;
}

export const CLASS_SKILLS: Record<string, Skill[]> = {
  // ==========================================
  // 1. Akkor Kül Muhafızı (savasci)
  // ==========================================
  savasci: [
    {
      id: 'warrior_fury',
      classId: 'savasci',
      name: 'Kül Gazabı',
      description: 'Lav alevleriyle sarmalanan kılıç darbesi düşmanın etini yakar.',
      requiredLevel: 1,
      damageMultiplier: 2.0,
      cooldownTurns: 2,
      customEmojiKey: 'ofke',
      actionMessage: 'Kızgın köz saçan kılıcını iki eliyle savurdu!'
    },
    {
      id: 'warrior_whirlwind',
      classId: 'savasci',
      name: 'Girdap Baltası',
      description: 'Dönerek savrulan çelik balta en sert zırhları bile yarar.',
      requiredLevel: 3,
      damageMultiplier: 2.4,
      armorPenetration: 0.25,
      cooldownTurns: 3,
      customEmojiKey: 'girdap',
      actionMessage: 'Girdap gibi dönerek zırhı yarıp geçti!'
    },
    {
      id: 'warrior_execution',
      classId: 'savasci',
      name: 'Titan İnfazı',
      description: 'Kaelthor gücüyle gökleri titreten ezici bir ölüm darbesi indirir.',
      requiredLevel: 5,
      damageMultiplier: 3.2,
      critChanceBonus: 30,
      cooldownTurns: 4,
      customEmojiKey: 'infaz',
      actionMessage: 'Yeri göğü sarsarak kılıcını kafatasından aşağı indirdi!'
    }
  ],

  // ==========================================
  // 2. Lav Kıvılcımcısı (buyucu)
  // ==========================================
  buyucu: [
    {
      id: 'pyro_spark',
      classId: 'buyucu',
      name: 'Kıyamet Kıvılcımı',
      description: 'Düşmanın savunmasını kömüre çeviren akkor lav patlaması yaratır.',
      requiredLevel: 1,
      damageMultiplier: 2.2,
      armorPenetration: 0.35,
      cooldownTurns: 2,
      customEmojiKey: 'ates',
      actionMessage: 'Parmak uçlarından fışkıran magma ile düşmanı yaktı!'
    },
    {
      id: 'pyro_meteor',
      classId: 'buyucu',
      name: 'Lav Meteoru',
      description: 'Gökyüzünden çağırdığı dev kor kütlesini düşmanın tepesine indirir.',
      requiredLevel: 3,
      damageMultiplier: 2.6,
      cooldownTurns: 3,
      customEmojiKey: 'alev_patlama',
      actionMessage: 'Gökyüzünden çağırdığı dev alev taşını hedefin üzerine indirdi!'
    },
    {
      id: 'pyro_inferno',
      classId: 'buyucu',
      name: 'Cehennem Fırtınası',
      description: 'Savaş meydanını kızıl alev denizine çevirerek her şeyi kül eder.',
      requiredLevel: 5,
      damageMultiplier: 3.3,
      armorPenetration: 0.50,
      cooldownTurns: 4,
      customEmojiKey: 'alev_patlama',
      actionMessage: 'Tüm savaş alanını yutan kızıl bir alev cehennemi yarattı!'
    }
  ],

  // ==========================================
  // 3. Kutsal Ocak Siperi (paladin)
  // ==========================================
  paladin: [
    {
      id: 'templar_shield',
      classId: 'paladin',
      name: 'Akkor Kalkan',
      description: 'Gelen darbeyi çelik kalkanla emip can tazelerken hasar yansıtır.',
      requiredLevel: 1,
      damageMultiplier: 1.9,
      healPercent: 0.10,
      cooldownTurns: 2,
      customEmojiKey: 'blok',
      actionMessage: 'Kutsal demir kalkanıyla darbeyi emip düşmana çarptı!'
    },
    {
      id: 'templar_justice',
      classId: 'paladin',
      name: 'Ocak Yargısı',
      description: 'Kutsal ocağın ilahi çekiciyle düşmanı sersemletip zırhını pekiştirir.',
      requiredLevel: 3,
      damageMultiplier: 2.3,
      defenseBonus: 10,
      cooldownTurns: 3,
      customEmojiKey: 'balyoz',
      actionMessage: 'İlahi ocak çekicini indirerek adaleti uyguladı!'
    },
    {
      id: 'templar_bastion',
      classId: 'paladin',
      name: 'Yıkılmaz Hisar',
      description: 'Hiçbir kuvvetin deviremeyeceği çelik bir kale gibi yükselir.',
      requiredLevel: 5,
      damageMultiplier: 2.8,
      healPercent: 0.20,
      defenseBonus: 15,
      cooldownTurns: 4,
      customEmojiKey: 'kalkan',
      actionMessage: 'Etrafında sarsılmaz demir bir hisar örerek ezici bir darbe vurdu!'
    }
  ],

  // ==========================================
  // 4. Demir Yaran (demir_kirici)
  // ==========================================
  demir_kirici: [
    {
      id: 'forge_crush',
      classId: 'demir_kirici',
      name: 'Balyoz Darbesi',
      description: 'Ağır çelik balyozla düşmanın kalkanını parçalayıp ezer.',
      requiredLevel: 1,
      damageMultiplier: 2.1,
      armorPenetration: 0.30,
      cooldownTurns: 2,
      customEmojiKey: 'balyoz',
      actionMessage: 'Devasa balyozuyla zırhın en zayıf yerine çöktü!'
    },
    {
      id: 'forge_anvil',
      classId: 'demir_kirici',
      name: 'Örs Gazabı',
      description: 'Akkor kıvılcımlar saçarak düşmanı sarsar ve savunmasını güçlendirir.',
      requiredLevel: 3,
      damageMultiplier: 2.5,
      defenseBonus: 12,
      cooldownTurns: 3,
      customEmojiKey: 'kaya',
      actionMessage: 'Örsün ağırlığını düşmanın üzerine savurup yeri titretti!'
    },
    {
      id: 'forge_colossus',
      classId: 'demir_kirici',
      name: 'Titan Ezmesi',
      description: 'Balyozunu iki elle havaya kaldırıp kurbanı yere çiviler.',
      requiredLevel: 5,
      damageMultiplier: 3.4,
      critChanceBonus: 25,
      cooldownTurns: 4,
      customEmojiKey: 'colossus',
      actionMessage: 'Titan gücüyle balyozunu indirerek kemikleri un ufak etti!'
    }
  ],

  // ==========================================
  // 5. Kızıl Süvari (cehennem_suvarisi)
  // ==========================================
  cehennem_suvarisi: [
    {
      id: 'cavalry_thrust',
      classId: 'cehennem_suvarisi',
      name: 'Köz Hamlesi',
      description: 'Alev saçan mızrak ucuyla zırhın aralığından kalbe nişan alır.',
      requiredLevel: 1,
      damageMultiplier: 2.2,
      armorPenetration: 0.25,
      cooldownTurns: 2,
      customEmojiKey: 'darbe',
      actionMessage: 'Akkor mızrağını yıldırım hızıyla ileri savurdu!'
    },
    {
      id: 'cavalry_charge',
      classId: 'cehennem_suvarisi',
      name: 'Kızıl Hücum',
      description: 'Durdurulamaz bir hızla ileri atılarak düşmanı hazırlıksız yakalar.',
      requiredLevel: 3,
      damageMultiplier: 2.6,
      critChanceBonus: 25,
      cooldownTurns: 3,
      customEmojiKey: 'ofke',
      actionMessage: 'Ateşten bir kasırga gibi düşman saflarını yarıp geçti!'
    },
    {
      id: 'cavalry_lance',
      classId: 'cehennem_suvarisi',
      name: 'Cehennem Süngüsü',
      description: 'Mızrağının ucunda biriken tüm alevi hedefin göğsüne saplar.',
      requiredLevel: 5,
      damageMultiplier: 3.3,
      armorPenetration: 0.45,
      cooldownTurns: 4,
      customEmojiKey: 'alev_patlama',
      actionMessage: 'Alev püsküren süngüsünü düşmanın göğsüne acımasızca gömdü!'
    }
  ],

  // ==========================================
  // 6. Sis Bıçkını (suikastci)
  // ==========================================
  suikastci: [
    {
      id: 'shadow_strike',
      classId: 'suikastci',
      name: 'Gölgelerden Vuruş',
      description: 'Sisin içinden görünmez adımlarla sıyrılıp ölümcül kritik darbe vurur.',
      requiredLevel: 1,
      damageMultiplier: 2.2,
      critChanceBonus: 100,
      cooldownTurns: 2,
      customEmojiKey: 'kesis',
      actionMessage: 'Mor sisin içinden belirerek arkadan sessizce sapladı!'
    },
    {
      id: 'shadow_poison',
      classId: 'suikastci',
      name: 'Zehirli Çift Hançer',
      description: 'Morgwen zehrine batırılmış hançerlerle zırhı hiçe sayan seri darbeler indirir.',
      requiredLevel: 3,
      damageMultiplier: 2.5,
      armorPenetration: 0.30,
      cooldownTurns: 3,
      customEmojiKey: 'yaralama',
      actionMessage: 'Ölümcül zehirli iki hançerini art arda kalbe sapladı!'
    },
    {
      id: 'shadow_execute',
      classId: 'suikastci',
      name: 'Gölge İnfazı',
      description: 'Karanlıkta dans eden yüzlerce gölge kopyasıyla düşmanın boynunu keser.',
      requiredLevel: 5,
      damageMultiplier: 3.5,
      critChanceBonus: 40,
      cooldownTurns: 4,
      customEmojiKey: 'karanlik',
      actionMessage: 'Gölgelerle dans ederek düşmanın boğazını bir anda biçti!'
    }
  ],

  // ==========================================
  // 7. Hiçlik Ruhbiçeri (warlock)
  // ==========================================
  warlock: [
    {
      id: 'void_drain',
      classId: 'warlock',
      name: 'Ruh Sömürüsü',
      description: 'Düşmanın hayat ışığını sömürerek kendi canını tazeler.',
      requiredLevel: 1,
      damageMultiplier: 2.0,
      healPercent: 0.35,
      cooldownTurns: 2,
      customEmojiKey: 'karadelik',
      actionMessage: 'Karanlık kollar uzatarak düşmanın ruh özünü emdi!'
    },
    {
      id: 'void_curse',
      classId: 'warlock',
      name: 'Morgwen Laneti',
      description: 'Zihni ve bedeni çürüten kadim büyüyle düşmanın direncini sıfırlar.',
      requiredLevel: 3,
      damageMultiplier: 2.4,
      armorPenetration: 0.40,
      cooldownTurns: 3,
      customEmojiKey: 'karanlik_lanet',
      actionMessage: 'Kadim Morgwen sözleriyle düşmanın etini çürüttü!'
    },
    {
      id: 'void_collapse',
      classId: 'warlock',
      name: 'Hiçlik Kıyameti',
      description: 'Açtığı kara delikle düşmanın ruhunu ve bedenini sonsuz boşluğa çeker.',
      requiredLevel: 5,
      damageMultiplier: 3.2,
      healPercent: 0.25,
      cooldownTurns: 4,
      customEmojiKey: 'golge',
      actionMessage: 'Açtığı hiçlik yarığıyla düşmanın varlığını emdi!'
    }
  ],

  // ==========================================
  // 8. Kuzgun İnfazcısı (okcu)
  // ==========================================
  okcu: [
    {
      id: 'archer_night',
      classId: 'okcu',
      name: 'Gece Oku',
      description: 'Kuzgun tüyüyle bezenmiş sessiz ok zırhları delerek yaralar.',
      requiredLevel: 1,
      damageMultiplier: 2.1,
      armorPenetration: 0.25,
      cooldownTurns: 2,
      customEmojiKey: 'yay',
      actionMessage: 'Karanlığın içinden fırlattığı okla zayıf noktayı vurdu!'
    },
    {
      id: 'archer_pierce',
      classId: 'okcu',
      name: 'Kuzgun Gözü Delici Ok',
      description: 'Nefesini tutup nişan alarak hedefin en zayıf noktasını çiviler.',
      requiredLevel: 3,
      damageMultiplier: 2.6,
      critChanceBonus: 35,
      cooldownTurns: 3,
      customEmojiKey: 'yay',
      actionMessage: 'Nefesini tutup hedefi tam gözbebeğinden çiviledi!'
    },
    {
      id: 'archer_barrage',
      classId: 'okcu',
      name: 'Kuzgun Yağmuru',
      description: 'Gökyüzünü karartan yüzlerce zehirli ve alevli ok yağdırır.',
      requiredLevel: 5,
      damageMultiplier: 3.3,
      cooldownTurns: 4,
      customEmojiKey: 'simsek',
      actionMessage: 'Yayını gerip gökyüzüne yüzlerce ölümcül ok saldı!'
    }
  ],

  // ==========================================
  // 9. Gölge Tırpancısı (golge_tirpancisi)
  // ==========================================
  golge_tirpancisi: [
    {
      id: 'reaper_slash',
      classId: 'golge_tirpancisi',
      name: 'Ecel Kesiği',
      description: 'Devasa tırpanını savurarak düşmanın etinde kapanmaz yaralar açar.',
      requiredLevel: 1,
      damageMultiplier: 2.1,
      cooldownTurns: 2,
      customEmojiKey: 'karanlik',
      actionMessage: 'Devasa tırpanını savurarak kemikleri kesti!'
    },
    {
      id: 'reaper_harvest',
      classId: 'golge_tirpancisi',
      name: 'Ruh Hasadı',
      description: 'Biçtiği canlardan beslenerek kendi bedenini onarır.',
      requiredLevel: 3,
      damageMultiplier: 2.5,
      healPercent: 0.25,
      cooldownTurns: 3,
      customEmojiKey: 'yaralama',
      actionMessage: 'Tırpanın ucunda biriken ruhları içine çekip can tazeledi!'
    },
    {
      id: 'reaper_doom',
      classId: 'golge_tirpancisi',
      name: 'Kıyamet Biçimi',
      description: 'Hiçlik rüzgarları eşliğinde tırpanını son darbe için indirir.',
      requiredLevel: 5,
      damageMultiplier: 3.5,
      critChanceBonus: 30,
      cooldownTurns: 4,
      customEmojiKey: 'infaz',
      actionMessage: 'Tırpanını iki elle savurarak ecel hükmünü verdi!'
    }
  ],

  // ==========================================
  // 10. Gece Avcısı (gece_yirticisi)
  // ==========================================
  gece_yirticisi: [
    {
      id: 'stalker_pounce',
      classId: 'gece_yirticisi',
      name: 'Vahşi Atılım',
      description: 'Gölgeler arasından kurbanının üzerine çullanıp yere serer.',
      requiredLevel: 1,
      damageMultiplier: 2.2,
      critChanceBonus: 40,
      cooldownTurns: 2,
      customEmojiKey: 'canavar',
      actionMessage: 'Karanlıktan fırlayarak kurbanının boğazına atıldı!'
    },
    {
      id: 'stalker_bite',
      classId: 'gece_yirticisi',
      name: 'Gırtlak Parçalama',
      description: 'Keskin pençe ve dişleriyle zırhı parçalayıp kanama başlatır.',
      requiredLevel: 3,
      damageMultiplier: 2.6,
      armorPenetration: 0.35,
      cooldownTurns: 3,
      customEmojiKey: 'yaralama',
      actionMessage: 'Vahşi pençeleriyle zırhı yarıp kan fışkırttı!'
    },
    {
      id: 'stalker_frenzy',
      classId: 'gece_yirticisi',
      name: 'Kan Çılgınlığı',
      description: 'Kan kokusuyla kontrolden çıkıp kurbanı paramparça eder.',
      requiredLevel: 5,
      damageMultiplier: 3.4,
      critChanceBonus: 35,
      cooldownTurns: 4,
      customEmojiKey: 'ofke',
      actionMessage: 'Gözü dönmüş bir vahşetle art arda ölümcül pençeler indirdi!'
    }
  ]
};

export function getAvailableSkills(classId: string, userLevel: number): Skill[] {
  const skills = CLASS_SKILLS[classId] || [];
  return skills.filter(s => userLevel >= s.requiredLevel);
}
