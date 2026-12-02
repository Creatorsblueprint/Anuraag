// News and events shown on the Insights page by Updates.jsx.
// To add something new, add an entry at the TOP of the right list.
// Pictures go in public/updates.

// Latest news, newest first.
//   date  - 'YYYY-MM-DD'
//   title - short headline
//   text  - one or two sentences
//   video - optional YouTube video: { youtube, title, text, meta }
//           (youtube = the id at the end of the link; plays in a pop-up)
export const LATEST_UPDATES = [
  {
    date: '2026-11-22',
    title: 'World record digital book launch',
    text: 'Highlights from the world record digital launch of You Will Not Fly, held live on Zoom on 22 November 2026.',
    video: {
      youtube: 'naCAPPeEF8o', // https://youtu.be/naCAPPeEF8o (made by marketing)
      title: 'You Will Not Fly: World Record Digital Book Launch',
      text: 'Watch the highlights of the world record launch.',
      meta: 'YouTube video'
    }
  }
];

// Upcoming events, in date order. An event disappears from the page on
// its own the day after its date, so old events do not need removing.
//   date   - 'YYYY-MM-DD'
//   time   - shown as written (UAE time)
//   title  - the event name
//   role   - optional: what Dr. Guglaani is doing there
//   place  - where it is
//   poster - optional picture in public/updates (opens full size on click)
// List sent by the team on 2 December 2026.
export const UPCOMING_EVENTS = [
  {
    date: '2026-12-09',
    time: '9:00 to 10:00 am',
    title: 'Breakthrough Moment podcast with Zac Deane',
    role: 'Podcast guest',
    place: 'Online'
  },
  {
    date: '2026-12-09',
    time: '6:30 pm',
    title: 'Tablon Global Investors Dinner',
    place: 'Expo City Dubai'
  },
  {
    date: '2026-12-12',
    time: '10:00 am',
    title: 'Falcons of Majlis Season 2 registrations opening and the first Indo-UAE Prop Expo',
    role: 'VIP invitation',
    place: 'The Ritz-Carlton, DIFC, Dubai',
    poster: '/updates/falcons-season-2-invitation.webp'
  },
  {
    date: '2026-12-12',
    time: '12:00 to 12:45 pm (to be confirmed)',
    title: 'XLRI Jamshedpur guest session',
    role: 'Guest speaker for the Executive MBA cohort',
    place: 'Hyatt Place Dubai Jumeirah'
  },
  {
    date: '2026-12-12',
    time: '2:00 to 10:00 pm (his slot to be confirmed)',
    title: 'Business Leaders & Investors Conclave',
    role: 'Keynote speaker and investor panel',
    place: 'DoubleTree by Hilton, M Square, BurJuman, Dubai',
    poster: '/updates/business-leaders-investors-conclave.jpg'
  }
];
