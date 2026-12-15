// TR / EN dil seçeneği. Sayfalar Türkçe yazılır; EN seçilince metin düğümleri ve
// erişilebilirlik öznitelikleri bu sözlükle çevrilir. Seçim localStorage'da tutulur,
// ?lang=en / ?lang=tr bağlantıyla da açılabilir.

const params = new URLSearchParams(location.search);
const fromUrl = params.get('lang');
if (fromUrl === 'en' || fromUrl === 'tr') localStorage.setItem('lang', fromUrl);
export const lang = localStorage.getItem('lang') === 'en' ? 'en' : 'tr';

const EN = {
  // Genel / menü / altbilgi
  'İçeriğe geç': 'Skip to content',
  'Ana navigasyon': 'Main navigation',
  'İTÜ GAMMA ana sayfa': 'İTÜ GAMMA home',
  'Hakkımızda': 'About',
  'Vizyon-Misyon': 'Vision & Mission',
  'AR-GE': 'R&D',
  'Başarılarımız': 'Achievements',
  'Projeler': 'Projects',
  'Takım': 'Team',
  'Başvuru yap': 'Apply',
  'Menüyü aç': 'Open menu',
  'Menüyü kapat': 'Close menu',
  'İTÜ GAMMA logosu': 'İTÜ GAMMA logo',
  'Otonom İHA takımı. Savaşan İHA ve Sürü İHA sistemleri geliştiriyoruz.': 'Autonomous UAV team. We build fighter UAV and swarm UAV systems.',
  'İstanbul Teknik Üniversitesi': 'Istanbul Technical University',
  'Ayazağa Kampüsü, 34469': 'Ayazağa Campus, 34469',
  'Sosyal medya': 'Social media',
  'İTÜ GAMMA Instagram hesabı': 'İTÜ GAMMA on Instagram',
  'İTÜ GAMMA LinkedIn hesabı': 'İTÜ GAMMA on LinkedIn',
  'İTÜ GAMMA GitHub hesabı': 'İTÜ GAMMA on GitHub',
  'İTÜ GAMMA YouTube kanalı': 'İTÜ GAMMA YouTube channel',
  '© 2026 İTÜ GAMMA. Tüm hakları saklıdır.': '© 2026 İTÜ GAMMA. All rights reserved.',
  'Fotoğraf görüntüleyici': 'Photo viewer',
  'Kapat': 'Close',
  'Önceki fotoğraf': 'Previous photo',
  'Sonraki fotoğraf': 'Next photo',
  'Fotoğrafı büyüt:': 'Enlarge photo:',
  'profili': 'profile',
  'üye': 'members',

  // Ana sayfa
  'İTÜ GAMMA | Otonom İHA Takımı': 'İTÜ GAMMA | Autonomous UAV Team',
  "İTÜ GAMMA, İstanbul Teknik Üniversitesi'nin Savaşan İHA ve Sürü İHA sistemleri geliştiren otonom İHA takımı. TEKNOFEST 2026 Savaşan İHA birincisi.": 'İTÜ GAMMA is the autonomous UAV team of Istanbul Technical University, building fighter UAV and swarm UAV systems. Winner of the TEKNOFEST 2026 Fighter UAV Competition.',
  'Kilitlendi': 'Locked',
  'TEKNOFEST 2026 Savaşan İHA birincisi': 'TEKNOFEST 2026 Fighter UAV winner',
  'Kilit 4,0 sn': 'Lock 4.0 s',
  'Hedef kayboldu': 'Target lost',
  'Görev bilgisayarı': 'Mission computer',
  'Yazılım ekibi': 'Software team',
  'Kamera ve gimbal': 'Camera and gimbal',
  'Uçuş kontrolcüsü': 'Flight controller',
  'Aviyonik ekibi': 'Avionics team',
  'Karbon kiriş ve gövde': 'Carbon spar and fuselage',
  'Mekanik ekibi': 'Mechanical team',
  'Sayfa içi rota': 'Page route',
  'İrtifa': 'Altitude',
  'Kalkış': 'Takeoff',
  'Vizyon': 'Vision',
  'Başarılar': 'Achievements',
  'Geleceğin havacılık teknolojilerini geliştiriyoruz.': 'Building the aviation technologies of the future.',
  "Zenith ile TEKNOFEST 2026 Savaşan İHA Yarışması'nı birinci tamamladık.": 'With Zenith, we won first place at the TEKNOFEST 2026 Fighter UAV Competition.',
  'Kaydırarak keşfet': 'Scroll to explore',
  'İTÜ Gamma Takımı, 2019 yılında İstanbul Teknik Üniversitesi bünyesinde kurulmuş bir öğrenci proje takımıdır. Savaşan İHA ve Sürü İHA alanlarında yarışmaya hazır sistemler geliştirirken otonom uçuş, yapay zekâ ve çoklu araç koordinasyonu üzerine Ar-Ge çalışmaları yürütür.': 'İTÜ Gamma is a student project team founded in 2019 at Istanbul Technical University. While building competition-ready systems for fighter UAV and swarm UAV categories, we carry out R&D on autonomous flight, artificial intelligence and multi-vehicle coordination.',
  'Yarışmaları yalnızca bir sonuç olarak değil; ekip üyelerinin tasarım, üretim, test ve saha tecrübesi kazandığı bir basamak olarak görüyoruz.': 'We see competitions not just as results, but as a step where our members gain experience in design, manufacturing, testing and field work.',
  'Kuruluş': 'Founded',
  '2019, Ayazağa': '2019, Ayazağa',
  'Yarışma alanları': 'Competition categories',
  'Savaşan İHA, Sürü İHA': 'Fighter UAV, Swarm UAV',
  'Ekipler': 'Teams',
  'Odak': 'Focus',
  'Otonom uçuş, yapay zekâ, çoklu araç koordinasyonu': 'Autonomous flight, AI, multi-vehicle coordination',
  'Süreç': 'Process',
  'Tasarım, üretim, test, saha': 'Design, build, test, field',
  'Yazılım, Mekanik, Aviyonik, Kurumsal İletişim': 'Software, Mechanical, Avionics, Corporate Communications',
  'Uçuş kontrol': 'Flight control',
  'Karbon gövde': 'Carbon fuselage',
  'AR-GE yaklaşımımız': 'Our R&D approach',
  "İTÜ'de faaliyet gösteren takımımız, Teknik Üniversite kültürünün bir temsilcisi olarak yarışmacı ruhunu bir amaç olarak değil, takım üyelerinin kendi gelişimlerini sağlayabileceği AR-GE faaliyetleri için önemli bir araç ve pratik çalışma alanı olarak görmektedir.": 'As a representative of the Technical University culture at İTÜ, our team sees the competitive spirit not as a goal in itself, but as an important tool and a practical workspace for R&D through which our members can grow.',
  'Bu doğrultuda, Sürü İHA ve Savaşan İHA alanlarında edindiğimiz tecrübelerle yenilikçi çözümler geliştiriyor, bu deneyimi yeni projelere taşıyarak özgün sistemler geliştirmeyi hedefliyoruz.': 'With the experience we have gained in swarm UAV and fighter UAV, we develop innovative solutions and aim to carry this experience into new projects to build original systems.',
  "Zenith'in içinde": 'Inside Zenith',
  'Gövdeyi açınca her ekibin işi tek bir platformda buluşuyor.': 'Open the fuselage and every team’s work comes together in a single platform.',
  'Yazılım ekibi. Otonom uçuş, hedef tespiti ve takibi.': 'Software team. Autonomous flight, target detection and tracking.',
  'Yazılım ekibi. Görüntü işleme ve otonom kilitlenme.': 'Software team. Image processing and autonomous target lock.',
  'Aviyonik ekibi. Uçuş kontrol, güç dağıtımı ve telemetri.': 'Avionics team. Flight control, power distribution and telemetry.',
  'Mekanik ekibi. Tasarım, analiz ve üretim.': 'Mechanical team. Design, analysis and manufacturing.',
  'Misyon': 'Mission',
  'Gelecek': 'Future',
  'Vizyon ve misyon': 'Vision and mission',
  'Vizyonumuz': 'Our vision',
  'Sürdürülebilir bir eğitim, gelişim ve proje kültürü oluşturarak bizlerin, Teknik Üniversitemizin ve ülkemizin gelişimine maksimum fayda sağlamak ve üyelerimizin dünya çapında rekabet edebilen, sorumluluk alan mühendisler olarak yetişmesine katkı sağlamak.': 'To build a sustainable culture of learning, growth and projects that brings the greatest benefit to us, to our Technical University and to our country, and to help our members become responsible engineers who can compete worldwide.',
  'Misyonumuz': 'Our mission',
  'Otonom hava araçları için özgün sistemler geliştirmek; üretilen bilgiyi yeni ekip üyelerine aktararak üniversitemizin teknolojik ve bilimsel çalışmalarına değer katmak.': 'To develop original systems for autonomous aerial vehicles, and to add value to our university’s technological and scientific work by passing what we learn on to new team members.',
  "2020'deki ilk simülasyon yarışmasından 2026 birinciliğine.": 'From our first simulation competition in 2020 to first place in 2026.',
  'Sürü İHA Simülasyon Yarışması': 'Swarm UAV Simulation Competition',
  'Dördüncülük ödülü': 'Fourth place',
  'Sürü Robotlar Yarışması': 'Swarm Robots Competition',
  'Üçüncülük ödülü ve En İyi Sunum ödülü': 'Third place and Best Presentation award',
  'Karma Sürü Robotlar Yarışması': 'Mixed Swarm Robots Competition',
  'İkincilik ödülü': 'Second place',
  'Savaşan İHA Yarışması': 'Fighter UAV Competition',
  'Birincilik': 'First place',
  'Tüm dereceler TEKNOFEST yarışmalarında alındı.': 'All placements were earned at TEKNOFEST competitions.',
  'Projelerimiz': 'Our projects',
  'Zenith sabit kanat İHA platformu': 'Zenith fixed-wing UAV platform',
  'Savaşan İHA, 2026': 'Fighter UAV, 2026',
  'Takımımızın Savaşan İHA kategorisi için geliştirdiği güncel sabit kanat platformu.': 'Our current fixed-wing platform, built for the Fighter UAV category.',
  'TEKNOFEST 2026 Savaşan İHA Birinciliği': 'TEKNOFEST 2026 Fighter UAV, first place',
  'Projeyi incele': 'View project',
  'Birlikte uçan Sürü İHA platformları': 'Swarm UAV platforms flying together',
  'Sürü İHA Sistemleri': 'Swarm UAV Systems',
  'Çoklu İHA koordinasyonu, 2020–2026': 'Multi-UAV coordination, 2020–2026',
  'Merkezi olmayan sürü zekâsı algoritmalarıyla birlikte hareket eden çoklu İHA sistemleri.': 'Multi-UAV systems that move together using decentralized swarm intelligence algorithms.',
  '2024 - 2026 Sürü İHA Finalistliği': '2024 - 2026 Swarm UAV finalist',
  '2023 Sürü İHA İkinciliği': '2023 Swarm UAV, second place',
  '2022 Sürü Robotlar Üçüncülüğü ve En İyi Sunum': '2022 Swarm Robots, third place and Best Presentation',
  '2020 Sürü İHA Simülasyon Dördüncülüğü': '2020 Swarm UAV Simulation, fourth place',
  'Göktuğ-311 sabit kanat İHA platformu': 'Göktuğ-311 fixed-wing UAV platform',
  'Savaşan İHA, 2025': 'Fighter UAV, 2025',
  'Otonom uçuş ve gerçek zamanlı hedef takip çalışmalarımıza temel oluşturan önceki nesil platformumuz.': 'Our previous-generation platform, the foundation of our work on autonomous flight and real-time target tracking.',
  'TEKNOFEST 2025 Savaşan İHA Finalistliği': 'TEKNOFEST 2025 Fighter UAV finalist',
  'Takımımız': 'Our team',
  'Farklı mühendislik disiplinlerinden bir araya gelen Yazılım, Mekanik, Aviyonik ve Kurumsal İletişim ekiplerimiz.': 'Our Software, Mechanical, Avionics and Corporate Communications teams, bringing together different engineering disciplines.',
  'Tüm üyeleri gör': 'See all members',
  'İTÜ GAMMA takım üyeleri': 'İTÜ GAMMA team members',
  "İTÜ GAMMA'ya katıl": 'Join İTÜ GAMMA',
  'Otonom İHA projelerinde birlikte öğrenmek, üretmek ve sahada deneyim kazanmak için başvuru formunu doldurabilirsin.': 'Fill in the application form to learn, build and gain field experience with us on autonomous UAV projects.',
  'Başvuru formunu aç': 'Open the application form',

  // Başvuru
  'Başvuru | İTÜ GAMMA': 'Apply | İTÜ GAMMA',
  "İTÜ GAMMA'ya katıl: otonom İHA projelerinde birlikte öğrenmek, üretmek ve sahada deneyim kazanmak için başvur.": 'Join İTÜ GAMMA: apply to learn, build and gain field experience with us on autonomous UAV projects.',
  'İTÜ GAMMA’ya katıl': 'Join İTÜ GAMMA',
  'Otonom İHA projelerinde birlikte öğrenmek, üretmek ve sahada deneyim kazanmak için formu doldurabilirsin.': 'Fill in the form to learn, build and gain field experience with us on autonomous UAV projects.',
  'Yükleniyor…': 'Loading…',
  'İTÜ GAMMA başvuru formu': 'İTÜ GAMMA application form',
  'Form görünmüyorsa': 'If the form does not appear,',
  'Google Forms üzerinde açabilirsin': 'you can open it on Google Forms',
  'Hangi ekipte çalışabilirsin?': 'Which team could you join?',
  'Yazılım: Savaşan İHA, Sürü İHA ve FPV Drone İzleme': 'Software: Fighter UAV, Swarm UAV and FPV Drone Tracking',
  'Mekanik': 'Mechanical',
  'Aviyonik': 'Avionics',
  'Kurumsal İletişim': 'Corporate Communications',
  'Sorun olursa bize yaz:': 'Any problems? Write to us:',

  // Takım
  'Takımımız | İTÜ GAMMA': 'Our team | İTÜ GAMMA',
  "İTÜ GAMMA'nın Yazılım, Mekanik, Aviyonik ve Kurumsal İletişim ekipleri ve üyeleri.": 'The Software, Mechanical, Avionics and Corporate Communications teams of İTÜ GAMMA and their members.',
  'Farklı disiplinlerden gelen üyelerimizle geleceğin havacılık teknolojilerini birlikte geliştiriyoruz.': 'With members from many disciplines, we build the aviation technologies of the future together.',
  'Takım üyeleri yükleniyor…': 'Loading team members…',
  'Takım Kaptanı': 'Team Captain',
  'Yazılım Ekibi': 'Software Team',
  'Savaşan İHA, Sürü İHA ve FPV Drone İzleme alt ekipleri': 'Fighter UAV, Swarm UAV and FPV Drone Tracking sub-teams',
  'Savaşan İHA Ekip Lideri': 'Fighter UAV Team Lead',
  'Yazılım Ekibi Üyesi': 'Software Team Member',
  'Sürü İHA Ekip Lideri': 'Swarm UAV Team Lead',
  'FPV Drone İzleme': 'FPV Drone Tracking',
  'FPV Drone İzleme Ekip Lideri': 'FPV Drone Tracking Team Lead',
  'Mekanik Ekibi': 'Mechanical Team',
  'Gövde ve kanat tasarımı, analiz, üretim': 'Fuselage and wing design, analysis, manufacturing',
  'Mekanik Ekip Lideri': 'Mechanical Team Lead',
  'Mekanik Ekibi Üyesi': 'Mechanical Team Member',
  'Aviyonik Ekibi': 'Avionics Team',
  'Uçuş kontrol, güç sistemleri, haberleşme': 'Flight control, power systems, communications',
  'Aviyonik Ekip Lideri': 'Avionics Team Lead',
  'Aviyonik Ekibi Üyesi': 'Avionics Team Member',
  'Kurumsal İletişim Ekibi': 'Corporate Communications Team',
  'Sosyal medya, tanıtım ve kurumsal ilişkiler': 'Social media, outreach and corporate relations',
  'Kurumsal İletişim Ekibi Lideri': 'Corporate Communications Team Lead',
  'Sosyal Medya Alt Ekip Lideri / Güvenlik Pilotu': 'Social Media Sub-team Lead / Safety Pilot',
  'Kurumsal İletişim Ekibi Üyesi': 'Corporate Communications Team Member',
  'Kontrol ve Otomasyon Mühendisliği': 'Control and Automation Engineering',
  'Elektronik ve Haberleşme Mühendisliği': 'Electronics and Communication Engineering',
  'Gemi ve Deniz Teknolojisi Mühendisliği': 'Shipbuilding and Ocean Engineering',
  'Bilgisayar Mühendisliği': 'Computer Engineering',
  'Yapay Zeka ve Veri Mühendisliği': 'Artificial Intelligence and Data Engineering',
  'Matematik Mühendisliği': 'Mathematical Engineering',
  'Uzay Mühendisliği': 'Astronautical Engineering',
  'Makine Mühendisliği': 'Mechanical Engineering',
  'Uçak Mühendisliği': 'Aeronautical Engineering',
  'Elektrik Mühendisliği': 'Electrical Engineering',
  'Endüstri Mühendisliği': 'Industrial Engineering',
  'Endüstriyel Tasarım': 'Industrial Design',
  'Ekonomi': 'Economics',

  // Proje sayfaları
  'Projelere dön': 'Back to projects',
  'Savaşan İHA': 'Fighter UAV',
  'Sürü İHA': 'Swarm UAV',
  'Proje hakkında': 'About the project',
  'Proje özeti': 'Project summary',
  'Durum': 'Status',
  'Kategori': 'Category',
  'Sezon': 'Season',
  'Başarı': 'Achievement',
  'Diğer projelerimiz': 'Our other projects',
  'Sabit kanat platform': 'Fixed-wing platform',
  'Otonom uçuş': 'Autonomous flight',
  'Sistem entegrasyonu': 'System integration',
  'Saha testleri': 'Field testing',
  'Görüntü işleme': 'Image processing',
  'GÖKTUĞ-311 | İTÜ GAMMA': 'GÖKTUĞ-311 | İTÜ GAMMA',
  "Göktuğ-311: İTÜ GAMMA'nın TEKNOFEST 2025 Savaşan İHA finalisti önceki nesil sabit kanat platformu.": 'Göktuğ-311: İTÜ GAMMA’s previous-generation fixed-wing platform, finalist at TEKNOFEST 2025 Fighter UAV.',
  '2025 sezonu': '2025 season',
  'TEKNOFEST finalisti': 'TEKNOFEST finalist',
  'Otonom uçuş ve gerçek zamanlı hedef takip çalışmalarımıza temel oluşturan önceki nesil sabit kanat platformumuz.': 'Our previous-generation fixed-wing platform, the foundation of our work on autonomous flight and real-time target tracking.',
  "Göktuğ-311, İTÜ GAMMA'nın 2025 Savaşan İHA sezonu için geliştirdiği sabit kanat platformudur. Tasarım, üretim, aviyonik entegrasyon ve yazılım çalışmalarının aynı hava aracı üzerinde bir araya getirildiği önemli bir geliştirme aşamasını temsil eder.": 'Göktuğ-311 is the fixed-wing platform İTÜ GAMMA built for the 2025 Fighter UAV season. It marks an important stage of development in which design, manufacturing, avionics integration and software came together on a single aircraft.',
  'Platform üzerinde kazanılan otonom uçuş, gerçek zamanlı hedef takip ve saha entegrasyonu tecrübesi daha sonra Zenith projesinin geliştirilmesine temel oluşturmuştur.': 'The experience gained on this platform in autonomous flight, real-time target tracking and field integration later became the foundation for the Zenith project.',
  'İnaktif (2024-2025 Sezonu)': 'Inactive (2024-2025 season)',
  'TEKNOFEST 2025 Finalistliği': 'TEKNOFEST 2025 finalist',
  'Göktuğ-311 arşivi': 'Göktuğ-311 archive',
  'Platformun yarışma, test ve hazırlık sürecinden seçilen kareler.': 'Selected shots from the platform’s competition, testing and preparation.',
  'Göktuğ-311 yarışma ve test süreci': 'Göktuğ-311 competition and testing',
  'Sürü İHA Sistemi | İTÜ GAMMA': 'Swarm UAV System | İTÜ GAMMA',
  'İTÜ GAMMA Sürü İHA: merkezi olmayan sürü zekâsıyla birlikte hareket eden çoklu İHA sistemleri.': 'İTÜ GAMMA Swarm UAV: multi-UAV systems that move together using decentralized swarm intelligence.',
  'Sürü İHA Sistemi': 'Swarm UAV System',
  'Çoklu İHA koordinasyonu': 'Multi-UAV coordination',
  'Merkezi olmayan sürü zekâsı yaklaşımıyla birlikte hareket eden çoklu İHA sistemleri geliştiriyoruz.': 'We build multi-UAV systems that move together using a decentralized swarm intelligence approach.',
  'Sürü İHA çalışmaları, birden fazla hava aracının ortak bir görevi koordineli biçimde yerine getirmesine odaklanır. Takımımız bu alanda simülasyon, küçük ölçekli hava araçları ve saha testlerini bir arada yürütmektedir.': 'Swarm UAV work focuses on several aircraft carrying out a shared mission in coordination. In this field our team combines simulation, small-scale aircraft and field testing.',
  "2019'dan bu yana oluşan deneyim; merkezi olmayan karar verme, araçlar arası koordinasyon ve görev paylaşımı başlıklarında yeni sistemler geliştirmek için kullanılmaktadır.": 'The experience built up since 2019 is used to develop new systems for decentralized decision-making, inter-vehicle coordination and task sharing.',
  'Dağıtık koordinasyon': 'Distributed coordination',
  'Araçlar arası iletişim': 'Inter-vehicle communication',
  'Görev planlama ve paylaşımı': 'Mission planning and sharing',
  'Simülasyon ve saha testi': 'Simulation and field testing',
  'Sürü İHA Finalistliği': 'Swarm UAV finalist',
  'Sürü İHA İkinciliği': 'Swarm UAV, second place',
  'Sürü Robotlar Üçüncülüğü ve En İyi Sunum': 'Swarm Robots, third place and Best Presentation',
  'Sürü İHA Simülasyon Dördüncülüğü': 'Swarm UAV Simulation, fourth place',
  'Geliştirme süreci': 'Development process',
  'Sürü platformları, saha testleri ve ekip çalışmasından seçilen kareler.': 'Selected shots of swarm platforms, field tests and teamwork.',
  'Sürü İHA saha testi': 'Swarm UAV field test',
  'Sürü İHA ekip çalışması': 'Swarm UAV teamwork',
  'Sürü İHA platformları ve saha testleri': 'Swarm UAV platforms and field tests',
  'ZENITH | İTÜ GAMMA': 'ZENITH | İTÜ GAMMA',
  "Zenith: İTÜ GAMMA'nın TEKNOFEST 2026 Savaşan İHA Yarışması birincisi sabit kanat platformu.": 'Zenith: İTÜ GAMMA’s fixed-wing platform that won the TEKNOFEST 2026 Fighter UAV Competition.',
  '2026 sezonu': '2026 season',
  'TEKNOFEST birincisi': 'TEKNOFEST winner',
  'Otonom uçuş, görüntü işleme ve uçuş kontrol çalışmalarımızı aynı sabit kanat platformunda buluşturan güncel Savaşan İHA projemiz.': 'Our current Fighter UAV project, bringing our autonomous flight, image processing and flight control work together on one fixed-wing platform.',
  "Zenith, İTÜ GAMMA'nın Göktuğ-311 ile edindiği saha ve entegrasyon tecrübesini ileri taşıyan güncel sabit kanat platformudur. Proje; mekanik, aviyonik ve yazılım ekiplerinin ortak geliştirme ve test süreciyle ilerlemektedir.": 'Zenith is İTÜ GAMMA’s current fixed-wing platform, building on the field and integration experience gained with Göktuğ-311. The project moves forward through joint development and testing by the mechanical, avionics and software teams.',
  "Savaşan İHA görevleri doğrultusunda otonom uçuş, gerçek zamanlı hedef takibi, görüntü işleme ve uçuş kontrolü çalışmalarına odaklanır. Zenith ile takımımız TEKNOFEST 2026 Savaşan İHA Yarışması'nı birinci tamamlamıştır.": 'Built for fighter UAV missions, it focuses on autonomous flight, real-time target tracking, image processing and flight control. With Zenith, our team won first place at the TEKNOFEST 2026 Fighter UAV Competition.',
  'Otonom hedef tespiti ve takibi': 'Autonomous target detection and tracking',
  'Otonom kamikaze': 'Autonomous kamikaze',
  'Güncel platform': 'Current platform',
  'TEKNOFEST 2026 Birinciliği': 'TEKNOFEST 2026, first place',
  'Yarışma yolculuğu': 'Competition journey',
  "Zenith'in yarışma öncesi hazırlığından ve yarışma sonrasındaki takım sevincinden anlar.": 'Moments from Zenith’s pre-competition preparation and the team’s celebration afterwards.',
  'Yarışma öncesi videosunu oynat': 'Play the pre-competition video',
  'YouTube Shorts, yarışma öncesi': 'YouTube Shorts, before the competition',
  'Hazırlık ve kabiliyetler': 'Preparation and capabilities',
  'Platformun yarışma öncesindeki saha hazırlığını ve yeteneklerini gösteren kısa video.': 'A short video showing the platform’s field preparation and capabilities before the competition.',
  "YouTube'da izle": 'Watch on YouTube',
  'Şampiyonluk videosunu oynat': 'Play the championship video',
  'YouTube Shorts, yarışma sonrası': 'YouTube Shorts, after the competition',
  'Şampiyonluk': 'Championship',
  'Yarışma sonrasında takımın sevincini ve birlikte başarmasını yansıtan video.': 'A video capturing the team’s joy and shared success after the competition.',
  'Videoları izlemek için': 'To watch the videos, you can open',
  'İTÜ GAMMA YouTube Shorts sayfasını': 'the İTÜ GAMMA YouTube Shorts page',
  'açabilirsiniz.': '.',
  'Sahadan ve atölyeden': 'From the field and the workshop',
  "Zenith'in geliştirme, entegrasyon ve uçuş testlerinden seçilen kareler.": 'Selected shots from Zenith’s development, integration and flight tests.',
  'Zenith ile sahadan bir kare': 'A shot from the field with Zenith',
  'Zenith geliştirme ve test süreci': 'Zenith development and testing',
};

