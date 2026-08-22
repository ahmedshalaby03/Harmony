export interface AppointmentRequest {
  readonly name: string;
  readonly phone: string;
  readonly service: string;
  readonly preferredDate: string;
  readonly notes?: string;
}

export interface AppointmentSubmission extends AppointmentRequest {
  readonly website?: string;
}

export interface BookingResponse {
  readonly success: boolean;
  readonly duplicate?: boolean;
  readonly appointmentId?: string;
  readonly message: string;
}

export function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function normalizeEgyptianPhone(value: string): string {
  let phone = value.replace(/[\s()\-]/g, '');
  if (phone.startsWith('+20')) phone = `0${phone.slice(3)}`;
  else if (phone.startsWith('20')) phone = `0${phone.slice(2)}`;
  return phone;
}

export function normalizeAppointment(value: AppointmentRequest): AppointmentRequest {
  return {
    name: normalizeWhitespace(value.name),
    phone: normalizeEgyptianPhone(value.phone),
    service: value.service,
    preferredDate: value.preferredDate,
    notes: normalizeWhitespace(value.notes ?? ''),
  };
}

export function appointmentComparisonKey(value: AppointmentRequest): string {
  const normalized = normalizeAppointment(value);
  return JSON.stringify([
    normalized.name.toLocaleLowerCase(),
    normalized.phone,
    normalized.service,
    normalized.preferredDate,
    normalized.notes,
  ]);
}
