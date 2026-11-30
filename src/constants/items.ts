export interface ShopItem {
  id: string;
  name: string;
  type: 'iksir' | 'yuzuk' | 'tilsim' | 'silah' | 'zirh';
  cost: number;
  description: string;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  critBonus: number;
  icon: string;
}

export const SHOP_ITEMS: Record<string, ShopItem> = {
  kucuk_iksir: {
    id: 'kucuk_iksir',
    name: 'Küçük Can İksiri',
    type: 'iksir',
    cost: 40,
    description: 'Anında 60 Can (HP) yeniler.',
    atkBonus: 0,
    defBonus: 0,
    hpBonus: 60,
    critBonus: 0,
    icon: '🧪'
  },
  buyuk_iksir: {
    id: 'buyuk_iksir',
    name: 'Büyük Titan İksiri',
    type: 'iksir',
    cost: 95,
    description: 'Anında 150 Can (HP) yeniler.',
    atkBonus: 0,
    defBonus: 0,
    hpBonus: 150,
    critBonus: 0,
    icon: '⚗️'
  },
  koz_yuzugu: {
    id: 'koz_yuzugu',
    name: 'Akkor Köz Yüzüğü',
    type: 'yuzuk',
    cost: 160,
    description: '+8 Saldırı Gücü ve +%2.5 Kritik Şansı.',
    atkBonus: 8,
    defBonus: 0,
    hpBonus: 0,
    critBonus: 2.5,
    icon: '💍'
  },
  sis_yuzugu: {
    id: 'sis_yuzugu',
    name: 'Sessiz Sis Yüzüğü',
    type: 'yuzuk',
    cost: 160,
    description: '+70 Maksimum Can ve +%2.0 Kritik Şansı.',
    atkBonus: 0,
    defBonus: 0,
    hpBonus: 70,
    critBonus: 2.0,
    icon: '💍'
  },
  titan_kolyesi: {
    id: 'titan_kolyesi',
    name: 'Titan Kemik Kolyesi',
    type: 'tilsim',
    cost: 220,
    description: '+10 Savunma (Zırh) ve +50 Can.',
    atkBonus: 0,
    defBonus: 10,
    hpBonus: 50,
    critBonus: 0,
    icon: '📿'
  },
  ruh_tilsimi: {
    id: 'ruh_tilsimi',
    name: 'Morgwen Ruh Tılsımı',
    type: 'tilsim',
    cost: 220,
    description: '+12 Saldırı Gücü ve +5 Savunma.',
    atkBonus: 12,
    defBonus: 5,
    hpBonus: 0,
    critBonus: 0,
    icon: '🔮'
  },
  kul_muskasi: {
    id: 'kul_muskasi',
    name: 'Kül Muskası (Ruh Sigortası)',
    type: 'tilsim',
    cost: 380,
    description: 'Ölümcül darbede parçalanarak canını %35 yeniler ve seni ölümden kurtarır. (1 Kullanımlık)',
    atkBonus: 2,
    defBonus: 2,
    hpBonus: 25,
    critBonus: 0,
    icon: '🛡️'
  }
};
