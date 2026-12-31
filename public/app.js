// Animal Movement Map: the page. No framework; everything renders from one snapshot.
// Data comes from /api/snapshot (live D1) and falls back to ./snapshot.json (built with the site).
// Five views: home (areas as blocks), groups (results with descriptions), world (map by country), news, about.
// What is on screen is read from the link, so every view can be shared, reloaded and reached with Back.

const CATEGORIES = [
  ['advocacy-campaigns', 'Advocacy and campaigns', 'Changing how companies, governments and the public treat animals.'],
  ['policy-law', 'Policy and law', 'Legislation, court cases and legal research.'],
  ['direct-action', 'Direct action and abolitionist', 'Protest, open rescue and abolitionist groups.'],
  ['welfare-science', 'Welfare science', 'Research on sentience, pain and how to measure welfare.'],
  ['sanctuary-rescue', 'Sanctuary and rescue', 'Caring for animals directly.'],
  ['alt-protein', 'Alternative proteins', 'Plant-based, fermented and cultivated replacements for animal products.'],
  ['welfare-technology', 'Welfare technology', 'Stunning, monitoring and other tools that change conditions.'],
  ['funding', 'Funding', 'Grantmakers, funds and donor networks.'],
  ['movement-infrastructure', 'Movement infrastructure', 'Coalitions, shared services and data.'],
  ['community-media', 'Community and media', 'Journalism, podcasts and events.'],
  ['incubation-careers', 'Incubation and careers', 'New charities, fellowships and jobs.'],
];
const CAT = Object.fromEntries(CATEGORIES.map(([id, label, desc]) => [id, { label, desc }]));

const KIND = { organisation: 'Organisation', programme: 'Programme', funder: 'Funder', resource: 'Report or resource', network: 'Network or coalition', banner: 'Name used by separate activists, not an organisation' };
const SPECIES = {
  'farmed-fish': 'Farmed fish', 'wild-fish': 'Wild-caught fish', crustaceans: 'Shrimp, crabs and lobsters', cephalopods: 'Octopus and squid',
  chickens: 'Chickens', pigs: 'Pigs', cows: 'Cows', 'farmed-animals': 'Farmed animals in general', 'wild-animals': 'Wild animals',
  insects: 'Insects', 'companion-animals': 'Companion animals', 'animals-in-research': 'Animals in research', 'fur-animals': 'Animals farmed for fur', 'all-animals': 'All animals',
};
const AQUATIC = ['farmed-fish', 'wild-fish', 'crustaceans', 'cephalopods'];
const REGION = {
  global: 'Worldwide', europe: 'Europe', uk: 'UK', 'north-america': 'North America', 'latin-america': 'Latin America', asia: 'Asia',
  'south-asia': 'South Asia', 'southeast-asia': 'Southeast Asia', 'east-asia': 'East Asia', africa: 'Africa', 'middle-east': 'Middle East', oceania: 'Oceania',
};
// A group tagged with the wider region works across it, so it is relevant to its parts but is not specific to them.
const REGION_PARENT = { 'south-asia': 'asia', 'southeast-asia': 'asia', 'east-asia': 'asia', uk: 'europe' };
const INTERVENTION = {
  'corporate-campaigns': 'Corporate campaigns', 'legislation-policy': 'Law and policy', litigation: 'Litigation', research: 'Research',
  'humane-slaughter': 'Stunning and slaughter', 'farm-practices': 'Farm practices', 'producer-engagement': 'Work with farmers',
  'certification-standards': 'Certification and standards', 'alt-proteins': 'Alternative proteins', 'public-awareness': 'Public awareness',
  'diet-change': 'Diet change', protest: 'Protest', 'open-rescue': 'Open rescue', 'direct-action': 'Direct action', investigations: 'Investigations',
  'capacity-building': 'Training and support for groups', grantmaking: 'Grantmaking', 'careers-talent': 'Careers and talent', 'data-tools': 'Data and tools',
  education: 'Education', sanctuary: 'Sanctuary',
};
const APPROACH = { 'welfare-reform': 'Welfare reform', abolitionist: 'Abolitionist', mixed: 'Mixed', research: 'Research', 'neutral-infrastructure': 'Movement infrastructure', unclear: 'Not stated' };
const STATUS = { active: 'Active', inactive: 'Inactive', unclear: 'Not confirmed' };
const EVENT_TYPE = {
  grant_awarded: 'Grant', open_call: 'Funding call', announcement: 'Announcement', plan_announced: 'Plan',
  project_active: 'Active project', report_published: 'Report', campaign_outcome: 'Campaign outcome', legal_development: 'Law',
};
const SIGNAL = { funding: 'funding news', open_call: 'a funding call', legal: 'law or policy', campaign_outcome: 'a campaign outcome', report: 'a report', launch: 'a launch', people: 'people and roles' };
const STATUS_HELP = {
  reported: 'Reported by a source; not independently confirmed', uncertain: 'Needs checking',
  disputed: 'Sources disagree; all versions are shown', superseded: 'Superseded by a later record',
};
// The filters above the news. `types: null` means every checked record except closed calls.
const NEWS = [
  ['', 'Everything checked', null], ['calls', 'Funding calls', ['open_call']], ['grants', 'Grants', ['grant_awarded']], ['laws', 'Laws', ['legal_development']],
  ['reports', 'Reports', ['report_published']], ['campaigns', 'Campaigns and launches', ['announcement', 'plan_announced', 'project_active', 'campaign_outcome']],
  ['posts', 'Unchecked posts', []],
];
const ANIMAL_CHIPS = ['', 'aquatic', 'chickens', 'pigs', 'cows', 'wild-animals', 'fur-animals', 'animals-in-research', 'companion-animals'];
const ZOOMS = [['world', 'World'], ['europe', 'Europe'], ['africa', 'Africa'], ['asia', 'Asia'], ['latin-america', 'Latin America'], ['north-america', 'North America'], ['oceania', 'Oceania']];
const ZOOM_FOR = { uk: 'europe', 'south-asia': 'asia', 'southeast-asia': 'asia', 'east-asia': 'asia', 'middle-east': 'asia' };
const STEPS = [[1, 2], [3, 6], [7, 14], [15, 29], [30, Infinity]];

