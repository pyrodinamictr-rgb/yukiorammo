import { createCanvas, loadImage, CanvasRenderingContext2D } from '@napi-rs/canvas';
import path from 'path';
import fs from 'fs';
import { DetailedMonster, MONSTER_ZONES } from '../constants/monsters';

const MONSTERS_DIR = path.join(__dirname, '..', '..', 'assets', 'monsters');
const IMAGES_DIR = path.join(__dirname, '..', '..', 'assets', 'images');

if (!fs.existsSync(MONSTERS_DIR)) {
  fs.mkdirSync(MONSTERS_DIR, { recursive: true });
}

// Yaratık ve Mini Boss türüne göre özel şaheser çizimi eşleştir
function getArtForMonster(m: DetailedMonster): string {
  const id = m.id.toLowerCase();
  const name = m.name.toLowerCase();

  // 1. Özel Mini Boss & Tema Eşleştirmeleri
  if (id === 'mini_kan_leydisi' || name.includes('vespera') || name.includes('kan leydisi') || name.includes('vampir')) {
    return 'monster_blood_queen.jpg';
  }
  if (id === 'mini_kuzgun_efendisi' || name.includes('kuzgun') || id.includes('raven')) {
    return 'monster_raven_lord.jpg';
  }
  if (id === 'mini_kizil_komutan' || id === 'mini_lanetli_sampiyon' || name.includes('komutan') || name.includes('şampiyon') || name.includes('general')) {
    return 'monster_ghost_general.jpg';
  }
  if (id === 'mini_mor_pence' || id === 'mini_morgwen_gozcusu' || name.includes('mor pençe') || name.includes('gölge canavarı')) {
    return 'monster_void_beast.jpg';
  }
  if (id === 'mini_kirik_cekic' || id === 'mini_maden_celladi' || name.includes('golem') || name.includes('çekiç') || name.includes('cellat')) {
    return 'monster_stone_golem.jpg';
  }
  if (id === 'mini_kor_yutan' || id === 'mini_demir_boynuz' || id === 'mini_akkor_iblis' || id === 'mini_kaelthor_habercisi' || name.includes('iblis') || name.includes('kor yutan') || name.includes('akkor')) {
    return 'monster_fire_demon.jpg';
  }
  if (id === 'mini_kizil_dis' || id.includes('wolf') || id.includes('kurt') || id.includes('jackal') || id.includes('cakal')) {
    return 'monster_ash_wolf.jpg';
  }
  if (id === 'mini_lav_derisi' || id.includes('scorpion') || id.includes('akrep') || id.includes('spider') || id.includes('orumcek')) {
    return 'scorpion_beast.jpg';
  }
  if (id === 'mini_kemik_parcalayan' || id.includes('dragon') || id.includes('ejder')) {
    return 'bone_dragon.jpg';
  }
  if (id === 'mini_bozulmus_koloss' || id.includes('koloss') || id.includes('colossus')) {
    return 'world_boss_art.jpg';
  }
  if (id === 'mini_sis_ana' || id === 'mini_ruh_dilencisi' || id.includes('wraith') || id.includes('hortlak') || id.includes('sis') || id.includes('ruh')) {
    return 'monster_mist_wraith.jpg';
  }
  if (id.includes('ghoul') || id.includes('crawler') || id.includes('gulyabani') || id.includes('maden') || id.includes('avcisi')) {
    return 'mine_ghoul.jpg';
  }
  if (id.includes('patrol') || id.includes('iskelet') || id.includes('bone') || id.includes('kemik')) {
    return 'undead_patrol.jpg';
  }

  // Varsayılan Mini Boss ve Yaratık
  if (m.isMiniBoss) {
    return 'monster_fire_demon.jpg';
  }
  return 'monsters_art.jpg';
}

/**
 * Masaüstü zar/kart oyunları tarzında, yaratığa özel 800x420 savaş kartı üretir.
 */
