/**
 * Client-side handling for the waitlist forms and the survey.
 * Entries are posted to the site's own API routes (src/pages/api), which store them in Baserow.
 */
import { initBotId } from 'botid/client/core';
import { PROTECTED_ROUTES } from '../lib/protect-routes';
import { track } from './analytics';

// Vercel BotID: an invisible check that attaches a proof-of-browser to the protected fetch calls below.
initBotId({ protect: [...PROTECTED_ROUTES] });

async function post(path: string, payload: Record<string, unknown>) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
}

function setStatus(form: HTMLFormElement, message: string) {
  const status = form.querySelector<HTMLElement>('[data-status]');
  if (status) status.textContent = message;
}

function honeypot(form: HTMLFormElement) {
  return form.querySelector<HTMLInputElement>('input[name="website"]')?.value ?? '';
}

const FAILED = 'Dat lukte niet. Probeer het later nog eens.';

/** Sends "Form Start" once, on the first focus or change inside a form. */
function trackStart(form: HTMLFormElement, name: string, source: string | null = null) {
  const start = () => {
    track('Form Start', { form: name, source });
    form.removeEventListener('focusin', start);
    form.removeEventListener('change', start);
  };
  form.addEventListener('focusin', start);
  form.addEventListener('change', start);
}

function trackError(name: string, reason: 'validation' | 'server') {
  track('Form Error', { form: name, reason });
}

for (const form of document.querySelectorAll<HTMLFormElement>('[data-waitlist-form]')) {
  trackStart(form, 'waitlist', form.dataset.source ?? null);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = form.querySelector<HTMLInputElement>('input[type="email"]');
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!input) return;

    const email = input.value.trim();
    if (!email || !input.checkValidity()) {
      input.setAttribute('aria-invalid', 'true');
      setStatus(form, 'Vul een geldig e-mailadres in, bijvoorbeeld naam@bedrijf.be.');
      trackError('waitlist', 'validation');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');

    if (button) button.disabled = true;
    setStatus(form, '');
    try {
      await post('/api/waitlist', { email, source: form.dataset.source, website: honeypot(form) });
      form.reset();
      setStatus(form, 'Bedankt! We laten van ons horen zodra er een plek vrijkomt.');
      track('Waitlist Signup', { source: form.dataset.source ?? null });
    } catch {
      setStatus(form, FAILED);
      trackError('waitlist', 'server');
    } finally {
      if (button) button.disabled = false;
    }
  });
}

for (const form of document.querySelectorAll<HTMLFormElement>('[data-survey-form]')) {
  trackStart(form, 'survey');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const answers = {
      bron: data.getAll('bron'),
      grootte: data.get('grootte'),
      eerst: data.get('eerst'),
    };

    if (!answers.bron.length && !answers.grootte && !answers.eerst) {
      setStatus(form, 'Kies bij minstens één vraag een antwoord.');
      trackError('survey', 'validation');
      return;
    }

    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    setStatus(form, '');
    try {
      await post('/api/survey', { ...answers, website: honeypot(form) });
      form.reset();
      setStatus(form, 'Bedankt voor je antwoorden!');
      // Only the predefined options of the two single-choice questions (2-property limit).
      track('Survey Submitted', {
        grootte: typeof answers.grootte === 'string' ? answers.grootte : 'geen antwoord',
        eerst: typeof answers.eerst === 'string' ? answers.eerst : 'geen antwoord',
      });
    } catch {
      setStatus(form, FAILED);
      trackError('survey', 'server');
    } finally {
      if (button) button.disabled = false;
    }
  });
}

for (const form of document.querySelectorAll<HTMLFormElement>('[data-contact-form]')) {
  trackStart(form, 'contact');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = ['name', 'email', 'message'].map(
      (name) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement,
    );

    let firstInvalid: HTMLInputElement | HTMLTextAreaElement | undefined;
    for (const field of fields) {
      const valid = field.value.trim() !== '' && field.checkValidity();
      if (valid) field.removeAttribute('aria-invalid');
      else field.setAttribute('aria-invalid', 'true');
      if (!valid && !firstInvalid) firstInvalid = field;
    }
    if (firstInvalid) {
      setStatus(form, 'Vul je naam, een geldig e-mailadres en een bericht van minstens 10 tekens in.');
      trackError('contact', 'validation');
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    setStatus(form, '');
    try {
      await post('/api/contact', {
        name: data.get('name'),
        company: data.get('company'),
        email: data.get('email'),
        message: data.get('message'),
        website: honeypot(form),
      });
      form.reset();
      setStatus(form, 'Bedankt voor je bericht! We antwoorden zo snel mogelijk.');
      track('Contact Submitted');
    } catch {
      setStatus(form, FAILED);
      trackError('contact', 'server');
    } finally {
      if (button) button.disabled = false;
    }
  });
}
