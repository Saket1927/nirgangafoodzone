import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import {
  validateEnquiryPayload,
  checkDuplicateSubmission,
  sendLeadEmails,
  getEmailProviderStatus,
  getRecipients,
} from '../api-core/enquiryHandler.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.jsonl');
const PORT = Number(process.env.PORT || 3001);

const DEFAULT_WHATSAPP_NUMBERS = ['918180922746', '917506999419'];

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

function persistLeadBackup(record) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.appendFileSync(ENQUIRIES_FILE, JSON.stringify(record) + '\n', 'utf8');
    return true;
  } catch (err) {
    console.error('[Lead Backup Error]', err.message);
    return false;
  }
}

function getConfiguredWhatsAppNumbers() {
  const raw = process.env.WHATSAPP_NUMBERS || process.env.WHATSAPP_NUMBER || '';
  const parsed = raw
    .split(',')
    .map((n) => n.replace(/\D/g, '').trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_WHATSAPP_NUMBERS;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store').json({
    ok: true,
    email: getEmailProviderStatus(),
    recipientsCount: getRecipients().length,
  });
});

// Public runtime configuration
app.get('/api/config', (_req, res) => {
  res.set('Cache-Control', 'no-store').json({
    whatsappNumbers: getConfiguredWhatsAppNumbers(),
    businessEmail: process.env.VITE_BUSINESS_EMAIL || '',
    businessLocation: process.env.VITE_BUSINESS_LOCATION || '',
  });
});

// Enquiry submission handler (Quotation + Contact forms)
async function handleEnquirySubmission(req, res) {
  const payload = req.body;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
  }

  const validation = validateEnquiryPayload(payload);
  if (validation.isSpam) {
    return res.status(400).json({ ok: false, error: 'Submission rejected.' });
  }
  if (!validation.valid) {
    return res.status(422).json({
      ok: false,
      error: 'Please check the highlighted fields and try again.',
      fieldErrors: validation.errors,
    });
  }

  if (checkDuplicateSubmission(validation.data)) {
    return res.status(429).json({
      ok: false,
      error: 'Your enquiry was just submitted. Please wait a few moments before submitting again.',
    });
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
    persistLeadBackup({
      enquiryId,
      submittedAt,
      status: 'sent',
      provider: delivery.provider,
      recipients: delivery.recipients,
      data: validation.data,
    });

    return res.status(200).json({
      ok: true,
      enquiryId,
      submittedAt,
      emailSent: true,
      recipients: delivery.recipients,
    });
  } catch (err) {
    console.error(`[Email Delivery Failed] ${enquiryId}:`, err.message);
    const saved = persistLeadBackup({
      enquiryId,
      submittedAt,
      status: 'email_failed',
      error: err.message,
      data: validation.data,
    });

    const statusCode = err.code === 'EMAIL_NOT_CONFIGURED' ? 503 : 502;
    return res.status(statusCode).json({
      ok: false,
      emailSent: false,
      savedBackup: saved,
      enquiryId,
      error:
        err.code === 'EMAIL_NOT_CONFIGURED'
          ? 'Email delivery is not configured yet on the server. Your details have been preserved—please retry once configured or reach us on WhatsApp.'
          : 'We could not deliver your enquiry email right now. Your details have been preserved—please retry or contact us via WhatsApp.',
    });
  }
}

app.post('/api/enquiry', handleEnquirySubmission);
app.post('/api/quote', handleEnquirySubmission);
app.post('/api/contact', handleEnquirySubmission);

// Return 404 JSON for any unknown /api route
app.use('/api', (_req, res) => {
  res.status(404).json({ ok: false, error: 'API endpoint not found' });
});

// Serve production Vite build static assets
if (fs.existsSync(DIST_DIR)) {
  app.use(
    express.static(DIST_DIR, {
      index: false,
      maxAge: '7d',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );
}

// Proper SPA routing fallback so refreshing any page works cleanly
app.use((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(404).json({ ok: false, error: 'Not found' });
  }
  const indexFile = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexFile)) {
    return res
      .status(503)
      .type('text/plain')
      .send('Production build not found. Run npm run build first.');
  }
  res.set('Cache-Control', 'no-cache').sendFile(indexFile);
});

app.listen(PORT, '0.0.0.0', () => {
  const status = getEmailProviderStatus();
  console.log(
    `Nirgangaa Food Zone Express server listening on http://0.0.0.0:${PORT} (Email provider: ${status.provider})`
  );
});
