import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const data = JSON.parse(await readFile(path.join(root, 'content/site-data.json'), 'utf8'));
await mkdir(path.join(dist, 'assets'), { recursive: true });
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const fmt = (iso, style = 'long') => new Intl.DateTimeFormat('en-US', { month: style, day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
const brief = iso => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
data.year = Number(data.startDate.slice(0, 4));
data.dateLabel = data.startDate.slice(0, 7) === data.endDate.slice(0, 7)
  ? `${new Intl.DateTimeFormat('en-US', {month: 'long', timeZone: 'UTC'}).format(new Date(`${data.startDate}T12:00:00Z`))} ${Number(data.startDate.slice(8))}–${Number(data.endDate.slice(8))}, ${data.year}`
  : `${fmt(data.startDate)} – ${fmt(data.endDate)}`;
const time = (iso, compact = false) => `<time datetime="${esc(iso)}">${esc(compact ? brief(iso) : fmt(iso))}</time>`;
const date = id => {
  const found = data.dates.find(row => row.id === id);
  if (!found) throw new Error(`Unknown date ID: ${id}`);
  return found;
};
const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
for (const d of [data.startDate, data.endDate, ...data.dates.map(row => row.date)]) {
  if (!isoPattern.test(d) || Number.isNaN(Date.parse(`${d}T12:00:00Z`))) throw new Error(`Invalid date: ${d}`);
}
const nav = [
  ['index', 'Home'], ['cfp', 'CFP'], ['program', 'Program'], ['speakers', 'Speakers'],
  ['awards', 'Awards'], ['venue', 'Venue'], ['registration', 'Registration'],
  ['sponsorship', 'Sponsorship'], ['organizers', 'Organizers']
];
const arrow = '<svg class="icon icon-arrow" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 16 16 4M5 4h11v11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const status = (label = 'Coming Soon', kind = 'neutral') => `<span class="status${kind ? ` status-${kind}` : ''}">${esc(label)}</span>`;
const credit = `<a href="https://commons.wikimedia.org/wiki/User:Kakidai">Kakidai</a> / <a href="https://commons.wikimedia.org/wiki/File:Keio_University_Hiyoshi_Campus_(3).jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Cropped for layout; color overlay where shown.`;
const campusPhoto = (extra = '') => `<img src="assets/hiyoshi-campus.jpg" width="1280" height="762" alt="Autumn ginkgo trees along the main avenue of Keio University's Hiyoshi Campus." ${extra}>`;
const link = (href, label, className = 'text-link') => `<a class="${className}" href="${esc(href)}">${esc(label)} ${arrow}</a>`;
const dateTable = (ids, caption = 'Tentative dates — subject to confirmation.') => `<table class="data-table"><caption>${esc(caption)}</caption><thead><tr><th scope="col">Milestone</th><th scope="col">Tentative date</th></tr></thead><tbody>${ids.map(id => {const d = date(id);return `<tr><th scope="row">${esc(d.label)}</th><td>${time(d.date)}</td></tr>`;}).join('')}</tbody></table>`;
const detailsTable = (rows, first = 'Item', second = 'Details') => `<table class="data-table"><thead><tr><th scope="col">${esc(first)}</th><th scope="col">${esc(second)}</th></tr></thead><tbody>${rows.map(([label, value]) => `<tr><th scope="row">${esc(label)}</th><td${value === 'TBD' || value === 'Coming Soon' ? ' class="tbd"' : ''}>${esc(value)}</td></tr>`).join('')}</tbody></table>`;
const side = (title, description, links) => `<aside class="side-panel"><h2>${esc(title)}</h2><p>${description}</p><ul>${links.map(([href, title]) => `<li><a href="${esc(href)}">${esc(title)} <span aria-hidden="true">→</span></a></li>`).join('')}</ul></aside>`;
const eventSide = () => side('IAS-20 at a glance', `<strong>${esc(data.dateLabel)}</strong><br>${esc(data.venue)}<br>${esc(data.city)}<br><br>Conference building and rooms: <strong>TBD</strong>`, [['index.html#important-dates','Important dates'],['venue.html','Venue & access'],['registration.html','Registration']]);
const notice = (title, text) => `<div class="notice"><h2>${esc(title)}</h2><p>${text}</p></div>`;

function header(current) {
  return `<a class="skip-link" href="#main-content">Skip to content</a>
  <div class="utility-bar"><div class="wrap utility-inner"><span>20th International Conference on Intelligent Autonomous Systems</span><span>${esc(data.city)} · ${data.year}</span></div></div>
  <header class="site-header"><div class="wrap header-inner">
    <a class="brand" href="index.html" aria-label="IAS-20 home"><span class="brand-main">IAS–20</span><span class="brand-year">${data.year}<span>YOKOHAMA</span></span></a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Open navigation menu"><span class="menu-lines" aria-hidden="true"><i></i><i></i><i></i></span>Menu</button>
    <nav class="primary-nav" id="primary-nav" aria-label="Main navigation"><ul>${nav.map(([slug, label]) => `<li><a href="${slug}.html"${current === slug ? ' aria-current="page"' : ''}${slug === 'sponsorship' ? ' aria-label="Sponsorship and Exhibition"' : ''}>${label}</a></li>`).join('')}</ul></nav>
  </div></header>`;
}
function footer() {
  return `<footer class="site-footer"><div class="wrap">
    <div class="footer-grid"><div><div class="footer-brand">IAS–20 <span style="font-weight:400">2027</span></div><p>${esc(data.title)}</p><p>${esc(data.dateLabel)}<br>${esc(data.venue)}<br>${esc(data.city)}</p></div>
    <div><h2>Explore</h2><ul>${nav.filter(([slug]) => slug !== 'index').map(([slug, label]) => `<li><a href="${slug}.html">${label}</a></li>`).join('')}</ul></div>
    <div class="footer-contact"><h2>Conference contact</h2><p>Official conference contact:<br><strong>${esc(data.contact)}</strong></p><p>Further details will be announced on this website.</p></div></div>
    <div class="footer-bottom"><span>© ${data.year} ${esc(data.shortName)} · ${esc(data.alternateName)}</span><span>${esc(data.dateLabel)} · ${esc(data.city)}</span></div>
  </div></footer>`;
}
function shell(slug, title, description, main) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#092239">
<title>${esc(slug === 'index' ? `${data.shortName} | ${data.title}` : `${title} | IAS-20 · 2027`)}</title><meta name="description" content="${esc(description)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(`${title} | IAS-20 · 2027`)}"><meta property="og:description" content="${esc(description)}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/styles.css"><script src="assets/site.js" defer></script>
<noscript><style>@media(max-width:1179px){.menu-toggle{display:none}.header-inner{flex-wrap:wrap;padding-block:18px}.primary-nav{display:block;position:static;padding:10px 0 0;box-shadow:none;width:100%;border:0;max-height:none}.primary-nav ul{grid-template-columns:repeat(3,1fr)}}@media(max-width:600px){.primary-nav ul{grid-template-columns:1fr 1fr}}</style></noscript>
</head><body>${header(slug)}${main}${footer()}</body></html>\n`;
}
function heading(title, intro) {
  return `<div class="page-heading"><div class="wrap"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><span aria-current="page">${esc(title)}</span></nav><p class="eyebrow">IAS-20 · ${esc(data.dateLabel)}</p><h1>${esc(title)}</h1><p class="page-intro">${intro}</p></div></div>`;
}
function subpage(slug, title, intro, content, sidebar = eventSide()) {
  return shell(slug, title, `${title} for ${data.shortName}, ${data.dateLabel}, at ${data.venue}, ${data.city}. Further details coming soon.`, `<main id="main-content">${heading(title,intro)}<div class="wrap section content-layout"><div class="content-main">${content}</div>${sidebar}</div></main>`);
}

const pages = {};
pages.index = shell('index', 'IAS-20 · Yokohama 2027', `${data.title}, ${data.dateLabel}. ${data.venue}, ${data.city}.`, `<main id="main-content">
  <section class="hero" aria-labelledby="conference-title">${campusPhoto('class="hero-image" fetchpriority="high"')}
    <div class="wrap hero-content"><p class="eyebrow">Intelligent Autonomous Systems · Yokohama, Japan</p><h1 id="conference-title">IAS–20 <span>2027</span></h1><p class="hero-title">20th International Conference on <br>Intelligent Autonomous Systems</p><p class="hero-date">${esc(data.dateLabel)}</p><p class="hero-location">${esc(data.venue)}<br>${esc(data.city)}</p><div class="actions"><a class="button button-primary" href="cfp.html">Call for Papers ${arrow}</a><a class="button button-light" href="#important-dates">Important Dates <span aria-hidden="true">↓</span></a></div></div>
    <p class="hero-caption">Hiyoshi Campus in autumn.<br>Conference building and rooms: TBD.</p>
  </section>
  <div class="wrap"><p class="photo-credit">Photo: ${credit}</p></div>
  <section class="section wrap home-grid" aria-label="Conference overview">
    <div class="prose"><p class="eyebrow">Welcome to IAS-20</p><h2>Intelligent autonomous systems.<br>A meeting of ideas.</h2><p class="lead">Join researchers and practitioners in Yokohama for four days of exchange on intelligent autonomous systems.</p><p>The 20th International Conference on Intelligent Autonomous Systems (IAS-20 / IAS-2027) will take place at Keio University’s Hiyoshi Campus on ${esc(data.dateLabel)}.</p><p>Program details, submission guidelines and participation information are coming soon.</p><dl class="detail-list"><div><dt>When</dt><dd>${esc(data.dateLabel)}</dd></div><div><dt>Where</dt><dd>Keio University, Hiyoshi Campus<br>Yokohama, Japan</dd></div><div><dt>Chair</dt><dd>${esc(data.chair.name)}<br><span style="font-weight:400">${esc(data.chair.role)}</span></dd></div></dl><a class="rule-link" href="assets/ias20-conference.ics" download="IAS20_Conference_2027.ics">Add conference to calendar <span aria-hidden="true">↓</span></a></div>
    <aside class="date-panel" id="important-dates" aria-labelledby="important-dates-title"><div class="section-title-row"><h2 id="important-dates-title">Important Dates</h2>${status('Tentative','')}</div><p class="small-note">All dates below are in ${data.year}. Submission and registration dates are tentative and subject to confirmation.</p><ul class="date-list">${data.dates.filter(row => row.featured).map(row => `<li><span>${esc(row.label)}</span>${time(row.date,true)}</li>`).join('')}<li class="conference-date"><span>IAS-20 conference</span><time datetime="${data.startDate}">${esc(brief(data.startDate))}–${new Date(`${data.endDate}T12:00:00Z`).getUTCDate()}</time></li></ul><p class="small-note">Conference dates are confirmed. Deadline time and time zone: TBD.</p><a class="text-link" href="cfp.html#submission-dates">Submission & proposal dates <span aria-hidden="true">→</span></a></aside>
  </section>
  <section class="section section-tint"><div class="wrap"><div class="section-header"><div><p class="eyebrow">Plan your participation</p><h2>Explore the conference</h2></div>${status('Details Coming Soon')}</div><div class="explore-grid"><article class="explore-item"><span class="explore-number">01 / CONTRIBUTE</span><h3>Papers & proposals</h3><p>Find the tentative schedule for papers, special sessions, workshops and tutorials. Full guidelines are coming soon.</p>${link('cfp.html','Call for Papers')}</article><article class="explore-item"><span class="explore-number">02 / DISCOVER</span><h3>Program & speakers</h3><p>Explore the four conference dates. Session details and invited speakers will be announced here.</p>${link('program.html','View program status')}</article><article class="explore-item"><span class="explore-number">03 / ATTEND</span><h3>Registration</h3><p>Registration information, fees and participation policies are coming soon.</p>${link('registration.html','Registration information')}</article></div></div></section>
  <section class="section wrap" aria-labelledby="venue-feature-title"><div class="venue-feature"><div class="venue-feature-photo">${campusPhoto('loading="lazy"')}</div><div class="venue-feature-content"><p class="eyebrow">The conference venue</p><h2 id="venue-feature-title">Hiyoshi Campus,<br>Keio University</h2><p>Meet in Yokohama, with the campus entrance a short walk from Hiyoshi Station.</p><p>Conference building and rooms: <strong>TBD</strong></p><a class="rule-link" href="venue.html">Venue & access ${arrow}</a></div></div><p class="photo-credit">Campus scenery · Photo: ${credit}</p></section>
</main>`);

pages.cfp = subpage('cfp','Call for Papers','Submission guidelines and the full call for papers are coming soon.', `
  <section>${notice('Call for Papers — Coming Soon','The conference theme, topic list and submission requirements will be announced here. The dates below are a tentative planning schedule.')}<h2>Paper submissions</h2><p>Details for regular and special session papers are being prepared. The submission system and manuscript requirements are <strong>TBD</strong>.</p>${detailsTable([['Submission system / submission link','Coming Soon'],['Conference theme & topics','TBD'],['Manuscript template & paper format','TBD'],['Page limit & extra-page policy','TBD'],['Review process & anonymity policy','TBD'],['Proceedings & publisher','TBD'],['Deadline time & time zone',data.deadlineTimezone]])}</section>
  <section id="submission-dates"><div class="section-title-row"><h2>Submission dates</h2>${status('Tentative','')}</div>${dateTable(['submission-open','paper-deadline','acceptance','camera-ready','author-registration'])}<p class="section-footnote">Submission deadlines and publication arrangements remain subject to confirmation.</p></section>
  <section id="proposals"><h2>Special sessions, workshops & tutorials</h2><p>Proposal requirements, formats, selection criteria and submission contacts: <strong>TBD</strong>. The call for proposals is <strong>Coming Soon</strong>.</p>${dateTable(['special-proposal','special-notification','workshop-proposal','workshop-notification'])}</section>
  <section><h2>For accepted authors</h2><p>Final manuscript instructions, author registration requirements, presentation formats and publication conditions will be announced after they are confirmed.</p>${link('registration.html','Author registration information')}</section>
`, side('Preparing a submission?', 'Please check this page for the confirmed call, guidelines and submission link. The submission portal is <strong>Coming Soon</strong>.', [['index.html#important-dates','Important dates'],['registration.html','Registration & author payment'],['program.html','Conference program']]));

const conferenceDays = [];
for (let d = new Date(`${data.startDate}T12:00:00Z`), i = 1; d <= new Date(`${data.endDate}T12:00:00Z`); d.setUTCDate(d.getUTCDate()+1), i++) {
  const iso = d.toISOString().slice(0,10);
  conferenceDays.push(`<div class="programme-day"><div class="day-date"><strong>${d.getUTCDate()}</strong><span>${new Intl.DateTimeFormat('en-US',{month:'short',weekday:'short',timeZone:'UTC'}).format(d).replace(' ', ' · ')}</span></div><div class="day-info"><h3>Day ${i} · ${new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:'UTC'}).format(d)}</h3><p><time datetime="${iso}">${esc(fmt(iso))}</time><br>Sessions, times and rooms: TBD</p></div>${status()}</div>`);
}
pages.program = subpage('program','Program','Four conference days at Keio University’s Hiyoshi Campus. The detailed program is coming soon.', `
  <section><div class="section-title-row"><h2>Conference overview</h2>${status(`${data.dateLabel} · Confirmed`,'confirmed')}</div><p>Session assignments, workshop and tutorial scheduling, and presentation times have not yet been announced.</p><div class="programme-days">${conferenceDays.join('')}</div></section>
  <section><h2>Program announcements</h2>${dateTable(['final-program'])}${detailsTable([['Invited talks & keynote schedule','Coming Soon'],['Technical sessions & presentations','Coming Soon'],['Workshops & tutorials','Coming Soon'],['Reception & conference banquet','TBD'],['Detailed timetable / downloadable program','Coming Soon']])}</section>
