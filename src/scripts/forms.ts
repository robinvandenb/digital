/**
 * Client-side handling for the waitlist forms and the survey.
 *
 * Submissions are POSTed as JSON to the endpoints below. They are not wired up yet:
 * set PUBLIC_WAITLIST_ENDPOINT / PUBLIC_SURVEY_ENDPOINT (e.g. in Vercel's project
 * environment variables) once there is somewhere to store sign-ups. Until then the
 * forms show their success state but nothing is sent.
 */
const WAITLIST_ENDPOINT: string | undefined = import.meta.env.PUBLIC_WAITLIST_ENDPOINT;
const SURVEY_ENDPOINT: string | undefined = import.meta.env.PUBLIC_SURVEY_ENDPOINT;

async function send(endpoint: string | undefined, payload: Record<string, unknown>) {
  if (!endpoint) {
    console.warn('[forms] No endpoint configured; submission not sent.', payload);
    return;
  }
  const response = await fetch(endpoint, {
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

for (const form of document.querySelectorAll<HTMLFormElement>('[data-waitlist-form]')) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = form.querySelector<HTMLInputElement>('input[type="email"]');
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!input) return;

    const email = input.value.trim();
    if (!email || !input.checkValidity()) {
      input.setAttribute('aria-invalid', 'true');
      setStatus(form, 'Vul een geldig e-mailadres in, bijvoorbeeld naam@bedrijf.be.');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');

    if (button) button.disabled = true;
    try {
      await send(WAITLIST_ENDPOINT, { email, source: form.id || 'waitlist' });
      form.reset();
      setStatus(form, 'Bedankt! We laten van ons horen zodra er een plek vrijkomt.');
    } catch {
      setStatus(form, 'Dat lukte niet. Probeer het later nog eens.');
    } finally {
      if (button) button.disabled = false;
    }
  });
}

for (const form of document.querySelectorAll<HTMLFormElement>('[data-survey-form]')) {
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
      return;
    }

    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    try {
      await send(SURVEY_ENDPOINT, answers);
      setStatus(form, 'Bedankt voor je antwoorden!');
    } catch {
      setStatus(form, 'Dat lukte niet. Probeer het later nog eens.');
    } finally {
      if (button) button.disabled = false;
    }
  });
}
