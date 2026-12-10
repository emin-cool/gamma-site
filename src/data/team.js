// gamma.itu.edu.tr/takim.html'den aktarılan üye listesi.
const li = (u) => ({ type: 'linkedin', url: u });
const gh = (u) => ({ type: 'github', url: u });

export const captain = {
  name: 'Said Abdurrahman Güney', role: 'Takım Kaptanı', dept: 'Kontrol ve Otomasyon Mühendisliği',
  photo: 'said_guney.webp', links: [li('https://www.linkedin.com/in/said-g%C3%BCney-8893a1212/')],
};

export const squads = [
  {
    id: 'yazilim', name: 'Yazılım Ekibi', focus: 'Savaşan İHA, Sürü İHA ve FPV Drone İzleme alt ekipleri',
    groups: [
      {
        name: 'Savaşan İHA', members: [
          { name: 'Hasan Pul', role: 'Savaşan İHA Ekip Lideri', dept: 'Kontrol ve Otomasyon Mühendisliği', photo: 'hasan_pul.webp', lead: true, links: [li('https://www.linkedin.com/in/hasanpul/'), gh('https://github.com/hpul04')] },
          { name: 'Zeynep Azra Doğan', role: 'Yazılım Ekibi Üyesi', dept: 'Elektronik ve Haberleşme Mühendisliği', photo: 'zeynep_azra.jpg', links: [li('https://www.linkedin.com/in/zeynep-azra-do%C4%9Fan-b84617257/'), gh('https://github.com/zazradogan')] },
          { name: 'Ali Emir Avcı', role: 'Yazılım Ekibi Üyesi', dept: 'Gemi ve Deniz Teknolojisi Mühendisliği', photo: 'ali_emir_avci.webp', links: [li('https://www.linkedin.com/in/ali-emir-avc%C4%B1-469ba7195/'), gh('https://github.com/Burwor')] },
          { name: 'Ahmet Bilal Bayrak', role: 'Yazılım Ekibi Üyesi', dept: 'Kontrol ve Otomasyon Mühendisliği', photo: 'ahmet_bilal.webp', links: [li('https://www.linkedin.com/in/ahmet-bilal-bayrak-9289a730b'), gh('https://github.com/ahmetbill')] },
          { name: 'Abdullah Akcan', role: 'Yazılım Ekibi Üyesi', dept: 'Bilgisayar Mühendisliği', photo: 'abdullah_akcan.webp', links: [li('https://www.linkedin.com/in/abdullah-akcan/'), gh('https://github.com/itu-itis23-akcana22')] },
          { name: 'Nazrin Abdinli', role: 'Yazılım Ekibi Üyesi', dept: 'Yapay Zeka ve Veri Mühendisliği', photo: 'nazrin.webp', links: [li('https://www.linkedin.com/in/nazrinabdinli'), gh('https://github.com/abdinlin22')] },
        ],
      },
      {
        name: 'Sürü İHA', members: [
          { name: 'Beyza Arısan', role: 'Sürü İHA Ekip Lideri', dept: 'Bilgisayar Mühendisliği', photo: 'beyza_arisan.webp', lead: true, links: [li('https://www.linkedin.com/in/beyza-ar%C4%B1san')] },
        ],
      },
      {
        name: 'FPV Drone İzleme', members: [
          { name: 'Abdullah Khanji', role: 'FPV Drone İzleme Ekip Lideri', dept: 'Yapay Zeka ve Veri Mühendisliği', photo: 'abdullah_khanji.jpeg', lead: true, links: [li('https://www.linkedin.com/in/abdullah-khanji/'), gh('https://github.com/Abdullahkhanji')] },
          { name: 'Selim İmrak', role: 'Yazılım Ekibi Üyesi', dept: 'Matematik Mühendisliği', photo: 'selim_imrak.jpeg', links: [li('https://www.linkedin.com/in/selim-imrak-3796ba181/'), gh('https://github.com/Selim-imrak')] },
        ],
      },
    ],
  },
  {
    id: 'mekanik', name: 'Mekanik Ekibi', focus: 'Gövde ve kanat tasarımı, analiz, üretim',
    groups: [{
      members: [
        { name: 'Ali Berat Kekeç', role: 'Mekanik Ekip Lideri', dept: 'Uzay Mühendisliği', photo: 'aliberat_kekec.webp', lead: true, links: [] },
        { name: 'Abdullah Çelebi', role: 'Mekanik Ekibi Üyesi', dept: 'Makine Mühendisliği', photo: 'abdullah_celebi.webp', links: [li('https://www.linkedin.com/in/abdullah-%C3%A7elebi-a191a0203/')] },
        { name: 'Ecren Çepni', role: 'Mekanik Ekibi Üyesi', dept: 'Uçak Mühendisliği', photo: 'ecren_cepni.webp', links: [li('https://www.linkedin.com/in/ecren-%C3%A7epni-698816296')] },
        { name: 'Muhammed Bedreddin Avfizade', role: 'Mekanik Ekibi Üyesi', dept: 'Uçak Mühendisliği', photo: 'bedreddin_avfizade.webp', links: [] },
        { name: 'Rumeysa Nur Yakut', role: 'Mekanik Ekibi Üyesi', dept: 'Uçak Mühendisliği', photo: null, links: [] },
      ],
    }],
  },
  {
    id: 'aviyonik', name: 'Aviyonik Ekibi', focus: 'Uçuş kontrol, güç sistemleri, haberleşme',
    groups: [{
      members: [
        { name: 'Ertuğrul Erdem', role: 'Aviyonik Ekip Lideri', dept: 'Elektrik Mühendisliği', photo: 'ertugrul_erdem.webp', lead: true, links: [li('https://www.linkedin.com/in/ertugrulerdem')] },
        { name: 'Said Abdurrahman Güney', role: 'Aviyonik Ekibi Üyesi', dept: 'Kontrol ve Otomasyon Mühendisliği', photo: 'said_guney.webp', links: [li('https://www.linkedin.com/in/said-g%C3%BCney-8893a1212/')] },
        { name: 'Halim Yiğithan Sönmez', role: 'Aviyonik Ekibi Üyesi', dept: 'Elektronik ve Haberleşme Mühendisliği', photo: 'halim_sonmez.webp', links: [li('https://www.linkedin.com/in/halim-yi%C4%9Fithan-s%C3%B6nmez-bb6078335'), gh('https://github.com/Hysonmez')] },
        { name: 'Ahmet Arda Yılmaztürk', role: 'Aviyonik Ekibi Üyesi', dept: 'Kontrol ve Otomasyon Mühendisliği', photo: 'ahmet_arda_yilmazturk.webp', links: [li('https://www.linkedin.com/in/ahmet-arda-y%C4%B1lmazt%C3%BCrk/')] },
      ],
    }],
  },
  {
    id: 'iletisim', name: 'Kurumsal İletişim Ekibi', focus: 'Sosyal medya, tanıtım ve kurumsal ilişkiler',
    groups: [{
      members: [
        { name: 'Mehmet Selim Birben', role: 'Kurumsal İletişim Ekibi Lideri', dept: 'Ekonomi', photo: 'selim_birben.jpeg', lead: true, links: [li('https://www.linkedin.com/in/selimbirben/')] },
        { name: 'Yasin Yön', role: 'Sosyal Medya Alt Ekip Lideri / Güvenlik Pilotu', dept: 'Elektronik ve Haberleşme Mühendisliği', photo: 'yasin_yon.webp', lead: true, links: [li('https://www.linkedin.com/in/yasin-yon')] },
        { name: 'Nurefşan Tokan', role: 'Kurumsal İletişim Ekibi Üyesi', dept: 'Endüstri Mühendisliği', photo: 'nurefsan_tokan.jpeg', links: [li('https://www.linkedin.com/in/nurefsantokan/')] },
        { name: 'Aslı Naz Yılmaz', role: 'Kurumsal İletişim Ekibi Üyesi', dept: 'Endüstriyel Tasarım', photo: 'asli_naz.webp', links: [li('https://www.linkedin.com/in/asl%C4%B1-naz-y%C4%B1lmaz-aa6773311')] },
      ],
    }],
  },
];

export const photo = (m) => (m.photo ? `/img/members/${m.photo}` : '/img/dummy-profile-pic.webp');
export const allMembers = (s) => s.groups.flatMap((g) => g.members);
