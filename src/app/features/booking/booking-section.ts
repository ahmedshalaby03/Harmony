import { DOCUMENT } from '@angular/common';
import { Component, HostListener, computed, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { clinicConfig } from '../../core/config/clinic.config';
import {
  AppointmentRequest,
  BookingResponse,
  appointmentComparisonKey,
  normalizeAppointment,
  normalizeEgyptianPhone,
} from '../../core/models/appointment';
import { BookingService } from '../../core/services/booking.service';
import { SectionHeader } from '../../shared/ui/section-header/section-header';

type BookingForm = {
  service: FormControl<string>;
  preferredDate: FormControl<string>;
  name: FormControl<string>;
  phone: FormControl<string>;
  notes: FormControl<string>;
  website: FormControl<string>;
};

const egyptianPhoneValidator: ValidatorFn = (control) =>
  /^01[0125]\d{8}$/.test(normalizeEgyptianPhone(String(control.value ?? '')))
    ? null
    : { egyptianPhone: true };

function localIsoDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function preferredDateValidator(minDate: string): ValidatorFn {
  return (control) => {
    const value = String(control.value ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < minDate) return { preferredDate: true };
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day, 12, 0, 0);
    if (
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) return { preferredDate: true };
    if (clinicConfig.booking.closedWeekdays.includes(date.getDay())) return { clinicClosed: true };
    if (clinicConfig.booking.holidays.includes(value)) return { clinicClosed: true };
    return null;
  };
}

@Component({
  selector: 'app-booking-section',
  imports: [ReactiveFormsModule, SectionHeader],
  templateUrl: './booking-section.html',
  styleUrl: './booking-section.scss',
})
export class BookingSection {
  private readonly bookingService = inject(BookingService);
  private readonly document = inject(DOCUMENT);

  protected readonly clinic = clinicConfig;
  protected readonly minDate = localIsoDate();
  protected readonly isSubmitting = signal(false);
  protected readonly lastSubmittedPayload = signal<AppointmentRequest | null>(null);
  protected readonly submittedResponse = signal<BookingResponse | null>(null);
  protected readonly showSuccess = signal(false);
  protected readonly showError = signal(false);

  protected readonly bookingForm = new FormGroup<BookingForm>({
    service: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    preferredDate: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, preferredDateValidator(localIsoDate())],
    }),
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(100)],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, egyptianPhoneValidator],
    }),
    notes: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] }),
    website: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(0)] }),
  });

  protected readonly currentPayloadKey = signal(this.getCurrentPayloadKey());
  protected readonly isSameAsLastSubmission = computed(() => {
    const last = this.lastSubmittedPayload();
    return last !== null && this.currentPayloadKey() === appointmentComparisonKey(last);
  });
  protected readonly buttonLabel = computed(() => {
    if (this.isSubmitting()) return 'Submitting...';
    if (this.isSameAsLastSubmission()) return 'Request Submitted ✓';
    return 'Request Appointment';
  });
  protected readonly followUpWhatsappUrl = computed(() => {
    const reference = this.submittedResponse()?.appointmentId;
    const message = reference
      ? `Hello, I submitted an appointment request through the Harmony Dental Clinics website. My reference is ${reference}.`
      : 'Hello, I submitted an appointment request through the Harmony Dental Clinics website and would like to follow up.';
    return `https://wa.me/${this.clinic.whatsapp}?text=${encodeURIComponent(message)}`;
  });

  constructor() {
    effect((onCleanup) => {
      if (!this.showSuccess()) return;
      const previousOverflow = this.document.body.style.overflow;
      this.document.body.style.overflow = 'hidden';
      onCleanup(() => {
        this.document.body.style.overflow = previousOverflow;
      });
    });
    this.bookingForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.currentPayloadKey.set(this.getCurrentPayloadKey());
      this.showError.set(false);
    });
  }

  protected get submitDisabled(): boolean {
    return this.isSubmitting() || this.isSameAsLastSubmission() || this.bookingForm.invalid;
  }

  protected submit(): void {
    if (this.isSubmitting() || this.isSameAsLastSubmission()) return;
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const raw = this.bookingForm.getRawValue();
    if (raw.website) return;
    const payload = normalizeAppointment(raw);

    this.isSubmitting.set(true);
    this.showError.set(false);
    this.bookingService
      .submitAppointment({ ...payload, website: raw.website })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (response) => {
          if (!response.success) {
            this.showError.set(true);
            return;
          }
          this.lastSubmittedPayload.set(payload);
          this.submittedResponse.set(response);
          this.currentPayloadKey.set(appointmentComparisonKey(payload));
          this.showSuccess.set(true);
        },
        error: () => this.showError.set(true),
      });
  }

  protected closeSuccess(): void {
    this.showSuccess.set(false);
  }

  protected formatPreferredDay(value: string): string {
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(`${value}T12:00:00Z`));
  }

  private getCurrentPayloadKey(): string {
    return appointmentComparisonKey(this.bookingForm.getRawValue());
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closeSuccess();
  }
}
