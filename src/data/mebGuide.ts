import type { Grade } from '../types/bilsem';

export interface CutoffRow {
  grade: Grade;
  mental: number;
  art: number;
  music: number;
}

/**
 * 2025-2026 MEB BİLSEM Ön Değerlendirme Resmi Baraj Puanları (60 soru üzerinden)
 * Kaynak: 2026_Bilsem barajları_Aciklama.pdf
 */
export const OFFICIAL_CUTOFFS_2026: Record<Grade, CutoffRow> = {
  1: { grade: 1, mental: 34, art: 28, music: 27 },
  2: { grade: 2, mental: 39, art: 35, music: 34 },
  3: { grade: 3, mental: 42, art: 38, music: 37 },
};

export const MEB_GENERAL_RULES = [
  {
    title: 'Aday Gösterme Kotası (%20)',
    detail:
      '1, 2 ve 3. sınıflarda her sınıf düzeyinde toplam şube mevcudunun en fazla %20’si aday gösterilebilir.',
  },
  {
    title: 'En Fazla 2 Yetenek Alanı',
    detail:
      'Bir öğrenci; Genel Zihinsel, Resim ve Müzik alanlarından en fazla iki (2) yetenek alanından aday gösterilebilir.',
  },
  {
    title: 'İki Aşamalı Tanılama',
    detail:
      '1. Aşama tablet üzerinden Ön Değerlendirme Uygulaması, 2. Aşama ise barajı geçenler için Bireysel Değerlendirme Uygulamasıdır.',
  },
  {
    title: 'Sınav Uygulama Sırası',
    detail:
      'Genel Zihinsel bireysel değerlendirmelerde MEB uygulama sırası: önce 2. sınıflar, ardından 3. sınıflar, son olarak 1. sınıflardır.',
  },
];

export const MEB_INDIVIDUAL_AREAS = {
  mental: {
    title: 'Genel Zihinsel Yetenek Alanı',
    dates: '6 Nisan – 19 Haziran 2026 (RAM Merkezleri)',
    highlights: [
      'Uygulamalar Rehberlik ve Araştırma Merkezlerinde (RAM) bireysel zeka ölçeğiyle yapılır.',
      'Bir uygulayıcı günde en fazla 2 oturum gerçekleştirebilir.',
      'Randevu saatine en fazla 15 dakika geç kalma toleransı vardır.',
      'Ezberlenmiş, kurs/kalıp yanıtlar tespit edildiğinde uygulayıcı tutanakla oturumu geçersiz sayabilir; bu nedenle ezber yerine kavrama ve esnek düşünme esastır.',
    ],
  },
  art: {
    title: 'Resim Yetenek Alanı',
    dates: '3. Sınıf: 9 Mayıs 09:00 · 2. Sınıf: 9 Mayıs 13:30 · 1. Sınıf: 10 Mayıs 09:00',
    highlights: [
      'Uygulama 2 oturum × 40 dakika şeklinde yapılır: (1) İmgesel Resim (Metnin Resimlenmesi) ve (2) İmgesel Tasarım (Nesne Tasarımının Resimlenmesi).',
      '5 kişilik jüri her çalışmayı 5 ölçütte 1–5 arası puanlar; en yüksek ve en düşük puan atılarak ortalama alınır.',
      'Yalnızca sınav merkezinin verdiği A3 kağıt, 2B kurşun kalem ve silgi kullanılır.',
      'Kağıt üzerine isim, imza veya belirleyici herhangi bir işaret koymak çalışmayı geçersiz kılar.',
    ],
  },
  music: {
    title: 'Müzik Yetenek Alanı',
    dates: '4 Mayıs 2026’dan itibaren (Günde 4 oturum × 12 öğrenci)',
    highlights: [
      '1. Bölüm — Müziksel İşitme ve Bellek: 4 tek ses, 4 çift ses, 2 üç ses, 1 ezgi, tahta kalemle 1 ritim tekrarı ve “Yaşasın Okulumuz” şarkısının 2 farklı tonda seslendirilmesi.',
      '2. Bölüm — Müziksel Farkındalık: 4 adet “farklı olanı bulma” maddesi (tonal, ezgisel, artikülasyon, ritmik).',
      '5 kişilik jüri değerlendirir; en yüksek ve en düşük puanlar elenir.',
      'Standart ses kurulumu: 2+1 hoparlör sistemi, ortam gürültüsü ≤60 dB, 1,5 m mesafede 70 dB yayın.',
    ],
  },
};

export const HOME_STUDY_TIPS = [
  {
    emoji: '⏱️',
    title: 'Günde 15–20 Dakika Yeterli',
    text: 'İlkokul çağındaki çocuklarda uzun ve yorucu maratonlar yerine her gün kısa, oyun tadında 10–15 soruluk oturumlar çok daha kalıcıdır.',
  },
  {
    emoji: '🗣️',
    title: '“Neden Bu Şık?” Diye Sorun',
    text: 'Çocuğunuz doğru yaptığında bile kuralı kendi cümleleriyle anlatmasını isteyin. Bireysel değerlendirmede akıl yürütme becerisi belirleyicidir.',
  },
  {
    emoji: '🚫',
    title: 'Ezberden Kaçının',
    text: 'MEB kılavuzu ezberlenmiş kalıp cevapların geçersiz sayılabileceğini vurgular. Farklı soru tipleriyle zihinsel esneklik kazandırın.',
  },
  {
    emoji: '🌟',
    title: 'Hata = Yeni İpucu',
    text: 'Yanlış cevaplarda hemen doğruyu söylemek yerine “İpucu Al” butonunu birlikte kullanıp kuralı kendisinin keşfetmesine fırsat verin.',
  },
];
