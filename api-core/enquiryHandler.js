import nodemailer from 'nodemailer';

const DEFAULT_RECIPIENTS = [
  'saketdevadiga1927@gmail.com',
  'twistprints@gmail.com',
];

// In-memory recent-submission cache to guard against accidental double-clicks
const recentSubmissions = new Map();
const DEDUPE_WINDOW_MS = 30_000;

export function getRecipients() {
  const raw = process.env.LEAD_EMAIL_TO || '';
  const parsed = raw
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);
  // Always guarantee both required recipients receive every lead
  const merged = new Set([...DEFAULT_RECIPIENTS, ...parsed]);
  return Array.from(merged);
}

export function getEmailProviderStatus() {
  if (process.env.RESEND_API_KEY?.trim()) {
    const hasVerifiedSender = Boolean(process.env.LEAD_EMAIL_FROM?.trim());
    return { configured: hasVerifiedSender, provider: 'resend', hasVerifiedSender };
  }
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    return { configured: true, provider: 'smtp', hasVerifiedSender: true };
  }
  return { configured: false, provider: 'none', hasVerifiedSender: false };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function validateEnquiryPayload(payload) {
  const errors = {};
  const enquiryType = payload?.enquiryType === 'contact' ? 'contact' : 'quote';

  // Honeypot spam trap
  if (payload?.website && String(payload.website).trim() !== '') {
    return { isSpam: true, errors: { form: 'Invalid submission.' } };
  }

  const name = String(payload?.name || '').trim();
  const company = String(payload?.company || '').trim();
  const phone = String(payload?.phone || '').trim();
  const email = String(payload?.email || '').trim();
  const industry = String(payload?.industry || '').trim();
  const categories = Array.isArray(payload?.categories)
    ? payload.categories.map((c) => String(c).trim()).filter(Boolean)
    : String(payload?.category || '')
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
  const menuItems = Array.isArray(payload?.menuItems)
    ? payload.menuItems.map((m) => String(m).trim()).filter(Boolean)
    : [];
  const dietary = String(payload?.dietary || '').trim();
  const quantity = String(payload?.quantity || '').trim();
  const deliveryDate = String(payload?.deliveryDate || '').trim();
  const deliveryTime = String(payload?.deliveryTime || '').trim();
  const deliveryLocation = String(payload?.deliveryLocation || '').trim();
  const notes = String(payload?.notes || '').trim();

  if (name.length < 2) errors.name = 'Please enter contact person name.';
  if (company.length < 2) errors.company = 'Please enter company or organisation name.';

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    errors.phone = 'Please enter a valid 10–15 digit mobile number.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (enquiryType === 'quote') {
    if (categories.length === 0) {
      errors.categories = 'Please select at least one food packet category.';
    }
    const qtyNum = Number(quantity);
    if (!quantity || Number.isNaN(qtyNum) || qtyNum < 1) {
      errors.quantity = 'Please enter required packet quantity.';
    }
    if (!deliveryDate) {
      errors.deliveryDate = 'Please select a delivery date.';
    }
    if (deliveryLocation.length < 2) {
      errors.deliveryLocation = 'Please enter the delivery location.';
    }
  } else {
    if (notes.length < 5 && categories.length === 0) {
      errors.notes = 'Please share your food packet requirement.';
    }
  }

  return {
    isSpam: false,
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      enquiryType,
      name,
      company,
      phone,
      email,
      industry,
      categories,
      menuItems,
      dietary,
      quantity,
      deliveryDate,
      deliveryTime,
      deliveryLocation,
      notes,
    },
  };
}

export function checkDuplicateSubmission(data) {
  const now = Date.now();
  for (const [key, ts] of recentSubmissions.entries()) {
    if (now - ts > DEDUPE_WINDOW_MS) {
      recentSubmissions.delete(key);
    }
  }
  const fingerprint = JSON.stringify([
    data.enquiryType,
    data.email.toLowerCase(),
    data.phone.replace(/\D/g, ''),
    data.categories.join(','),
    data.quantity,
    data.deliveryDate,
  ]);
  const prev = recentSubmissions.get(fingerprint);
  if (prev && now - prev < DEDUPE_WINDOW_MS) {
    return true;
  }
  recentSubmissions.set(fingerprint, now);
  return false;
}

