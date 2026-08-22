import { Component } from '@angular/core';
import { clinicConfig } from '../../../../core/config/clinic.config';

@Component({
  selector: 'app-hero-section',
  templateUrl: './hero-section.html',
  styleUrl: './hero-section.scss',
})
export class HeroSection {
  protected readonly clinic = clinicConfig;
  protected readonly trustItems = [
    'British Fellowship in Orthodontics',
    'Modern Dental Technology',
    'Continuous Patient Follow-up',
  ] as const;
}
