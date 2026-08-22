import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { reviewImages } from '../../core/config/home-content.config';
import { MediaLightbox } from '../../shared/components/media-lightbox/media-lightbox';
import { SectionHeader } from '../../shared/ui/section-header/section-header';

@Component({
  selector: 'app-reviews-carousel',
  imports: [SectionHeader, MediaLightbox],
  templateUrl: './reviews-carousel.html',
  styleUrl: './reviews-carousel.scss',
})
export class ReviewsCarousel {
  protected readonly images = reviewImages;
  protected readonly activeIndex = signal<number | null>(null);
  private readonly track = viewChild<ElementRef<HTMLDivElement>>('track');

  protected scroll(direction: number): void {
    this.track()?.nativeElement.scrollBy({ left: direction * 420, behavior: 'smooth' });
  }
  protected open(index: number): void { this.activeIndex.set(index); }
  protected close(): void { this.activeIndex.set(null); }
  protected move(direction: number): void {
    const current = this.activeIndex();
    if (current === null) return;
    this.activeIndex.set((current + direction + this.images.length) % this.images.length);
  }
}
