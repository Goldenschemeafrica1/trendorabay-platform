/**
 * Email Service — ZeptoMail (Zoho) transactional email
 * Docs: https://www.zoho.com/zeptomail/help/api/email-sending.html
 *
 * Required env vars:
 *   ZEPTOMAIL_TOKEN   – ZeptoMail API token (Send Mail permission)
 *   ZEPTOMAIL_FROM    – verified sender address, e.g. hello@yourdomain.com
 *   ZEPTOMAIL_FROM_NAME – optional display name (default: Trendorabay)
 */

import logger from '../config/logger.js';

const ZEPTOMAIL_ENDPOINT = 'https://api.zeptomail.com/v1.1/email';

const getConfig = () => ({
  token: process.env.ZEPTOMAIL_TOKEN,
  from: process.env.ZEPTOMAIL_FROM,
  fromName: process.env.ZEPTOMAIL_FROM_NAME || 'Trendorabay'
});

/**
 * Send a transactional email via ZeptoMail.
 * Returns { success: true } or { success: false, error }.
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const { token, from, fromName } = getConfig();

  if (!token || !from) {
    logger.warn('[email] ZEPTOMAIL_TOKEN or ZEPTOMAIL_FROM not configured — skipping email', { to });
    return { success: false, error: 'Email not configured' };
  }

  const recipients = Array.isArray(to) ? to : [to];

  try {
    const response = await fetch(ZEPTOMAIL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Zoho-enczapikey ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: { address: from, name: fromName },
        to: recipients.map((address) => ({ email_address: { address } })),
        subject,
        ...(html ? { htmlbody: html } : {}),
        ...(text ? { textbody: text } : {})
      })
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      logger.error('[email] ZeptoMail send failed', { status: response.status, body: body.slice(0, 500), to: recipients });
      return { success: false, error: `ZeptoMail ${response.status}` };
    }

    logger.info('[email] Sent', { to: recipients, subject });
    return { success: true };
  } catch (error) {
    logger.error('[email] Failed to send email', { error: error.message, to: recipients });
    return { success: false, error: error.message };
  }
};

const baseUrl = () => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');

const emailShell = (title, bodyHtml) => `
  <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#1a1815">
    <h2 style="margin:0 0 16px;font-size:20px">${title}</h2>
    ${bodyHtml}
    <hr style="border:none;border-top:1px solid #e8e1d7;margin:24px 0">
    <p style="font-size:12px;color:#857d73">Trendorabay — stories, products and opportunities shaping Africa.</p>
  </div>`;

export const sendWelcomeEmail = async (email, name) => {
  const greeting = name ? `Hi ${name},` : 'Hi there,';
  return sendEmail({
    to: email,
    subject: 'Welcome to Trendorabay',
    html: emailShell(
      'Welcome to Trendorabay',
      `<p>${greeting}</p>
       <p>Your account is ready. Explore stories, discover products from African brands, and find opportunities — all in one place.</p>
       <p><a href="${baseUrl()}" style="display:inline-block;background:#111318;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700">Open Trendorabay</a></p>`
    )
  });
};

export const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${baseUrl()}/forgot-password?token=${encodeURIComponent(resetToken)}`;
  return sendEmail({
    to: email,
    subject: 'Reset your Trendorabay password',
    html: emailShell(
      'Reset your password',
      `<p>We received a request to reset the password for your Trendorabay account.</p>
       <p><a href="${resetUrl}" style="display:inline-block;background:#111318;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700">Reset password</a></p>
       <p style="font-size:12px;color:#857d73">This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>`
    ),
    text: `Reset your Trendorabay password: ${resetUrl}\n\nThis link expires in 1 hour.`
  });
};
