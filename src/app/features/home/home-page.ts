import { Component } from '@angular/core';
import { clinicConfig } from '../../core/config/clinic.config';
import { dentalServices, whyHarmonyItems } from '../../core/config/home-content.config';
import { FaqSection } from '../faq/faq-section';
import { CaseGallery } from '../gallery/case-gallery';
import { ClinicGallery } from '../gallery/clinic-gallery';
import { ReviewsCarousel } from '../reviews/reviews-carousel';
import { LocationSection } from '../location/location-section';
import { BookingSection } from '../booking/booking-section';
import { VideosSection } from '../videos/videos-section';
import { SiteFooter } from '../../shared/components/site-footer/site-footer';
import { SectionHeader } from '../../shared/ui/section-header/section-header';
import { HeroSection } from './components/hero-section/hero-section';
import { ClinicsSection } from '../clinics/clinics-section';

@Component({
  selector: 'app-home-page',
  imports: [HeroSection, SectionHeader, CaseGallery, VideosSection, ClinicGallery, ReviewsCarousel, BookingSection, FaqSection, ClinicsSection, LocationSection, SiteFooter],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  protected readonly clinic = clinicConfig;
  protected readonly services = dentalServices;
  protected readonly whyHarmony = whyHarmonyItems;
}
