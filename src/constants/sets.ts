export interface SetPiece {
  id: string;
  name: string;
  type: 'silah' | 'zirh' | 'yay' | 'asa' | 'yuzuk' | 'tilsim';
  slotName: string;
}

export interface EquipmentSet {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  pieces: SetPiece[];
  bonus2: {
    description: string;
    atkBonus: number;
    defBonus: number;
    hpBonus: number;
    critBonus: number;
  };
  bonus4: {
    name: string;
    description: string;
    atkBonus: number;
    defBonus: number;
    hpBonus: number;
    critBonus: number;
    passiveKey: 'kaelthor_wrath' | 'morgwen_cascade' | 'titan_fortress' | 'kuzgun_execution';
  };
}

export const EQUIPMENT_SETS: Record<string, EquipmentSet> = {
  set_kaelthor: {
    id: 'set_kaelthor',
    name: '🔥 Kaelthor Lav Hükümdarı Seti',
    description: 'Ateş tanrısının semavat dağlarında dövdüğü ilahi lav zırhı ve silahları.',
    icon: '🌋',
    color: '#ff3b30',
    pieces: [
      { id: 'zirh_kaelthor_helm', name: 'Kaelthor\'un Akkor Miğferi', type: 'zirh', slotName: 'Miğfer' },
      { id: 'zirh_kaelthor_chest', name: 'Kaelthor\'un Lav Zırhı', type: 'zirh', slotName: 'Göğüslük' },
      { id: 'silah_kaelthor_blade', name: 'Kaelthor\'un Lav Kılıcı', type: 'silah', slotName: 'Silah' },
      { id: 'yuzuk_kaelthor_ring', name: 'Kaelthor\'un Kor Yüzüğü', type: 'yuzuk', slotName: 'Yüzük' }
    ],
    bonus2: {
      description: '+30 Saldırı Gücü, +150 Maksimum Can',
      atkBonus: 30,
      defBonus: 0,
      hpBonus: 150,
      critBonus: 0
    },
    bonus4: {
      name: 'Kaelthor\'un Lav Gazabı',
      description: 'Saldırılarda %25 şansla yer altından magma fışkırtarak x1.5 Ek Alev Hasarı verir.',
      atkBonus: 20,
      defBonus: 15,
      hpBonus: 150,
      critBonus: 5.0,
      passiveKey: 'kaelthor_wrath'
    }
  },

  set_morgwen: {
    id: 'set_morgwen',
    name: '🌑 Morgwen Gölgeler Efendisi Seti',
    description: 'Karanlıklar anasının dokuduğu, mor sis ve ruh parçalarıyla mühürlenmiş set.',
    icon: '🔮',
    color: '#af52de',
    pieces: [
      { id: 'zirh_morgwen_veil', name: 'Morgwen\'in Sis Peçesi', type: 'zirh', slotName: 'Başlık' },
      { id: 'zirh_morgwen_robe', name: 'Morgwen\'in Gece Cübbesi', type: 'zirh', slotName: 'Zırh' },
      { id: 'silah_morgwen_dagger', name: 'Morgwen\'in Fısıltı Hançeri', type: 'silah', slotName: 'Hançer' },
      { id: 'tilsim_morgwen_charm', name: 'Morgwen\'in Ruh Tılsımı', type: 'tilsim', slotName: 'Tılsım' }
    ],
    bonus2: {
      description: '+%10 Kritik Vuruş İhtimali, +30 Savunma',
      atkBonus: 10,
      defBonus: 30,
      hpBonus: 50,
      critBonus: 10.0
    },
    bonus4: {
      name: 'Gölge Silsilesi',
      description: 'Kritik vuruş yapıldığında düşmandan çalınan can ile vurulan hasarın %25\'i anında iyileşir.',
      atkBonus: 25,
      defBonus: 20,
      hpBonus: 100,
      critBonus: 5.0,
      passiveKey: 'morgwen_cascade'
    }
  },

  set_titan: {
    id: 'set_titan',
    name: '👑 Kadim Titan Muhafızı Seti',
    description: 'Vaelkrag\'ın yer kabuğunu oluşturan kadim cevherlerden örülmüş sarsılmaz set.',
    icon: '⚡',
    color: '#ffd700',
    pieces: [
      { id: 'zirh_titan_crown', name: 'Titan\'ın Kırık Tacı', type: 'zirh', slotName: 'Taç' },
      { id: 'zirh_titan_plate', name: 'Titan\'ın Yıkılmaz Göğüslüğü', type: 'zirh', slotName: 'Ağır Zırh' },
      { id: 'silah_titan_hammer', name: 'Titan\'ın Ezici Çekici', type: 'silah', slotName: 'Savaş Çekici' },
      { id: 'yuzuk_titan_seal', name: 'Titan\'ın Kadim Mührü', type: 'yuzuk', slotName: 'Mühür Yüzük' }
    ],
    bonus2: {
      description: '+250 Maksimum Can, +40 Savunma',
      atkBonus: 0,
      defBonus: 40,
      hpBonus: 250,
      critBonus: 0
    },
    bonus4: {
      name: 'Yıkılmaz Zırh',
      description: 'Alınan tüm fiziksel ve büyüsel hasarlar %25 azalır; Boss darbelerine karşı %40 direnç sağlar.',
      atkBonus: 15,
      defBonus: 45,
      hpBonus: 250,
      critBonus: 0,
      passiveKey: 'titan_fortress'
    }
  },

  set_kuzgun: {
    id: 'set_kuzgun',
    name: '🪶 Kuzgun Gölge Avcısı Seti',
    description: 'Rüzgarı yaran okçuların ve çevik avcıların kadim tüylerle örülmüş av teçhizatı.',
    icon: '🏹',
    color: '#34c759',
    pieces: [
      { id: 'zirh_kuzgun_hood', name: 'Kuzgun Kanadı Başlığı', type: 'zirh', slotName: 'Başlık' },
      { id: 'zirh_kuzgun_garb', name: 'Kuzgunun Sis Yeleği', type: 'zirh', slotName: 'Hafif Zırh' },
      { id: 'yay_kuzgun_bow', name: 'Kuzgun Laneti Yayı', type: 'yay', slotName: 'Yay' },
      { id: 'tilsim_kuzgun_eye', name: 'Kuzgun Gözü Tılsımı', type: 'tilsim', slotName: 'Göz Tılsımı' }
    ],
    bonus2: {
      description: '+%12 Kritik İhtimali, +25 Saldırı Gücü',
      atkBonus: 25,
      defBonus: 10,
      hpBonus: 80,
      critBonus: 12.0
    },
    bonus4: {
      name: 'Ölümcül İnfaz',
      description: 'Düşman canı %35\'in altına düştüğünde tüm saldırılar 2 kat hasar vurur.',
      atkBonus: 35,
      defBonus: 15,
      hpBonus: 100,
      critBonus: 8.0,
      passiveKey: 'kuzgun_execution'
    }
  }
};

