import crypto from 'node:crypto';
import {
  validateEnquiryPayload,
  checkDuplicateSubmission,
  sendLeadEmails,
  getEmailProviderStatus,
  getRecipients,
} from '../../api-core/enquiryHandler.js';

export async function handler(event) {
  const path = event.path || '';
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };

  if (event.httpMethod === 'GET' && path.endsWith('/health')) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        email: getEmailProviderStatus(),
        recipientsCount: getRecipients().length,
      }),
    };
  }

  if (event.httpMethod === 'GET' && path.endsWith('/config')) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        whatsappNumber: process.env.WHATSAPP_NUMBER || process.env.VITE_WHATSAPP_NUMBER || '',
        businessEmail: process.env.VITE_BUSINESS_EMAIL || '',
        businessLocation: process.env.VITE_BUSINESS_LOCATION || '',
      }),
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ ok: false, error: 'Method not allowed' }),
    };
  }

  let payload;
  try {
    payload = event.body ? JSON.parse(event.body) : {};
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: 'Invalid JSON payload' }),
    };
  }

  const validation = validateEnquiryPayload(payload);
  if (validation.isSpam) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: 'Submission rejected.' }),
    };
  }
  if (!validation.valid) {
    return {
      statusCode: 422,
      headers,
      body: JSON.stringify({
        ok: false,
        error: 'Please check the highlighted fields and try again.',
        fieldErrors: validation.errors,
      }),
    };
  }

  if (checkDuplicateSubmission(validation.data)) {
    return {
      statusCode: 429,
      headers,
      body: JSON.stringify({
        ok: false,
        error: 'Your enquiry was just submitted. Please wait a few moments before submitting again.',
      }),
    };
  }

  const enquiryId = 'NG-' + crypto.randomBytes(4).toString('hex').toUpperCase();
  const submittedAt =
    new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' IST';

  try {
    const delivery = await sendLeadEmails(validation.data, enquiryId, submittedAt);
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        enquiryId,
        submittedAt,
        emailSent: true,
        recipients: delivery.recipients,
      }),
    };
  } catch (err) {
    console.error(`[Netlify Email Failure] ${enquiryId}:`, err.message);
    return {
      statusCode: err.code === 'EMAIL_NOT_CONFIGURED' ? 503 : 502,
      headers,
      body: JSON.stringify({
        ok: false,
        emailSent: false,
        enquiryId,
        error:
          err.code === 'EMAIL_NOT_CONFIGURED'
            ? 'Email delivery is not configured yet on the server. Your details are preserved—please retry once configured or reach us on WhatsApp.'
            : 'We could not deliver your enquiry email right now. Your details are preserved—please retry or contact us via WhatsApp.',
      }),
    };
  }
}