`,side('Alongside the program','Speaker announcements and award details will be added as they are confirmed.',[['speakers.html','Speakers'],['awards.html','Awards'],['venue.html','Venue information']]));

pages.speakers = subpage('speakers','Speakers','Invited speaker announcements are coming soon.', `
  <section><div class="empty-state"><span class="number">IAS-20 / INVITED SPEAKERS</span><h2>Speakers to be announced.</h2><p>Speaker names, affiliations, talk titles and abstracts will appear here once confirmed.</p></div>${detailsTable([['Keynote / invited speakers','Coming Soon'],['Talk titles & abstracts','TBD'],['Speaker biographies','Coming Soon'],['Presentation dates & times','TBD']])}</section>
  <section><h2>Discover the program</h2><p>The conference will take place on ${esc(data.dateLabel)}. The detailed timetable will be available on the program page.</p>${link('program.html','Program information')}</section>
`);

pages.awards = subpage('awards','Awards','Information about conference awards is coming soon.', `
  <section><div class="empty-state"><span class="number">IAS-20 / AWARDS</span><h2>Award details — Coming Soon</h2><p>Award categories and selection arrangements will be published when confirmed.</p></div>${detailsTable([['Award categories','TBD'],['Eligibility & nomination requirements','TBD'],['Selection criteria & committee','TBD'],['Award announcement / ceremony','TBD']])}</section>
  <section><h2>Related information</h2><p>Paper submission requirements and the conference program will be updated on their respective pages.</p><div class="actions"><a class="button button-outline" href="cfp.html">Call for Papers ${arrow}</a><a class="button button-outline" href="program.html">Program ${arrow}</a></div></section>
