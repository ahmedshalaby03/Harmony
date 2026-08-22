import { Component, signal } from '@angular/core';
import { frequentlyAskedQuestions } from '../../core/config/home-content.config';
import { SectionHeader } from '../../shared/ui/section-header/section-header';

@Component({
  selector: 'app-faq-section',
  imports: [SectionHeader],
  templateUrl: './faq-section.html',
  styleUrl: './faq-section.scss',
})
export class FaqSection {
  protected readonly questions = frequentlyAskedQuestions;
  protected readonly openIndex = signal<number | null>(0);
  protected toggle(index: number): void {
    this.openIndex.update((current) => current === index ? null : index);
  }
}
