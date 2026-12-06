import { useEffect, useState } from 'react';
import Nav from './Nav/Nav';
import Home from './Home/Home';
import Ebook from './Ebook/Ebook';
import Story from './Story/Story';
import Diagnostics from './Diagnostics/Diagnostics';
import Roles from './Roles/Roles';
import Falcons from './Falcons/Falcons';
import Recognition from './Recognition/Recognition';
import Videos from './Videos/Videos';
import FAQ from './FAQ/FAQ';
import Contact from './Contact/Contact';
import StickyBook from './StickyBook/StickyBook';
import Footer from './Footer/Footer';
import PaymentSuccessModal from './Modals/PaymentSuccessModal';
import PaymentCancelModal from './Modals/PaymentCancelModal';
import EventPage from './Event/EventPage';
import PlaceholderPage from './Pages/PlaceholderPage';
import ContentPage from './Pages/ContentPage';
import { PAGE_CONTENT } from './Pages/pageContent';
import PreviewSignup from './Pages/PreviewSignup';
import PhotoGallery from './Pages/PhotoGallery';
import Updates from './Pages/Updates';
import ContactPage from './Pages/ContactPage';
import WelcomePopup from './Promo/WelcomePopup';
import { BOOK_ON_STAGE, IN_GOOD_COMPANY } from './Pages/photoGalleries';
import EventBanner from './EventPromo/EventBanner';
import EventCard from './EventPromo/EventCard';
import EventPopup from './EventPromo/EventPopup';
import { HomeIntro, Achievements, Testimonials, BookTeaser, ExploreBlocks, ContactStrip } from './HomeSections/HomeSections';
import { useRoute, navigate } from './router/router';
import { PAGES, OLD_ADDRESSES } from './router/routes';
import { trackPageView } from './utils/analytics';
import './App.css';

// Returns the sections that make up one page.
// "page" is one of the names listed in router/routes.js (PAGES).
function renderPage(page) {
  // About: the existing story, expertise (moved here from the homepage,
  // November 2026), roles and recognition sections, then photographs of
  // Dr. Guglaani with leaders he has met.
  if (page === 'about') {
    return (
      <>
        <Story />
        <Diagnostics />
        <Roles />
        <Recognition />
        <PhotoGallery gallery={IN_GOOD_COMPANY} />
      </>
    );
  }

  // Book: the existing book, questions and purchase sections, plus the
  // book launch card (until the event is over), the sign-up for the free
  // preview and photographs of the book at events.
  if (page === 'book') {
    return (
      <>
        <Ebook />
        <EventCard location="book" />
        <PreviewSignup />
        <PhotoGallery gallery={BOOK_ON_STAGE} />
        <FAQ />
        <Contact />
      </>
    );
  }

  // Simple pages whose text lives in pageContent.js.
  // A page with "sections" (Speaking, Board & Advisory, Academic, Media Kit)
  // is drawn as lists of cards; the others (Insights, Contact) as a short
  // centred page.
  const content = PAGE_CONTENT[page];

  // Media Kit: its cards and galleries, then the Falcons of Majlis feature
  // and the videos (moved here from the homepage, November 2026).
  if (page === 'media-kit') {
    return (
      <>
        <ContentPage content={content} />
        <Falcons />
        <Videos />
      </>
    );
  }

  // Contact: paid consultations first, then general enquiries (December 2026).
  if (page === 'contact') {
    return <ContactPage content={content} />;
  }

  // Insights: the sign-up page, then news and upcoming events (December 2026).
  if (page === 'insights') {
    return (
      <>
        <PlaceholderPage content={content} />
        <Updates />
      </>
    );
  }

  if (content) {
    return content.sections ? <ContentPage content={content} /> : <PlaceholderPage content={content} />;
  }

  // Home: kept short (client meeting, 19 November 2026). The opening section,
  // the book launch card (it hides itself once the event is over), then who
  // he is, achievements, testimonials, the book, his work, and contact.
  // The full sections are on the inner pages (About, Book, Media Kit...).
  return (
    <>
      <Home />
      <EventCard location="home" />
      <HomeIntro />
      <Achievements />
      <Testimonials />
      <BookTeaser />
      <ExploreBlocks />
      <ContactStrip />
    </>
  );
}

