var HARMONY_CONFIG = Object.freeze({
  SPREADSHEET_ID: '1Qb12AdvOAcil_Z_T6PD6KsKTMInbrF51Yi_DlikWD7g',
  SHEET_NAME: 'Appointments',
  TIME_ZONE: 'Africa/Cairo',
  LOCK_TIMEOUT_MS: 20000,
  ALLOWED_SERVICES: Object.freeze([
    'Orthodontics',
    'Dental Implants',
    'Veneers & Hollywood Smile',
    'Fixed Restorations',
    'Root Canal Treatment',
    'Dental Fillings',
    'Scaling & Cleaning',
    'Laser Teeth Whitening',
    'General Dental Consultation',
  ]),
  CLOSED_WEEKDAYS: Object.freeze([]),
  HOLIDAYS: Object.freeze([]),
});

var APPOINTMENT_HEADERS = Object.freeze([
  'Appointment ID',
  'Created At',
  'Patient Name',
  'Phone',
  'Service',
  'Preferred Date',
  'Notes',
  'Status',
  'Source',
  'Submission Fingerprint',
]);

var APPOINTMENT_STATUSES = Object.freeze([
  'New',
  'Contacted',
  'Confirmed',
  'Cancelled',
  'Completed',
  'No Show',
]);

function doPost(e) {
  try {
    var request = parseJsonRequest_(e);
    return jsonResponse_(processAppointment_(request));
  } catch (error) {
    console.error('Harmony booking request failed:', safeErrorName_(error));
    return jsonResponse_({
      success: false,
      message: 'We could not process this appointment request. Please try again.',
    });
  }
}

function doGet() {
  return jsonResponse_({
    success: true,
    message: 'Harmony Dental Clinics booking API is available.',
  });
}

