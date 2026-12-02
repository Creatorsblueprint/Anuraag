import { VideoCard } from './PhotoGallery';
import { LATEST_UPDATES, UPCOMING_EVENTS } from './newsAndEvents';
import styles from './Updates.module.css';

/**
 * Updates — the news part of the Insights page: the latest news (with
 * videos) and the events Dr. Guglaani is going to next. The entries live in
 * newsAndEvents.js, so adding news or an event means editing that file only.
 */

// Today's date as 'YYYY-MM-DD' in the visitor's own time zone, so it can be
// compared directly with the dates in newsAndEvents.js.
function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// '2026-12-09' -> 'Wed 9 Dec 2026'. The "T00:00" makes the browser read the
// date as local time, so it never shifts to the day before.
function formatDate(date) {
  return new Date(`${date}T00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export default function Updates() {
  // Only events from today onwards; past ones drop off automatically.
  const events = UPCOMING_EVENTS.filter((event) => event.date >= today());

  return (
    <section className={styles.section} id="updates" aria-labelledby="updates-title">
      <div className={styles.wrap}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>NEWS AND UPDATES</p>
          <h2 className={styles.heading} id="updates-title">Latest from Dr. Guglaani</h2>
        </header>

        {/* Latest news, each with its date and an optional video */}
        <div className={styles.news}>
          {LATEST_UPDATES.map((update) => (
            <article className={styles.newsItem} key={`${update.date} ${update.title}`}>
              <p className={styles.date}>{formatDate(update.date)}</p>
              <h3 className={styles.newsTitle}>{update.title}</h3>
              <p className={styles.newsText}>{update.text}</p>
              {update.video && <VideoCard video={update.video} />}
            </article>
          ))}
        </div>

        {/* Upcoming events */}
        <h3 className={styles.subheading}>Upcoming events</h3>
        {events.length === 0 ? (
          <p className={styles.empty}>New events will be listed here soon.</p>
        ) : (
          <ul className={styles.events}>
            {events.map((event) => (
              <li className={styles.event} key={`${event.date} ${event.title}`}>
                <div className={styles.eventCopy}>
                  <p className={styles.date}>
                    {formatDate(event.date)} · {event.time}
                  </p>
                  <p className={styles.eventTitle}>{event.title}</p>
                  {event.role && <p className={styles.eventRole}>{event.role}</p>}
                  <p className={styles.eventPlace}>{event.place}</p>
                </div>
                {/* Small poster; a click opens it full size in a new tab */}
                {event.poster && (
                  <a className={styles.posterLink} href={event.poster} target="_blank" rel="noopener noreferrer">
                    <img className={styles.poster} src={event.poster} alt={`Poster for ${event.title}`} loading="lazy" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
