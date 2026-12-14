import http from 'node:http';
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

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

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

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Frontend build not found. Run npm run build first.');
    return;
  }

  const reqPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      email: getEmailProviderStatus(),
      recipientsCount: getRecipients().length,
    });
  }

  if (req.method === 'GET' && urlPath === '/api/config') {
    return sendJson(res, 200, {
      whatsappNumber: process.env.WHATSAPP_NUMBER || process.env.VITE_WHATSAPP_NUMBER || '',
      businessEmail: process.env.VITE_BUSINESS_EMAIL || '',
      businessLocation: process.env.VITE_BUSINESS_LOCATION || '',
    });
  }

  if (req.method === 'POST' && (urlPath === '/api/enquiry' || urlPath === '/api/quote' || urlPath === '/api/contact')) {
    let payload;
    try {
      payload = await readBody(req);
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }

    const validation = validateEnquiryPayload(payload);
    if (validation.isSpam) {
      return sendJson(res, 400, { ok: false, error: 'Submission rejected.' });
    }
    if (!validation.valid) {
      return sendJson(res, 422, {
        ok: false,
        error: 'Please check the highlighted fields and try again.',
        fieldErrors: validation.errors,
      });
    }

    if (checkDuplicateSubmission(validation.data)) {
      return sendJson(res, 429, {
        ok: false,
        error: 'Your enquiry was just submitted. Please wait a few moments before submitting again.',
      });
    }

    const enquiryId = 'NG-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    const submittedAt = new Date().toLocaleString('en-IN', {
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

      return sendJson(res, 200, {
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
      return sendJson(res, statusCode, {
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

  if (req.method === 'GET') {
    return serveStatic(req, res);
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
});

server.listen(PORT, () => {
  const status = getEmailProviderStatus();
  console.log(
    `Nirgangaa Food Zone server running on http://localhost:${PORT} (Email provider: ${status.provider})`
  );
});
