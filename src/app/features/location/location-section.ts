import { Component, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { clinicConfig } from '../../core/config/clinic.config';
import { SectionHeader } from '../../shared/ui/section-header/section-header';

@Component({
  selector: 'app-location-section',
  imports: [SectionHeader],
  templateUrl: './location-section.html',
  styleUrl: './location-section.scss',
})
export class LocationSection {
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly clinic = clinicConfig;
  protected readonly mapUrl: SafeResourceUrl | null = clinicConfig.googleMapsEmbedUrl
    ? this.sanitizer.bypassSecurityTrustResourceUrl(clinicConfig.googleMapsEmbedUrl)
    : null;
}
