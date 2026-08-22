import { Component } from '@angular/core';
import { clinicBranches } from '../../core/config/clinic.config';
import { SectionHeader } from '../../shared/ui/section-header/section-header';

@Component({
  selector: 'app-clinics-section',
  imports: [SectionHeader],
  templateUrl: './clinics-section.html',
  styleUrl: './clinics-section.scss',
})
export class ClinicsSection {
  protected readonly clinics = clinicBranches;
}