`);

pages.venue = subpage('venue','Venue & Access','Keio University, Hiyoshi Campus · Yokohama, Japan', `
  <section><figure class="campus-figure">${campusPhoto('fetchpriority="high"')}<figcaption>Hiyoshi Campus in autumn. Conference building and rooms: TBD.<br>Photo: ${credit}</figcaption></figure><h2>Keio University, Hiyoshi Campus</h2><p>IAS-20 will be held at Keio University’s Hiyoshi Campus in Yokohama, Kanagawa, Japan.</p><address class="venue-address">${esc(data.address)}</address>${detailsTable([['Conference building',data.building],['Session rooms','TBD'],['On-site registration desk','TBD']])}<div class="actions"><a class="button button-primary" href="${esc(data.links.campus)}">Official campus information ${arrow}</a><a class="button button-outline" href="${esc(data.links.map)}">Campus map ${arrow}</a></div></section>
  <section id="access"><h2>Getting to Hiyoshi</h2><p>The nearest station is <strong>Hiyoshi Station</strong>. Keio University lists the campus as a one-minute walk from the station. Allow additional time to reach the conference building, which is <strong>TBD</strong>.</p><p>Hiyoshi Station is served by the Tokyu Toyoko, Meguro and Shin-yokohama lines and the Yokohama Municipal Subway Green Line. Please use Keio’s official access information to plan your route.</p>${link(data.links.campus,'Official access information')}<p style="margin-top:20px">${link(data.links.maps,'Find Hiyoshi Campus on Google Maps')}</p></section>
  <section><h2>Plan your stay</h2><div class="simple-rows"><div class="simple-row"><div><h3>Accommodation</h3><p>Recommended hotels and any conference arrangements.</p></div>${status()}</div><div class="simple-row"><div><h3>Reception & banquet</h3><p>Dates, venues, transport and participation details.</p></div>${status('TBD')}</div><div class="simple-row"><div><h3>Accessibility & assistance</h3><p>Conference room access and assistance contact.</p></div>${status('TBD')}</div></div><p class="section-footnote" style="margin-top:18px">For general campus information, consult the official campus map. Conference-specific arrangements will be announced here.</p></section>