// Extra words people search with. They widen search only; they are never shown.
const SPECIES_WORDS = {
  'farmed-fish': 'fish fishes aquaculture salmon trout tilapia carp aquatic', 'wild-fish': 'fish fishes fishing fisheries bycatch aquatic',
  crustaceans: 'shrimp shrimps prawn prawns crab crabs lobster lobsters crustacean decapod decapods aquatic',
  cephalopods: 'octopus octopuses squid cuttlefish cephalopod aquatic', chickens: 'chicken hen hens broiler broilers poultry egg eggs',
  pigs: 'pig sow sows pork', cows: 'cow cattle dairy beef calves', 'farmed-animals': 'farm farmed livestock', 'wild-animals': 'wildlife',
  insects: 'insect', 'companion-animals': 'dog dogs cat cats pet pets', 'animals-in-research': 'laboratory lab testing experiments', 'fur-animals': 'fur mink',
};
const REGION_WORDS = { uk: 'united kingdom britain british', europe: 'european eu', 'north-america': 'america american', global: 'worldwide international' };
const KIND_WORDS = { funder: 'funders grantmaker foundation fund', resource: 'report database dataset standard', network: 'coalition alliance', programme: 'program project' };
const STOP = new Set(['in', 'the', 'of', 'and', 'for', 'on', 'who', 'works', 'work', 'working', 'with', 'to', 'a', 'an', 'is', 'are', 'which', 'what', 'that', 'do', 'does', 'doing', 'org', 'orgs', 'organisation', 'organisations', 'organization', 'organizations', 'group', 'groups']);

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (u && /^https?:\/\//i.test(u) ? u : null);
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const fold = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
const byName = (a, b) => a.name.localeCompare(b.name);
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
// Cut at a word, for list descriptions.
const cut = (s, n) => (s && s.length > n ? `${s.slice(0, s.lastIndexOf(' ', n - 2)).replace(/[,;:.]$/, '')}…` : s || '');
const isPhone = () => window.matchMedia('(max-width: 680px)').matches;

let countryNames = null;
try { countryNames = new Intl.DisplayNames(['en'], { type: 'region' }); } catch {}
const COUNTRY = { HK: 'Hong Kong', MO: 'Macao', XK: 'Kosovo', TR: 'Turkey', PS: 'Palestine' };
function countryName(code) {
  if (COUNTRY[code]) return COUNTRY[code];
  try { return countryNames?.of(code) || code; } catch { return code; }
}
const placeName = (p) => REGION[p] || countryName(p);
const isCountry = (p) => /^[A-Z]{2}$/.test(p);
// "in Asia", "in the United Kingdom", "worldwide"
function inPlace(p) {
  if (p === 'global') return 'worldwide';
  return `in ${/^(US|GB|NL|PH|CZ|AE|DO|MV|SC|GM|CD|CG|BS|KM|CF|IM|FO)$/.test(p) || p === 'uk' || p === 'middle-east' ? 'the ' : ''}${placeName(p)}`;
}

function fmtDate(d, { precise = false } = {}) {
  if (!d) return '—';
  if (/^\d{4}$/.test(d)) return d;
  if (/^\d{4}-\d{2}$/.test(d)) return new Date(d + '-01T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const t = Date.parse(d);
  if (Number.isNaN(t)) return esc(d);
  return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', ...(precise ? { hour: '2-digit', minute: '2-digit' } : {}), timeZone: 'UTC' });
}
function ago(d) {
  if (!d) return 'never';
  const days = Math.floor((Date.now() - Date.parse(d)) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 60) return `${days} days ago`;
  return `${Math.round(days / 30)} months ago`;
}
// Returns HTML-safe text: callers put it straight into innerHTML.
function money(n, cur) {
  if (n == null) return '—';
  try { return esc(new Intl.NumberFormat('en-GB', { style: 'currency', currency: cur || 'USD', maximumFractionDigits: 0 }).format(n)); }
  catch { return esc(`${Number(n).toLocaleString('en-GB')} ${cur || ''}`.trim()); }
}

// Mirrors src/lib/calls.js, because the snapshot was made earlier than now: a call may have opened or closed since.
function currentCallState(ev, now = Date.now()) {
  if (ev.type !== 'open_call') return ev.call_state ?? null;
  const start = (d) => { const m = String(d || '').match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/); return m ? Date.UTC(+m[1], +(m[2] || 1) - 1, +(m[3] || 1)) : null; };
  const full = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
  if ((full(ev.deadline) && start(ev.deadline) + 86400000 < now) || ev.call_state === 'closed') return 'closed';
  if (start(ev.event_date) !== null && start(ev.event_date) > now) return 'forthcoming';
  return ev.call_state === 'forthcoming' && full(ev.deadline) && full(ev.event_date) ? 'open' : ev.call_state;
}
// ---------------------------------------------------------------------------
const state = {
  data: null, world: null, live: false, byId: {}, view: null, sig: null,
  drawer: null, opener: null, list: [], limit: 24, zoom: 'world', panelAll: false,
  f: { q: '', area: '', animal: '', place: '', wide: false, work: '', show: '', direct: true },
};

const isDirect = (e) => (e.categories || []).includes('direct-action');
// Programmes and reports are on the map too, but only these count as groups.
const isGroup = (e) => e.kind !== 'programme' && e.kind !== 'resource';
function countLabel(list) {
  const groups = list.filter(isGroup).length;
  const rest = [list.some((e) => e.kind === 'programme') && 'programmes', list.some((e) => e.kind === 'resource') && 'reports'].filter(Boolean);
  if (!rest.length) return plural(groups, 'group');
  if (list.length === 1) return `1 ${list[0].kind === 'programme' ? 'programme' : 'report'}`;
  return `${list.length} ${['groups', ...rest].join(', ').replace(/, ([^,]*)$/, ' and $1')}`;
}

// ---- Search -----------------------------------------------------------------
// Search reads names and summaries and also every tag (animals, places, kinds of work, area, type).
function indexEntity(e) {
  const parts = [
    e.name, ...(e.aliases || []), e.summary, e.hq, ...(e.countries || []).map(countryName),
    ...(e.species || []).flatMap((s) => [SPECIES[s], SPECIES_WORDS[s]]),
    ...(e.regions || []).flatMap((r) => [REGION[r], REGION_WORDS[r]]),
    ...(e.interventions || []).map((i) => INTERVENTION[i]),
    ...(e.categories || []).map((c) => CAT[c]?.label),
    KIND[e.kind], KIND_WORDS[e.kind], e.approach && e.approach !== 'unclear' ? APPROACH[e.approach] : '',
  ];
  e._text = fold(parts.filter(Boolean).join(' '));
  e._name = fold([e.name, ...(e.aliases || [])].join(' '));
  e._words = [...new Set(e._text.split(/[^a-z0-9]+/).filter((w) => w.length >= 4))];
}

// Edit distance, stopping early once it passes `max`.
function near(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

let plan = { q: null, tokens: [], fuzzy: [] };
function queryPlan() {
  const q = state.f.q;
  if (plan.q === q) return plan;
  let toks = fold(q).split(/[^a-z0-9]+/).filter(Boolean);
  const kept = toks.filter((t) => !STOP.has(t));
  if (kept.length) toks = kept;
  const ents = state.data.entities;
  // A word nothing contains is probably misspelt: fall back to close spellings for that word only.
  const tokens = toks.map((t) => ({ t, fuzzy: t.length >= 4 && !ents.some((e) => e._text.includes(t)) }));
  plan = { q, tokens, fuzzy: tokens.filter((x) => x.fuzzy).map((x) => x.t) };
  return plan;
}
function matchesQuery(e) {
  return queryPlan().tokens.every(({ t, fuzzy }) => (fuzzy ? e._words.some((w) => near(w, t, t.length >= 8 ? 2 : 1)) : e._text.includes(t)));
}

// ---- Filters ----------------------------------------------------------------
// 'specific' = tagged with the place (or a part of it); 'wider' = tagged with the region it belongs to;
// 'global' = worldwide remit. The last two are left out until asked for, and then labelled.
function placeFit(e, p) {
  const rs = e.regions || [];
  if (isCountry(p)) return (e.countries || []).includes(p) ? 'specific' : rs.includes('global') ? 'global' : null;
  if (rs.includes(p)) return 'specific';
  if (Object.entries(REGION_PARENT).some(([child, parent]) => parent === p && rs.includes(child))) return 'specific';
  if (REGION_PARENT[p] && rs.includes(REGION_PARENT[p])) return 'wider';
  return rs.includes('global') ? 'global' : null;
}
const onAnimal = (e, a) => !a || (a === 'aquatic' ? (e.species || []).some((s) => AQUATIC.includes(s)) : (e.species || []).includes(a));
const animalName = (a) => (a === 'aquatic' ? 'Fish and other aquatic animals' : SPECIES[a]);

// `except` leaves one filter out, to count what each of its options would give.
function matches(e, { except = '', wide = state.f.wide } = {}) {
  const f = state.f;
  if (!f.direct && isDirect(e)) return false;
  if (f.area && except !== 'area' && e.primary_category !== f.area) return false;
  if (except !== 'animal' && !onAnimal(e, f.animal)) return false;
  if (f.work && except !== 'work' && !(e.interventions || []).includes(f.work)) return false;
  if (f.place && except !== 'place') {
    const fit = placeFit(e, f.place);
    if (!fit || (fit !== 'specific' && !wide)) return false;
  }
  return !f.q || matchesQuery(e);
}
const visible = () => state.data.entities.filter((e) => state.f.direct || !isDirect(e));

// ---- Links --------------------------------------------------------------------
// Every view and filter is a plain link: "?area=funding&animals=pigs#groups".
function linkTo(view, f = {}) {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.area) p.set('area', f.area);
  if (f.animal) p.set('animals', f.animal);
  if (f.place) p.set(isCountry(f.place) ? 'country' : 'region', f.place);
  if (f.place && f.wide) p.set('global', '1');
  if (f.work) p.set('method', f.work);
  if (f.show) p.set('show', f.show);
  const qs = p.toString();
  return `${location.pathname}${qs ? `?${qs}` : ''}#${view}`;
}
function readUrl() {
  const p = new URLSearchParams(location.search);
  const f = state.f;
  f.q = (p.get('q') || '').slice(0, 120);
  f.area = CAT[p.get('area')] ? p.get('area') : '';
  // Older links could name several animals, or the whole aquatic group as a scope.
  const animals = (p.get('animals') || '').split(',').filter((s) => SPECIES[s] || s === 'aquatic');
  f.animal = p.get('scope') === 'aquatic' || (animals.length > 1 && animals.every((s) => AQUATIC.includes(s))) ? 'aquatic' : animals[0] || '';
  const country = (p.get('country') || '').toUpperCase();
  f.place = isCountry(country) ? country : REGION[p.get('region')] ? p.get('region') : '';
  f.wide = p.get('global') === '1';
  f.work = INTERVENTION[p.get('method')] ? p.get('method') : '';
  f.show = NEWS.some(([id]) => id && id === p.get('show')) ? p.get('show') : '';
  if (p.has('direct')) setDirect(p.get('direct') !== '0');
  else { try { f.direct = localStorage.getItem('amm-direct') !== '0'; } catch {} }
}
function setDirect(on) {
  state.f.direct = on;
  try { localStorage.setItem('amm-direct', on ? '1' : '0'); } catch {}
}
const narrowed = () => { const f = state.f; return Boolean(f.q || f.area || f.animal || f.place || f.work); };

// ---- Shared pieces --------------------------------------------------------------
function where(e, max = 4) {
  const cs = (e.countries || []).map(countryName);
  if (cs.length) return cs.slice(0, max).join(', ') + (cs.length > max ? ` and ${cs.length - max} more` : '');
  return (e.regions || []).map((r) => REGION[r] || r).join(', ');
}
function fitNote(e) {
  const fit = state.f.place ? placeFit(e, state.f.place) : null;
  return fit === 'global' ? 'Works worldwide' : fit === 'wider' ? `Works across ${REGION[REGION_PARENT[state.f.place]]}` : '';
}
const nameButton = (e) => `<button type="button" class="name" data-id="${esc(e.id)}">${esc(e.name)}</button>`;
const kindNote = (e) => (e.kind === 'organisation' ? '' : e.kind === 'funder' && e.primary_category === 'funding' ? '' : KIND[e.kind] || '');
function card(e, { area = true } = {}) {
  const tags = [kindNote(e), fitNote(e) || where(e)].filter(Boolean).map(esc).join(' · ');
  return `<li class="card"><h2>${nameButton(e)}</h2>
    <p class="what">${esc(e.stub ? 'Named in a funding record. Nobody has researched its profile yet.' : cut(e.summary, 190))}</p>
    <p class="tagline"${area ? ` data-area="${esc(e.primary_category)}"` : ''}>${area ? `<span class="dot"></span>${esc(CAT[e.primary_category]?.label || '')}${tags ? ' · ' : ''}` : ''}${tags}</p></li>`;
}
function animalOptions(count) {
  const f = state.f;
  const opt = (v, label) => { const n = v ? count(v) : 1; return n || f.animal === v ? `<option value="${v}"${f.animal === v ? ' selected' : ''}>${esc(label)}${v ? ` (${n})` : ''}</option>` : ''; };
  return opt('', 'Any animal') + opt('aquatic', 'Fish and all aquatic') + Object.keys(SPECIES).map((s) => opt(s, SPECIES[s])).join('');
}

// ---- Front page: the areas as blocks ----------------------------------------------
const openCalls = () => state.data.events.filter((ev) => ev.type === 'open_call' && ['open', 'rolling-or-unstated'].includes(ev.call_state));
function nextDeadline() {
  return openCalls().map((ev) => ev.deadline).filter(Boolean).sort()[0] || null;
}
// Names people are most likely to know: those with the most records and the widest reach.
function examples(list) {
  const reach = (e) => (state.recordCount[e.id] || 0) * 2 + (e.countries || []).length + ((e.regions || []).includes('global') ? 3 : 0);
  return list.filter((e) => isGroup(e) && e.name.length <= 34).sort((a, b) => reach(b) - reach(a) || byName(a, b)).slice(0, 60).map((e) => e.name);
}
function renderHome() {
  const ents = visible();
  const by = Object.fromEntries(CATEGORIES.map(([id]) => [id, ents.filter((e) => e.primary_category === id)]));
  const block = ([id, label, desc]) => {
    const n = by[id].length;
    if (!n) return '';
    const size = n >= 100 ? 'huge' : n >= 30 ? 'big' : '';
    return `<a class="block ${size}" data-area="${id}" data-n="${n}" href="${esc(linkTo('groups', { area: id }))}">
      <span class="block-head"><span class="block-name">${esc(label)}</span><span class="num">${n}</span></span>
      <span class="block-desc">${esc(desc)}</span>
      ${size ? `<span class="block-names" aria-hidden="true"><span data-names="${esc(JSON.stringify(examples(by[id])))}"></span></span>` : ''}
    </a>`;
  };
  const blocks = [...CATEGORIES].sort((a, b) => by[b[0]].length - by[a[0]].length).map(block).join('');
  const calls = openCalls().length;
  const next = nextDeadline();
  $('#view').innerHTML = `<h1 class="hero">${ents.filter(isGroup).length} groups work for animals. See what each one does.</h1>
    <div class="starts">
      <a href="${esc(linkTo('groups'))}"><strong>Find someone to work with</strong><span>Pick an animal, a place and a kind of work.</span></a>
      <a href="${esc(linkTo('news', { show: 'calls' }))}"><strong>Find funding</strong><span>${calls ? `${plural(calls, 'call')} ${calls === 1 ? 'is' : 'are'} open.${next ? ` The next closes on ${fmtDate(next)}.` : ''}` : 'Funding calls, with deadlines.'}</span></a>
      <a href="${esc(linkTo('news'))}"><strong>See what changed</strong><span>New grants, laws, reports and launches.</span></a>
    </div>
    <h2 class="areas-title">The movement by area. <span>Bigger means more groups and programmes.</span></h2>
    <div class="areas">${blocks}</div>
    ${state.f.direct ? '' : '<p class="hidden-note">Direct action and abolitionist groups are hidden. <button type="button" class="link" data-direct="1">Show them</button></p>'}`;
  layoutBlocks();
}
// A squarified treemap (Bruls, Huizing and van Wijk): lays weights out in a box, in order, as near to squares as it can.
function treemap(weights, w, h) {
  const scale = (w * h) / weights.reduce((t, x) => t + x, 0);
  const areas = weights.map((x) => x * scale);
  const out = [];
  let [x, y] = [0, 0];
  let i = 0;
  while (i < areas.length) {
    const side = Math.min(w, h);
    const worst = (row) => { const sum = row.reduce((t, a) => t + a, 0); return Math.max(...row.map((a) => Math.max((side * side * a) / (sum * sum), (sum * sum) / (side * side * a)))); };
    const row = [areas[i]];
    while (i + row.length < areas.length && worst([...row, areas[i + row.length]]) <= worst(row)) row.push(areas[i + row.length]);
    const thick = row.reduce((t, a) => t + a, 0) / side;
    let at = 0;
    for (const a of row) {
      const len = a / thick;
      out.push(w >= h ? [x, y + at, thick, len] : [x + at, y, len, thick]);
      at += len;
    }
    if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
    i += row.length;
  }
  return out;
}
// On a wide screen the size of a block follows its count, damped so the smallest areas stay readable. On a phone the
// blocks are a plain stack, largest first (styles.css).
function layoutBlocks() {
  const box = $('.areas');
  if (!box) return;
  const blocks = [...box.querySelectorAll('.block')];
  const stacked = getComputedStyle(box).display === 'flex';
  const gap = 8;
  // Bigger means more, but the smallest areas keep room for their name and count.
  const sizes = blocks.map((b) => b.dataset.n ** 0.6);
  const least = sizes.reduce((a, b) => a + b, 0) * 0.036;
  const rects = stacked ? [] : treemap(sizes.map((n) => Math.max(n, least)), box.clientWidth + gap, box.clientHeight + gap);
  blocks.forEach((b, k) => {
    b.classList.remove('tight', 'narrow', 'small');
    b.style.cssText = stacked ? '' : `left:${rects[k][0].toFixed(1)}px;top:${rects[k][1].toFixed(1)}px;width:${(rects[k][2] - gap).toFixed(1)}px;height:${(rects[k][3] - gap).toFixed(1)}px`;
    // Small: no large heading, whatever the count. Narrow: the count goes under the name. Tight: the description goes.
    if (!stacked && rects[k][2] < 270) b.classList.add('small');
    if (!stacked && rects[k][2] < 230) b.classList.add('narrow');
    if (b.scrollHeight > b.clientHeight + 1) b.classList.add('tight');
  });
  fitNames();
}
// Fill each large block with as many whole names as fit.
function fitNames() {
  for (const el of document.querySelectorAll('[data-names]')) {
    const names = JSON.parse(el.dataset.names);
    const room = el.parentElement.clientHeight;
    const fits = (n) => { el.textContent = names.slice(0, n).join(', '); return el.scrollHeight <= room + 1; };
    let lo = 0; let hi = names.length;
    while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (fits(mid)) lo = mid; else hi = mid - 1; }
    fits(lo);
  }
}

