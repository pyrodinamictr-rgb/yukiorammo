# YUKIORA MMO — VAELKRAG: KÜL VE GÖLGE ÇAĞI

Yukiora MMO, Discord üzerinde çalışan, karanlık fantezi (Dark Fantasy) temalı, 1000 kişilik sunucu ölçeğine göre optimize edilmiş tam kapsamlı bir MMORPG botudur. İki ezeli fraksiyon (**Demir Tacı Lejyonu** vs. **Kara Miras Paktı**) arasındaki büyük savaşı konu alır.

---

## 🚀 HIZLI BAŞLANGIÇ & CANLIYA ALMA

### 1. Gereksinimler
- **Node.js**: v18.0.0 veya üzeri (v20+ önerilir)
- **Paket Yöneticisi**: npm
- **İşletim Sistemi**: Windows / Linux / macOS (Cross-platform Canvas & SQLite desteği)

### 2. Kurulum
```bash
# Bağımlılıkları yükleyin
npm install
```

### 3. Ortam Değişkenleri (.env)
Proje kök dizininde `.env` dosyası oluşturun ve aşağıdaki değişkeni tanımlayın:
```env
DISCORD_TOKEN=your_discord_bot_token_here
```

> **ÖNEMLİ:** Discord Developer Portal üzerinden botunuzun sayfasında **Privileged Gateway Intents** bölümünden şu üç intent'i aktif hale getirmelisiniz:
> 1. `Presence Intent`
> 2. `Server Members Intent`
> 3. `Message Content Intent`

### 4. Botu Başlatma
```bash
# Geliştirme / Canlı Başlatma
npm start

# veya doğrudan tsx ile:
npx tsx src/index.ts
```

### 5. Otomatik QA Testlerini Çalıştırma
```bash
# Tüm Birim, Entegrasyon, Güvenlik ve Profil Kartı Testlerini çalıştırır:
npm test
# veya
npx tsx tests/runAllQATests.ts
```

---

## 📜 KOMUTLAR VE OYUN SİSTEMLERİ

Tüm komutlar interaktif butonlar, menüler ve özel Developer Portal emojileriyle donatılmıştır:

| Komut | Kategori | Açıklama |
|---|---|---|
| `!basla` | Başlangıç | Kan Yasaları onay akışı ve geri alınamaz fraksiyon seçimi paneli (150 Altın & Başlangıç teçhizatı). |
| `!hikaye` | Lore | Kaelthor ve Morgwen'in kadim savaşı ve fraksiyon felsefeleri. |
| `!sinif` | Karakter | 6 Uzmanlık Sınıfı seçimi (Kül Savaşçısı, Lav Büyücüsü, Ocak Muhafızı, Sis Suikastçısı, Ruh Biçici, Kuzgun Okçusu). |
| `!profil` | Karakter | `@napi-rs/canvas` ile anlık render edilen 800x450 boyutunda yüksek çözünürlüklü RPG karakter kartı. |
| `!stat` | Karakter | STR, INT, DEX, VIT niteliklerine tek tıkla butonla puan dağıtım paneli. |
| `!envanter` | Ekonomi | Aktif kuşanılan eşyalar, yedek ganimetler, iksir içme menüsü ve eşyayı hurdaya satma (Scrap for Gold). |
| `!market` | Ekonomi | Kara Borsa: İksirler ve efsunlu takılar satın alma menüsü. |
| `!dinlen` | Hayatta Kalma | Kamp ateşinde dinlenerek canı %100 doldurma (60 saniye cooldown, savaş sırasında kilitli). |
| `!av` | Savaş (PvE) | Canavarlarla canlı dövüş, 5 kademe nadir eşya düşürme (`rollDropLoot`) ve anında kuşanma butonu. |
| `!zindan` | Savaş (PvE) | Kat III Boss odası: 240 HP Boss, garanti Epik/Efsanevi ganimet, +2 Aether ve fraksiyona +35 Puan. |
| `!duello @user`| PvP | İki oyuncu arasında bahisli, 4 raundluk düello arenası (+15 Fraksiyon Savaş Puanı). |
| `!skorbord` | Savaş | Büyük Savaş fraksiyon skorları, üye yüzdeleri ve cephe durumu. |
| `!gorev` | İlerleme | Her gün gece yarısı yenilenen günlük görevler ve ödül toplama paneli. |
| `!basarim` | İlerleme | Kalıcı başarımlar ve oyuncu unvanları. |
| `!gelistir` | Demirci | Akkor Demirci Ocağı: Silah ve zırhları Kül Altını ve Aether ile +1..+5 seviyesine yükseltme. |
| `!liderlik` | Sıralama | Seviye, Zenginlik, Av, Zindan ve Düello kategorilerinde canlı sunucu ilk 10 sıralaması. |
| `!incele @user`| Sosyal | Başka bir oyuncunun teçhizatını, unvanını ve istatistiklerini teftiş etme paneli. |
| `!admin` | Yönetim | Sunucu yöneticileri için ekonomi, XP, eşya, fraksiyon ve oyuncu sıfırlama konsolu (Audit loglu). |

---

## 🛡️ MİMARİ VE GÜVENLİK
- **SQLite WAL Modu**: Eşzamanlı okuma/yazma performansı ve elektrik kesintilerine karşı koruma.
- **Savaş Kilidi (`combat_locks`)**: Oyuncuların aynı anda birden fazla savaş açmasını veya dövüş sırasında dinlenmesini/düelloya girmesini engelleyen kilit mekanizması.
- **Atomik Bakiye Koruması**: Altın, Aether ve Stat puanlarının çift harcama veya negatif değerlere düşmesi engellenmiştir.
- **Özel Developer Portal Emojileri**: Nitro gerektirmeyen, doğrudan bot uygulamasına yüklenmiş 21 adet 128x128 karanlık fantezi RPG ikonu.