export const t = (s) => (lang === 'en' ? EN[s] ?? s : s);

const ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];

function swap(s) {
  const key = s.replace(/\s+/g, ' ').trim();
  if (!key || !(key in EN)) return null;
  const lead = s.match(/^\s*/)[0];
  const tail = s.match(/\s*$/)[0];
  return lead + EN[key] + tail;
}

/** Verilen kök altındaki metni ve öznitelikleri çevirir (EN değilse hiçbir şey yapmaz). */
export function applyI18n(root = document.body) {
  if (lang !== 'en' || !root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest('script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((n) => { const v = swap(n.nodeValue); if (v != null) n.nodeValue = v; });
  root.querySelectorAll?.('[alt], [aria-label], [title], [placeholder]').forEach((el) => {
    ATTRS.forEach((a) => {
      const v = el.getAttribute(a);
      if (!v) return;
      if (v.startsWith('Fotoğrafı büyüt: ')) { el.setAttribute(a, `${EN['Fotoğrafı büyüt:']} ${t(v.slice(17))}`); return; }
      const s = swap(v);
      if (s != null) el.setAttribute(a, s);
    });
  });
}

/** Sayfa düzeyi: <html lang>, başlık, açıklama ve TR/EN düğmesi. */
export function initI18n() {
  document.documentElement.lang = lang;
  if (lang === 'en') {
    document.title = t(document.title);
    document.querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"]')
      .forEach((m) => m.setAttribute('content', t(m.getAttribute('content'))));
    applyI18n(document.body);
  }
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    const on = btn.dataset.lang === lang;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.addEventListener('click', () => {
      if (on) return;
      localStorage.setItem('lang', btn.dataset.lang);
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      location.replace(url.toString());
    });
  });
}
