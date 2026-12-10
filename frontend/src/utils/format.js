export const fmtDateTime = (v) =>
  v ? new Date(v).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
export const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '—');
export const toInputDateTime = (v) => (v ? String(v).slice(0, 16) : '');
export const blankToNull = (v) => (v === undefined || v === null || String(v).trim() === '' ? null : String(v).trim());

/** Turns an EventDto into the EventRequest shape expected by PUT /api/events/{id}. */
export const toEventRequest = (e) => ({
  title: e.title, description: e.description, category: e.category, mode: e.mode, venue: e.venue,
  startAt: e.startAt, endAt: e.endAt, organizerName: e.organizerName, contactEmail: e.contactEmail,
  contactPhone: e.contactPhone, bannerUrl: e.bannerUrl, logoUrl: e.logoUrl,
  registrationStart: e.registrationStart, registrationEnd: e.registrationEnd,
  maxRegistrations: e.maxRegistrations, template: e.template, themeColor: e.themeColor,
  fontFamily: e.fontFamily, heroHeading: e.heroHeading, heroSubheading: e.heroSubheading,
});

export const STATUS_STYLES = {
  DRAFT: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  PUBLISHED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  CLOSED: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
};