`,side('Venue essentials',`<strong>${esc(data.venue)}</strong><br>Yokohama, Kanagawa, Japan<br><br>Nearest station: <strong>Hiyoshi</strong><br>Conference building: <strong>TBD</strong>`,[[data.links.campus,'Keio Hiyoshi Campus'],[data.links.map,'Official campus map'],['registration.html','Registration & travel support']]));

pages.registration = subpage('registration','Registration','Registration is coming soon. Fees and participation details are being prepared.', `
  <section>${notice('Registration — Coming Soon','The registration link will be added here when registration opens. Registration fees, inclusions and payment methods are <strong>TBD</strong>.')}<div class="section-title-row"><h2>Registration dates</h2>${status('Tentative','')}</div>${dateTable(['registration-open','author-registration','early-registration','advance-registration'])}<p class="section-footnote">Deadline time and time zone: TBD. Registration dates remain subject to confirmation.</p></section>
  <section><h2>Registration fees</h2>${detailsTable([['General registration','TBD'],['Student registration','TBD'],['Early / regular / on-site rates','TBD'],['What registration includes','TBD'],['Additional banquet tickets','TBD'],['Extra-page fees, if applicable','TBD'],['Currency, taxes & payment methods','TBD']],'Category / item','Fee / details')}<p class="section-footnote">Available registration categories and inclusions will be confirmed before registration opens.</p></section>
  <section><h2>Participation information</h2><div class="faq"><details><summary>Author registration & payment</summary><p>The tentative deadline is ${fmt(date('author-registration').date)}. Requirements for presenting and publishing an accepted paper, including the number of papers covered per registration, are TBD.</p></details><details><summary>Cancellation & refunds</summary><p>The cancellation policy, refund schedule and procedure are TBD.</p></details><details><summary>Visa support & invitation letters</summary><p>Visa-support procedures, eligibility, required documents and the request contact are TBD. Further information will be posted here.</p></details><details><summary>Accessibility & dietary requests</summary><p>The request process, available arrangements and contact details are TBD.</p></details></div></section>
