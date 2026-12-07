// Paid one-on-one consultations with Dr. Guglaani, booked on Calendly
// (December 2026). Used by the Contact page and the welcome pop-up, so a
// price or link changed here changes everywhere.
//
// Each button opens the Calendly booking page in a pop-up (utils/calendly.js);
// Calendly takes the payment through Stripe. Prices set by the team, in USD.
//   minutes - length of the call
//   price   - shown as written
//   label   - the short button text
//   text    - one line about what the session is for
//   url     - the Calendly booking page
export const CONSULTATIONS = [
  {
    minutes: 30,
    price: '$139',
    label: '30 min · $139',
    text: 'A focused session where we work through one business, leadership or family business question.',
    url: 'https://calendly.com/anuraagguglaani-avto/30-minute-consultation-with-dr-anuraag-guglaani'
  },
  {
    minutes: 60,
    price: '$219',
    label: '60 min · $219',
    text: 'Time for us to look in depth at your strategy, growth, governance or succession.',
    url: 'https://calendly.com/anuraagguglaani-avto/60-minute-consultation-with-dr-anuraag-guglaani'
  }
];

// The small print under the booking options.
export const CONSULTATION_FACTS = ['Video call on Google Meet', 'Secure payment by Stripe', 'Prices in USD'];
