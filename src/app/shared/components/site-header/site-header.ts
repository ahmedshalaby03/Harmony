import { Component, HostListener, signal } from '@angular/core';
import { clinicConfig } from '../../../core/config/clinic.config';

@Component({
  selector: 'app-site-header',
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  protected readonly clinic = clinicConfig;
  protected readonly menuOpen = signal(false);
  protected readonly navigation = [
    { label: 'Home', href: '#home' },
    { label: 'Doctor', href: '#doctor' },
    { label: 'Services', href: '#services' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Cases', href: '#before-after' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Clinics', href: '#clinics' },
    { label: 'Location', href: '#location' },
  ] as const;

  protected toggleMenu(): void {
    this.menuOpen.update((isOpen) => !isOpen);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closeMenu();
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (
      this.menuOpen() &&
      event.target instanceof Element &&
      !event.target.closest('app-site-header')
    ) {
      this.closeMenu();
    }
  }
}
