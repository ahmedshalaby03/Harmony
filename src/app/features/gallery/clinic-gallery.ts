import { Component, signal } from '@angular/core';
import { clinicImages } from '../../core/config/home-content.config';
import { MediaLightbox } from '../../shared/components/media-lightbox/media-lightbox';
import { SectionHeader } from '../../shared/ui/section-header/section-header';

@Component({
  selector: 'app-clinic-gallery',
  imports: [SectionHeader, MediaLightbox],
  templateUrl: './clinic-gallery.html',
  styleUrl: './clinic-gallery.scss',
})
export class ClinicGallery {
  protected readonly images = clinicImages;
  protected readonly activeIndex = signal<number | null>(null);
  protected open(index: number): void { this.activeIndex.set(index); }
  protected close(): void { this.activeIndex.set(null); }
  protected move(direction: number): void {
    const current = this.activeIndex();
    if (current !== null) this.activeIndex.set((current + direction + this.images.length) % this.images.length);
  }
}