export default function App() {
  // The current address: path = which page, hash = which section (if any).
  const { path, hash, visit } = useRoute();

  // Which page to draw. An address we do not know shows the home page.
  const currentPage = PAGES[path] || PAGES[''];
  const page = currentPage.page;

  // An older short address such as /falcons: where its section lives now,
  // e.g. "/media-kit#falcons" (see OLD_ADDRESSES). Empty for normal pages.
  const oldAddressTarget = PAGES[path] ? '' : OLD_ADDRESSES[path] || '';

  // Stripe sends the buyer back with "?payment=success" or "?payment=cancel"
  // in the address. Each popup starts open when its word is there.
  // (The function inside useState runs only once, when the app first loads.)
  const [isSuccessOpen, setIsSuccessOpen] = useState(
    () => new URLSearchParams(window.location.search).get('payment') === 'success'
  );
  const [isCancelOpen, setIsCancelOpen] = useState(
    () => new URLSearchParams(window.location.search).get('payment') === 'cancel'
  );

  // Runs every time the visitor arrives at an address (first load and every navigation).
  useEffect(() => {
    // Send an older short address on to its new place. "replace" swaps the
    // address in the history, so the Back button skips the old one. This
    // effect then runs again for the new address.
    if (oldAddressTarget) {
      navigate(oldAddressTarget, { replace: true });
      return;
    }

    document.title = currentPage.title; // text in the browser tab

    // Report page changes to analytics. Not on the first load (visit 0): the
    // analytics tag already counts that one. The event page reports its own view.
    if (visit > 0 && page !== 'event') {
      trackPageView(`/${path}`, currentPage.title);
    }

    // Where to scroll: a section named in the address ("/book#purchase").
    const sectionId = hash;

    if (!sectionId) {
      window.scrollTo(0, 0); // a new page starts at the top
      return;
    }

    // Wait a moment so the page is drawn, then scroll to the section,
    // leaving room for the sticky header at the top.
    const timer = setTimeout(() => {
      const targetEl = document.getElementById(sectionId);
      if (targetEl) {
        const header = document.querySelector('header');
        const headerHeight = header ? header.offsetHeight : 80;
        const elementPosition = targetEl.getBoundingClientRect().top + window.scrollY;

        window.scrollTo({
          top: Math.max(0, elementPosition - headerHeight),
          behavior: 'smooth'
        });
      }
    }, 150);

    return () => clearTimeout(timer); // cancel if the visitor moves on before it fires
  }, [path, hash, visit, page, currentPage.title, oldAddressTarget]);

  // The event registration page stands on its own, with its own simple header.
  // (This return must stay below the hooks above: hooks have to run on every render.)
  if (page === 'event') {
    return <EventPage />;
  }

  const handleClosePaymentModal = () => {
    setIsSuccessOpen(false);
    setIsCancelOpen(false);
    // Clean up query param without refreshing page
    const cleanUrl = window.location.pathname + window.location.hash;
    window.history.replaceState(null, '', cleanUrl || '/');
  };

  // The floating "Get the book" bar only makes sense where the book is sold.
  const showStickyBook = page === 'home' || page === 'book';

  return (
    <div className="appWrapper" id="top">
      {/* Book launch promotion on every page except the event page itself
          (that page returns earlier, above). Both hide after the event. */}
      <EventBanner />
      <EventPopup />
      {/* One-time welcome pop-up: consultations and the book */}
      <WelcomePopup page={page} />
      <Nav currentPath={path} />
      {/* key={page} makes React build the page fresh when the page changes,
          so entrance animations play again and old page state is not kept. */}
      {/* Nothing is drawn for the moment an old address is being sent on */}
      <main key={page}>{oldAddressTarget ? null : renderPage(page)}</main>
      {/* Its own key (different from <main>'s) so it also starts fresh per page */}
      {showStickyBook && <StickyBook key={`sticky-${page}`} />}
      <Footer />

      {/* Payment Feedback Modals */}
      <PaymentSuccessModal isOpen={isSuccessOpen} onClose={handleClosePaymentModal} />
      <PaymentCancelModal isOpen={isCancelOpen} onClose={handleClosePaymentModal} />
    </div>
  );
}
