import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { clinicConfig } from '../config/clinic.config';
import { frequentlyAskedQuestions } from '../config/home-content.config';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);

  initialize(): void {
    const pageTitle = 'Harmony Dental Clinics | Dr. Hesham Khatab';
    const description = 'Harmony Dental Clinics offers orthodontics, dental implants, veneers, E-max and Zirconia restorations, root canal treatment, laser whitening and comprehensive dental care with Dr. Hesham Khatab.';
    const origin = this.document.location?.origin ?? '';
    const pageUrl = origin ? `${origin}${this.document.location.pathname}` : '';
    const imageUrl = origin ? `${origin}${clinicConfig.heroImagePath}` : clinicConfig.heroImagePath;

    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:image', content: imageUrl });
    this.meta.updateTag({ property: 'og:image:alt', content: `${clinicConfig.doctor} at ${clinicConfig.name}` });
    if (pageUrl) {
      this.meta.updateTag({ property: 'og:url', content: pageUrl });
      this.setCanonical(pageUrl);
    }

    this.setStructuredData('clinic-schema', {
      '@context': 'https://schema.org', '@type': 'Dentist', name: clinicConfig.name,
      image: imageUrl, url: pageUrl || undefined, telephone: clinicConfig.phones[0].display,
      address: clinicConfig.address,
      hasMap: clinicConfig.googleMapsDirectionsUrl,
      contactPoint: clinicConfig.phones.map((phone) => ({
        '@type': 'ContactPoint', telephone: phone.display, contactType: 'appointments',
      })),
    });
    this.setStructuredData('doctor-schema', {
      '@context': 'https://schema.org', '@type': 'Person', name: clinicConfig.doctor,
      jobTitle: 'Dentist', image: imageUrl, description: clinicConfig.qualifications.join('. '),
      worksFor: { '@type': 'Dentist', name: clinicConfig.name },
    });
    this.setStructuredData('faq-schema', {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: frequentlyAskedQuestions.map((item) => ({
        '@type': 'Question', name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  private setCanonical(url: string): void {
    let canonical = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = url;
  }

  private setStructuredData(id: string, value: object): void {
    this.document.getElementById(id)?.remove();
    const script = this.document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(value);
    this.document.head.appendChild(script);
  }
}
