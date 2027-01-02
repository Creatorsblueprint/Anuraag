/**
 * Analytics & Tag Manager DataLayer Dispatcher
 * Container ID: GTM-WXQ6PNND
 * GA4 Measurement ID: G-G405K3FG0R
 */

// The two GA4 streams (both configured in index.html).
const GA4_MAIN = 'G-G405K3FG0R'; // the original stream, fed by Google Tag Manager
const GA4_SECOND = 'G-CSH4THP39Y'; // second stream added December 2026

// Events that the Tag Manager container (GTM-WXQ6PNND) already forwards to
// GA4_MAIN, with the GA4 event name it sends. Checked against the live
// container in January 2027. If a tag is added or removed in Tag Manager,
// update this list, or that event will be counted twice or not at all.
const FORWARDED_BY_GTM = {
  virtual_page_view: 'page_view',
  cta_click: 'cta_click',
  book_purchase_intent: 'book_purchase_intent',
  begin_checkout: 'begin_checkout',
  purchase: 'purchase'
};

// Sends one event straight to GA4 with gtag (loaded in index.html):
// - events Tag Manager already forwards go only to the second stream;
// - every other event (e.g. generate_lead) goes to both streams, because
//   Tag Manager has no tag for it.
// So each stream receives each event exactly once.
const sendToGa4 = ({ event, ecommerce, ...params }) => {
  if (typeof window.gtag !== 'function' || !event) return;
  const forwardedAs = FORWARDED_BY_GTM[event];
  // gtag cannot read the dataLayer-style "ecommerce" object (GA4 got the text
  // "[object Object]"), so pass its product list as gtag's own "items" field.
  if (ecommerce?.items) params.items = ecommerce.items;
  window.gtag('event', forwardedAs || event, {
    ...params,
    send_to: forwardedAs ? GA4_SECOND : [GA4_MAIN, GA4_SECOND]
  });
};

export const pushToDataLayer = (eventData) => {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      ...eventData,
      timestamp: new Date().toISOString()
    });
    sendToGa4(eventData);
    if (import.meta.env?.DEV) {
      console.log('[Analytics Event]', eventData);
    }
  }
};

/**
 * Track virtual page views for Single Page App (SPA) hash / section navigation
 * @param {string} sectionName - The slug or title of the section (e.g. 'book', 'expertise')
 * @param {string} pageTitle - Human readable title
 */
export const trackPageView = (sectionName, pageTitle = '') => {
  const pagePath = sectionName.startsWith('/') ? sectionName : `/${sectionName}`;
  pushToDataLayer({
    event: 'virtual_page_view',
    page_path: pagePath,
    page_title: pageTitle || `Dr. Anuraag Guglaani — ${sectionName}`,
    page_location: window.location.href
  });
};

/**
 * Track navigation link clicks (Header, Mobile Menu, Footer)
 * @param {string} linkName - Label of the clicked link (e.g. 'The Book', 'Recognition')
 * @param {string} destination - Section anchor or URL (e.g. '#book')
 * @param {string} linkLocation - Where the link was clicked ('header', 'mobile_menu', 'footer')
 */
export const trackNavClick = (linkName, destination, linkLocation = 'header') => {
  pushToDataLayer({
    event: 'nav_click',
    link_name: linkName,
    link_url: destination,
    link_location: linkLocation
  });
};

/**
 * Track generic or prominent Call To Action clicks
 * @param {string} ctaLabel - Text on the button ('Get the book', 'Read a sample', 'Discover the book')
 * @param {string} ctaLocation - Section name where button resides ('hero', 'nav', 'sticky_bar', 'ebook')
 * @param {string} targetUrl - Link or action destination
 */
export const trackCtaClick = (ctaLabel, ctaLocation, targetUrl = '') => {
  pushToDataLayer({
    event: 'cta_click',
    cta_label: ctaLabel,
    cta_location: ctaLocation,
    cta_target: targetUrl
  });
};

/**
 * Track a lead form that was sent successfully (GA4 recommended event
 * "generate_lead", to be marked as a key event in GA4). Called only after the
 * backend accepted the form, so failed attempts are not counted.
 * No personal details (name, email, message) are sent to analytics.
 * @param {string} formSource - which form: 'contact', 'preview', 'updates', 'speaking'...
 */
export const trackLead = (formSource) => {
  pushToDataLayer({
    event: 'generate_lead',
    form_source: formSource
  });
};

/**
 * Track a click on a paid consultation button (opens Calendly). Sent as its
 * own event so it can be marked as a key event in GA4.
 * @param {object} option - one entry from Pages/consultations.js
 * @param {string} location - where the button is ('contact_booking', 'welcome_popup')
 */
export const trackConsultationBookingClick = (option, location) => {
  pushToDataLayer({
    event: 'consultation_booking_click',
    consultation_minutes: option.minutes,
    consultation_price: option.price,
    cta_location: location,
    cta_target: option.url
  });
};

/**
 * Track a click on a link to another website (e.g. adamglobal.ae).
 * @param {string} linkName - what the link is ('ADAM Global')
 * @param {string} url - where it goes
 * @param {string} linkLocation - where on our site it was clicked
 */
export const trackOutboundClick = (linkName, url, linkLocation) => {
  pushToDataLayer({
    event: 'outbound_click',
    link_name: linkName,
    link_url: url,
    link_location: linkLocation
  });
};

/**
 * Track when a visitor clicks an external retailer or initiates purchase
 * @param {object} bookData - { retailer, edition, format, url }
 */
export const trackBookPurchaseClick = ({
  retailer,
  edition,
  format,
  url = ''
}) => {
  pushToDataLayer({
    event: 'book_purchase_intent',
    retailer_name: retailer,
    book_edition: edition,
    book_format: format,
    retailer_url: url,
    ecommerce: {
      items: [
        {
          item_id: 'you_will_not_fly',
          item_name: 'You Will Not Fly',
          item_brand: 'Dr. Anuraag Guglaani',
          item_category: 'Book',
          item_variant: edition,
          affiliation: retailer
        }
      ]
    }
  });
};

/**
 * Track digital checkout lifecycle
 */
export const trackDigitalCheckoutBegin = (price = '15', currency = 'AED') => {
  pushToDataLayer({
    event: 'begin_checkout',
    currency: currency,
    value: parseFloat(price) || 15,
    ecommerce: {
      items: [
        {
          item_id: 'you_will_not_fly_digital',
          item_name: 'You Will Not Fly (Digital Edition)',
          price: parseFloat(price) || 15,
          quantity: 1
        }
      ]
    }
  });
};

export const trackDigitalPurchaseSuccess = (amount = '15', currency = 'AED') => {
  pushToDataLayer({
    event: 'purchase',
    transaction_id: `order_${Date.now()}`,
    currency: currency,
    value: parseFloat(amount) || 15,
    ecommerce: {
      items: [
        {
          item_id: 'you_will_not_fly_digital',
          item_name: 'You Will Not Fly (Digital Edition)',
          price: parseFloat(amount) || 15,
          quantity: 1
        }
      ]
    }
  });
};

/**
 * Track modal openings and engagements
 * @param {string} modalName - 'sample_reader', 'digital_checkout', etc.
 */
export const trackModalOpen = (modalName) => {
  pushToDataLayer({
    event: 'modal_open',
    modal_name: modalName
  });
};

/**
 * Track social profile link clicks
 * @param {string} platform - 'linkedin', 'instagram', 'x', 'threads', etc.
 * @param {string} url - Target URL
 */
export const trackSocialClick = (platform, url) => {
  pushToDataLayer({
    event: 'social_click',
    platform: platform,
    url: url
  });
};
