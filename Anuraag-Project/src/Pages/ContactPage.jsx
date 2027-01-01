import { motion } from 'framer-motion';
import { fadeInUp } from '../animations';
import { trackCtaClick, trackConsultationBookingClick } from '../utils/analytics';
import { openCalendlyPopup } from '../utils/calendly';
import { CONSULTATIONS, CONSULTATION_FACTS } from './consultations';
import LeadForm from './LeadForm';
import styles from './ContactPage.module.css';

/**
 * ContactPage — the Contact page (redesigned December 2026).
 *   1. Book a consultation: the two paid options, side by side, with his
 *      photo. This comes first because it is what the page is for now.
 *   2. General enquiries: speaking, board, media and academic messages go
 *      through the form, with a LinkedIn link as an alternative.
 *
 * Props:
 *   content - the "contact" entry from pageContent.js
 *             ({ hero, form, cta } are used here)
 */

// Shared fade-in for each part of the page.
const reveal = { variants: fadeInUp, initial: 'hidden', animate: 'visible' };

// Opens the chosen consultation's Calendly page in a pop-up. The buttons
// are real links, so "open in new tab" still works too.
function bookConsultation(event, option) {
  event.preventDefault();
  trackCtaClick(option.label, 'contact_booking', option.url);
  trackConsultationBookingClick(option, 'contact_booking'); // GA4 key event
  openCalendlyPopup(option.url);
}

export default function ContactPage({ content }) {
  const { hero, form, cta } = content;

  return (
    <>
      {/* ---------- 1. Book a consultation ---------- */}
      <section className={styles.section} id="book-a-consultation" aria-labelledby="contact-title">
        <motion.div className={`${styles.wrap} ${styles.bookingGrid}`} {...reveal}>
          <div>
            <p className={styles.eyebrow}>CONTACT · CONSULTATIONS</p>
            <h1 className={styles.title} id="contact-title">Book a consultation with me</h1>
            <p className={styles.intro}>
              A one-on-one video call with me on your business, leadership or family
              business questions. Pick a length, choose a time that suits you and pay securely online.
            </p>

            {/* One card per option: length, price, one line, button. The text here
                is in the first person (client request, December 2026). */}
            <ul className={styles.options}>
              {CONSULTATIONS.map((option) => (
                <li className={styles.option} key={option.url}>
                  <p className={styles.optionLength}>{option.minutes} minutes</p>
                  <p className={styles.optionPrice}>{option.price}</p>
                  <p className={styles.optionText}>{option.text}</p>
                  <a
                    className={styles.button}
                    href={option.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => bookConsultation(event, option)}
                  >
                    Book {option.minutes} min
                  </a>
                </li>
              ))}
            </ul>

            <p className={styles.facts}>{CONSULTATION_FACTS.join(' · ')}</p>
          </div>

          {hero && (
            <div className={styles.photoFrame}>
              <img className={styles.photo} src={hero.src} alt={hero.alt} width="720" height="900" />
            </div>
          )}
        </motion.div>
      </section>

      {/* ---------- 2. General enquiries ---------- */}
      <section className={`${styles.section} ${styles.tinted}`} id="enquiries" aria-labelledby="enquiries-title">
        <motion.div className={`${styles.wrap} ${styles.enquiryGrid}`} {...reveal}>
          <div>
            <p className={styles.eyebrow}>GENERAL ENQUIRIES</p>
            <h2 className={styles.subtitle} id="enquiries-title">Speaking, board, media and academic</h2>
            <p className={styles.intro}>
              For speaking invitations, board and advisory roles, media requests and academic enquiries,
              send a message and the team will reply by email.
            </p>
            {cta && (
              <a className={styles.outlineButton} href={cta.to} target="_blank" rel="noopener noreferrer">
                {cta.label} <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          {/* "form" holds the settings for LeadForm; {...form} passes each one on */}
          {form && <LeadForm {...form} />}
        </motion.div>
      </section>
    </>
  );
}
