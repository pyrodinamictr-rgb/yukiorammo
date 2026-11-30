import { createCanvas, loadImage, CanvasRenderingContext2D } from '@napi-rs/canvas';
import path from 'path';
import fs from 'fs';

export interface BannerConfig {
  title: string;
  themeColor: string;
  secondaryColor: string;
  bgColor: string;
  artImage: string;
}

const BANNERS_DIR = path.join(__dirname, '..', '..', 'assets', 'banners');
const IMAGES_DIR = path.join(__dirname, '..', '..', 'assets', 'images');

if (!fs.existsSync(BANNERS_DIR)) {
  fs.mkdirSync(BANNERS_DIR, { recursive: true });
}

export const BANNER_DEFINITIONS: Record<string, BannerConfig> = {
  market: {
    title: 'VAELKRAG KARABORSASI',
    themeColor: '#10b981',
    secondaryColor: '#059669',
    bgColor: '#02120b',
    artImage: 'market_art.jpg'
  },
  sinif: {
    title: 'KADİM SINIFLARIN MABEDİ',
    themeColor: '#eab308',
    secondaryColor: '#ca8a04',
    bgColor: '#161203',
    artImage: 'classes_art.jpg'
  },
  av: {
    title: 'CANAVAR VE MİNİ BOSS AVI',
    themeColor: '#ff5722',
    secondaryColor: '#d84315',
    bgColor: '#160907',
    artImage: 'monsters_art.jpg'
  },
  boss: {
    title: 'KADİM DÜNYA VE TİTAN BOSSLARI',
    themeColor: '#ffd700',
    secondaryColor: '#ff8f00',
    bgColor: '#181204',
    artImage: 'world_boss_art.jpg'
  },
  zindan: {
    title: 'VAELKRAG KADİM ZİNDANLARI',
    themeColor: '#c084fc',
    secondaryColor: '#9333ea',
    bgColor: '#120718',
    artImage: 'dungeon_art.jpg'
  },
  grupzindan: {
    title: 'ORTAK ZİNDAN AKINI',
    themeColor: '#38bdf8',
    secondaryColor: '#0284c7',
    bgColor: '#04151a',
    artImage: 'dungeon_art.jpg'
  },
  uret: {
    title: 'KADİM DEMİRCİ OCAĞI',
    themeColor: '#f59e0b',
    secondaryColor: '#b45309',
    bgColor: '#180f03',
    artImage: 'forge_art.jpg'
  },
  koleksiyon: {
    title: 'CANAVAR KOLEKSİYONU',
    themeColor: '#ec4899',
    secondaryColor: '#be185d',
    bgColor: '#1a0510',
    artImage: 'monsters_art.jpg'
  },
  duello: {
    title: 'KANLI GLADYATÖR ARENASI',
    themeColor: '#ef4444',
    secondaryColor: '#b91c1c',
    bgColor: '#1a0606',
    artImage: 'arena_duel.jpg'
  },
  pvpskor: {
    title: 'ARENA LİDERLERİ TABLOSU',
    themeColor: '#f97316',
    secondaryColor: '#c2410c',
    bgColor: '#190a03',
    artImage: 'arena_duel.jpg'
  },
  gorev: {
    title: 'GÜNLÜK KAN YASALARI VE GÖREVLER',
    themeColor: '#3b82f6',
    secondaryColor: '#1d4ed8',
    bgColor: '#040d1a',
    artImage: 'dungeon_art.jpg'
  },
  basarim: {
    title: 'ŞAN VE ZAFERLER SALONU',
    themeColor: '#8b5cf6',
    secondaryColor: '#6d28d9',
    bgColor: '#0e0618',
    artImage: 'altar_art.jpg'
  },
  dinlen: {
    title: 'KUTSAL KAMP ATEŞİ',
    themeColor: '#ea580c',
    secondaryColor: '#9a3412',
    bgColor: '#180a03',
    artImage: 'classes_art.jpg'
  },
  maden: {
    title: 'KADİM CEVHER MADENLERİ',
    themeColor: '#f59e0b',
    secondaryColor: '#d97706',
    bgColor: '#170f03',
    artImage: 'forge_art.jpg'
  },
  balik: {
    title: 'SİSLİ LAGÜN VE LAV BALIKÇILIĞI',
    themeColor: '#06b6d4',
    secondaryColor: '#0891b2',
    bgColor: '#021317',
    artImage: 'altar_art.jpg'
  },
  lonca: {
    title: 'VAELKRAG LONCA VE KLANLARI',
    themeColor: '#8b5cf6',
    secondaryColor: '#6d28d9',
    bgColor: '#0e0618',
    artImage: 'arena_duel.jpg'
  },
  yagma: {
    title: 'HAYDUT KAMPLARI VE YAĞMA BASKINI',
    themeColor: '#ef4444',
    secondaryColor: '#b91c1c',
    bgColor: '#1a0606',
    artImage: 'undead_patrol.jpg'
  },
  topla: {
    title: 'KADİM BİTKİ VE ŞİFALI OT TOPLAYICILIĞI',
    themeColor: '#10b981',
    secondaryColor: '#059669',
    bgColor: '#02120b',
    artImage: 'gathering_art.jpg'
  },
  pet: {
    title: 'KADİM YOLDAŞ VE EVCİL HAYVANLAR',
    themeColor: '#f43f5e',
    secondaryColor: '#be123c',
    bgColor: '#18040a',
    artImage: 'pets_art.jpg'
  },
  pet_ember_fox: {
    title: 'AKKOR KÜL TİLKİSİ',
    themeColor: '#f97316',
    secondaryColor: '#c2410c',
    bgColor: '#1a0903',
    artImage: 'ember_fox_art.jpg'
  },
  pet_shadow_wolf: {
    title: 'GÖLGE RUHU KURDU',
    themeColor: '#a855f7',
    secondaryColor: '#7e22ce',
    bgColor: '#12051a',
    artImage: 'shadow_wolf_art.jpg'
  },
  pet_celestial_owl: {
    title: 'KADİM AY BAYKUŞU',
    themeColor: '#38bdf8',
    secondaryColor: '#0284c7',
    bgColor: '#04151a',
    artImage: 'celestial_owl_art.jpg'
  },
  pet_lava_turtle: {
    title: 'MAGMA LAV KAPLUMBAĞASI',
    themeColor: '#ef4444',
    secondaryColor: '#b91c1c',
    bgColor: '#1a0606',
    artImage: 'magma_turtle_art.jpg'
  },
  pet_void_raven: {
    title: 'HİÇLİK KUZGUNU',
    themeColor: '#8b5cf6',
    secondaryColor: '#6d28d9',
    bgColor: '#0e0618',
    artImage: 'void_raven_art.jpg'
  },
  uret_simya: {
    title: 'KADİM SİMYA VE İKSİR OCAĞI',
    themeColor: '#10b981',
    secondaryColor: '#059669',
    bgColor: '#02120b',
    artImage: 'alchemy_lab_art.jpg'
  },
  uret_run: {
    title: 'KADİM RÜNLER VE MÜHÜRLER OCAĞI',
    themeColor: '#8b5cf6',
    secondaryColor: '#6d28d9',
    bgColor: '#0e0618',
    artImage: 'alchemy_lab_art.jpg'
  },
  envanter: {
    title: 'ENVANTER VE EKİPMANLAR',
    themeColor: '#a855f7',
    secondaryColor: '#7e22ce',
    bgColor: '#12051a',
    artImage: 'forge_art.jpg'
  },
  stat: {
    title: 'KADİM NİTELİK VE GÜÇ OCAĞI',
    themeColor: '#06b6d4',
    secondaryColor: '#0e7490',
    bgColor: '#031418',
    artImage: 'altar_art.jpg'
  },
  skorbord: {
    title: 'BÜYÜK FRAKSİYON SAVAŞI',
    themeColor: '#e11d48',
    secondaryColor: '#9f1239',
    bgColor: '#180408',
    artImage: 'faction_demir.jpg'
  }
};

