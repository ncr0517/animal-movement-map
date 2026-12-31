// Check a research file against data/research/SCHEMA.md before it is merged.
//   node scripts/check-research.mjs data/research/<file>-entities.json [data/research/<file>-events.json]
// Reports entries already on the map (the build merges those), wrong tag values, missing sources and long summaries.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const E = {
  kind: ['organisation', 'programme', 'funder', 'resource', 'network', 'banner'],
  categories: ['advocacy-campaigns', 'welfare-science', 'welfare-technology', 'policy-law', 'funding', 'incubation-careers', 'movement-infrastructure', 'community-media', 'direct-action', 'sanctuary-rescue', 'alt-protein'],
  species: ['farmed-fish', 'wild-fish', 'crustaceans', 'cephalopods', 'chickens', 'pigs', 'cows', 'farmed-animals', 'wild-animals', 'insects', 'companion-animals', 'animals-in-research', 'fur-animals', 'all-animals'],
  regions: ['global', 'europe', 'uk', 'north-america', 'latin-america', 'asia', 'south-asia', 'southeast-asia', 'east-asia', 'africa', 'middle-east', 'oceania'],
  interventions: ['corporate-campaigns', 'legislation-policy', 'litigation', 'research', 'humane-slaughter', 'farm-practices', 'producer-engagement', 'certification-standards', 'alt-proteins', 'public-awareness', 'diet-change', 'protest', 'open-rescue', 'direct-action', 'investigations', 'capacity-building', 'grantmaking', 'careers-talent', 'data-tools', 'education', 'sanctuary'],
  approach: ['welfare-reform', 'abolitionist', 'mixed', 'research', 'neutral-infrastructure', 'unclear'],
  status: ['active', 'inactive', 'unclear'],
  eventType: ['grant_awarded', 'open_call', 'announcement', 'plan_announced', 'project_active', 'report_published', 'campaign_outcome', 'legal_development'],
  eventStatus: ['confirmed', 'reported', 'uncertain'],
};
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const fold = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return null; } };

const onMap = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/snapshot.json'), 'utf8')).entities;
const ids = new Map(onMap.map((e) => [e.id, e.id]));
const names = new Map(onMap.flatMap((e) => [e.name, ...(e.aliases || [])].map((n) => [fold(n), e.id])).filter(([n]) => n)); // a name in another alphabet folds to nothing
const hosts = new Map(onMap.filter((e) => e.website && !/wikipedia/.test(e.website)).map((e) => [host(e.website), e.id]));

const [entFile, evFile] = process.argv.slice(2);
if (!entFile) { console.error('Usage: node scripts/check-research.mjs <entities.json> [events.json]'); process.exit(2); }
const errs = []; const warns = []; const dups = [];
const ents = JSON.parse(fs.readFileSync(entFile, 'utf8'));
const own = new Set();
for (const e of ents) {
  const id = e.id || '(no id)';
  const err = (m) => errs.push(`${id}: ${m}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id || '')) err('id must be kebab-case');
  if (own.has(e.id)) err('duplicate id in this file');
  own.add(e.id);
  const same = ids.get(e.id) || [e.name, ...(e.aliases || [])].map((n) => names.get(fold(n))).find(Boolean) || (e.kind !== 'programme' && hosts.get(host(e.website)));
  if (same) dups.push(`${id} = ${same}`);
  if (!e.name) err('no name');
  for (const k of ['kind', 'approach', 'status']) if (!E[k].includes(e[k])) err(`bad ${k} "${e[k]}"`);
  for (const k of ['categories', 'species', 'regions', 'interventions']) {
    if (!Array.isArray(e[k])) err(`${k} must be an array`);
    else for (const v of e[k]) if (!E[k].includes(v)) err(`bad ${k} value "${v}"`);
  }
  if (!e.categories?.length) err('needs at least one category');
  if (!e.species?.length) warns.push(`${id}: no species`);
  if (!e.regions?.length) warns.push(`${id}: no regions`);
  if (!e.summary || e.summary.length > 300) err(`summary missing or over 300 characters (${(e.summary || '').length})`);
  if (e.website && !/^https?:\/\//.test(e.website)) err('website must start with http(s)://');
  if (!e.sources?.length || e.sources.some((s) => !/^https?:\/\//.test(s.url || '') || !DAY.test(s.accessed || ''))) err('needs sources with a url and an accessed date');
  for (const c of e.countries || []) if (!/^[A-Z]{2}$/.test(c)) err(`bad country code "${c}"`);
  if (/[\w.]+@[\w.]+\.\w+|\+\d[\d ]{7,}/.test(JSON.stringify([e.summary, e.notes]))) err('contains an email address or phone number');
}
let nEvents = 0;
if (evFile) {
  for (const ev of JSON.parse(fs.readFileSync(evFile, 'utf8'))) {
    nEvents++;
    const err = (m) => errs.push(`event ${ev.id || '(no id)'}: ${m}`);
    if (!E.eventType.includes(ev.type)) err(`bad type "${ev.type}"`);
    if (!E.eventStatus.includes(ev.status)) err(`bad status "${ev.status}"`);
    if (!ev.title || !ev.source_url || !DAY.test(ev.accessed || '')) err('needs title, source_url and accessed');
    if (ev.amount != null && typeof ev.amount !== 'number') err('amount must be a number or null');
    for (const ref of [...(ev.entity_ids || []), ev.funder_id, ev.recipient_id].filter(Boolean)) if (!own.has(ref) && !ids.has(ref)) warns.push(`event ${ev.id}: "${ref}" is not on the map or in this file (the build adds a stub)`);
  }
}
console.log(`${ents.length} entities, ${nEvents} events: ${errs.length} errors, ${warns.length} warnings, ${dups.length} already on the map`);
for (const x of errs) console.log('ERROR  ' + x);
for (const x of dups) console.log('on map ' + x);
for (const x of warns) console.log('warn   ' + x);
process.exit(errs.length ? 1 : 0);
