import nodemailer from 'nodemailer';
import {
  ALERT_SMTP_HOST,
  ALERT_SMTP_PORT,
  ALERT_SMTP_USER,
  ALERT_SMTP_PASS,
  ALERT_EMAIL_TO,
  ALERT_EMAIL_FROM,
} from 'astro:env/server';

/**
 * Emails the site owner when a form submission could not be stored in Baserow,
 * including the submission itself so it can be added by hand and nothing is lost.
 * Independent of Baserow on purpose. Returns true when the email was accepted by the SMTP server.
 */
export async function sendFailureAlert({
  form,
  table,
  error,
  fields,
}: {
  form: string;
  table: string;
  error: unknown;
  fields: Record<string, string>;
}): Promise<boolean> {
  if (!ALERT_SMTP_HOST || !ALERT_SMTP_USER || !ALERT_SMTP_PASS || !ALERT_EMAIL_TO) {
    console.error('[alert] SMTP not configured; failure alert not sent');
    return false;
  }

  const reason = error instanceof Error ? error.message : String(error);
  const lines = Object.entries(fields).map(([key, value]) => `${key}: ${value}`);
  const text = [
    `Een inzending via het formulier "${form}" op lade.be kon niet in Baserow bewaard worden.`,
    '',
    `Fout: ${reason}`,
    `Tijd: ${new Date().toISOString()}`,
    `Omgeving: ${process.env.VERCEL_ENV ?? 'lokaal'}`,
    '',
    `De inzending (voeg ze manueel toe in Baserow, tabel ${table}):`,
    ...lines,
    '',
    'Controleer in Vercel of BASEROW_TOKEN en de tabel-ID’s kloppen, en of Baserow bereikbaar is.',
    'De bezoeker kreeg een bevestiging te zien, omdat deze mail de inzending bewaart.',
  ].join('\n');

  try {
    const transport = nodemailer.createTransport({
      host: ALERT_SMTP_HOST,
      port: ALERT_SMTP_PORT,
      secure: ALERT_SMTP_PORT === 465,
      auth: { user: ALERT_SMTP_USER, pass: ALERT_SMTP_PASS },
      connectionTimeout: 4000,
      greetingTimeout: 4000,
      socketTimeout: 5000,
    });
    await transport.sendMail({
      from: ALERT_EMAIL_FROM ?? ALERT_SMTP_USER,
      to: ALERT_EMAIL_TO,
      subject: `Lade: inzending "${form}" kon niet in Baserow bewaard worden`,
      text,
    });
    return true;
  } catch (mailError) {
    console.error('[alert] failure alert could not be sent', mailError);
    return false;
  }
}