`,side('Before you register',`Confirmed registration policies and a registration link will be posted on this page. Official conference contact: <strong>${esc(data.contact)}</strong>.`,[['cfp.html','Information for authors'],['venue.html','Venue & access'],['program.html','Conference program']]));

pages.sponsorship = subpage('sponsorship','Sponsorship & Exhibition','Opportunities to support and participate in IAS-20 will be announced here.', `
  <section><div class="empty-state"><span class="number">IAS-20 / PARTNERSHIPS</span><h2>Sponsorship information is coming soon.</h2><p>Packages, exhibition arrangements and application details will be published after confirmation.</p></div><h2>Sponsorship</h2>${detailsTable([['Sponsorship packages & benefits','TBD'],['Sponsorship fees','TBD'],['Application deadline & procedure','TBD'],['Sponsor prospectus','Coming Soon'],['Sponsorship contact','Coming Soon']])}</section>
  <section><h2>Exhibition</h2>${detailsTable([['Exhibition dates & hours','TBD'],['Booth options, size & fees','TBD'],['Location & floor plan','TBD'],['Equipment, power & network access','TBD'],['Setup, delivery & dismantling','TBD'],['Exhibition application contact','Coming Soon']])}</section>
  <section><h2>Sponsors & exhibitors</h2><p>Confirmed sponsors and exhibitors will be listed here. <strong>Coming Soon</strong>.</p></section>
