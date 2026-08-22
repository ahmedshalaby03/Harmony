import { Component } from '@angular/core';
import { clinicConfig } from '../../../core/config/clinic.config';

@Component({
  selector: 'app-site-footer',
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  protected readonly clinic = clinicConfig;
  protected readonly year = new Date().getFullYear();
}