export interface ActiveSetBonus {
  setId: string;
  setName: string;
  piecesCount: number;
  bonus2Active: boolean;
  bonus4Active: boolean;
  totalAtk: number;
  totalDef: number;
  totalHp: number;
  totalCrit: number;
  activePassives: string[];
}

export function calculateActiveSetBonuses(equippedItems: any[]): ActiveSetBonus[] {
  const setCounts: Record<string, number> = {};

  equippedItems.forEach(item => {
    if (item.set_id && EQUIPMENT_SETS[item.set_id]) {
      setCounts[item.set_id] = (setCounts[item.set_id] || 0) + 1;
    }
  });

  const activeBonuses: ActiveSetBonus[] = [];

  for (const [setId, count] of Object.entries(setCounts)) {
    const setDef = EQUIPMENT_SETS[setId];
    if (!setDef) continue;

    const bonus2Active = count >= 2;
    const bonus4Active = count >= 4;

    if (!bonus2Active) continue;

    let totalAtk = setDef.bonus2.atkBonus;
    let totalDef = setDef.bonus2.defBonus;
    let totalHp = setDef.bonus2.hpBonus;
    let totalCrit = setDef.bonus2.critBonus;
    const activePassives: string[] = [];

    if (bonus4Active) {
      totalAtk += setDef.bonus4.atkBonus;
      totalDef += setDef.bonus4.defBonus;
      totalHp += setDef.bonus4.hpBonus;
      totalCrit += setDef.bonus4.critBonus;
      activePassives.push(setDef.bonus4.passiveKey);
    }

    activeBonuses.push({
      setId,
      setName: setDef.name,
      piecesCount: count,
      bonus2Active,
      bonus4Active,
      totalAtk,
      totalDef,
      totalHp,
      totalCrit,
      activePassives
    });
  }

  return activeBonuses;
}