// ---- Results: every match, with what it does ----------------------------------------
function selectBox(id, label, value, options) {
  return `<label for="${id}">${label}<select id="${id}" data-filter="${id.slice(2)}"${value ? ' class="on"' : ''}>${options}</select></label>`;
}
function renderGroups() {
  const f = state.f;
  const ents = state.data.entities;
  const found = ents.filter((e) => matches(e));
  const q = fold(f.q).trim();
  const rank = (e) => (q && e._name.includes(q) ? 0 : 1) + (f.place ? { specific: 0, wider: 2, global: 4 }[placeFit(e, f.place)] ?? 6 : 0);
  found.sort((a, b) => rank(a) - rank(b) || Number(a.stub) - Number(b.stub) || byName(a, b));
  state.list = found.map((e) => e.id);

  const pool = (k) => ents.filter((e) => matches(e, { except: k }));
  const [forArea, forAnimal, forPlace, forWork] = ['area', 'animal', 'place', 'work'].map(pool);
  const opt = (v, label, n, cur) => (n || cur === v ? `<option value="${esc(v)}"${cur === v ? ' selected' : ''}>${esc(label)} (${n})</option>` : '');
  const inPlaceCount = (p) => forPlace.filter((e) => placeFit(e, p) === 'specific').length;
  const countries = [...new Set(ents.flatMap((e) => e.countries || []).concat(isCountry(f.place) ? [f.place] : []))].sort((a, b) => countryName(a).localeCompare(countryName(b)));
  const boxes = [
    selectBox('f-area', 'Area', f.area, `<option value="">Every area</option>${CATEGORIES.map(([id, label]) => opt(id, label, forArea.filter((e) => e.primary_category === id).length, f.area)).join('')}`),
    selectBox('f-animal', 'Animals', f.animal, animalOptions((s) => forAnimal.filter((e) => onAnimal(e, s)).length)),
    selectBox('f-place', 'Place', f.place, `<option value="">Any place</option><optgroup label="Regions">${Object.keys(REGION).map((r) => opt(r, REGION[r], inPlaceCount(r), f.place)).join('')}</optgroup><optgroup label="Countries">${countries.map((c) => opt(c, countryName(c), inPlaceCount(c), f.place)).join('')}</optgroup>`),
    selectBox('f-work', 'Kind of work', f.work, `<option value="">Any kind of work</option>${Object.keys(INTERVENTION).map((w) => opt(w, INTERVENTION[w], forWork.filter((e) => (e.interventions || []).includes(w)).length, f.work)).join('')}`),
  ].join('');

  const title = f.area ? CAT[f.area].label : f.q ? `Results for “${f.q}”` : 'Find someone to work with';
  const lede = f.area ? CAT[f.area].desc + (f.q ? ` Matching “${f.q}”.` : '') : f.q ? '' : 'Pick an animal, a place and a kind of work.';
  const wider = f.place && f.place !== 'global' ? ents.filter((e) => matches(e, { wide: true })).length - ents.filter((e) => matches(e, { wide: false })).length : 0;
  const wideBtn = wider ? `<button type="button" class="link" data-wide="${f.wide ? '0' : '1'}">${f.wide ? `Leave out the ${wider} that work worldwide` : `Add ${wider} that work worldwide`}</button>` : '';
  const fuzzy = f.q ? queryPlan().fuzzy : [];
  const shown = found.slice(0, state.limit);
  const clear = '<button type="button" class="link" data-clear>Clear all</button>';

  $('#view').innerHTML = `<a class="crumb" href="${esc(linkTo('home'))}">‹ All areas</a>
    <div class="bar"${f.area ? ` data-area="${f.area}"` : ''}><h1 class="page-title">${esc(title)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ''}</div>
    ${f.area === 'direct-action' ? '<p class="note">Listed so the picture is complete. Being on the map is not endorsement, and implies no link to other groups. <button type="button" class="link" data-direct="0">Hide these groups everywhere</button></p>' : ''}
    <div class="filters">${boxes}</div>
    <p class="count"><span role="status"><strong>${countLabel(found)}</strong>${f.place ? ` ${esc(inPlace(f.place))}${f.wide && wider ? ' or worldwide' : ''}` : ''}${fuzzy.length ? `. Nothing contains “${esc(fuzzy.join(' '))}”, so close spellings are shown` : ''}</span>
      ${wideBtn}${narrowed() ? clear : ''}${found.length && !f.q && !f.area && !f.work ? `<a href="${esc(linkTo('world', { animal: f.animal, place: f.place }))}">See the world map</a>` : ''}</p>
    ${found.length ? `<ul class="cards">${shown.map((e) => card(e, { area: !f.area })).join('')}</ul>` : `<div class="empty"><p><strong>Nobody on the map fits yet.</strong> That can be a real gap, or a gap in the map.</p><p>${clear} or <button type="button" class="link" data-suggest>suggest a group</button>.</p></div>`}
    ${found.length > shown.length ? `<p class="more-row"><button type="button" class="btn" data-more>Show ${Math.min(24, found.length - shown.length)} more</button></p>` : ''}`;
}

