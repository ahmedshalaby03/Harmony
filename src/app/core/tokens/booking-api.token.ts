import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

export const BOOKING_API_URL = new InjectionToken<string>('BOOKING_API_URL', {
  providedIn: 'root',
  factory: () => environment.bookingApiUrl,
});
