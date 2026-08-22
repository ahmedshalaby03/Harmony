import { AfterViewInit, Component, ElementRef, OnDestroy, QueryList, ViewChildren } from '@angular/core';
import { clinicVideos } from '../../core/config/home-content.config';
import { SectionHeader } from '../../shared/ui/section-header/section-header';

@Component({
  selector: 'app-videos-section',
  imports: [SectionHeader],
  templateUrl: './videos-section.html',
  styleUrl: './videos-section.scss',
})
export class VideosSection implements AfterViewInit, OnDestroy {
  @ViewChildren('video') private videoElements!: QueryList<ElementRef<HTMLVideoElement>>;
  protected readonly videos = clinicVideos;
  private observer?: IntersectionObserver;

  ngAfterViewInit(): void {
    if (!('IntersectionObserver' in window)) return;
    this.observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) (entry.target as HTMLVideoElement).pause();
      }
    }, { threshold: 0.2 });
    this.videoElements.forEach((video) => this.observer?.observe(video.nativeElement));
  }

  ngOnDestroy(): void { this.observer?.disconnect(); }

  protected onPlay(active: HTMLVideoElement): void {
    this.videoElements.forEach((video) => {
      if (video.nativeElement !== active) video.nativeElement.pause();
    });
  }
}