// ---- World map ------------------------------------------------------------------------
const level = (n) => (n ? STEPS.findIndex(([a, b]) => n >= a && n <= b) + 1 : 0);
function renderWorld() {
  const f = state.f;
  const all = visible().filter((e) => e.kind !== 'resource');
  const list = all.filter((e) => onAnimal(e, f.animal));
  const n = {};
  for (const e of list) for (const c of new Set(e.countries || [])) n[c] = (n[c] || 0) + 1;
  const picked = isCountry(f.place) ? f.place : '';
  const chips = ANIMAL_CHIPS.concat(f.animal && !ANIMAL_CHIPS.includes(f.animal) ? [f.animal] : []);
  const chipLabel = (a) => (a === '' ? 'All animals' : a === 'aquatic' ? 'Fish and aquatic' : a === 'fur-animals' ? 'Fur' : SPECIES[a]);
  const count = (a) => all.filter((e) => onAnimal(e, a)).length;
  const total = Object.keys(n).length;
  const nowhere = list.filter((e) => !(e.countries || []).length).length;
  const range = ([a, b]) => (b === Infinity ? `${a} or more` : `${a}–${b}`);

  $('#view').innerHTML = `<h1 class="page-title">${esc(countLabel(list))}${f.animal ? ` for ${esc(lower(animalName(f.animal)))}` : ''}, in ${plural(total, 'country', 'countries')}</h1>
    <div class="chips wide-only" role="group" aria-label="Animals">${chips.map((a) => `<button type="button" class="chip" data-animal="${a}" aria-pressed="${f.animal === a}">${esc(chipLabel(a))} <span>${count(a)}</span></button>`).join('')}</div>
    <div class="phone-select"><label class="vh" for="w-animal">Animals</label><select id="w-animal" data-filter="animal">${animalOptions(count)}</select></div>
    <div class="world">
      <div class="sea">
        <div class="zooms" role="group" aria-label="Zoom to">${ZOOMS.map(([id, label]) => `<button type="button" data-zoom="${id}" aria-pressed="${state.zoom === id}">${label}</button>`).join('')}</div>
        <div id="map">${mapSvg(n, picked)}</div>
        <div class="tip" id="tip" hidden></div>
        <div class="legend"><span>Working in the country:</span><span><i class="l0"></i>none found</span>${STEPS.map((s, i) => `<span><i class="l${i + 1}"></i>${range(s)}</span>`).join('')}</div>
        <p class="sea-note">White means we have not found anyone there yet, not that nobody is working there.${nowhere ? ` ${nowhere} more work worldwide or list no country, so they are not on the map.` : ''}</p>
      </div>
      <aside class="panel" aria-label="${picked ? esc(countryName(picked)) : 'Countries'}">${picked ? countryPanel(list, picked) : countriesPanel(n)}</aside>
    </div>`;
  state.counts = n;
}
function mapSvg(n, picked) {
  const w = state.world;
  if (!w) return '<p class="loading">Drawing the map…</p>';
  const [x, y, width] = w.zoom[state.zoom] || w.zoom.world;
  const r = (4.2 * width) / 1000 + 0.6;
  const cls = (c) => (c && c === picked ? 'picked' : `l${level(n[c])}`);
  const land = w.land.map((l) => `<path${l.c ? ` data-c="${l.c}"` : ''} class="${cls(l.c)}" d="${l.d}"/>`);
  // The chosen country goes last, so its outline is not drawn over by its neighbours.
  const i = w.land.findIndex((l) => l.c && l.c === picked);
  if (i >= 0) land.push(land.splice(i, 1)[0]);
  // Places too small to see get a dot, shown when someone works there, with a larger area to tap.
  const dots = w.dots.filter((d) => n[d.c] || d.c === picked).map((d) => `<g class="spot" data-c="${d.c}"><circle class="${cls(d.c)}" cx="${d.x}" cy="${d.y}" r="${r.toFixed(2)}"/><circle class="hit" cx="${d.x}" cy="${d.y}" r="${(r * 2).toFixed(2)}"/></g>`);
  return `<svg viewBox="${x} ${y} ${width} ${(width * 0.49).toFixed(1)}" role="img" aria-label="World map. Darker countries have more groups. The list of countries gives the same information.">${land.join('')}${dots.join('')}</svg>`;
}
function countryPanel(list, c) {
  const f = state.f;
  // Those working in the fewest countries first: they know this one best.
  const here = list.filter((e) => (e.countries || []).includes(c)).sort((a, b) => a.countries.length - b.countries.length || byName(a, b));
  state.list = here.map((e) => e.id);
  const max = state.panelAll ? here.length : 6;
  return `<div class="panel-head" id="panel-head"><div><h2>${esc(countryName(c))}</h2>
      <p class="panel-note" role="status">${here.length ? `${esc(countLabel(here))}${f.animal ? ` for ${esc(lower(animalName(f.animal)))}` : ''}.${here.length > 2 ? ' The most local come first.' : ''}` : `Nobody found yet${f.animal ? ` for ${esc(lower(animalName(f.animal)))}` : ''}. <button type="button" class="link" data-suggest>Know someone?</button>`}</p></div>
      <button type="button" class="btn small" data-country="">All countries</button></div>
    <ul class="rows">${here.slice(0, max).map((e) => `<li>${nameButton(e)}<p class="what">${esc(cut(e.summary, 130))}</p><p class="tagline" data-area="${esc(e.primary_category)}"><span class="dot"></span>${esc(CAT[e.primary_category]?.label || '')}${kindNote(e) ? ` · ${esc(kindNote(e))}` : ''}</p></li>`).join('')}</ul>
    ${here.length > max ? `<button type="button" class="btn" data-panel-all>Show all ${here.length}</button>` : ''}`;
}
function countriesPanel(n) {
  state.list = [];
  const top = Object.entries(n).sort((a, b) => b[1] - a[1] || countryName(a[0]).localeCompare(countryName(b[0])));
  if (!top.length) return '<h2>Countries</h2><p class="panel-note">Nobody on the map works on these animals in a named country yet.</p>';
  const max = state.panelAll ? top.length : 14;
  return `<h2>Countries</h2><p class="panel-note">Pick one here or on the map.</p>
    <div>${top.slice(0, max).map(([c, v]) => `<button type="button" class="country" data-country="${c}"><span>${esc(countryName(c))}</span><i style="width:${Math.max(3, (v / top[0][1]) * 100).toFixed(1)}%"></i><b>${v}</b></button>`).join('')}</div>
    ${top.length > max ? `<p class="more-row"><button type="button" class="btn" data-panel-all>Show all ${top.length}</button></p>` : ''}`;
}
async function loadWorld() {
  if (state.world || state.worldAsked) return;
  state.worldAsked = true;
  try {
    const r = await fetch('world.json');
    if (!r.ok) throw new Error(String(r.status));
    state.world = await r.json();
  } catch {
    state.worldAsked = false;
    if ($('#map')) $('#map').innerHTML = '<p class="loading">The map shapes didn’t load. The country list still works; reload to try again.</p>';
    return;
  }
  if (state.view === 'world') renderWorld();
}
// Choosing a country from the list while zoomed elsewhere: zoom out so it can be seen.
function keepInView(c) {
  const w = state.world;
  const shape = $(`#map [data-c="${c}"]`);
  if (!w || !shape || state.zoom === 'world') return;
  const b = shape.getBBox();
  const [x, y, width] = w.zoom[state.zoom];
  const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2];
  if (cx < x || cx > x + width || cy < y || cy > y + width * 0.49) state.zoom = 'world';
}

