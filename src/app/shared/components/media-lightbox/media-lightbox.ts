import { DOCUMENT } from '@angular/common';
import { Component, HostListener, inject, input, OnDestroy, OnInit, output } from '@angular/core';
import { MediaItem } from '../../../core/models/media-item';

@Component({
  selector: 'app-media-lightbox',
  templateUrl: './media-lightbox.html',
  styleUrl: './media-lightbox.scss',
})
export class MediaLightbox implements OnInit, OnDestroy {
  readonly images = input.required<readonly MediaItem[]>();
  readonly index = input.required<number>();
  readonly dismiss = output<void>();
  readonly navigate = output<number>();

  private readonly document = inject(DOCUMENT);
  private touchStartX = 0;
  private previousOverflow = '';

  ngOnInit(): void {
    this.previousOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';
  }

  ngOnDestroy(): void {
    this.document.body.style.overflow = this.previousOverflow;
  }

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.dismiss.emit();
    if (event.key === 'ArrowLeft') this.navigate.emit(-1);
    if (event.key === 'ArrowRight') this.navigate.emit(1);
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.dismiss.emit();
  }

  protected onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0]?.clientX ?? 0;
  }

  protected onTouchEnd(event: TouchEvent): void {
    const distance = (event.changedTouches[0]?.clientX ?? 0) - this.touchStartX;
    if (Math.abs(distance) > 48) this.navigate.emit(distance > 0 ? -1 : 1);
  }
}
