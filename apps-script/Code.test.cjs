const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const HEADERS = [
  'Appointment ID', 'Created At', 'Patient Name', 'Phone', 'Service',
  'Preferred Date', 'Notes', 'Status', 'Source', 'Submission Fingerprint',
];

class MockRange {
  constructor(sheet, row, column, rowCount = 1, columnCount = 1) {
    this.sheet = sheet;
    this.row = row;
    this.column = column;
    this.rowCount = rowCount;
    this.columnCount = columnCount;
  }
  setValues(values) {
    values.forEach((sourceRow, offset) => {
      this.sheet.rows[this.row - 1 + offset] = [...sourceRow];
    });
    return this;
  }
  getDisplayValues() {
    return Array.from({ length: this.rowCount }, (_, rowOffset) =>
      Array.from({ length: this.columnCount }, (_, columnOffset) =>
        String(this.sheet.rows[this.row - 1 + rowOffset]?.[this.column - 1 + columnOffset] ?? ''),
      ),
    );
  }
  getDisplayValue() {
    return this.getDisplayValues()[0][0];
  }
  createTextFinder(search) {
    const range = this;
    return {
      matchEntireCell() { return this; },
      findNext() {
        for (let offset = 0; offset < range.rowCount; offset += 1) {
          if (String(range.sheet.rows[range.row - 1 + offset]?.[range.column - 1] ?? '') === search) {
            return { getRow: () => range.row + offset };
          }
        }
        return null;
      },
    };
  }
  setNumberFormat() { return this; }
  setFontWeight() { return this; }
  setFontColor() { return this; }
  setBackground() { return this; }
  setHorizontalAlignment() { return this; }
  setWrap() { return this; }
  setDataValidation() { return this; }
  createFilter() { this.sheet.filter = true; return this; }
}

class MockSheet {
  constructor(withHeaders = true) {
    this.rows = withHeaders ? [[...HEADERS]] : [];
    this.filter = false;
    this.throwOnAppend = false;
  }
  getLastRow() { return this.rows.length; }
  getMaxRows() { return 1000; }
  getRange(row, column, rowCount, columnCount) {
    return new MockRange(this, row, column, rowCount, columnCount);
  }
  appendRow(row) {
    if (this.throwOnAppend) throw new Error('append failed');
    this.rows.push([...row]);
  }
  setFrozenRows() {}
  setRowHeight() {}
  setColumnWidth() {}
  getFilter() { return this.filter ? {} : null; }
}

function createRuntime({ existingSheet = true } = {}) {
  const sheet = new MockSheet(existingSheet);
  const lockEvents = [];
  let ownsLock = false;
  let flushCount = 0;
  let uuidCounter = 0;
  const spreadsheet = {
    getSheetByName: () => (existingSheet ? sheet : null),
    insertSheet: () => sheet,
  };
  const output = {
    value: '',
    setMimeType() { return this; },
  };
  const context = vm.createContext({
    console: { error() {} },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => { lockEvents.push('acquire'); ownsLock = true; },
        hasLock: () => ownsLock,
        releaseLock: () => { lockEvents.push('release'); ownsLock = false; },
      }),
    },
    SpreadsheetApp: {
      openById: (id) => {
        assert.equal(id, '1Qb12AdvOAcil_Z_T6PD6KsKTMInbrF51Yi_DlikWD7g');
        return spreadsheet;
      },
      flush: () => { flushCount += 1; },
      newDataValidation: () => ({
        requireValueInList() { return this; },
        setAllowInvalid() { return this; },
        build() { return {}; },
      }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF_8' },
      formatDate: (date, zone, format) => {
        assert.equal(zone, 'Africa/Cairo');
        return format === 'yyyyMMdd' ? '20260822' : '2026-08-22';
      },
      getUuid: () => `abcdef${String(++uuidCounter).padStart(6, '0')}-0000-0000-0000-000000000000`,
      computeDigest: (_algorithm, value) => [...crypto.createHash('sha256').update(value).digest()].map((byte) => byte > 127 ? byte - 256 : byte),
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (value) => { output.value = value; return output; },
    },
  });
  const source = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');
  vm.runInContext(source, context, { filename: 'Code.gs' });
  return {
    context,
    sheet,
    lockEvents,
    output,
    getFlushCount: () => flushCount,
  };
}

const validRequest = {
  name: 'Ahmed Mohamed',
  phone: '01012345678',
  service: 'Orthodontics',
  preferredDate: '2026-08-25',
  notes: '',
};