export async function generateMonsterCard(monster: DetailedMonster): Promise<string> {
  const fileName = `card_${monster.id}.png`;
  const filePath = path.join(MONSTERS_DIR, fileName);

  const width = 800;
  const height = 420;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Tema Renkleri
  let borderColor = '#94a3b8'; // Normal: Çelik / Bronz
  let badgeText = 'VAHŞİ YARATIK';
  let badgeBg = 'rgba(71, 85, 105, 0.85)';

  if (monster.isMiniBoss) {
    borderColor = '#ef4444'; // Mini Boss: Kan Kırmızı
    badgeText = 'BÖLGE MİNİ BOSSU';
    badgeBg = 'rgba(185, 28, 28, 0.90)';
  } else if (monster.isRare) {
    borderColor = '#f59e0b'; // Nadir: Parlak Altın
    badgeText = 'NADİR KARŞILAŞMA';
    badgeBg = 'rgba(180, 83, 9, 0.90)';
  }

  // 1. Zemin
  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(0, 0, width, height);

  // 2. YARATIĞIN GERÇEK ÇİZİMİ (Cover Crop)
  const artFileName = getArtForMonster(monster);
  const artPath = path.join(IMAGES_DIR, artFileName);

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
      console.error(`Yaratık görseli yüklenemedi: ${artPath}`, e);
    }
  }

  // 3. KARANLIK VİNYET VE YAZI PLAKASI DEGRADELERİ
  // Üst Başlık Bölgesi
  const topGrad = ctx.createLinearGradient(0, 0, 0, 100);
  topGrad.addColorStop(0, 'rgba(5, 5, 8, 0.90)');
  topGrad.addColorStop(1, 'rgba(5, 5, 8, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, 100);

  // Alt Stat Bölgesi
  const bottomGrad = ctx.createLinearGradient(0, height - 130, 0, height);
  bottomGrad.addColorStop(0, 'rgba(5, 5, 8, 0)');
  bottomGrad.addColorStop(0.35, 'rgba(6, 6, 10, 0.85)');
  bottomGrad.addColorStop(1, 'rgba(4, 4, 6, 0.96)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, height - 130, width, 130);

  // Yan Gölgeler (Masaüstü Kart Hissi)
  const edgeVignette = ctx.createRadialGradient(width / 2, height / 2, 280, width / 2, height / 2, 450);
  edgeVignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  edgeVignette.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
  ctx.fillStyle = edgeVignette;
  ctx.fillRect(0, 0, width, height);

  // 4. METALİK KART ÇERÇEVESİ
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(15, 15, width - 30, height - 30);

  // Köşe Perçinleri / Rünler
  drawCornerAccents(ctx, 10, 10, width - 20, height - 20, borderColor);

  // 5. ÜST ETİKET (Yaratık Türü & Seviye)
  const zone = MONSTER_ZONES.find(z => z.id === monster.zoneId);
  const zoneName = zone ? zone.name : 'Vaelkrag Çoraklıkları';

  ctx.fillStyle = badgeBg;
  const badgeW = 200;
  ctx.fillRect(width - badgeW - 25, 24, badgeW, 28);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(width - badgeW - 25, 24, badgeW, 28);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 13px Arial, sans-serif';
  ctx.fillText(badgeText, width - badgeW - 12, 43);

  // Sol Üst Bölge Bilgisi
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText(`${zoneName.toUpperCase()} • SEVİYE ${monster.minLevel}-${monster.maxLevel}`, 35, 42);

  // 6. YARATIK İSMİ (Büyük ve Parlak)
  ctx.shadowColor = borderColor;
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillText(monster.name.toUpperCase(), 35, height - 75);
  ctx.shadowBlur = 0;

  // 7. ALT STAT ŞERİDİ (Masaüstü Rol Oyunu Tarzı)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(20, height - 60, width - 40, 42);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(20, height - 60, width - 40, 42);

  // Stat Değerleri
  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText(`CAN: ${monster.hp} HP`, 40, height - 34);

  ctx.fillStyle = '#f97316';
  ctx.fillText(`SALDIRI: ${monster.atk}`, 180, height - 34);

  ctx.fillStyle = '#3b82f6';
  ctx.fillText(`SAVUNMA: ${monster.def}`, 310, height - 34);

  ctx.fillStyle = '#eab308';
  ctx.fillText(`ÖDÜL: +${monster.goldReward} Altın • +${monster.xpReward} XP`, 450, height - 34);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filePath, buffer);
  return filePath;
}

function drawCornerAccents(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  const size = 20;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(x, y + size);
  ctx.lineTo(x, y);
  ctx.lineTo(x + size, y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + w - size, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + size);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x, y + h - size);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + size, y + h);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + w - size, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - size);
  ctx.stroke();
}
