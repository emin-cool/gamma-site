# İTÜ GAMMA — Scroll animasyonlu landing page planı

## 1. Mevcut siteden taşınacak her şey (gamma.itu.edu.tr)

| Bölüm | İçerik |
|---|---|
| Nav | Logo, Hakkımızda, Vizyon-Misyon, AR-GE, Başarılarımız, Projeler, Takım, Başvuru Yap |
| Hero | "İTÜ GAMMA" + "Geleceğin Havacılık Teknolojilerini Geliştiriyoruz", 2 buton |
| Hakkımızda | 2019 kuruluş, Savaşan İHA + Sürü İHA, 2 paragraf |
| Vizyon / Misyon | 2 metin |
| AR-GE yaklaşımı | 1 paragraf |
| Başarılar | 2026 Savaşan İHA 1.lik · 2025 Finalist · 2023 Karma Sürü 2.lik · 2022 Sürü Robotlar 3.lük + En İyi Sunum · 2020 Sürü İHA Sim. 4.lük |
| Projeler | ZENITH (2026), Sürü İHA Sistemleri (2020–2026), GÖKTUĞ-311 (2025) + 3 detay sayfası (galeriler, YouTube Shorts) |
| Takım | 4 ekip (Yazılım: Savaşan/Sürü/FPV alt ekipleri, Mekanik, Aviyonik, Kurumsal İletişim), ~23 üye + fotoğraflar |
| Başvuru | Gömülü Google Form |
| Footer | Ayazağa adresi, e-posta, Instagram, LinkedIn, GitHub, YouTube |
| Easter egg | hero-planes.js (rastgele uçak trafiği) + gamma-intercept.js (4 sn kilit) |

Marka: Poppins, krem #FAF7F3, lacivert #0E2439, kırmızı #A11B1D, turuncu #E34B14, altın #BD7B09.
Görseller: img/projects/*.webp, img/gallery/*, img/members/* (sitenin kendi dosyaları).

## 2. Konsept: "Zenith'in içine uçuş"

Sayfa boyunca tek bir 3D uçak (Zenith: beyaz gövde, mavi-beyaz damalı kanat) kaydırmaya bağlı uçar.
Three.js ile prosedürel (kodla çizilmiş) model + GSAP ScrollTrigger.

| Scroll | Uçak ne yapar | İçerik |
|---|---|---|
| 0 — Hero | Alacakaranlık gökyüzü, uçak uzaktan yaklaşır | İTÜ GAMMA başlığı, 2 CTA |
| 1 | Yatış yapıp ekranı çaprazlar | Hakkımızda |
| 2 | Kamera burna yaklaşır, gövde kapağı açılır, paneller ayrılır (exploded view) | AR-GE: iç parçalar etiketlenir → Aviyonik (uçuş kontrolcüsü, telemetri), Yazılım (görev bilgisayarı, kamera/görüntü işleme), Mekanik (gövde-kanat yapısı) |
| 3 | Kamera gövdenin içine dalar (tünel) | Vizyon / Misyon |
| 4 | Uçak toparlanıp tırmanır, arkasında rota çizgisi | Başarılar: 2020→2026 irtifa rotası üzerinde 5 waypoint |
| 5 | Uçak kenara çekilir | Projeler (3 kart, gerçek fotoğraflar) |
| 6 | — | Takım önizleme, Başvuru CTA, footer |

Mobil: daha hafif model, daha az parça; `prefers-reduced-motion` → statik görsel + normal sayfa.

## 3. Tasarım yönü
- Renk: lacivert gece gökyüzü (#0E2439) zemin, tek vurgu sinyal turuncusu (#E34B14), damalı mavi-beyaz kanat deseni grafik motif olarak.
- Font: Archivo (tek aile; geniş/expanded genişlik başlıklarda — uçak gövde yazısı hissi, normal genişlik gövde metninde). Türkçe karakter destekli.
- Referans: MotionSites "Honey Bee" (scroll ile uçan 3D nesne) + "Laptop Portfolio" (nesnenin içine dalma).

## 4. Teknik
- Vite + vanilla JS + Three.js + GSAP/ScrollTrigger + Lenis (yumuşak scroll).
- Sayfalar: index, takim, basvuru, projeler/zenith, projeler/suru-iha, projeler/goktug-311.
- Kontrol: Playwright ile masaüstü + mobil ekran görüntüsü, Lighthouse.
