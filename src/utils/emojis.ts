import { Client } from 'discord.js';

export const EMOJIS: Record<string, string> = {
  "demir": "<:vael_demir:1569184837573541909>",
  "golge": "<:vael_golge:1569184842674077777>",
  "altin": "<:vael_altin:1569184847157661696>",
  "aether": "<:vael_aether:1569184851658014760>",
  "str": "<:vael_str:1569184856464949298>",
  "int": "<:vael_int:1569184860923367453>",
  "dex": "<:vael_dex:1569184865310478356>",
  "vit": "<:vael_vit:1569184869538467910>",
  "atk": "<:vael_atk:1569184874118643813>",
  "def": "<:vael_def:1569184878971330690>",
  "crit": "<:vael_crit:1569184883635388558>",
  "hp": "<:vael_hp:1569184888257642631>",
  "savasci": "<:vael_savasci:1569184892950941769>",
  "buyucu": "<:vael_buyucu:1569184897531117628>",
  "paladin": "<:vael_paladin:1569184901725556746>",
  "suikastci": "<:vael_suikastci:1569184905970323538>",
  "warlock": "<:vael_warlock:1569184910592311429>",
  "okcu": "<:vael_okcu:1569184917445812384>",
  "iksir": "<:vael_iksir:1569184924026540193>",
  "yuzuk": "<:vael_yuzuk:1569184928199872666>",
  "tilsim": "<:vael_tilsim:1569184932629057638>",
  "zindan": "<:vael_zindan:1569285766805323857>",
  "boss": "<:vael_boss:1569285770936586301>",
  "gorev": "<:vael_gorev:1569285775089074260>",
  "basarim": "<:vael_basarim:1569285779598086145>",
  "demirci": "<:vael_demirci:1569285783930540074>",
  "dinlen": "<:vael_dinlen:1569285788477292596>",
  "kurt": "<:vael_kurt:1569285792851951686>",
  "hortlak": "<:vael_hortlak:1569285796576370710>",
  "market": "<:vael_market:1569285801345548320>",
  "envanter": "<:vael_envanter:1569285805736988672>",
  "duello": "<:vael_duello:1569285810199465985>",
  "zafer": "<:vael_zafer:1569285814234517638>",
  "seviye": "<:vael_seviye:1569285818466443324>",
  "kalkan": "<:vael_kalkan:1569305958738296842>",
  "kilic": "<:vael_kilic:1569305964480434186>",
  "yay": "<:vael_yay:1569305969144635462>",
  "asa": "<:vael_asa:1569305973678416075>",
  "zirh": "<:vael_zirh:1569305978049011854>",
  "koleksiyon": "<:vael_koleksiyon:1569305982964736091>",
  "ejderha": "<:vael_ejderha:1569305987540586598>",
  "colossus": "<:vael_colossus:1569305993064489023>",
  "sandik": "<:vael_sandik:1569305997929877526>",
  "ates": "<:vael_ates:1569306002673762475>",
  "karanlik": "<:vael_karanlik:1569306006914338870>",
  "tac": "<:vael_tac:1569306011758628996>",
  "elmas": "<:vael_elmas:1569306016024101020>",
  "olum": "<:vael_olum:1569306021300539393>",
  "kan": "<:vael_kan:1569306025826328586>",
  "yildiz": "<:vael_yildiz:1569306030507167834>",
  "parsomen": "<:vael_parsomen:1569323152901931072>",
  "darbe": "<:vael_darbe:1569500860189507646>",
  "blok": "<:vael_blok:1569324853645938789>",
  "iksir_ic": "<:vael_iksir_ic:1569324857085272156>",
  "yaralama": "<:vael_yaralama:1569324861246152706>",
  "alev_patlama": "<:vael_alev_patlama:1569324865717149746>",
  "simsek": "<:vael_simsek:1569324870251053218>",
  "akrep": "<:vael_akrep:1569324874336567449>",
  "kemik": "<:vael_kemik:1569324878291804160>",
  "karanlik_lanet": "<:vael_karanlik_lanet:1569324882226057377>",
  "gulyabani": "<:vael_gulyabani:1569324886319439902>",
  "balyoz": "<:vael_balyoz:1569324890186588270>",
  "titanyurek": "<:vael_titanyurek:1569324894037217280>",
  "gunluk": "<:vael_gunluk:1569324897576951882>",
  "odul": "<:vael_odul:1569324902065119393>",
  "nadir": "<:vael_nadir:1569324906062151730>",
  "canavar": "<:vael_canavar:1569324910122369075>",
  "ofke": "<:vael_ofke:1569324915969101885>",
  "girdap": "<:vael_girdap:1569324920444293250>",
  "infaz": "<:vael_infaz:1569324924479480049>",
  "buz": "<:vael_buz:1569324928572858509>",
  "ag": "<:vael_ag:1569324932955902094>",
  "zar": "<:vael_zar:1569370237609185452>",
  "yurek": "<:vael_yurek:1569370286430621822>",
  "mana": "<:vael_mana:1569370292646711369>",
  "pusula": "<:vael_pusula:1569370298741166261>",
  "muhur": "<:vael_muhur:1569370304491290817>",
  "zincir": "<:vael_zincir:1569370310036164799>",
  "kesis": "<:vael_kesis:1569370315610529843>",
  "zehir": "<:vael_zehir:1569370321365237792>",
  "kaya": "<:vael_kaya:1569370336842227782>",
  "meteor": "<:vael_meteor:1569370342424576152>",
  "karadelik": "<:vael_karadelik:1569370347965390850>",
  "kanay": "<:vael_kanay:1569370354965684356>",
  "bayrak": "<:vael_bayrak:1569370360472801380>",
  "kupa": "<:vael_kupa:1569370365652635804>",
  "harita": "<:vael_harita:1569323107892863187>",
  "miniboss": "<:vael_miniboss:1569323119578054700>",
  "raid": "<:vael_raid:1569323123516506234>",
  "madalya": "<:vael_madalya:1569323148162375762>",
  "onay": "<:vael_onay:1569323111885709354>",
  "reddet": "<:vael_reddet:1569323115668967484>",
  "kusan": "<:vael_kusan:1569323131829485610>",
  "hurda": "<:vael_hurda:1569323136103485500>",
  "pasif": "<:vael_pasif:1569323139890946068>",
  "set": "<:vael_set:1569323143544307754>",
  "sepet": "<:vael_sepet:1569323127912140872>",
  "kacis": "<:vael_kacis:1569324849137197088>",
  "yenile": "<:vael_yenile:1569323095699750952>",
  "zaaf": "<:vael_zaaf:1569323099822882847>",
  "materyal": "<:vael_materyal:1569323103883108426>",
  "tilki": "<:vael_tilki:1569712876946464909>",
  "baykus": "<:vael_baykus:1569712881757454437>",
  "kaplumbaga": "<:vael_kaplumbaga:1569712886618529824>",
  "kuzgun": "<:vael_kuzgun:1569712891416805436>",
  "simya": "<:vael_simya:1569712896131203083>",
  "run": "<:vael_run:1569712900380041340>",
  "ot": "<:vael_ot:1569712905379782676>"
};

export async function syncApplicationEmojis(client: Client) {
  try {
    if (client.application) {
      const appEmojis = await client.application.emojis.fetch();
      appEmojis.forEach((e) => {
        if (e.name) {
          const cleanKey = e.name.replace('vael_', '');
          EMOJIS[cleanKey] = e.animated ? `<a:${e.name}:${e.id}>` : `<:${e.name}:${e.id}>`;
        }
      });
    }

    const targetGuild = client.guilds.cache.get('1569291542953332746') || client.guilds.cache.first();
    if (targetGuild) {
      const guildEmojis = await targetGuild.emojis.fetch();
      guildEmojis.forEach((e) => {
        if (e.name) {
          const cleanKey = e.name.replace('vael_', '');
          EMOJIS[cleanKey] = e.animated ? `<a:${e.name}:${e.id}>` : `<:${e.name}:${e.id}>`;
        }
      });
    }
    console.log(`✅ Toplam aktif emoji kütüphanesi: ${Object.keys(EMOJIS).length} emoji senkronize edildi!`);
  } catch (err) {
    console.error('Emoji senkronizasyon hatası:', err);
  }
}