test('creates one normalized appointment row with safe defaults', () => {
  const runtime = createRuntime();
  const result = runtime.context.processAppointment_({
    ...validRequest,
    name: '  Ahmed   Mohamed  ',
    phone: '+20 101 234 5678',
    notes: '  Evening   preferred  ',
  });

  assert.equal(result.success, true);
  assert.equal(result.duplicate, false);
  assert.match(result.appointmentId, /^HDC-20260822-[A-F0-9]{6}$/);
  assert.equal(runtime.sheet.rows.length, 2);
  assert.equal(runtime.sheet.rows[1][2], 'Ahmed Mohamed');
  assert.equal(runtime.sheet.rows[1][3], '01012345678');
  assert.equal(runtime.sheet.rows[1][6], 'Evening preferred');
  assert.equal(runtime.sheet.rows[1][7], 'New');
  assert.equal(runtime.sheet.rows[1][8], 'Website');
  assert.match(runtime.sheet.rows[1][9], /^[a-f0-9]{64}$/);
  assert.equal(runtime.getFlushCount(), 1);
  assert.deepEqual(runtime.lockEvents, ['acquire', 'release']);
});

test('returns idempotent success and never appends an identical normalized request twice', () => {
  const runtime = createRuntime();
  const first = runtime.context.processAppointment_(validRequest);
  const duplicate = runtime.context.processAppointment_({
    ...validRequest,
    name: '  AHMED   MOHAMED ',
    phone: '201012345678',
  });

  assert.equal(first.duplicate, false);
  assert.equal(duplicate.success, true);
  assert.equal(duplicate.duplicate, true);
  assert.equal(duplicate.appointmentId, first.appointmentId);
  assert.equal(runtime.sheet.rows.length, 2);
  assert.equal(runtime.getFlushCount(), 1);
  assert.deepEqual(runtime.lockEvents, ['acquire', 'release', 'acquire', 'release']);
});

test('two nearly simultaneous identical calls still create one row', async () => {
  const runtime = createRuntime();
  const [first, second] = await Promise.all([
    Promise.resolve().then(() => runtime.context.processAppointment_(validRequest)),
    Promise.resolve().then(() => runtime.context.processAppointment_(validRequest)),
  ]);

  assert.equal([first, second].filter((result) => result.duplicate === false).length, 1);
  assert.equal([first, second].filter((result) => result.duplicate === true).length, 1);
  assert.equal(runtime.sheet.rows.length, 2);
  assert.deepEqual(runtime.lockEvents, ['acquire', 'release', 'acquire', 'release']);
});

test('a meaningful field change creates a distinct request fingerprint', () => {
  const runtime = createRuntime();
  const requests = [
    validRequest,
    { ...validRequest, preferredDate: '2026-08-26' },
    { ...validRequest, service: 'Dental Implants' },
    { ...validRequest, name: 'Ahmed Ali' },
    { ...validRequest, phone: '01112345678' },
    { ...validRequest, notes: 'Morning preferred' },
  ];

  requests.forEach((request) => {
    const result = runtime.context.processAppointment_(request);
    assert.equal(result.success, true);
    assert.equal(result.duplicate, false);
  });
  assert.equal(runtime.sheet.rows.length, 1 + requests.length);
  assert.equal(new Set(runtime.sheet.rows.slice(1).map((row) => row[9])).size, requests.length);
});

test('rejects invalid phone, service, past date, invalid date, long notes and honeypot', () => {
  const runtime = createRuntime();
  const invalidRequests = [
    { ...validRequest, phone: '010123' },
    { ...validRequest, service: 'Anything' },
    { ...validRequest, preferredDate: '2026-08-21' },
    { ...validRequest, preferredDate: '2026-02-31' },
    { ...validRequest, notes: 'x'.repeat(501) },
    { ...validRequest, website: 'spam.example' },
  ];

  invalidRequests.forEach((request) => {
    const result = runtime.context.processAppointment_(request);
    assert.equal(result.success, false);
    assert.equal(result.message, 'Invalid appointment information.');
  });
  assert.equal(runtime.sheet.rows.length, 1);
  assert.deepEqual(runtime.lockEvents, []);
});

test('creates and formats the Appointments worksheet when it does not exist', () => {
  const runtime = createRuntime({ existingSheet: false });
  const result = runtime.context.processAppointment_(validRequest);

  assert.equal(result.success, true);
  assert.deepEqual(runtime.sheet.rows[0], HEADERS);
  assert.equal(runtime.sheet.rows.length, 2);
  assert.equal(runtime.sheet.filter, true);
});

test('always releases the script lock when persistence fails', () => {
  const runtime = createRuntime();
  runtime.sheet.throwOnAppend = true;

  assert.throws(() => runtime.context.processAppointment_(validRequest), /append failed/);
  assert.deepEqual(runtime.lockEvents, ['acquire', 'release']);
});

test('doPost returns JSON without exposing internal failures', () => {
  const runtime = createRuntime();
  runtime.context.doPost({ postData: { contents: JSON.stringify(validRequest) } });
  const success = JSON.parse(runtime.output.value);
  assert.equal(success.success, true);

  runtime.context.doPost({ postData: { contents: '{broken' } });
  const failure = JSON.parse(runtime.output.value);
  assert.deepEqual(failure, {
    success: false,
    message: 'We could not process this appointment request. Please try again.',
  });
});
