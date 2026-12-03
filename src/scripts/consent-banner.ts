import { getConsent, setConsent, type Consent } from './consent';

const banner = document.querySelector<HTMLElement>('[data-consent-banner]');

function open() {
  if (!banner) return;
  banner.hidden = false;
}

function close() {
  if (banner) banner.hidden = true;
}

if (banner) {
  // Ask only when there is no choice yet (GPC counts as a choice: "Liever niet").
  if (getConsent() === null) open();

  banner.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-consent]');
    if (!button) return;
    setConsent(button.dataset.consent as Consent);
    close();
  });
}

// "Privacyvoorkeuren" in the footer reopens the banner to change the choice.
document.addEventListener('click', (event) => {
  if ((event.target as Element).closest('[data-consent-open]')) {
    event.preventDefault();
    open();
    banner?.querySelector<HTMLButtonElement>('[data-consent="granted"]')?.focus();
  }
});
