import { MediaItem } from '../models/media-item';
import { clinicServices } from './clinic.config';

export interface DentalService {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  readonly highlight?: string;
  readonly details?: readonly string[];
  readonly note?: string;
  readonly cta?: string;
  readonly featured?: boolean;
}

export const dentalServices: readonly DentalService[] = [
  {
    id: 'orthodontics', icon: 'braces', title: clinicServices.orthodontics,
    description: 'Personalized orthodontic care focused on alignment, function and a confident smile, with regular reviews throughout treatment.',
    highlight: 'Both arches — 15,000 EGP',
    details: ['4,500 EGP down payment', '700 EGP monthly for 15 months'],
    note: 'Includes continuous follow-up, orthodontic wax and an orthodontic toothbrush.',
    cta: 'Book Orthodontic Consultation', featured: true,
  },
  {
    id: 'restorations', icon: 'crown', title: clinicServices.restorations,
    description: 'Carefully planned fixed restorations designed around the needs, bite and appearance of each individual case.',
    details: ['Zirconia', 'Porcelain', 'E-max'],
    note: 'Material selection follows clinical assessment and a discussion of the suitable options.',
  },
  {
    id: 'veneers', icon: 'sparkle', title: clinicServices.veneers,
    description: 'Cosmetic smile planning with E-max translucent veneers available in natural tooth shades for suitable cases.',
    cta: 'Cosmetic Consultation',
  },
  {
    id: 'implants', icon: 'implant', title: clinicServices.implants,
    description: 'Dental implant treatment is performed with implant specialists using German, Italian and Korean implant systems.',
    details: ['German systems', 'Italian systems', 'Korean systems'],
    note: 'Clinical examination and diagnostic imaging are required before selecting a treatment plan.',
    cta: 'Implant Consultation',
  },
  {
    id: 'root-canal', icon: 'root', title: clinicServices.rootCanal,
    description: 'Endodontic care for suitable cases using digital X-ray, a digital dental sensor and a rotary endodontic system.',
    note: 'Treatment may be completed in one session where clinically appropriate.',
  },
  {
    id: 'fillings', icon: 'filling', title: clinicServices.fillings,
    description: 'Modern aesthetic restorative treatment planned to restore tooth structure while respecting natural form and shade.',
  },
  {
    id: 'cleaning', icon: 'clean', title: clinicServices.cleaning,
    description: 'Professional plaque and calculus removal supported by practical guidance for maintaining daily oral hygiene.',
  },
  {
    id: 'whitening', icon: 'whitening', title: clinicServices.whitening,
    description: 'Professional laser teeth whitening is available following an assessment of your teeth and oral health.',
    cta: 'Book Whitening',
  },
];

export const whyHarmonyItems = [
  ['British Fellowship', 'Orthodontic care informed by Dr. Hesham Khatab’s British Fellowship in Orthodontics.'],
  ['Continuous Follow-up', 'Ongoing patient reviews throughout the treatment journey.'],
  ['Modern Techniques', 'Digital tools and modern dental techniques used where clinically appropriate.'],
  ['Restorative Options', 'Zirconia, porcelain and E-max options selected according to each case.'],
  ['Implant Options', 'German, Italian and Korean implant systems with implant specialists.'],
  ['Flexible Payment', 'A clear orthodontic payment plan for treatment of both arches.'],
] as const;

export const frequentlyAskedQuestions = [
  { question: 'How much does orthodontic treatment cost?', answer: 'The current orthodontic offer is 15,000 EGP for treatment of both arches. A consultation is still required to assess your case and confirm the appropriate plan.' },
  { question: 'What is the orthodontic payment plan?', answer: 'The plan includes a 4,500 EGP down payment followed by monthly installments of 700 EGP over 15 months.' },
  { question: 'How long does orthodontic treatment usually take?', answer: 'Treatment duration varies with alignment, bite and individual response. The 15-month period describes the current installment plan, not a guaranteed clinical treatment duration.' },
  { question: 'Does orthodontic treatment hurt?', answer: 'Some temporary pressure or tenderness can occur after fitting or adjustment. Your dentist can explain what to expect and how to manage discomfort safely.' },
  { question: 'Do I need an X-ray before dental implants?', answer: 'Diagnostic imaging and a clinical examination are required before an implant treatment plan can be selected.' },
  { question: 'What types of dental implants are available?', answer: 'German, Italian and Korean implant systems are available. The suitable system is chosen with an implant specialist after clinical assessment and imaging.' },
  { question: 'Can root canal treatment be completed in one session?', answer: 'It may be completed in one session where clinically appropriate, but some cases require more than one visit depending on their condition.' },
  { question: 'What is the difference between Zirconia and E-max?', answer: 'They are different restorative materials with different clinical and aesthetic characteristics. The suitable option depends on tooth position, bite, remaining tooth structure and the treatment goal.' },
  { question: 'How does laser teeth whitening work?', answer: 'Professional whitening uses a whitening material under clinical supervision, with a light-based system used according to the selected protocol. Suitability and expected results vary between patients.' },
  { question: 'How can I request an appointment?', answer: 'Complete the appointment request form with your preferred day, or contact Harmony Dental Clinics by phone or WhatsApp. Reception will contact you to arrange the exact time.' },
] as const;

