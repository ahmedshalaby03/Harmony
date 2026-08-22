import { Component } from '@angular/core';
import { clinicConfig } from '../../../core/config/clinic.config';

@Component({
  selector: 'app-mobile-action-bar',
  templateUrl: './mobile-action-bar.html',
  styleUrl: './mobile-action-bar.scss',
})
export class MobileActionBar {
  protected readonly clinic = clinicConfig;
}
