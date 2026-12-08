import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const data = JSON.parse(await readFile(path.join(root, 'content/site-data.json'), 'utf8'));
const expected = ['index', 'cfp', 'program', 'speakers', 'awards', 'venue', 'registration', 'sponsorship', 'organizers'];
const pages = new Map();
const errors = [];
for (const name of await readdir(dist)) {
  if (!name.endsWith('.html')) continue;
  const html = await readFile(path.join(dist, name), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  if (new Set(ids).size !== ids.length) errors.push(`${name}: duplicate element ID`);
  if ((html.match(/<h1\b/g) ?? []).length !== 1) errors.push(`${name}: expected one main heading`);
  pages.set(name, {html, ids: new Set(ids)});
}
for (const slug of expected) if (!pages.has(`${slug}.html`)) errors.push(`Missing page: ${slug}.html`);

const decodeAttribute = value => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");
for (const [name, {html}] of pages) {
  for (const [, raw] of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    const ref = decodeAttribute(raw);
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(ref)) continue;
    if (!ref || ref === '#') { errors.push(`${name}: empty/placeholder link`); continue; }
    if (ref.startsWith('/')) { errors.push(`${name}: root-relative URL breaks project-path hosting: ${ref}`); continue; }
    const url = new URL(ref, `https://example.invalid/${name}`);
    const relative = decodeURIComponent(url.pathname).replace(/^\//, '');
    const target = path.resolve(dist, relative);
    if (target !== dist && !target.startsWith(`${dist}${path.sep}`)) { errors.push(`${name}: path escapes dist: ${ref}`); continue; }
    try { await access(target); } catch { errors.push(`${name}: missing local target: ${ref}`); continue; }
    if (target.endsWith('.html') && url.hash) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!pages.get(path.relative(dist, target))?.ids.has(id)) errors.push(`${name}: missing anchor: ${ref}`);
    }
  }
}

const allHTML = [...pages.values()].map(page => page.html).join('\n');
for (const row of data.dates) {
  if (!allHTML.includes(`datetime="${row.date}"`)) errors.push(`Planning date not represented in HTML: ${row.id}`);
}
const rawICS = await readFile(path.join(dist, 'assets/ias20-conference.ics'));
const ics = rawICS.toString('utf8').replace(/\r\n[ \t]/g, '');
const dateCode = value => value.replaceAll('-', '');
const exclusiveEnd = new Date(`${data.endDate}T12:00:00Z`);
exclusiveEnd.setUTCDate(exclusiveEnd.getUTCDate() + 1);
const expectedEnd = dateCode(exclusiveEnd.toISOString().slice(0, 10));
if (!ics.includes(`DTSTART;VALUE=DATE:${dateCode(data.startDate)}\r\n`)) errors.push('Calendar start date does not match conference');
if (!ics.includes(`DTEND;VALUE=DATE:${expectedEnd}\r\n`)) errors.push('Calendar exclusive end date does not match conference');
if ((ics.match(/BEGIN:VEVENT/g) ?? []).length !== 1) errors.push('Calendar should contain only the conference event');
if (rawICS.toString('utf8').split('\r\n').some(line => Buffer.byteLength(line) > 75)) errors.push('Calendar line exceeds 75 UTF-8 octets');

if (errors.length) {
  console.error(errors.map(error => `- ${error}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${pages.size} HTML pages, local links and anchors, ${data.dates.length} planning dates, and the conference calendar.`);
}
