const assert = require('node:assert/strict');

const apiUrl = process.env.HARMONY_BOOKING_API_URL;
if (!apiUrl || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(apiUrl)) {
  throw new Error('Set HARMONY_BOOKING_API_URL to the deployed Apps Script /exec URL.');
}

const date = new Date();
date.setDate(date.getDate() + 3);
const preferredDate = [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-');
const marker = Date.now();
const payload = {
  name: `Harmony QA ${marker}`,
  phone: '01012345678',
  service: 'General Dental Consultation',
  preferredDate,
  notes: `Automated idempotency smoke test ${marker}`,
};

async function submit() {
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });
  assert.equal(response.ok, true);
  return response.json();
}

(async () => {
  const simultaneous = await Promise.all([submit(), submit()]);
  simultaneous.forEach((response) => assert.equal(response.success, true));
  assert.equal(simultaneous.filter((response) => response.duplicate === false).length, 1);
  assert.equal(simultaneous.filter((response) => response.duplicate === true).length, 1);
  assert.equal(simultaneous[0].appointmentId, simultaneous[1].appointmentId);

  const replay = await submit();
  assert.equal(replay.success, true);
  assert.equal(replay.duplicate, true);
  assert.equal(replay.appointmentId, simultaneous[0].appointmentId);

  console.log(`Live idempotency test passed. One row expected. Reference: ${replay.appointmentId}`);
  console.log(`Remove the QA row after verification. Patient marker: Harmony QA ${marker}`);
})().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Live booking smoke test failed.');
  process.exitCode = 1;
});