export const caseImages: readonly MediaItem[] = [
  { src: '/beforeandafter/1.png', alt: 'Selected dental treatment case 1 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/2.png', alt: 'Selected dental treatment case 2 at Harmony Dental Clinics', width: 1122, height: 1402 },
  { src: '/beforeandafter/3.png', alt: 'Selected dental treatment case 3 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/4.png', alt: 'Selected dental treatment case 4 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/5.png', alt: 'Selected dental treatment case 5 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/6.png', alt: 'Selected dental treatment case 6 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/7.png', alt: 'Selected dental treatment case 7 at Harmony Dental Clinics', width: 1122, height: 1402 },
  { src: '/beforeandafter/8.png', alt: 'Selected dental treatment case 8 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/9.png', alt: 'Selected dental treatment case 9 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/10.png', alt: 'Selected dental treatment case 10 at Harmony Dental Clinics', width: 1534, height: 1025 },
  { src: '/beforeandafter/11.png', alt: 'Selected dental treatment case 11 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/12.png', alt: 'Selected dental treatment case 12 at Harmony Dental Clinics', width: 1071, height: 1469 },
  { src: '/beforeandafter/13.png', alt: 'Selected dental treatment case 13 at Harmony Dental Clinics', width: 1477, height: 1065 },
  { src: '/beforeandafter/14.png', alt: 'Selected dental treatment case 14 at Harmony Dental Clinics', width: 1254, height: 1254 },
  { src: '/beforeandafter/15.png', alt: 'Selected dental treatment case 15 at Harmony Dental Clinics', width: 1283, height: 1226 },
  { src: '/beforeandafter/16.png', alt: 'Selected dental treatment case 16 at Harmony Dental Clinics', width: 1152, height: 1366 },
];

export const reviewImages: readonly MediaItem[] = [
  { src: '/reviews/Screenshot_1.png', alt: 'Patient review screenshot 1 for Harmony Dental Clinics', width: 588, height: 304 },
  { src: '/reviews/Screenshot_2.png', alt: 'Patient review screenshot 2 for Harmony Dental Clinics', width: 570, height: 250 },
  { src: '/reviews/Screenshot_3.png', alt: 'Patient review screenshot 3 for Harmony Dental Clinics', width: 570, height: 250 },
  { src: '/reviews/Screenshot_4.png', alt: 'Patient review screenshot 4 for Harmony Dental Clinics', width: 570, height: 250 },
  { src: '/reviews/Screenshot_5.png', alt: 'Patient review screenshot 5 for Harmony Dental Clinics', width: 570, height: 250 },
  { src: '/reviews/Screenshot_6.png', alt: 'Patient review screenshot 6 for Harmony Dental Clinics', width: 570, height: 250 },
  { src: '/reviews/Screenshot_7.png', alt: 'Patient review screenshot 7 for Harmony Dental Clinics', width: 570, height: 250 },
  { src: '/reviews/Screenshot_8.png', alt: 'Patient review screenshot 8 for Harmony Dental Clinics', width: 570, height: 250 },
  { src: '/reviews/Screenshot_9.png', alt: 'Patient review screenshot 9 for Harmony Dental Clinics', width: 570, height: 250 },
  { src: '/reviews/Screenshot_10.png', alt: 'Patient review screenshot 10 for Harmony Dental Clinics', width: 570, height: 224 },
];

// Populate only when verified real media is added to /public/videos and /public/clinic.
export const clinicImages: readonly MediaItem[] = [];
export const clinicVideos: readonly { src: string; type: 'video/mp4' | 'video/webm'; poster?: string }[] = [];