export function formatLeadEmail(data, enquiryId, submittedAt) {
  const subject =
    data.enquiryType === 'contact'
      ? `New Contact Enquiry – Nirgangaa Food Zone (${data.company})`
      : `New Bulk Food Packet Enquiry – Nirgangaa Food Zone (${data.quantity} packets)`;

  const categoryText = data.categories.length ? data.categories.join(', ') : 'Not specified';
  const menuText = data.menuItems.length ? data.menuItems.join(', ') : 'To be discussed';

  const rows = [
    ['Enquiry ID', enquiryId],
    ['Enquiry Type', data.enquiryType === 'contact' ? 'Direct Contact Enquiry' : 'Bulk Quotation Request'],
    ['Customer Name', data.name],
    ['Company / Organisation', data.company],
    ['Mobile Number', data.phone],
    ['Customer Email', data.email],
    ['Selected Industry', data.industry || 'Not specified'],
    ['Food Packet Category', categoryText],
    ['Selected Menu Items', menuText],
    ['Dietary Preference', data.dietary || 'Not specified'],
    ['Required Quantity', data.quantity || 'Not specified'],
    ['Delivery Date', data.deliveryDate || 'Not specified'],
    ['Delivery Time', data.deliveryTime || 'Not specified'],
    ['Delivery Location', data.deliveryLocation || 'Not specified'],
    ['Additional Instructions', data.notes || 'None'],
    ['Submitted At', submittedAt],
  ];

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');

  const htmlRows = rows
    .map(
      ([k, v]) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e6dfd1;font-weight:600;color:#0B2438;width:36%;background:#F7F2E8;">${escapeHtml(k)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e6dfd1;color:#1f2933;background:#FFFFFF;">${escapeHtml(v)}</td>
        </tr>`
    )
    .join('');

  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #d9cbb0;border-radius:8px;overflow:hidden;">
      <div style="background:#0B2438;color:#FFFFFF;padding:22px 24px;border-bottom:3px solid #C58A19;">
        <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#C58A19;font-weight:700;">Nirgangaa Food Zone</div>
        <h2 style="margin:6px 0 0;font-size:20px;font-weight:600;">${escapeHtml(subject)}</h2>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;">
        ${htmlRows}
      </table>
      <div style="padding:14px 20px;background:#F7F2E8;font-size:12px;color:#4a5568;">
        Reply directly to <strong>${escapeHtml(data.email)}</strong> or call <strong>${escapeHtml(data.phone)}</strong>.
      </div>
    </div>
  `;

  return { subject, text, html };
}

export async function sendLeadEmails(data, enquiryId, submittedAt) {
  const recipients = getRecipients();
  const { subject, text, html } = formatLeadEmail(data, enquiryId, submittedAt);

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const from = process.env.LEAD_EMAIL_FROM?.trim();
    if (!from) {
      const err = new Error(
        'Verified sender email (LEAD_EMAIL_FROM) is not configured on the server.'
      );
      err.code = 'EMAIL_NOT_CONFIGURED';
      throw err;
    }
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: recipients,
        reply_to: data.email,
        subject,
        html,
        text,
      }),
    });

    const body = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(body?.message || `Resend delivery failed (${resp.status})`);
    }
    return { provider: 'resend', messageId: body?.id || null, recipients };
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = String(process.env.SMTP_SECURE || 'false') === 'true' || port === 465;
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const from = process.env.LEAD_EMAIL_FROM?.trim() || `Nirgangaa Food Zone <${smtpUser}>`;
    const info = await transporter.sendMail({
      from,
      to: recipients.join(', '),
      replyTo: data.email,
      subject,
      text,
      html,
    });
    return { provider: 'smtp', messageId: info.messageId || null, recipients };
  }

  const err = new Error(
    'Email service is not configured. Please set RESEND_API_KEY or SMTP credentials on the server.'
  );
  err.code = 'EMAIL_NOT_CONFIGURED';
  throw err;
}
