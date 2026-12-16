# 🚀 BİLSEM Kaşifi — 1, 2 ve 3. Sınıf Görsel Zeka & Tablet Sınavı Stüdyosu

İlkokul 1, 2 ve 3. sınıf öğrencilerinin **BİLSEM (Bilim ve Sanat Merkezleri)** ön değerlendirme ve bireysel değerlendirme süreçlerine oyunlaştırılmış, görsel ve güvenli bir ortamda hazırlanmaları için geliştirilmiş açık kaynaklı web uygulaması.

## ✨ Özellikler

- **7 Özgün Prosedürel Görsel Zeka İstasyonu** (SVG tabanlı, sınırsız yeni soru üretimi):
  - 🧩 **Matris Tamamlama** (1. sınıf 2×2, 2–3. sınıf 3×3 Latin-kare kuralları)
  - 🔮 **Örüntü & Dizilim** (tekrarlı, dönmeli ve çoklu kurallı diziler)
  - 🔗 **Benzeşim (Analoji)** (şekil, renk, dolgu, sayı ve dönüşüm ilişkileri)
  - 🧊 **3B Küp Sayma** (izometrik 3 boyutlu kulelerde gizli küplerle sayma)
  - ✂️ **Kağıt Katlama & Simetri** (dikey, yatay ve dörde katlama simetrisi)
  - 🔍 **Farklı Olanı Bulma** (ortak kuralı bozan tek şekli yakalama)
  - 🧠 **Görsel Hafıza** (geri sayımlı tablo ezberleme ve eşleştirme)
- **Sınıfa Göre Uyarlanan Zorluk & Şık Sayısı:**
  - 1. Sınıf: 4 şık (A–D)
  - 2. Sınıf: 5 şık (A–E)
  - 3. Sınıf: 6 şık (A–F)
- **BİLSEM Tablet Sınavı Simülatörü:**
  - Mini Deneme (10 soru) ve Tam Sınav Provası (15/20/25 soru), geri sayım sayacı, soru paleti, soru işaretleme ve sınav sonunda 60 soruluk MEB baraj ölçeğiyle karşılaştırmalı karne.
- **Sesli Okuma & İpucu Sistemi:**
  - Türkçe Web Speech API (`tr-TR`) ile soruları sesli dinleme, **İpucu Al** ve adım adım çözüm açıklaması.
- **Oyunlaştırma & Rozet Odası:**
  - Yıldız, XP, seviye unvanları, günlük seri, 8 rozet, kategori bazlı gelişim çubukları ve geçmiş sınav karneleri (tüm veriler yalnızca tarayıcıdaki `localStorage`'da tutulur).
- **Resmi MEB 2026–2027 Veli & Öğrenci Rehberi:**
  - 2025–2026 baraj puanları tablosu, %20 kota & 2 alan kuralı, Genel Zihinsel, Resim ve Müzik bireysel değerlendirme esasları.

## 🛠️ Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

Üretim derlemesi için:

```bash
npm run build
```

## 🔒 Gizlilik ve Telif

- Tüm soru görselleri ve mantık kuralları %100 özgün SVG/TypeScript kodu ile üretilir; üçüncü taraf telifli materyal içermez.
- Çocuk profili ve ilerleme verileri dış sunuculara gönderilmez, yalnızca cihazın tarayıcısında (`localStorage`) saklanır.