/**
 * 800x260 boyutunda, gereksiz alt metin veya etiketler olmadan SADECE başlığı içeren,
 * çizimin tüm güzelliğini öne çıkaran afiş üretir.
 */
export async function generateBanner(key: string, forceRegenerate: boolean = true): Promise<string> {
  const config = BANNER_DEFINITIONS[key] || BANNER_DEFINITIONS.market;
  const fileName = `banner_${key}.png`;
  const filePath = path.join(BANNERS_DIR, fileName);

  if (!forceRegenerate && fs.existsSync(filePath)) {
    return filePath;
  }

  const width = 800;
  const height = 260;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // 1. Zemin
  ctx.fillStyle = config.bgColor;
  ctx.fillRect(0, 0, width, height);

  // 2. KONSEPT SANATI ÇİZİMİ (Tam Ekran Cover Crop)
  const artPath = path.join(IMAGES_DIR, config.artImage);
  if (fs.existsSync(artPath)) {
    try {
      const artImg = await loadImage(artPath);
      const imgAspect = artImg.width / artImg.height;
      const targetAspect = width / height;
      let drawW = width;
      let drawH = height;
      let drawX = 0;
      let drawY = 0;

      if (imgAspect > targetAspect) {
        drawW = height * imgAspect;
        drawX = (width - drawW) / 2;
      } else {
        drawH = width / imgAspect;
        drawY = (height - drawH) / 2;
      }

      ctx.drawImage(artImg, drawX, drawY, drawW, drawH);
    } catch (e) {
      console.error(`Görsel yüklenemedi: ${artPath}`, e);
    }
  }

  // 3. DOĞAL VİNYET VE YAZI DERİNLİĞİ (Görseli Asla Boğmaz)
  // Alttan yukarıya hafif karanlık perde (Sadece yazının net okunması için)
  const bottomGradient = ctx.createLinearGradient(0, height - 120, 0, height);
  bottomGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  bottomGradient.addColorStop(0.5, 'rgba(4, 3, 6, 0.70)');
  bottomGradient.addColorStop(1, 'rgba(4, 3, 6, 0.94)');
  ctx.fillStyle = bottomGradient;
  ctx.fillRect(0, height - 120, width, 120);

  // Kenar vinyetleri
  const cornerVignette = ctx.createRadialGradient(width / 2, height / 2, 250, width / 2, height / 2, 450);
  cornerVignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  cornerVignette.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
  ctx.fillStyle = cornerVignette;
  ctx.fillRect(0, 0, width, height);

  // 4. ŞIK METALİK ÇERÇEVE
  ctx.strokeStyle = config.themeColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  // Köşe süslemeleri
  drawCornerAccents(ctx, 8, 8, width - 16, height - 16, config.themeColor);

  // 5. SADECE VE SADECE ANA BAŞLIK
  ctx.font = '900 32px Arial, sans-serif';
  ctx.shadowColor = config.themeColor;
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(config.title, 36, height - 48);
  ctx.shadowBlur = 0;

  // Başlık altı parlak tema çizgisi
  const textWidth = ctx.measureText(config.title).width;
  const lineGrad = ctx.createLinearGradient(36, 0, 36 + textWidth + 80, 0);
  lineGrad.addColorStop(0, config.themeColor);
  lineGrad.addColorStop(0.7, config.secondaryColor);
  lineGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(36, height - 36, textWidth + 40, 3);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filePath, buffer);
  return filePath;
}

function drawCornerAccents(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  const size = 16;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;

  // Sol üst
  ctx.beginPath();
  ctx.moveTo(x, y + size);
  ctx.lineTo(x, y);
  ctx.lineTo(x + size, y);
  ctx.stroke();

  // Sağ üst
  ctx.beginPath();
  ctx.moveTo(x + w - size, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + size);
  ctx.stroke();

  // Sol alt
  ctx.beginPath();
  ctx.moveTo(x, y + h - size);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + size, y + h);
  ctx.stroke();

  // Sağ alt
  ctx.beginPath();
  ctx.moveTo(x + w - size, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - size);
  ctx.stroke();
}

export async function pregenerateAllBanners(): Promise<void> {
  console.log('🖼️ Minimal, yalnızca başlık içeren temiz afişler üretiliyor...');
  for (const key of Object.keys(BANNER_DEFINITIONS)) {
    try {
      await generateBanner(key, true);
      console.log(`✅ [Temiz Afiş Üretildi]: banner_${key}.png ➔ ${BANNER_DEFINITIONS[key].title}`);
    } catch (err: any) {
      console.error(`❌ [Afiş Hatası] (${key}):`, err.message);
    }
  }
}
