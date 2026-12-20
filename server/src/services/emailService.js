import nodemailer from 'nodemailer';

export function getEmailConfig() {
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  const user = (process.env.EMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.EMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const senderEmail = (process.env.EMAIL_FROM_ADDRESS || user || '').trim();

  if (brevoKey && senderEmail) {
    return {
      configured: true,
      mode: 'brevo',
      apiKey: brevoKey,
      senderEmail,
      senderName: process.env.EMAIL_FROM_NAME?.trim() || 'AlgoVault',
    };
  }

  if (user && pass) {
    return {
      configured: true,
      mode: 'smtp',
      user,
      pass,
      host: host || null,
      port,
      from: process.env.EMAIL_FROM?.trim() || `AlgoVault <${user}>`,
    };
  }

  return { configured: false, mode: null };
}

function buildResetEmailContent(name, resetCode) {
  const safeName = name ? String(name).split(' ')[0] : 'there';
  const subject = 'AlgoVault — Your Password Reset Code';
  const text = `Hi ${safeName},\n\nYour AlgoVault password reset code is:\n\n${resetCode}\n\nThis code expires in 15 minutes. If you didn't request this, you can safely ignore this email.\n\n— AlgoVault`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; background: #0f131b; color: #f1f5f9; border-radius: 16px; border: 1px solid #263042;">
      <h2 style="margin: 0 0 8px; color: #ffffff; font-size: 20px;">AlgoVault Password Reset</h2>
      <p style="margin: 0 0 18px; color: #cbd5e1; font-size: 14px; line-height: 1.5;">
        Hi ${safeName}, use the code below to set a new password for your AlgoVault account:
      </p>
      <div style="padding: 16px; background: #182032; border: 1px solid #7c3aed; border-radius: 12px; text-align: center; font-family: monospace; font-size: 22px; font-weight: 700; letter-spacing: 2px; color: #d4f82d;">
        ${resetCode}
      </div>
      <p style="margin: 18px 0 0; color: #94a3b8; font-size: 12px; line-height: 1.5;">
        This code expires in <strong>15 minutes</strong> and can only be used once. If you did not request a password reset, you can safely ignore this email.
      </p>
    </div>
  `;
  return { subject, text, html };
}

export async function sendPasswordResetEmail({ to, name, resetCode }) {
  const cfg = getEmailConfig();
  if (!cfg.configured) {
    return { sent: false, reason: 'not_configured' };
  }

  const { subject, text, html } = buildResetEmailContent(name, resetCode);

  // Brevo HTTPS API (works reliably on Render free tier where SMTP ports are blocked!)
  if (cfg.mode === 'brevo') {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': cfg.apiKey,
      },
      body: JSON.stringify({
        sender: { name: cfg.senderName, email: cfg.senderEmail },
        to: [{ email: to, name: name || to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || `Brevo email API failed (${res.status})`);
    }
    return { sent: true, mode: 'brevo' };
  }

  // Gmail / custom SMTP via Nodemailer
  const transporter = cfg.host
    ? nodemailer.createTransport({
        host: cfg.host,
        port: cfg.port,
        secure: cfg.port === 465,
        auth: { user: cfg.user, pass: cfg.pass },
      })
    : nodemailer.createTransport({
        service: 'gmail',
        auth: { user: cfg.user, pass: cfg.pass },
      });

  await transporter.sendMail({
    from: cfg.from,
    to,
    subject,
    text,
    html,
  });

  return { sent: true, mode: 'smtp' };
}
