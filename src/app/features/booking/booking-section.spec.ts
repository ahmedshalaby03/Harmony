import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BOOKING_API_URL } from '../../core/tokens/booking-api.token';
import { BookingSection } from './booking-section';

describe('BookingSection', () => {
  let fixture: ComponentFixture<BookingSection>;
  let component: BookingSection;
  let http: HttpTestingController;
  const apiUrl = 'https://script.google.com/macros/s/test-deployment/exec';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingSection],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: BOOKING_API_URL, useValue: apiUrl },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingSection);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function isoDateFromToday(offset: number): string {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
  }

  function fillValidForm(date = isoDateFromToday(3)): void {
    component['bookingForm'].setValue({
      service: 'Orthodontics',
      preferredDate: date,
      name: 'Ahmed Mohamed',
      phone: '01012345678',
      notes: 'Evening preferred',
      website: '',
    });
    fixture.detectChanges();
  }

  it('uses a simple day-only reactive form with configured services', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const services = compiled.querySelectorAll<HTMLSelectElement>('#booking-service option');

    expect(services.length).toBe(10);
    expect(compiled.querySelector('input[type="date"]')).toBeTruthy();
    expect(compiled.querySelector('input[type="time"]')).toBeNull();
    expect(compiled.textContent).not.toContain('Appointment Confirmed');
  });

  it('validates Egyptian phone normalization and rejects past days', () => {
    const phone = component['bookingForm'].controls.phone;
    const date = component['bookingForm'].controls.preferredDate;

    phone.setValue('+20 101 234 5678');
    expect(phone.valid).toBeTrue();
    phone.setValue('010123');
    expect(phone.hasError('egyptianPhone')).toBeTrue();

    date.setValue(isoDateFromToday(-1));
    expect(date.invalid).toBeTrue();
    date.setValue(isoDateFromToday(2));
    expect(date.valid).toBeTrue();
  });

  it('locks immediately, sends one request on rapid clicks and stays disabled after success', () => {
    fillValidForm();
    const button = fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement;

    button.click();
    button.click();
    fixture.detectChanges();
    expect(button.textContent).toContain('Submitting...');
    expect(button.disabled).toBeTrue();

    const request = http.expectOne(apiUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('Content-Type')).toBe('text/plain;charset=utf-8');
    expect(JSON.parse(request.request.body).preferredDate).toBe(component['bookingForm'].value.preferredDate);
    http.expectNone(apiUrl);
    request.flush({
      success: true,
      duplicate: false,
      appointmentId: 'HDC-20260822-ABC123',
      message: 'Appointment request received.',
    });
    fixture.detectChanges();

    expect(button.textContent).toContain('Request Submitted ✓');
    expect(button.disabled).toBeTrue();
    expect(fixture.nativeElement.querySelector('#booking-success-title')?.textContent)
      .toContain('Appointment Request Received');
    expect(fixture.nativeElement.querySelector('.success-dialog')?.textContent)
      .toContain('HDC-20260822-ABC123');

    button.click();
    http.expectNone(apiUrl);
  });

  it('treats a server duplicate as success instead of an error', () => {
    fillValidForm();
    (fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement).click();
    http.expectOne(apiUrl).flush({
      success: true,
      duplicate: true,
      appointmentId: 'HDC-20260822-DUP123',
      message: 'This appointment request has already been submitted.',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.submit-button').textContent)
      .toContain('Request Submitted ✓');
    expect(fixture.nativeElement.querySelector('.submission-message--error')).toBeNull();
  });

  it('enables a changed request and disables it again when all values are restored', () => {
    const firstDate = isoDateFromToday(3);
    fillValidForm(firstDate);
    (fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement).click();
    http.expectOne(apiUrl).flush({
      success: true,
      appointmentId: 'HDC-20260822-ABC123',
      message: 'Appointment request received.',
    });
    component['closeSuccess']();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement;
    expect(button.disabled).toBeTrue();

    component['bookingForm'].controls.preferredDate.setValue(isoDateFromToday(4));
    fixture.detectChanges();
    expect(button.disabled).toBeFalse();
    expect(button.textContent).toContain('Request Appointment');

    component['bookingForm'].controls.service.setValue('Dental Implants');
    component['bookingForm'].controls.name.setValue('Another Patient');
    component['bookingForm'].controls.phone.setValue('01112345678');
    fixture.detectChanges();
    expect(button.disabled).toBeFalse();

    fillValidForm(firstDate);
    expect(button.disabled).toBeTrue();
    expect(button.textContent).toContain('Request Submitted ✓');
  });

  it('unlocks after an HTTP failure and offers WhatsApp without technical details', () => {
    fillValidForm();
    const button = fixture.nativeElement.querySelector('.submit-button') as HTMLButtonElement;
    button.click();
    http.expectOne(apiUrl).flush('Internal details', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(button.disabled).toBeFalse();
    const error = fixture.nativeElement.querySelector('.submission-message--error') as HTMLElement;
    expect(error.textContent).toContain("We couldn't submit your request.");
    expect(error.textContent).not.toContain('Internal details');
    expect(error.querySelector<HTMLAnchorElement>('a')?.href).toContain('wa.me/201099965978');
  });
});