// ---- News ---------------------------------------------------------------------------------
function entityLinks(ids) {
  return (ids || []).map((id) => state.byId[id]).filter(Boolean).map((e) => `<button type="button" class="elink" data-id="${esc(e.id)}">${esc(e.name)}</button>`).join('<span>·</span>');
}
const today = () => new Date().toISOString().slice(0, 10);
// Order by when a record became knowable: a law that takes effect next year sorts by its publication or check date.
const recordDate = (ev) => (ev.event_date && ev.event_date <= today() ? ev.event_date : ev.source_published || ev.last_checked || ev.event_date);
function monthGroup(d) {
  if (!d) return 'Date not stated';
  if (d.length < 7) return `${d.slice(0, 4)}, month not stated`;
  return new Date(`${d.slice(0, 7)}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
// The three dates every record keeps apart. A date the source doesn't state is left out.
function datesLine(ev, deadline = true) {
  const verb = ev.type === 'open_call' ? (ev.event_date > today() ? 'Opens' : 'Listed') : ev.event_date > today() ? 'Due' : 'Happened';
  return [
    deadline && ev.deadline ? `${ev.call_state === 'closed' ? 'Closed' : 'Closes'} ${fmtDate(ev.deadline)}` : '', ev.event_date ? `${verb} ${fmtDate(ev.event_date)}` : '', ev.source_published ? `Source published ${fmtDate(ev.source_published)}` : '',
    ev.last_checked ? `Last checked ${fmtDate(ev.last_checked)}` : '',
  ].filter(Boolean).map((x) => `<span>${x}</span>`).join('');
}
function whenCell(ev, byDeadline) {
  if (byDeadline && ev.call_state !== 'closed') {
    if (!ev.deadline) return `<div class="when">${ev.call_state === 'forthcoming' ? `Opens ${fmtDate(ev.event_date)}` : 'No deadline stated'}</div>`;
    const days = Math.round((Date.parse(`${ev.deadline}T00:00:00Z`) - Date.parse(`${today()}T00:00:00Z`)) / 86400000);
    const left = days <= 0 ? 'closes today' : days === 1 ? 'closes tomorrow' : days <= 60 ? `closes in ${days} days` : 'closing date';
    return `<div class="when${days <= 14 ? ' soon' : ''}">${fmtDate(ev.deadline)}<small>${left}</small></div>`;
  }
  return `<div class="when">${fmtDate(byDeadline ? ev.deadline || recordDate(ev) : recordDate(ev))}</div>`;
}
function eventRow(ev, { type = true, byDeadline = false } = {}) {
  const others = (ev.conflicts_with || []).map((id) => state.data.events.find((x) => x.id === id)?.title || id);
  return `<li class="row">${whenCell(ev, byDeadline)}<div>
    <h3>${safeUrl(ev.source_url) ? `<a href="${esc(ev.source_url)}" target="_blank" rel="noopener">${esc(ev.title)}</a>` : esc(ev.title)}${ev.amount != null ? ` <span class="money">${money(ev.amount, ev.currency)}</span>` : ''}</h3>
    ${ev.summary ? `<p>${esc(ev.summary)}</p>` : ''}
    ${others.length ? `<p class="note">Another source reports this differently: ${others.map(esc).join('; ')}</p>` : ''}
    <div class="meta">${type ? `<span class="pill">${esc(EVENT_TYPE[ev.type] || ev.type)}</span>` : ''}${ev.status !== 'confirmed' ? `<span class="pill ${ev.status === 'disputed' ? 'bad' : 'warn'}" title="${esc(STATUS_HELP[ev.status] || '')}">${esc(ev.status)}</span>` : ''}${entityLinks(ev.entity_ids)}</div>
    <div class="meta">${datesLine(ev, !byDeadline)}</div>
    ${ev.notes ? `<details class="rnote"><summary>Research note</summary>${esc(ev.notes)}</details>` : ''}
  </div></li>`;
}
function postRow(c) {
  return `<li class="row"><div class="when">${fmtDate(c.published || c.first_seen)}</div><div>
    <h3>${safeUrl(c.link) ? `<a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.title)}</a>` : esc(c.title)}</h3>
    ${c.excerpt ? `<p>${esc(cut(c.excerpt, 180))}</p>` : ''}
    <div class="meta">${c.signal ? `<span class="pill" title="Picked by keyword rules; nobody has checked it">Possibly ${esc(SIGNAL[c.signal] || c.signal)}</span>` : ''}${entityLinks([c.entity_id])}${c.mentions?.length ? `<span>mentions</span>${entityLinks(c.mentions)}` : ''}</div>
  </div></li>`;
}
const section = (title, rows) => (rows.length ? `<h2 class="group-title">${esc(title)}</h2><ul class="plain">${rows.join('')}</ul>` : '');
function renderNews() {
  const f = state.f;
  const show = f.show;
  const about = (ids) => ids.some((id) => { const e = state.byId[id]; return e && (f.direct || !isDirect(e)) && onAnimal(e, f.animal); });
  const free = !f.animal && f.direct;
  const events = state.data.events.filter((ev) => free || about(ev.entity_ids));
  const posts = (state.data.changes || []).filter((c) => c.meaningful && (free || about([c.entity_id, ...(c.mentions || [])].filter(Boolean))));
  const inTab = ([id, , types]) => (id === 'posts' ? posts : id === 'calls' ? events.filter((ev) => ev.type === 'open_call' && ev.call_state !== 'closed') : types ? events.filter((ev) => types.includes(ev.type)) : events.filter((ev) => ev.call_state !== 'closed'));
  const tab = NEWS.find(([id]) => id === show);
  const items = inTab(tab);

  let body = '';
  let total = items.length;
  if (show === 'calls') {
    const by = (s) => items.filter((ev) => ev.call_state === s).sort((a, b) => String(a.deadline || '9999').localeCompare(String(b.deadline || '9999')));
    const row = (ev) => eventRow(ev, { type: false, byDeadline: true });
    const dated = by('open').filter((ev) => ev.deadline);
    const undated = by('open').filter((ev) => !ev.deadline).concat(by('rolling-or-unstated'));
    const closed = events.filter((ev) => ev.type === 'open_call' && ev.call_state === 'closed').sort((a, b) => String(b.deadline || '').localeCompare(String(a.deadline || '')));
    body = section('Open, soonest deadline first', dated.map(row)) + section('Open, no deadline stated', undated.map(row)) + section('Not open yet', by('forthcoming').map(row))
      + (closed.length ? `<details class="closed-calls"><summary>Closed (${closed.length})</summary><ul class="plain">${closed.map(row).join('')}</ul></details>` : '');
    total = 0;
  } else {
    const date = (x) => (show === 'posts' ? x.published || x.first_seen : recordDate(x));
    const sorted = [...items].sort((a, b) => String(date(b) || '').localeCompare(String(date(a) || ''))).slice(0, state.limit);
    const groups = new Map();
    for (const x of sorted) { const g = monthGroup(date(x)); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(show === 'posts' ? postRow(x) : eventRow(x, { type: !show || show === 'campaigns' })); }
    body = [...groups].map(([g, rows]) => section(g, rows)).join('');
  }
  const calls = openCalls().length;
  const next = nextDeadline();
  $('#view').innerHTML = `<h1 class="page-title">News</h1>
    <p class="lede">${show === 'posts' ? 'Posts from groups’ own feeds, picked out by keyword rules. Nobody has checked them, and some labels will be wrong.' : 'Grants, funding calls, laws, reports and launches, each checked against its source.'}</p>
    <div class="newsbar"><div class="chips" role="group" aria-label="Show">${NEWS.map((t) => `<button type="button" class="chip" data-show="${t[0]}" aria-pressed="${show === t[0]}">${t[1]} <span>${inTab(t).length}</span></button>`).join('')}</div>
      <label for="n-animal">Animals <select id="n-animal" data-filter="animal"${f.animal ? ' class="on"' : ''}>${animalOptions((s) => state.data.events.filter((ev) => ev.entity_ids.some((id) => state.byId[id] && onAnimal(state.byId[id], s))).length)}</select></label></div>
    <div class="news">
      ${!show && calls && free ? `<a class="callout" href="${esc(linkTo('news', { show: 'calls' }))}">${plural(calls, 'funding call')} ${calls === 1 ? 'is' : 'are'} open${next ? `. The next closes on ${fmtDate(next)}` : ''}.</a>` : ''}
      ${body || `<div class="empty"><p>${show === 'posts' && !state.live ? 'Posts appear here on the live site.' : 'Nothing here for these animals yet.'}</p></div>`}
      ${total > state.limit ? `<p class="more-row"><button type="button" class="btn" data-more>Show ${Math.min(24, total - state.limit)} more</button></p>` : ''}
    </div>`;
}

// ---- About ----------------------------------------------------------------------------------
const refreshDelayed = () => state.live && state.data.refresher?.status === 'degraded';
function renderAbout() {
  const d = state.data;
  const lr = d.last_refresh;
  const feeds = d.source_health.feeds;
  const pages = d.source_health.total - feeds;
  $('#view').innerHTML = `<div class="prose">
    <h1 class="page-title">About this map</h1>
    <p class="lede">Who works for animals, on what and where, and what changed recently. Every profile and record links to its sources. The idea comes from the AISafety.com field map.</p>
    <h2>What’s in it</h2>
    <ul>
      <li>${esc(countLabel(d.entities))}, and ${d.events.length} checked records such as grants, funding calls, laws and reports.</li>
      <li>Fish and other aquatic animals are covered in most depth. The rest of the movement is a lighter sample.</li>
      <li>Direct action and abolitionist groups are included for now, to see how that works. Their profiles describe them neutrally. ${state.f.direct ? '<button type="button" class="link" data-direct="0">Hide them</button>' : 'You have hidden them. <button type="button" class="link" data-direct="1">Show them</button>'}</li>
    </ul>
    <h2>How to read it</h2>
    <ul>
      <li>A group that is missing here may still exist. This is a sample, not a census.</li>
      <li>Being listed is not endorsement, and says nothing about how effective a group is or who it works with. Neither does how often it posts.</li>
      <li>Each group sits in one area, its main one, even when it works in several.</li>
      <li>When you pick a place, you see the groups that work there. Groups that work worldwide are added only if you ask, and are labelled.</li>
      <li>Every record keeps three dates apart: when it happened, when the source published it, and when we last checked.</li>
      <li>Grants already made are kept apart from open calls, and announced plans from active projects. A past grant is not money still available.</li>
      <li>When sources disagree, both versions stay and are marked <span class="pill bad">disputed</span>.</li>
    </ul>
    <h2>The areas</h2>
    <ul class="arealist">${CATEGORIES.map(([id, label, desc]) => `<li data-area="${id}"><span class="dot"></span><a href="${esc(linkTo('groups', { area: id }))}"><strong>${esc(label)}</strong></a>. ${esc(desc)}</li>`).join('')}</ul>
    <h2>Where the information comes from</h2>
    <p>Public sources only: groups’ websites and news feeds, published grant records and public announcements. No Slack or other private community content is used. The map lists organisations, not individuals.</p>
    <p>${feeds} feeds are checked daily and ${pages} homepages monthly. ${lr ? `The last check ran ${esc(ago(lr.finished_at))}.` : ''} ${d.source_health.failing} of these sources are failing at the moment, and are retried less and less often.${refreshDelayed() ? ` <span class="delayed">Checks are delayed: ${esc(d.refresher.detail)}</span>` : ''}</p>
    <h2>Corrections</h2>
    <p>Open any profile and choose “Suggest a correction”, or <button type="button" class="link" data-suggest>suggest a group</button>. Suggestions and removal requests go to a review queue; nothing changes until a maintainer accepts it.</p>
  </div>`;
}

// ---- Profile and suggestion drawer ----------------------------------------------------------
function openDrawer(html, area) {
  $('#drawer-root').innerHTML = `<div class="scrim" data-close></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="p-title" tabindex="-1"${area ? ` data-area="${esc(area)}"` : ''}>${html}</aside>`;
  document.documentElement.classList.add('locked');
  $('.drawer').focus();
}
function closeDrawer({ restoreFocus = true } = {}) {
  const open = state.drawer;
  if (!open) return;
  state.drawer = null;
  $('#drawer-root').innerHTML = '';
  document.documentElement.classList.remove('locked');
  // Put keyboard focus back on the name that was open, not at the top of the page.
  if (restoreFocus) {
    const back = [open, state.opener].map((id) => id && $('#view').querySelector(`[data-id="${CSS.escape(id)}"]`)).find(Boolean);
    (back || $('#view')).focus({ preventScroll: !back || isInView(back) });
  }
  state.opener = null;
}
const isInView = (el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; };

function openProfile(id, { push = true } = {}) {
  const e = state.byId[id];
  if (!e) return;
  // Opening a profile adds one step to the history; moving on to another from inside it does not, so Back closes it.
  if (push && state.drawer) history.replaceState(history.state, '', `#p-${id}`);
  else if (push) history.pushState({ profile: true }, '', `#p-${id}`);
  if (!state.drawer) state.opener = id;
  state.drawer = id;
  const f = state.f;
  const events = state.data.events.filter((ev) => ev.entity_ids.includes(id)).sort((a, b) => String(b.event_date || b.source_published || '').localeCompare(String(a.event_date || a.source_published || '')));
  const titleCount = {};
  for (const ev of events) titleCount[ev.title] = (titleCount[ev.title] || 0) + 1;
  const posts = (state.data.changes || []).filter((c) => c.entity_id === id || (c.mentions || []).includes(id)).slice(0, 6);
  const programmes = state.data.entities.filter((x) => x.parent_id === id && (f.direct || !isDirect(x)));
  const parent = e.parent_id && state.byId[e.parent_id];
  const home = safeUrl(e.website);
  // Stub notes are build bookkeeping ("referenced by record …"), not something a reader needs.
  const notes = e.notes && !/^stub:/i.test(e.notes) ? e.notes : '';
  const list = (arr, dict) => esc((arr || []).map((t) => dict[t] || t).join(', '));
  const countries = (e.countries || []).map(countryName).join(', ');
  const checks = (e.monitoring || []).map((m) => `<li>${m.kind === 'feed' ? 'Its news feed' : 'Its homepage'}, ${esc(m.cadence)}${m.last_checked ? `, last ${esc(ago(m.last_checked))}` : ', not yet'}${m.error ? `. Failing: ${esc(m.error)}` : ''}</li>`).join('');
  const at = state.list.indexOf(id);
  const step = (i, label, sign) => `<button type="button" class="icon-btn" data-step="${i >= 0 && i < state.list.length ? esc(state.list[i]) : ''}" aria-label="${label}"${i >= 0 && i < state.list.length ? '' : ' disabled'}>${sign}</button>`;

  openDrawer(`<div class="drawer-top">${at >= 0 && state.list.length > 1 ? `${step(at - 1, 'Previous group', '‹')}${step(at + 1, 'Next group', '›')}<span class="place num">${at + 1} of ${state.list.length}</span>` : '<span class="place"></span>'}
      <button type="button" class="icon-btn x" data-close aria-label="Close">×</button></div>
    <p class="kind">${esc(KIND[e.kind] || e.kind)} · <a href="${esc(linkTo('groups', { area: e.primary_category }))}">${esc(CAT[e.primary_category]?.label || '')}</a></p>
    <h2 id="p-title">${esc(e.name)}</h2>
    ${e.aliases?.length ? `<p class="aka">Also known as ${esc(e.aliases.join(', '))}</p>` : ''}
    ${e.summary && !e.stub ? `<p class="summary">${esc(e.summary)}</p>` : ''}
    ${e.stub ? '<p class="note">Listed because a grant or funding record names it. Nobody has researched its profile yet.</p>' : ''}
    ${isDirect(e) ? '<p class="note">Listed so the picture is complete. That is not endorsement, and implies no link to other groups.</p>' : ''}
    ${home ? `<a class="btn solid visit" href="${esc(home)}" target="_blank" rel="noopener">Visit ${esc(host(home))}</a>` : ''}
    <dl>
      ${parent ? `<dt>Part of</dt><dd>${entityLinks([parent.id])}</dd>` : ''}
      ${programmes.length ? `<dt>Programmes</dt><dd class="linklist">${entityLinks(programmes.map((p) => p.id))}</dd>` : ''}
      ${e.species?.length ? `<dt>Animals</dt><dd>${list(e.species, SPECIES)}</dd>` : ''}
      ${e.interventions?.length ? `<dt>Work</dt><dd>${list(e.interventions, INTERVENTION)}</dd>` : ''}
      ${countries || e.regions?.length ? `<dt>Works in</dt><dd>${countries ? esc(countries) + ((e.regions || []).includes('global') ? ', and worldwide' : '') : list(e.regions, REGION)}</dd>` : ''}
      ${e.approach && e.approach !== 'unclear' && !['research', 'neutral-infrastructure'].includes(e.approach) ? `<dt>Stance</dt><dd>${esc(APPROACH[e.approach] || e.approach)}</dd>` : ''}
      ${e.hq ? `<dt>Based in</dt><dd>${esc(e.hq)}</dd>` : ''}
      ${e.founded ? `<dt>Founded</dt><dd>${esc(e.founded)}</dd>` : ''}
      ${e.status && e.status !== 'active' ? `<dt>Status</dt><dd>${esc(STATUS[e.status] || e.status)}</dd>` : ''}
    </dl>
    ${events.length ? `<h3>Grants and other records</h3><ul class="rows">${events.map((ev) => `<li>${safeUrl(ev.source_url) ? `<a href="${esc(ev.source_url)}" target="_blank" rel="noopener">${esc(ev.title)}</a>` : esc(ev.title)}${ev.amount != null ? ` <span class="money">${money(ev.amount, ev.currency)}</span>` : ''}
      ${titleCount[ev.title] > 1 && ev.summary ? `<p class="sub">${esc(ev.summary)}</p>` : ''}
      <p class="sub">${esc(EVENT_TYPE[ev.type] || ev.type)}, ${fmtDate(ev.event_date || ev.source_published)}${ev.call_state ? ` · ${ev.call_state === 'rolling-or-unstated' ? 'open, no deadline stated' : esc(ev.call_state)}` : ''}${ev.status !== 'confirmed' ? ` · <span class="pill ${ev.status === 'disputed' ? 'bad' : 'warn'}">${esc(ev.status)}</span>` : ''}</p></li>`).join('')}</ul>` : ''}
    ${posts.length ? `<h3>Recent posts</h3><ul class="rows">${posts.map((c) => `<li>${safeUrl(c.link) ? `<a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.title)}</a>` : esc(c.title)}<p class="sub">${fmtDate(c.published || c.first_seen)}${c.entity_id !== id && state.byId[c.entity_id] ? `, from ${esc(state.byId[c.entity_id].name)}` : ''}</p></li>`).join('')}</ul>` : ''}
    <details><summary>Sources and checks</summary>
      ${e.sources?.length ? `<ul class="rows">${e.sources.map((s) => `<li>${safeUrl(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || host(s.url))}</a>` : esc(s.title || s.url)}<p class="sub">${[s.published ? `Published ${fmtDate(s.published)}` : '', s.accessed ? `Read ${fmtDate(s.accessed)}` : ''].filter(Boolean).join(' · ')}</p></li>`).join('')}</ul>` : '<p class="sub">No sources recorded yet.</p>'}
      <p class="sub">Profile last checked ${fmtDate(e.last_checked)}${e.stale ? ' <span class="pill warn">over six months ago</span>' : ''}</p>
      ${checks ? `<ul class="sub">${checks}</ul>` : ''}
      ${notes ? `<p class="note">${esc(notes)}</p>` : ''}
    </details>
    <details><summary>Suggest a correction</summary>${suggestForm(e)}</details>`, e.primary_category);
  $('#correct-form').addEventListener('submit', (ev) => submitCorrection(ev, id));
}

function suggestForm(e) {
  return `<form class="correct" id="correct-form" novalidate>
    ${e ? `<label for="c-kind">What kind of change?<select id="c-kind" name="kind">
      <option value="correction">Something here is wrong or out of date</option>
      <option value="missing-entity">A related group or programme is missing</option>
      <option value="removal-request">I represent this organisation and request removal or limits</option>
      <option value="access-concern">This shares information that shouldn’t be public</option></select></label>
    <label for="c-field">Which part?<input id="c-field" name="field" placeholder="For example: summary, region, a grant amount" maxlength="80"></label>` : '<input type="hidden" name="kind" value="missing-entity"><label for="c-field">Name of the group<input id="c-field" name="field" maxlength="80"></label>'}
    <label for="c-note">${e ? 'What should change, and why?' : 'What does it do, on which animals and where?'}<textarea id="c-note" name="note" required minlength="10" maxlength="4000"></textarea></label>
    <label for="c-evidence">${e ? 'Link to evidence' : 'Its website'}<input id="c-evidence" name="evidence_url" type="url" placeholder="https://"></label>
    <label for="c-contact">Your email (optional; only maintainers see it)<input id="c-contact" name="contact" maxlength="200" autocomplete="email"></label>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn solid" type="submit">Send for review</button>
    <div class="form-msg" id="c-msg" role="status"></div></form>`;
}
function openSuggest() {
  state.opener = null;
  state.drawer = '~suggest';
  openDrawer(`<div class="drawer-top"><span class="place"></span><button type="button" class="icon-btn x" data-close aria-label="Close">×</button></div>
    <h2 id="p-title">Suggest a group</h2><p class="summary">A maintainer reviews every suggestion before it goes on the map.</p>${suggestForm(null)}`);
  $('#correct-form').addEventListener('submit', (ev) => submitCorrection(ev, ''));
}

// Tab stays inside the open drawer.
function trapTab(ev) {
  const d = $('.drawer');
  if (!d) return;
  // Controls inside a collapsed section still have layout boxes, so test for the closed <details> itself.
  const collapsed = (el) => { const det = el.closest('details:not([open])'); return Boolean(det) && !(el.tagName === 'SUMMARY' && el.parentElement === det); };
  const items = [...d.querySelectorAll('a[href], button:not([disabled]), input:not([tabindex="-1"]):not([type="hidden"]), select, textarea, summary')].filter((el) => !collapsed(el));
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const at = document.activeElement;
  if (ev.shiftKey && (at === first || at === d)) { ev.preventDefault(); last.focus(); }
  else if (!ev.shiftKey && (at === last || !d.contains(at))) { ev.preventDefault(); first.focus(); }
}

async function submitCorrection(ev, entityId) {
  ev.preventDefault();
  const form = ev.target;
  const msg = $('#c-msg');
  const say = (cls, text) => { msg.className = `form-msg ${cls}`; msg.textContent = text; };
  const body = Object.fromEntries(new FormData(form).entries());
  if (entityId) body.entity_id = entityId;
  if (!entityId && !(body.field || '').trim()) return say('err', 'Give the name of the group.');
  if ((body.note || '').trim().length < 10) return say('err', entityId ? 'Describe the change in at least 10 characters.' : 'Describe the group in at least 10 characters.');
  if (!state.live) return say('err', 'This copy of the map is read-only. Suggestions can be sent from the live site.');
  say('', 'Sending…');
  try {
    const r = await fetch('/api/corrections', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(out.error || `The server answered ${r.status}.`);
    form.reset();
    say('ok', `Sent for review (reference #${out.id}). Nothing on the map changes until a maintainer accepts it.`);
  } catch (err) {
    say('err', `Not sent: ${err.message} Try again in a minute.`);
  }
}