`);

pages.organizers = subpage('organizers','Organizers','The IAS-20 organizing committee. Further appointments are coming soon.', `
  <section><h2>Organizing committee</h2><div class="role-feature"><p class="role">${esc(data.chair.role)}</p><h2>${esc(data.chair.name)}</h2><p>${esc(data.chair.title)}<br>${esc(data.chair.affiliation)}</p>${link(data.chair.url,'Keio University profile')}</div></section>
  <section><h2>Further committee appointments</h2><p>Additional committee members and the final committee structure will be announced once confirmed.</p>${detailsTable([['General Chair(s)','TBD'],['Program Chair(s)','TBD'],['Special Sessions Chair(s)','TBD'],['Workshops & Tutorials Chair(s)','TBD'],['Publications Chair(s)','TBD'],['Registration & Finance','TBD'],['Local Arrangements','TBD'],['Publicity','TBD'],['Sponsorship & Exhibition','TBD'],['Program committee members','Coming Soon']],'Role / committee','Name / details')}</section>
  <section id="contact"><h2>Contact</h2><p>Official conference contact: <strong>${esc(data.contact)}</strong>.</p><p class="small-note">Submission, registration and sponsorship contacts will be published on the corresponding pages.</p></section>
`,side('Conference information',`<strong>IAS-20 / IAS-2027</strong><br>${esc(data.dateLabel)}<br>${esc(data.venue)}<br>${esc(data.city)}`,[['cfp.html','Call for Papers'],['registration.html','Registration'],['sponsorship.html','Sponsorship & Exhibition']]));

for (const [slug, html] of Object.entries(pages)) await writeFile(path.join(dist, `${slug}.html`),html);

// The only calendar event is the confirmed conference. DTEND is exclusive.
const endExclusive = new Date(`${data.endDate}T12:00:00Z`);
endExclusive.setUTCDate(endExclusive.getUTCDate()+1);
const icsEscape = value => String(value).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const icsLines = [
  'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IAS-20//Conference Calendar//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',
  'UID:ias20-20271127-hiyoshi','DTSTAMP:20261208T000000Z',`DTSTART;VALUE=DATE:${data.startDate.replaceAll('-','')}`,
  `DTEND;VALUE=DATE:${endExclusive.toISOString().slice(0,10).replaceAll('-','')}`,
  `SUMMARY:${icsEscape(`${data.shortName} / ${data.alternateName} – ${data.title}`)}`,
  `LOCATION:${icsEscape(`${data.venue}, ${data.city}`)}`,
  `DESCRIPTION:${icsEscape('IAS-20 conference. Conference building and rooms: TBD. Program details: Coming Soon.')}`,
  'STATUS:CONFIRMED','TRANSP:OPAQUE','END:VEVENT','END:VCALENDAR'
];
// Fold by UTF-8 byte length to satisfy iCalendar's 75-octet line limit.
const fold = line => {
  const out=[]; let part=''; let size=0;
  for (const char of line) {
    const bytes=Buffer.byteLength(char);
    if(size+bytes>75){out.push(part);part=' ';size=1;}
    part+=char;size+=bytes;
  }
  out.push(part);return out.join('\r\n');
};
await writeFile(path.join(dist,'assets/ias20-conference.ics'), icsLines.map(fold).join('\r\n')+'\r\n');
console.log(`Generated ${Object.keys(pages).length} HTML pages and the conference calendar.`);
