import { Component, signal } from '@angular/core';
import { caseImages } from '../../core/config/home-content.config';
import { MediaLightbox } from '../../shared/components/media-lightbox/media-lightbox';
import { SectionHeader } from '../../shared/ui/section-header/section-header';

@Component({
  selector: 'app-case-gallery',
  imports: [SectionHeader, MediaLightbox],
  templateUrl: './case-gallery.html',
  styleUrl: './case-gallery.scss',
})
export class CaseGallery {
  protected readonly images = caseImages;
  protected readonly activeIndex = signal<number | null>(null);

  protected open(index: number): void { this.activeIndex.set(index); }
  protected close(): void { this.activeIndex.set(null); }
  protected move(direction: number): void {
    const current = this.activeIndex();
    if (current === null) return;
    this.activeIndex.set((current + direction + this.images.length) % this.images.length);
  }
}
