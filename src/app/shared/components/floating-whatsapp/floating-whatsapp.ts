import { Component } from '@angular/core';
import { clinicConfig } from '../../../core/config/clinic.config';

@Component({
  selector: 'app-floating-whatsapp',
  templateUrl: './floating-whatsapp.html',
  styleUrl: './floating-whatsapp.scss',
})
export class FloatingWhatsapp {
  protected readonly whatsappUrl = clinicConfig.links.whatsapp;
}
