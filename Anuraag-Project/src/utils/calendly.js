// Opens a Calendly booking page in Calendly's own pop-up on top of our page,
// so the visitor books (and pays) without leaving the site.
//
// Calendly's script and stylesheet are only loaded the first time someone
// clicks a booking button, so they do not slow the page down for everyone
// else. If they cannot be loaded (blocked, offline...), the booking page
// opens in a new tab instead, so booking always works.

const SCRIPT_URL = 'https://assets.calendly.com/assets/external/widget.js';
const STYLE_URL = 'https://assets.calendly.com/assets/external/widget.css';

// Remembers the loading in progress, so two quick clicks load it only once.
let loading = null;

function loadCalendly() {
  if (window.Calendly) return Promise.resolve();
  if (loading) return loading;

  loading = new Promise((resolve, reject) => {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = STYLE_URL;
    document.head.appendChild(style);

    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null; // let a later click try again
      reject(new Error('Calendly could not be loaded'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

// url - the Calendly booking page, e.g. https://calendly.com/name/30min
export async function openCalendlyPopup(url) {
  try {
    await loadCalendly();
    window.Calendly.initPopupWidget({ url });
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