function processAppointment_(input) {
  var validation = normalizeAndValidate_(input);
  if (!validation.success) {
    return { success: false, message: 'Invalid appointment information.' };
  }

  var appointment = validation.value;
  var fingerprint = createFingerprint_(appointment);
  var lock = LockService.getScriptLock();

  try {
    lock.waitLock(HARMONY_CONFIG.LOCK_TIMEOUT_MS);

    var spreadsheet = SpreadsheetApp.openById(HARMONY_CONFIG.SPREADSHEET_ID);
    var sheet = getOrCreateAppointmentsSheet_(spreadsheet);
    var duplicate = findAppointmentByFingerprint_(sheet, fingerprint);

    if (duplicate) {
      return {
        success: true,
        duplicate: true,
        appointmentId: duplicate.appointmentId,
        message: 'This appointment request has already been submitted.',
      };
    }

    var appointmentId = createAppointmentId_();
    sheet.appendRow([
      appointmentId,
      new Date(),
      appointment.name,
      appointment.phone,
      appointment.service,
      dateOnlyValue_(appointment.preferredDate),
      appointment.notes,
      'New',
      'Website',
      fingerprint,
    ]);

    var appendedRow = sheet.getLastRow();
    sheet.getRange(appendedRow, 2).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange(appendedRow, 4).setNumberFormat('@');
    sheet.getRange(appendedRow, 6).setNumberFormat('yyyy-mm-dd');
    SpreadsheetApp.flush();

    return {
      success: true,
      duplicate: false,
      appointmentId: appointmentId,
      message: 'Appointment request received.',
    };
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function parseJsonRequest_(e) {
  if (!e || !e.postData || typeof e.postData.contents !== 'string') {
    throw new Error('INVALID_REQUEST');
  }
  return JSON.parse(e.postData.contents);
}

function normalizeAndValidate_(input) {
  if (!input || typeof input !== 'object' || normalizeWhitespace_(input.website || '')) {
    return { success: false };
  }

  var name = normalizeWhitespace_(input.name || '');
  var phone = normalizeEgyptianPhone_(input.phone || '');
  var submittedService = normalizeWhitespace_(input.service || '');
  var service = canonicalService_(submittedService);
  var preferredDate = normalizeWhitespace_(input.preferredDate || '');
  var notes = normalizeWhitespace_(input.notes || '');

  if (name.length < 3 || name.length > 100) return { success: false };
  if (!/^01[0125]\d{8}$/.test(phone)) return { success: false };
  if (!service) return { success: false };
  if (!isValidPreferredDate_(preferredDate)) return { success: false };
  if (notes.length > 500) return { success: false };

  return {
    success: true,
    value: {
      name: name,
      phone: phone,
      service: service,
      preferredDate: preferredDate,
      notes: notes,
    },
  };
}

function normalizeWhitespace_(value) {
  return String(value).trim().replace(/\s+/g, ' ');
}

function normalizeEgyptianPhone_(value) {
  var phone = String(value).replace(/[\s()\-]/g, '');
  if (phone.indexOf('+20') === 0) phone = '0' + phone.slice(3);
  else if (phone.indexOf('20') === 0) phone = '0' + phone.slice(2);
  return phone;
}

function canonicalService_(service) {
  for (var index = 0; index < HARMONY_CONFIG.ALLOWED_SERVICES.length; index += 1) {
    if (HARMONY_CONFIG.ALLOWED_SERVICES[index] === service) {
      return HARMONY_CONFIG.ALLOWED_SERVICES[index];
    }
  }
  return null;
}

function isValidPreferredDate_(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  var parts = value.split('-').map(Number);
  var date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  if (
    date.getUTCFullYear() !== parts[0] ||
    date.getUTCMonth() !== parts[1] - 1 ||
    date.getUTCDate() !== parts[2]
  ) return false;

  var today = Utilities.formatDate(new Date(), HARMONY_CONFIG.TIME_ZONE, 'yyyy-MM-dd');
  if (value < today) return false;
  if (HARMONY_CONFIG.CLOSED_WEEKDAYS.indexOf(date.getUTCDay()) !== -1) return false;
  if (HARMONY_CONFIG.HOLIDAYS.indexOf(value) !== -1) return false;
  return true;
}

function createFingerprint_(appointment) {
  var fingerprintInput = JSON.stringify([
    appointment.name.toLowerCase(),
    appointment.phone,
    appointment.service,
    appointment.preferredDate,
    appointment.notes,
  ]);
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    fingerprintInput,
    Utilities.Charset.UTF_8
  );
  return digest.map(function (byte) {
    return ((byte + 256) % 256).toString(16).padStart(2, '0');
  }).join('');
}

function createAppointmentId_() {
  var datePart = Utilities.formatDate(new Date(), HARMONY_CONFIG.TIME_ZONE, 'yyyyMMdd');
  var uniquePart = Utilities.getUuid().replace(/-/g, '').slice(0, 6).toUpperCase();
  return 'HDC-' + datePart + '-' + uniquePart;
}

function dateOnlyValue_(value) {
  var parts = value.split('-').map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
}

function getOrCreateAppointmentsSheet_(spreadsheet) {
  var sheet = spreadsheet.getSheetByName(HARMONY_CONFIG.SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(HARMONY_CONFIG.SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, APPOINTMENT_HEADERS.length).setValues([APPOINTMENT_HEADERS]);
    formatAppointmentsSheet_(sheet);
  } else {
    var existingHeaders = sheet
      .getRange(1, 1, 1, APPOINTMENT_HEADERS.length)
      .getDisplayValues()[0];
    if (existingHeaders.join('|') !== APPOINTMENT_HEADERS.join('|')) {
      throw new Error('INVALID_APPOINTMENTS_HEADERS');
    }
  }
  return sheet;
}

function formatAppointmentsSheet_(sheet) {
  var header = sheet.getRange(1, 1, 1, APPOINTMENT_HEADERS.length);
  header
    .setFontWeight('bold')
    .setFontColor('#ffffff')
    .setBackground('#58278b')
    .setHorizontalAlignment('center');
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 34);

  var widths = [175, 155, 190, 125, 190, 125, 260, 115, 105, 250];
  widths.forEach(function (width, index) {
    sheet.setColumnWidth(index + 1, width);
  });

  var availableRows = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, 2, availableRows, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  sheet.getRange(2, 4, availableRows, 1).setNumberFormat('@');
  sheet.getRange(2, 6, availableRows, 1).setNumberFormat('yyyy-mm-dd');
  sheet.getRange(2, 7, availableRows, 1).setWrap(true);

  var statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(APPOINTMENT_STATUSES, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 8, availableRows, 1).setDataValidation(statusRule);
  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, sheet.getMaxRows(), APPOINTMENT_HEADERS.length).createFilter();
  }
}

function findAppointmentByFingerprint_(sheet, fingerprint) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  var match = sheet
    .getRange(2, 10, lastRow - 1, 1)
    .createTextFinder(fingerprint)
    .matchEntireCell(true)
    .findNext();
  if (!match) return null;
  return {
    appointmentId: String(sheet.getRange(match.getRow(), 1).getDisplayValue()),
  };
}

function jsonResponse_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function safeErrorName_(error) {
  return error && error.name ? error.name : 'Error';
}
