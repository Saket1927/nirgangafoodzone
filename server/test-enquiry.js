import assert from 'node:assert/strict';
import {
  getRecipients,
  validateEnquiryPayload,
  formatLeadEmail,
  checkDuplicateSubmission,
} from '../api-core/enquiryHandler.js';

const recipients = getRecipients();
assert.ok(recipients.includes('saketdevadiga1927@gmail.com'), 'Must include saketdevadiga1927@gmail.com');
assert.ok(recipients.includes('twistprints@gmail.com'), 'Must include twistprints@gmail.com');

const spamCheck = validateEnquiryPayload({ website: 'http://spam.example', name: 'Bot' });
assert.equal(spamCheck.isSpam, true, 'Honeypot should flag spam');

const invalidCheck = validateEnquiryPayload({
  enquiryType: 'quote',
  name: 'A',
  company: '',
  phone: '123',
  email: 'bad-email',
  categories: [],
  quantity: '',
  deliveryDate: '',
  deliveryLocation: '',
});
assert.equal(invalidCheck.valid, false);
assert.ok(invalidCheck.errors.name);
assert.ok(invalidCheck.errors.phone);
assert.ok(invalidCheck.errors.email);

const validCheck = validateEnquiryPayload({
  enquiryType: 'quote',
  name: 'Rohan Mehta',
  company: 'Acme Engineering Pvt Ltd',
  phone: '9820123456',
  email: 'rohan@acme.in',
  industry: 'Factories & Industrial Units',
  categories: ['Breakfast Packets', 'Lunch Packets'],
  menuItems: ['Kanda / Masala Poha', 'Complete Meal Boxes (Roti, Sabzi, Dal, Rice, Salad)'],
  dietary: 'Pure Vegetarian',
  quantity: '250',
  deliveryDate: '2027-01-15',
  deliveryTime: '08:30',
  deliveryLocation: 'MIDC Phase II',
  notes: 'Please confirm packaging options.',
});
assert.equal(validCheck.valid, true);

const emailDoc = formatLeadEmail(validCheck.data, 'NG-TEST01', '15 Dec 2026, 02:55 am IST');
assert.ok(emailDoc.subject.includes('New Bulk Food Packet Enquiry'));
assert.ok(emailDoc.text.includes('Rohan Mehta'));
assert.ok(emailDoc.text.includes('Acme Engineering Pvt Ltd'));
assert.ok(emailDoc.text.includes('250'));
assert.ok(emailDoc.html.includes('MIDC Phase II'));

assert.equal(checkDuplicateSubmission(validCheck.data), false);
assert.equal(checkDuplicateSubmission(validCheck.data), true, 'Immediate duplicate should be blocked');

console.log('All enquiry validation, dual-recipient, formatting, and dedupe assertions passed.');
