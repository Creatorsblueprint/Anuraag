import { useEffect, useState } from 'react';
import Link from '../router/Link';
import { isEventPromoActive } from '../EventPromo/eventPromo';
import { CONSULTATIONS } from '../Pages/consultations';
import { trackCtaClick } from '../utils/analytics';
import { openCalendlyPopup } from '../utils/calendly';
import { strikeNot } from '../utils/strikeNot';
import styles from './WelcomePopup.module.css';

// WelcomePopup — a one-time pop-up for new visitors (December 2026), built
// like the book launch event pop-up but about the two things the site now
// sells: paid consultations and the book.
//
// It appears a few seconds after the visitor lands, once per browser, and
// not on the pages where it would get in the way (Contact already shows the
// booking options; the event page has its own).

// Wait before showing, so it does not get in the way of the first look.
const POPUP_DELAY_MS = 6000;

// Pages where the pop-up never appears.
const HIDDEN_ON = ['contact', 'event'];

// Remembered in the visitor's browser once closed, so it is shown only once.
// (If storage is blocked, e.g. a private window, it may show again on a later
// visit, which is harmless.) Change the date part to show it to everyone again.
const SEEN_KEY = 'welcomePopupSeen-2026-12';

function hasSeenPopup() {
  try {
    return window.localStorage.getItem(SEEN_KEY) === 'yes';
  } catch {
    return false;
  }
}

function rememberPopupSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, 'yes');
  } catch {
    // Storage blocked: nothing to do.
  }
}

export default function WelcomePopup({ page }) {
  const [isOpen, setIsOpen] = useState(false);
  const allowedHere = !HIDDEN_ON.includes(page);

  // Open after a short wait, unless already seen, not wanted on this page,
  // or the event pop-up is still running (never two pop-ups at once).
  useEffect(() => {
    if (!allowedHere || hasSeenPopup() || isEventPromoActive()) return;
    const timer = setTimeout(() => setIsOpen(true), POPUP_DELAY_MS);
    return () => clearTimeout(timer); // cancelled if the visitor changes page first
  }, [allowedHere]);

  // While open: Esc closes it, and the page behind does not scroll.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  function close() {
    rememberPopupSeen();
    setIsOpen(false);
  }

  // Closes this pop-up and opens the chosen consultation in Calendly's.
  function book(event, option) {
    event.preventDefault();
    trackCtaClick(option.label, 'welcome_popup', option.url);
    close();
    openCalendlyPopup(option.url);
  }

  if (!isOpen || !allowedHere) return null;

  return (
    <div className={styles.overlay} onClick={close}>
      {/* stopPropagation: a click inside the box must not close it */}
      <div
        className={styles.popup}
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-popup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className={styles.close} onClick={close} aria-label="Close">
          ✕
        </button>

        <img className={styles.portrait} src="/heroes/contact.jpg" alt="" />

        <div className={styles.body}>
          <p className={styles.eyebrow}>WORK WITH DR. GUGLAANI</p>
          <h2 className={styles.title} id="welcome-popup-title">
            Talk to Dr. Anuraag Guglaani, or read his story
          </h2>

          {/* Offer 1: consultations */}
          <div className={styles.offer}>
            <p className={styles.offerTitle}>One-on-one consultation</p>
            <p className={styles.offerText}>A private video call on your business, leadership or family business.</p>
            <div className={styles.buttons}>
              {CONSULTATIONS.map((option) => (
                <a
                  key={option.url}
                  className={styles.button}
                  href={option.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => book(event, option)}
                >
                  {option.label}
                </a>
              ))}
            </div>
          </div>

          {/* Offer 2: the book */}
          <div className={`${styles.offer} ${styles.bookOffer}`}>
            <img className={styles.cover} src="/client_images/book_cover_front.jpg" alt="" />
            <div>
              <p className={styles.offerTitle}>{strikeNot('You Will Not Fly')}</p>
              <p className={styles.offerText}>His new book, in hardcover, paperback and digital editions.</p>
              <Link
                to="/book#purchase"
                className={styles.textLink}
                onClick={() => {
                  trackCtaClick('Get the book', 'welcome_popup', '/book#purchase');
                  close();
                }}
              >
                Get the book →
              </Link>
            </div>
          </div>

          <button type="button" className={styles.later} onClick={close}>
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
