const whatsappNumber = '201099965978';
const whatsappMessage =
  'Hello, I would like to ask about booking an appointment at Harmony Dental Clinics.';

export const clinicServices = {
  orthodontics: 'Orthodontics',
  implants: 'Dental Implants',
  veneers: 'Veneers & Hollywood Smile',
  restorations: 'Fixed Restorations',
  rootCanal: 'Root Canal Treatment',
  fillings: 'Dental Fillings',
  cleaning: 'Scaling & Cleaning',
  whitening: 'Laser Teeth Whitening',
  consultation: 'General Dental Consultation',
} as const;

export const clinicBranches = [
  {
    id: 'abbassia',
    name: 'Abbassia Clinic',
    nameAr: 'العباسية',
    googleMapsUrl: 'https://maps.app.goo.gl/vBBLxoXiyQMUjmdA7',
  },
  {
    id: 'mohandessin',
    name: 'Mohandessin Clinic',
    nameAr: 'المهندسين',
    googleMapsUrl: 'https://maps.app.goo.gl/8HNagB7upE3GjhaTA',
  },
  {
    id: 'hadayek-al-ahram',
    name: 'Hadayek Al-Ahram Clinic',
    nameAr: 'حدائق الأهرام',
    googleMapsUrl: 'https://www.google.com/maps?cid=14422403205128871603',
  },
  {
    id: 'tanta',
    name: 'Tanta Clinic',
    nameAr: 'طنطا',
    googleMapsUrl:
      'https://www.google.com/maps/place/%D9%85%D8%B3%D8%AA%D8%B4%D9%81%D9%89+%D8%A7%D9%84%D9%81%D9%8A%D8%B1%D9%88%D8%B2+-+Alfayroz+Hospital,+%D8%B4%D8%A7%D8%B1%D8%B9+%D8%A7%D9%84%D9%86%D8%AD%D8%A7%D8%B3%D8%8C+Tanta+Qism+2,+Tanta,+Gharbia+Governorate+6623228%E2%80%AD/data=!4m2!3m1!1s0x14f7c997dae36077:0xc9ce6df07418ecd1!18m1!1e1?entry=gps&coh=192189&g_ep=CAESBzI2LjMzLjIYACCIJyqpASw5NDI2NzcyNyw5NDI5MjE5NSw5NDI5OTUzMiwxMDA3OTY0OTgsMTAwNzk3NzYxLDEwMDc5NjUzNSw5NDI4MDU3Niw5NDIwNzM5NCw5NDIwNzUwNiw5NDIwODUwNiw5NDIxODY1Myw5NDIyOTgzOSw5NDI3NTE2OCw5NDI3OTYxOSwxMDA4MTU2NDAsMTAwODIwMjM3LDEwMDgyMjQ4OSwxMDA4Mjc5NzVCAkVH&skid=04bcbb61-63aa-4e3f-b6fd-4d9cf59a1e06',
  },
  {
    id: 'menouf',
    name: 'Menouf Clinic',
    nameAr: 'منوف',
    googleMapsUrl: 'https://maps.app.goo.gl/vCUeefgk28z9EZh39',
  },
] as const;

export const clinicConfig = {
  name: 'Harmony Dental Clinics',
  doctor: 'Dr. Hesham Khatab',
  qualifications: [
    'Bachelor of Dental Surgery — Tanta University',
    'British Fellowship in Orthodontics',
  ],
  logoPath: '/logo.png',
  heroImagePath: '/profile.png',
  doctorImagePath: '/profile2.png',
  phones: [
    { display: '01099965978', href: 'tel:01099965978' },
    { display: '01119343221', href: 'tel:01119343221' },
  ],
  whatsapp: whatsappNumber,
  whatsappDisplay: '01099965978',
  address:
    'شارع الأمين، ميدان شرف، فوق صيدلية د. ياسر عبد السلام، بجوار مركز النخبة، ٧، شبين الكوم، محافظة المنوفية',
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=30.559345,31.0094993&z=18&output=embed',
  googleMapsDirectionsUrl: 'https://maps.app.goo.gl/6ozp3AVmxLqS5W728',
  // Add only verified public opening hours. The location section hides this field while it is null.
  workingHours: null as readonly { days: string; hours: string }[] | null,
  booking: {
    services: Object.values(clinicServices),
    // JavaScript weekday numbers: 0 = Sunday through 6 = Saturday.
    closedWeekdays: [] as readonly number[],
    holidays: [] as readonly string[],
  },
  socialLinks: [
    {
      label: 'Facebook',
      icon: 'facebook',
      url: 'https://www.facebook.com/profile.php?id=61560038301091&rdid=a9To8Jf7TdzYSc0o&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F18mntiV6vQ%2F#',
      external: true,
    },
    {
      label: 'Instagram',
      icon: 'instagram',
      url: 'https://www.instagram.com/hesham_khaled_khattab?igsi=YzFkMXZ3bDFuMjZq',
      external: true,
    },
    {
      label: 'Gmail',
      icon: 'email',
      url: 'mailto:hesham77khattab@gmail.com',
      external: false,
    },
  ] as const,
  links: {
    whatsapp: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`,
    booking: '#booking',
  },
} as const;