// ---- Moving around ---------------------------------------------------------------------------
const VIEWS = { home: renderHome, groups: renderGroups, world: renderWorld, news: renderNews, about: renderAbout };
// Links from before the redesign.
const OLD_VIEWS = { map: 'home', directory: 'groups', coverage: 'world', changes: 'news' };
const TITLES = { home: 'Animal Movement Map', groups: 'Find groups', world: 'World map', news: 'News', about: 'About' };

// Draws the view the link describes, unless it is already on screen. Returns whether it drew.
function draw({ saved = null, force = false } = {}) {
  const f = state.f;
  const sig = [state.view, location.search, f.direct].join('|');
  if (sig === state.sig && !force) return false;
  const page = [state.view, f.area, f.show].join('|');
  const newPage = page !== state.page;
  if (!force) { state.limit = saved?.limit || 24; state.panelAll = false; }
  if (newPage && state.view === 'world') state.zoom = !f.place || isCountry(f.place) || f.place === 'global' ? 'world' : ZOOM_FOR[f.place] || f.place;
  state.sig = sig;
  state.page = page;
  if (state.view !== 'groups') state.list = [];

  const back = focusKey();
  VIEWS[state.view]();
  if (state.view === 'world') loadWorld();
  if (document.activeElement?.id !== 'q' && $('#q').value.trim() !== f.q) $('#q').value = f.q;
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const on = a.dataset.nav === state.view || (a.dataset.nav === 'home' && state.view === 'groups');
    if (on && !a.classList.contains('brand')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const name = state.view === 'groups' && f.area ? CAT[f.area].label : TITLES[state.view];
  document.title = state.view === 'home' ? name : `${name} · Animal Movement Map`;

  if (newPage) {
    window.scrollTo(0, saved?.y || 0);
    if (state.ready && document.activeElement?.id !== 'q') $('#view').focus({ preventScroll: true });
  } else if (back) $(back)?.focus({ preventScroll: true });
  state.ready = true;
  return true;
}
// A redraw replaces the control that was used: remember which one, to give it the focus back.
function focusKey() {
  const el = document.activeElement;
  if (!el || !$('#view').contains(el)) return null;
  if (el.id) return `#${el.id}`;
  for (const k of ['animal', 'zoom', 'show']) if (el.dataset[k] !== undefined) return `[data-${k}="${CSS.escape(el.dataset[k])}"]`;
  if (el.dataset.country !== undefined) return el.dataset.country ? '#panel-head .btn' : '.country';
  if (el.dataset.wide !== undefined) return '[data-wide]';
  return null;
}

function route(saved = null) {
  readUrl();
  const h = location.hash.slice(1);
  const id = h.startsWith('p-') ? h.slice(2) : '';
  if (id && state.byId[id]) {
    if (!state.view) state.view = narrowed() ? 'groups' : 'home';
    draw({ saved });
    if (state.drawer !== id) openProfile(id, { push: false });
    return false;
  }
  let view = VIEWS[h] ? h : OLD_VIEWS[h] || 'home';
  if (view === 'home' && narrowed()) view = 'groups';
  const same = view === state.view;
  state.view = view;
  const hadDrawer = Boolean(state.drawer);
  closeDrawer({ restoreFocus: same });
  return draw({ saved }) || hadDrawer;
}
function go(url, { replace = false } = {}) {
  if (replace) history.replaceState(history.state, '', url);
  else {
    if (!state.drawer) history.replaceState({ ...history.state, y: window.scrollY, limit: state.limit }, '');
    history.pushState({}, '', url);
  }
  if (!route()) window.scrollTo(0, 0);
}
const setFilter = (patch, opts) => go(linkTo(state.view, { ...state.f, ...patch }), opts);

function requestClose() {
  if (!state.drawer) return;
  if (state.drawer === '~suggest') closeDrawer();
  else if (history.state?.profile) history.back();
  else { history.replaceState({}, '', `${location.pathname}${location.search}#${state.view}`); route(); }
}

function renderFreshness() {
  const d = state.data;
  const lr = d.last_refresh;
  const when = lr ? `Sources last checked ${ago(lr.finished_at)}.` : state.live ? 'Waiting for the first check of sources.' : `Copy from ${fmtDate(d.generated_at)}.`;
  $('#freshness').innerHTML = `${esc(when)}${refreshDelayed() ? ` <span class="delayed">Checks are delayed${d.refresher?.detail ? `: ${esc(d.refresher.detail)}` : '.'}</span>` : ''}`;
}

async function load() {
  try {
    const r = await fetch('/api/snapshot', { headers: { accept: 'application/json' } });
    if (r.ok && (r.headers.get('content-type') || '').includes('json')) { state.live = true; return await r.json(); }
  } catch {}
  const r = await fetch('snapshot.json');
  if (!r.ok) throw new Error(`snapshot.json returned ${r.status}`);
  return r.json();
}

function onClick(ev) {
  const el = (sel) => ev.target.closest(sel);
  const plain = ev.button === 0 && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey;
  if (el('#skip')) { ev.preventDefault(); $('#view').focus(); return; }
  const a = el('a[href]');
  if (a) {
    // Links within the page change the view without a reload; the rest behave as links.
    const url = new URL(a.href);
    if (plain && !a.target && url.origin === location.origin && url.pathname === location.pathname && url.hash) { ev.preventDefault(); go(url.href); }
    return;
  }
  const step = el('[data-step]');
  if (step) {
    const label = step.getAttribute('aria-label');
    if (step.dataset.step) { openProfile(step.dataset.step); $(`.drawer [aria-label="${label}"]:not(:disabled)`)?.focus(); }
    return;
  }
  const named = el('[data-id]');
  if (named) { openProfile(named.dataset.id); return; }
  if (el('[data-close]')) { requestClose(); return; }
  if (el('[data-suggest]')) { openSuggest(); return; }
  if (el('[data-clear]')) { go(linkTo('groups')); return; }
  const wide = el('[data-wide]');
  if (wide) { setFilter({ wide: wide.dataset.wide === '1' }, { replace: true }); return; }
  const direct = el('[data-direct]');
  if (direct) {
    setDirect(direct.dataset.direct === '1');
    if (!state.f.direct && state.f.area === 'direct-action') go(linkTo('home')); else draw({ force: true });
    return;
  }
  const chip = el('[data-animal]');
  if (chip) { setFilter({ animal: chip.dataset.animal }, { replace: true }); return; }
  const zoom = el('[data-zoom]');
  if (zoom) { state.zoom = zoom.dataset.zoom; draw({ force: true }); return; }
  const country = el('[data-country]') || el('#map [data-c]');
  if (country) {
    const c = country.dataset.country ?? country.dataset.c;
    if (country.dataset.country) keepInView(c);
    setFilter({ place: c });
    const head = $('#panel-head');
    if (head && head.getBoundingClientRect().top > window.innerHeight - 200) head.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  if (el('[data-panel-all]')) { state.panelAll = true; draw({ force: true }); return; }
  const show = el('[data-show]');
  if (show) { setFilter({ show: show.dataset.show }); return; }
  if (el('[data-more]')) {
    const from = state.limit;
    state.limit += 24;
    draw({ force: true });
    $('#view').querySelectorAll('.card .name, .row h3 a')[from]?.focus({ preventScroll: true });
  }
}

function hover(ev) {
  const tip = $('#tip');
  if (!tip) return;
  const shape = ev.pointerType === 'mouse' && ev.target.closest?.('#map [data-c]');
  tip.hidden = !shape;
  if (!shape) return;
  const box = tip.parentElement.getBoundingClientRect();
  const n = state.counts?.[shape.dataset.c] || 0;
  tip.textContent = `${countryName(shape.dataset.c)}: ${n || 'none found'}`;
  tip.style.left = `${Math.min(Math.max(ev.clientX - box.left, 70), box.width - 70)}px`;
  tip.style.top = `${ev.clientY - box.top}px`;
}

async function main() {
  try {
    state.data = await load();
  } catch (err) {
    $('#view').innerHTML = `<div class="empty"><p><strong>The map didn’t load.</strong> ${esc(err.message)}</p><p>Reload the page. If that fails, the data service may be down.</p></div>`;
    return;
  }
  state.byId = Object.fromEntries(state.data.entities.map((e) => [e.id, e]));
  state.recordCount = {};
  for (const e of state.data.entities) indexEntity(e);
  for (const ev of state.data.events) {
    ev.call_state = currentCallState(ev);
    for (const id of ev.entity_ids) state.recordCount[id] = (state.recordCount[id] || 0) + 1;
  }
  renderFreshness();

  document.addEventListener('click', onClick);
  document.addEventListener('pointermove', hover);
  document.addEventListener('change', (ev) => {
    const k = ev.target.dataset?.filter;
    if (k) setFilter(k === 'place' ? { place: ev.target.value, wide: false } : { [k]: ev.target.value }, { replace: true });
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') requestClose();
    else if (ev.key === 'Tab' && state.drawer) trapTab(ev);
  });
  let typing;
  $('#q').addEventListener('input', (ev) => {
    clearTimeout(typing);
    typing = setTimeout(() => {
      const q = ev.target.value.trim();
      if (state.view === 'groups') setFilter({ q }, { replace: true });
      else if (q) go(linkTo('groups', { q }));
    }, 150);
  });
  window.addEventListener('popstate', (ev) => route(ev.state));
  window.addEventListener('hashchange', () => route());
  let resizing;
  window.addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(layoutBlocks); });
  document.fonts?.ready.then(layoutBlocks);
  history.scrollRestoration = 'manual';
  route(history.state);
}

main();
