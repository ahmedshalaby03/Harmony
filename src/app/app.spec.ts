import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the phase one hero', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Your Smile Deserves Exceptional Care',
    );
    expect(compiled.querySelector('a[href^="https://wa.me/"]')).toBeTruthy();
  });

  it('should expose working contact links', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const whatsapp = compiled.querySelector<HTMLAnchorElement>('a[href^="https://wa.me/"]');
    const phone = compiled.querySelector<HTMLAnchorElement>('a[href="tel:01099965978"]');

    expect(whatsapp?.href).toContain('201099965978');
    expect(whatsapp?.href).toContain('booking%20an%20appointment');
    expect(phone).toBeTruthy();
  });

  it('should open and close the accessible mobile menu', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const menuButton = compiled.querySelector<HTMLButtonElement>('.menu-toggle');
    const menu = compiled.querySelector<HTMLElement>('#mobile-menu');

    menuButton?.click();
    fixture.detectChanges();
    expect(menuButton?.getAttribute('aria-expanded')).toBe('true');
    expect(menu?.classList.contains('is-open')).toBeTrue();

    menu?.querySelector<HTMLAnchorElement>('a')?.click();
    fixture.detectChanges();
    expect(menuButton?.getAttribute('aria-expanded')).toBe('false');
  });

  it('should fit the active viewport without horizontal overflow', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const viewportWidth = document.documentElement.clientWidth;
    const pageWidth = document.documentElement.scrollWidth;
    const mobileBar = fixture.nativeElement.querySelector('.mobile-action-bar') as HTMLElement;
    const menuToggle = fixture.nativeElement.querySelector('.menu-toggle') as HTMLElement;

    expect(pageWidth)
      .withContext(`page width ${pageWidth}px at a ${viewportWidth}px viewport`)
      .toBeLessThanOrEqual(viewportWidth);

    if (viewportWidth <= 767) {
      expect(getComputedStyle(mobileBar).display).toBe('grid');
    } else {
      expect(getComputedStyle(mobileBar).display).toBe('none');
    }

    if (viewportWidth <= 1180) {
      expect(getComputedStyle(menuToggle).display).toBe('grid');
    } else {
      expect(getComputedStyle(menuToggle).display).toBe('none');
    }
  });

  it('should render all Phase 2 content without fake media sections', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const text = compiled.textContent ?? '';

    expect(text).toContain('Meet Dr. Hesham Khatab');
    expect(text).toContain('Our Dental Services');
    expect(text).toContain('15,000 EGP');
    expect(text).toContain('Real Cases. Real Transformations.');
    expect(text).toContain('What Our Patients Say');
    expect(text).toContain('Frequently Asked Questions');
    expect(text).not.toContain('See Harmony in Action');
    expect(text).not.toContain('Inside Harmony Dental Clinics');
  });

  it('should open, navigate and close the case lightbox from the keyboard', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const cases = compiled.querySelectorAll<HTMLButtonElement>('.case-item');

    expect(cases.length).toBe(16);
    expect(cases[0].querySelector('img')?.loading).toBe('lazy');
    cases[0].click();
    fixture.detectChanges();
    expect(compiled.querySelector('.lightbox figcaption')?.textContent).toContain('1 / 16');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(compiled.querySelector('.lightbox figcaption')?.textContent).toContain('2 / 16');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(compiled.querySelector('.lightbox')).toBeNull();
  });

  it('should use real review screenshots and open them without stretching', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const reviews = compiled.querySelectorAll<HTMLButtonElement>('.review-card');

    expect(reviews.length).toBe(10);
    expect(reviews[0].querySelector('img')?.getAttribute('src')).toBe('/reviews/Screenshot_1.png');
    reviews[0].click();
    fixture.detectChanges();
    expect(compiled.querySelector('.lightbox img')?.getAttribute('width')).toBe('588');
  });

  it('should navigate the lightbox with a mobile swipe gesture', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLButtonElement>('.case-item')?.click();
    fixture.detectChanges();
    const lightbox = compiled.querySelector<HTMLElement>('.lightbox');

    if (!lightbox) fail('Expected the case lightbox to be open');
    const startTouch = new Touch({ identifier: 1, target: lightbox!, clientX: 220, clientY: 100 });
    const endTouch = new Touch({ identifier: 1, target: lightbox!, clientX: 110, clientY: 100 });
    lightbox?.dispatchEvent(new TouchEvent('touchstart', { changedTouches: [startTouch] }));
    lightbox?.dispatchEvent(new TouchEvent('touchend', { changedTouches: [endTouch] }));
    fixture.detectChanges();

    expect(compiled.querySelector('.lightbox figcaption')?.textContent).toContain('2 / 16');
  });

  it('should expose accessible FAQ controls and SEO structured data', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const faqButtons = compiled.querySelectorAll<HTMLButtonElement>('.accordion h3 button');

    expect(faqButtons.length).toBe(10);
    expect(faqButtons[0].getAttribute('aria-expanded')).toBe('true');
    faqButtons[1].click();
    fixture.detectChanges();
    expect(faqButtons[1].getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('#clinic-schema')).toBeTruthy();
    expect(document.querySelector('#doctor-schema')).toBeTruthy();
    expect(document.querySelector('#faq-schema')).toBeTruthy();
    expect(document.querySelector('link[rel="canonical"]')).toBeTruthy();
  });

  it('should expose the verified clinic location, directions and responsive map', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const address = compiled.querySelector<HTMLElement>('.location-address');
    const directions = compiled.querySelector<HTMLAnchorElement>('.directions-button');
    const call = compiled.querySelector<HTMLAnchorElement>('.location .call-button');
    const whatsapp = compiled.querySelector<HTMLAnchorElement>('.location .whatsapp-button');
    const map = compiled.querySelector<HTMLIFrameElement>('.map-shell iframe');

    expect(compiled.querySelector('#location-title')?.textContent).toContain('Find Harmony Dental Clinics');
    expect(address?.textContent).toContain('شبين الكوم');
    expect(directions?.getAttribute('href')).toBe('https://maps.app.goo.gl/6ozp3AVmxLqS5W728');
    expect(directions?.target).toBe('_blank');
    expect(call?.getAttribute('href')).toBe('tel:01099965978');
    expect(whatsapp?.getAttribute('href')).toContain('https://wa.me/201099965978');
    expect(map?.title).toContain('exact location of Harmony Dental Clinics');
    expect(map?.loading).toBe('lazy');

    expect(address!.compareDocumentPosition(directions!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(directions!.compareDocumentPosition(call!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(call!.compareDocumentPosition(whatsapp!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(whatsapp!.compareDocumentPosition(map!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('should expose all clinic cards and the Clinics navigation link', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const clinicCards = compiled.querySelectorAll<HTMLAnchorElement>('.clinic-card');
    const clinicsNav = compiled.querySelector<HTMLAnchorElement>('.desktop-nav a[href="#clinics"]');

    expect(clinicsNav?.textContent?.trim()).toBe('Clinics');
    expect(clinicCards.length).toBe(5);
    expect(clinicCards[0].textContent).toContain('Abbassia Clinic');
    expect(clinicCards[0].getAttribute('href')).toBe(
      'https://maps.app.goo.gl/vBBLxoXiyQMUjmdA7',
    );
    expect(clinicCards[2].textContent).toContain('Hadayek Al-Ahram Clinic');
    expect(clinicCards[2].getAttribute('href')).toBe(
      'https://www.google.com/maps?cid=14422403205128871603',
    );
    expect(clinicCards[3].textContent).toContain('Tanta Clinic');
    expect(clinicCards[3].getAttribute('href')).toContain(
      '0x14f7c997dae36077:0xc9ce6df07418ecd1',
    );
    expect(clinicCards[4].textContent).toContain('Menouf Clinic');
    expect(clinicCards[4].getAttribute('href')).toBe(
      'https://maps.app.goo.gl/vCUeefgk28z9EZh39',
    );
    expect(Array.from(clinicCards).every((card) => card.target === '_blank')).toBeTrue();
  });
});
