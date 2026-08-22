import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError, timeout } from 'rxjs';
import { AppointmentSubmission, BookingResponse } from '../models/appointment';
import { BOOKING_API_URL } from '../tokens/booking-api.token';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(BOOKING_API_URL);

  submitAppointment(appointment: AppointmentSubmission): Observable<BookingResponse> {
    if (!this.apiUrl) {
      return throwError(() => new Error('Booking API URL is not configured.'));
    }

    // text/plain is CORS-safelisted and avoids an OPTIONS preflight that Apps Script cannot handle.
    return this.http
      .post<BookingResponse>(this.apiUrl, JSON.stringify(appointment), {
        headers: new HttpHeaders({ 'Content-Type': 'text/plain;charset=utf-8' }),
      })
      .pipe(timeout(30000));
  }
}
