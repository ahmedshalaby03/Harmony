import { Component, inject } from '@angular/core';
import { SeoService } from './core/services/seo.service';
import { HomePage } from './features/home/home-page';
import { FloatingWhatsapp } from './shared/components/floating-whatsapp/floating-whatsapp';
import { MobileActionBar } from './shared/components/mobile-action-bar/mobile-action-bar';
import { SiteHeader } from './shared/components/site-header/site-header';

@Component({
  selector: 'app-root',
  imports: [SiteHeader, HomePage, FloatingWhatsapp, MobileActionBar],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly seo = inject(SeoService);

  constructor() {
    this.seo.initialize();
  }
}
