/* Fishing scores, shown to every visitor.
   The formula is transparent and uses only data already on the site: what the newest report says, dam counts against last
   year, gauge flow and water temperature, and ODFW stocking. It has not yet been checked against catch results.
   The report is the newest of the water's own dated report, a WDFW creel report and the line ODFW's current weekly zone
   report has about the water (both from data/auto-reports.js). Its wording counts in full for two weeks, fades to neutral by
   60 days, and after that is not an input at all: a score never rests on a gauge plus an expired report.
   High water limits a river's score whatever else looks good, and so does an ODFW warning about ice, snow or closed access.
   A rules notice withholds a score unless the record names the species that can still be scored (Lower Deschutes trout) or
   the notice has an end date that has passed. First-hand field checks (data/field-checks.js) move a score either way.
   A score needs three inputs, and on a river a live flow reading, to reach Excellent; one input alone stops at CAP_ONE.
   During an irrigation switch (data/flow-seasons.js) a river with no live flow reading is capped at Fair. */
(() => {
  'use strict';
  // Scores are open to everyone, so `on` is always true. `set` stays as a no-op for older callers.
  const on = true;
  function set() {}

  const POSITIVE = /\b(good|excellent|strong|productive|consistent|active|success|successful|improving|great|hot|best|coho are in)\b/i;
  const NEGATIVE = /\b(slow|poor|tough|closed|ended|no (?:dated|report)|unconfirmed|withheld)\b/i;
  const MIXED = /\b(fair|mixed|spotty|some)\b/i;
  const COLD_WATER = /trout|salmon|steelhead|whitefish|kokanee|chinook|coho|cutthroat/i;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
  const today = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Los_Angeles'}).format(new Date());
  const num = n => Math.round(n).toLocaleString('en-US');
  const short = iso => new Date(iso.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'});
  // A plain "Salmon" in the target species means Chinook and coho; "Coho salmon" means coho only.
  const generic = s => /^salmon$/i.test(s.trim());
  const SPECIES_KEYS = [['coho', s => /coho/i.test(s) || generic(s)], ['chinook', s => /chinook/i.test(s) || generic(s)], ['steelhead', s => /steelhead/i.test(s)]];
  const WEIGHTS = {
    river: {tone: 0.45, run: 0.25, cond: 0.20, stock: 0.10},
    lake: {tone: 0.60, stock: 0.40}
  };
  const LABELS = {tone: 'Fishing report', run: 'Run strength', cond: 'River conditions', stock: 'Recent stocking', angler: 'Angler posts', field: 'Field check'};
  // Angler posts from data/angler.js can raise a score but never lower it, and only count for two weeks.
  const ANGLER_WEIGHT = {river: 0.15, lake: 0.20}, ANGLER_DAYS = 14;
  // First-hand field checks from data/field-checks.js count both ways, for two weeks.
  const FIELD_WEIGHT = {river: 0.25, lake: 0.25}, FIELD_DAYS = 14;
  const FIELD_VALUE = {none: 15, slow: 35, fair: 55, good: 80, great: 95};
  const FIELD_WORD = {none: 'No fish', slow: 'Slow', fair: 'Fair', good: 'Good', great: 'Great'};
  // Score caps: Excellent needs this many inputs and, on a river, a live flow reading.
  const EXCELLENT_INPUTS = 3, CAP_GOOD = 79, CAP_ONE = 70, CAP_FAIR = 64;
  // High water. Against the gauge's 30-day and 7-day medians: "high" is usually unfishable or close to it, "up" is rising or
  // well above normal. An ODFW warning (ice, snow, closed ramps or roads) holds a water below the top of the list.
  const HIGH_30 = 2.5, HIGH_7 = 2, UP_30 = 2, UP_7 = 1.5, CAP_HIGH = 40, CAP_UP = 54, CAP_CAUTION = 60;
  const kindOf = w => w.kind === 'river' ? 'river' : 'lake';
  // Species an ODFW closure in effect today shuts on this water (data/auto-reports.js rules). A closed species is never
  // offered as a target or scored: pages, the score and Eddy all read openSpecies. A closure on "Salmon" covers Chinook
  // and coho; one on "Chinook salmon" covers any Chinook entry (hatchery, fall, spring) but not a generic "Salmon".
  const speciesKey = s => { const t = String(s).toLowerCase().replace(/\(.*?\)/g, ' ');
    return /chinook/.test(t) ? 'chinook' : /coho/.test(t) ? 'coho' : /steelhead/.test(t) ? 'steelhead' : /sturgeon/.test(t) ? 'sturgeon'
      : /salmon/.test(t) ? 'salmon' : t.replace(/\b(hatchery|wild)\b/g, ' ').replace(/\s+/g, ' ').trim(); };
  const covers = (rule, target) => rule === target || (rule === 'salmon' && (target === 'chinook' || target === 'coho'));
  function closures(w, t = today()) {
    return (window.ORFF_AUTO?.rules?.[w.id] || []).filter(r => r.kind === 'closure' && r.effective_from <= t && (!r.effective_to || t <= r.effective_to));
  }
  // [{species, until, summary, url}] for each listed species that a closure in effect shuts.
  function closedSpecies(w, list = w.planning.target_species, t = today()) {
    const out = [];
    for (const s of list) {
      const r = closures(w, t).find(r => (r.species || []).some(x => covers(speciesKey(x), speciesKey(s))));
      if (r) out.push({species: s, until: r.effective_to, summary: r.summary, url: r.url});
    }
    return out;
  }
  const openSpecies = (w, list = w.planning.target_species, t = today()) => { const shut = closedSpecies(w, list, t).map(c => c.species); return list.filter(s => !shut.includes(s)); };
  const baseSpecies = w => w.planning.score_species || w.planning.target_species;
  const species = w => openSpecies(w, baseSpecies(w));

  // The fish a report names, matched loosely to the fish a score is for: "winter steelhead" fits "Steelhead", "rainbow trout"
  // fits "Redband trout". A report that names no fish fits any.
  const family = s => { const t = String(s).toLowerCase(); return /steelhead/.test(t) ? 'steelhead' : /chinook/.test(t) ? 'chinook' : /coho/.test(t) ? 'coho' : /kokanee/.test(t) ? 'kokanee'
    : /salmon/.test(t) ? 'salmon' : /trout|rainbow|cutthroat|brown|brook|mackinaw|redband/.test(t) ? 'trout' : /bass/.test(t) ? 'bass' : /sturgeon/.test(t) ? 'sturgeon' : t.trim(); };
  const fits = (named, list) => !named?.length || named.some(n => list.some(s => { const x = family(n), y = family(s); return x === y || (x === 'salmon' && (y === 'chinook' || y === 'coho')) || (y === 'salmon' && (x === 'chinook' || x === 'coho')); }));
  // Automatic reports read by scripts/fetch-reports.mjs (data/auto-reports.js): a WDFW creel report, or the line ODFW's current
  // zone report has about this water. The newest one stands in for the record's own report when it is newer.
  const AUTO_TONE = {positive: 80, mixed: 55, negative: 30, neutral: 55}, AUTO_WORD = {positive: 'Positive', mixed: 'Mixed', negative: 'Slow', neutral: 'Neutral'};
  function autoReport(w) {
    const creel = window.ORFF_AUTO?.reports?.[w.id], odfw = window.ORFF_AUTO?.zone_reports?.[w.id], r = w.planning.report;
    const best = [creel, odfw && fits(odfw.species, species(w)) ? odfw : null].filter(x => x?.reported_on).sort((x, y) => y.reported_on.localeCompare(x.reported_on))[0];
    return best && (!r?.reported_on || best.reported_on > r.reported_on) ? best : null;
  }
  // The fish a score speaks for: the ones ODFW's line names when that line is in the score, otherwise all it could be for.
  function scoredFor(w) {
    const a = autoReport(w), all = species(w);
    const named = a?.kind === 'odfw' && a.species?.length && days(reportDay(a), today()) < TONE_GONE_DAYS ? all.filter(s => fits(a.species, [s])) : [];
    return named.length ? named : all;
  }
  // ODFW in-season rules from the same file never withhold a score; an active closure or restriction adds a note.
  const activeRule = (w, t) => (window.ORFF_AUTO?.rules?.[w.id] || []).some(r => (r.kind === 'closure' || r.kind === 'restriction') && r.effective_from <= t && (!r.effective_to || t <= r.effective_to));

  // A report's wording fades toward neutral as it ages: full strength for two weeks, gone by 60 days. After that it is not
  // an input. An old good report should not keep a water near the top, and an old slow one should not keep it down.
  // An ODFW line's date in words, and the day its age is counted from: the earliest it could have been written.
  const odfwDate = (r, fmt = short) => r.printed_date ? 'updated ' + fmt(r.reported_on) : r.oldest ? 'undated, posted between ' + fmt(r.oldest) + ' and ' + fmt(r.reported_on) : 'on ODFW’s page since at least ' + fmt(r.reported_on);
  const reportDay = r => r?.oldest || r?.reported_on || null;
  const TONE_FULL_DAYS = 14, TONE_GONE_DAYS = 60, TONE_NEUTRAL = 55;
  const TONE_FADE_NOTE = ' A report counts in full for two weeks, then fades to neutral by 60 days.';
  const reportAge = w => { const r = autoReport(w) || w.planning.report; return reportDay(r) ? days(reportDay(r), today()) : null; };
  function reportTone(w) {
    const a = autoReport(w), r = a || w.planning.report;
    if (!r?.reported_on) return null;
    const age = days(reportDay(r), today());
    if (age >= TONE_GONE_DAYS) return null;
    let raw, word, reason, thin = false;
    if (a) {
      raw = AUTO_TONE[a.signal] ?? TONE_NEUTRAL; word = AUTO_WORD[a.signal] || 'Neutral';
      if (a.kind === 'odfw') {
        // A passage about a whole basin or a list of rivers says less about this one: half strength, and not an input for confidence.
        if (a.scope === 'area') { raw = Math.round((raw + TONE_NEUTRAL) / 2); thin = true; word += ', area-wide'; }
        reason = a.source + ', ' + odfwDate(a) + ': “' + a.summary + '”';
      } else reason = 'WDFW creel report, ' + a.period + ': “' + a.summary + '”';
    } else {
      const text = r.summary, pos = POSITIVE.test(text), neg = NEGATIVE.test(text), mixed = MIXED.test(text);
      raw = pos && !neg ? (mixed ? 65 : 80) : neg && !pos ? 30 : pos && neg ? 55 : mixed ? 50 : 55;
      word = raw >= 75 ? 'Positive' : raw >= 60 ? 'Mostly positive' : raw >= 45 ? 'Mixed' : 'Slow';
      reason = 'Reported ' + short(r.reported_on) + ': “' + text + '”';
    }
    const k = clamp(1 - (age - TONE_FULL_DAYS) / (TONE_GONE_DAYS - TONE_FULL_DAYS), 0, 1);
    return {key: 'tone', value: Math.round(TONE_NEUTRAL + (raw - TONE_NEUTRAL) * k), word, thin, age,
      display: word + (age > 0 ? ', ' + age + (age === 1 ? ' day old' : ' days old') : ', today') + (k < 1 ? ', fading' : ''), reason: reason + (k < 1 ? TONE_FADE_NOTE : '')};
  }
  function runStrength(w) {
    const links = window.ORFF_COUNT_STATIONS?.waters?.[w.id] || [];
    const targets = SPECIES_KEYS.filter(([, test]) => species(w).some(test)).map(([k]) => k);
    let best = null;
    for (const l of links) {
      const data = window.ORFF_COUNTS?.stations?.[l.station], meta = window.ORFF_COUNT_STATIONS.stations[l.station];
      if (!data) continue;
      for (const k of targets) {
        const v = data.species[k];
        if (!v || !v.last_year_ytd) continue;
        if (!best || v.last7 > best.v.last7) best = {v, meta, through: data.through};
      }
    }
    if (!best) return null;
    const ratio = best.v.ytd / best.v.last_year_ytd;
    const value = Math.round(clamp(50 + 50 * (ratio - 1), 10, 95));
    return {key: 'run', value, display: Math.round(ratio * 100) + '% of last year',
      reason: best.v.label + ' at ' + best.meta.name + ': ' + num(best.v.ytd) + ' this year vs ' + num(best.v.last_year_ytd) + ' by the same date last year, through ' + best.through + '.'};
  }
  // Flow and water temperature from the river's gauge (USGS, or NOAA for Reclamation gauges), read daily, plus
  // the NOAA river forecast where there is one.
  function conditions(w) {
    const c = window.ORFF_MONITORING?.[w.id], data = c?.station && window.ORFF_CONDITIONS?.stations?.[c.station];
    if (!data) return null;
    const fetched = Date.parse(window.ORFF_CONDITIONS.fetched_at);
    const fresh = x => x && fetched - Date.parse(x.time) <= 36 * 3600000;
    const parts = [];
    let water = null, times = null;
    // A tidal gauge swings with every tide, so one reading against a median says nothing about high or low water.
    if (!c.tidal && fresh(data.flow) && data.flow.median7 > 0) {
      const r = data.flow.latest / data.flow.median7, unit = /ft/.test(data.flow.unit || 'ft') ? 'cfs' : data.flow.unit;
      // Against the 30-day median first: a river that dropped or rose more than a week ago still reads as off normal.
      const r30 = data.flow.median30 > 0 ? data.flow.latest / data.flow.median30 : 1;
      water = r30 > HIGH_30 || r > HIGH_7 ? 'high' : r30 > UP_30 || r > UP_7 ? 'up' : null;
      times = r30 >= r ? [r30, '30-day'] : [r, '7-day'];
      const [value, word] = water === 'high' ? [15, 'High water'] : r30 < 0.5 ? [30, 'Far below its 30-day level']
        : water === 'up' ? [40, 'Well above normal'] : r > 1.3 ? [50, 'Rising'] : r >= 0.75 ? [85, 'Steady flow'] : r >= 0.5 ? [70, 'Dropping'] : [35, 'Dropping sharply'];
      parts.push({value, word, detail: num(data.flow.latest) + ' ' + unit + ' against a 7-day median of ' + num(data.flow.median7) + (data.flow.median30 ? ' and a 30-day median of ' + num(data.flow.median30) : '')});
    }
    // A NOAA river forecast that more than doubles the flow in the next three days.
    const fc = c.forecast && window.ORFF_CONDITIONS.forecasts?.[c.forecast];
    if (fc && fresh(data.flow)) {
      const soon = fc.points.filter(p => p.flow != null && Date.parse(p.time) >= Date.now() && Date.parse(p.time) - Date.now() <= 72 * 3600000);
      const peak = soon.length ? Math.max(...soon.map(p => p.flow)) : null;
      if (peak && peak > 2 * data.flow.latest) parts.push({value: 30, word: 'Big rise forecast', detail: 'NOAA forecasts up to ' + num(peak) + ' cfs in the next three days'});
    }
    if (fresh(data.temp) && species(w).some(s => COLD_WATER.test(s))) {
      const cel = /F/.test(data.temp.unit || '') ? (data.temp.latest - 32) * 5 / 9 : data.temp.latest, fah = cel * 9 / 5 + 32;
      const [value, word] = cel < 4 ? [45, 'Cold water'] : cel < 7 ? [70, 'Cool water'] : cel <= 16 ? [90, 'Good water temperature'] : cel < 19 ? [55, 'Warm water'] : [25, 'Too warm for trout and salmon'];
      parts.push({value, word, detail: fah.toFixed(1) + '°F'});
    }
    if (!parts.length) return null;
    // Good water temperature cannot make up for bad flow: the worst reading sets the ceiling.
    const worst = Math.min(...parts.map(p => p.value));
    const value = worst <= 40 ? worst : Math.round(parts.reduce((t, p) => t + p.value, 0) / parts.length);
    return {key: 'cond', value, water, times, display: parts.map(p => p.word).join(' · '), reason: c.name + ': ' + parts.map(p => p.detail).join('; ') + '. Gauge readings, not a reading at the access point.'};
  }
  function matchedRows(w) {
    const names = window.ORFF_STOCKING_MATCH?.[w.id];
    if (!names) return [];
    const res = names.map(n => new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'));
    return (window.ORFF_STOCKING?.rows || []).filter(r => res.some(re => re.test(r.waterbody)));
  }
  function stocking(w) {
    const t = today(), rows = matchedRows(w);
    const past = rows.filter(r => r.week_start <= t).sort((a, b) => b.week_start.localeCompare(a.week_start))[0];
    if (kindOf(w) === 'river') {
      if (!past) return null;
      const age = days(past.week_start, t);
      return {key: 'stock', value: age <= 14 ? 85 : age <= 30 ? 65 : 45, display: 'Week of ' + short(past.week_start), reason: num(past.total) + ' trout planned by ODFW at ' + past.waterbody + '.'};
    }
    // Lakes: a stocking in the last two months or one coming within two weeks.
    const next = rows.filter(r => r.week_start > t).sort((a, b) => a.week_start.localeCompare(b.week_start))[0];
    const age = past ? days(past.week_start, t) : Infinity, until = next ? days(t, next.week_start) : Infinity;
    const pastValue = age <= 14 ? 90 : age <= 30 ? 75 : age <= 60 ? 55 : 0, nextValue = until <= 14 ? 80 : 0;
    if (!pastValue && !nextValue) return null;
    const bits = [past && age <= 60 ? 'Stocked ' + short(past.week_start) : null, next && until <= 14 ? 'next ' + short(next.week_start) : null].filter(Boolean);
    const reason = [past && age <= 60 ? num(past.total) + ' trout planned for the week of ' + short(past.week_start) : null, next && until <= 14 ? num(next.total) + ' more planned for the week of ' + short(next.week_start) : null].filter(Boolean).join('; ');
    return {key: 'stock', value: Math.max(pastValue, nextValue), display: bits.join(' · '), reason: reason + ' (ODFW schedule).'};
  }

  function anglerPosts(w) {
    const t = today();
    const posts = (window.ORFF_ANGLER?.waters?.[w.id] || []).filter(p => p.scoring && days(p.date, t) >= 0 && days(p.date, t) <= ANGLER_DAYS);
    const pos = posts.filter(p => p.signal === 'positive').length, mixed = posts.filter(p => p.signal === 'mixed').length;
    if (!pos && !mixed) return null;
    return {key: 'angler', value: pos >= 2 ? 90 : pos ? 80 : 60, display: (pos + mixed) === 1 ? 'A recent catch post' : 'Recent catch posts',
      reason: 'Word of mouth from public Facebook groups and TikTok in the last two weeks, not verified. Angler posts can raise a score but never lower it.'};
  }

  function fieldCheck(w) {
    const t = today();
    const check = (window.ORFF_FIELD?.checks || []).filter(c => c.water === w.id && FIELD_VALUE[c.result] != null && days(c.date, t) >= 0 && days(c.date, t) <= FIELD_DAYS)
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    if (!check) return null;
    return {key: 'field', value: FIELD_VALUE[check.result], display: FIELD_WORD[check.result] + ', ' + short(check.date),
      reason: 'A first-hand trip check on this water. It counts for two weeks and can raise or lower the score.'};
  }
  // The irrigation-switch window this water is in today, if any (data/flow-seasons.js).
  function flowSeason(w) {
    const md = today().slice(5);
    return (window.ORFF_FLOW_SEASONS?.[w.id] || []).find(s => s.from <= md && md <= s.to) || null;
  }

  function score(w) {
    const p = w.planning, t = today(), kind = kindOf(w), notes = [];
    const noticeActive = !!p.score_notice && (!p.score_notice_until || t <= p.score_notice_until);
    if (noticeActive && !p.score_species) return {status: 'withheld', reason: p.score_notice + (p.score_notice_until ? ' The notice runs through ' + short(p.score_notice_until) + '.' : '')};
    if (noticeActive && p.score_species) notes.push(p.score_species_note || 'Scored for ' + p.score_species.join(' and ') + ' only.');
    if (p.score_notice && !noticeActive) notes.push('The closure listed through ' + short(p.score_notice_until) + ' has ended. Confirm the reopening with the source before fishing.');
    const shut = closedSpecies(w, baseSpecies(w), t);
    if (shut.length && shut.length === baseSpecies(w).length) return {status: 'withheld', reason: 'ODFW has closed angling for ' + shut.map(c => c.species).join(' and ') + ' here' + (shut[0].until ? ' through ' + short(shut[0].until) : '') + ', so there is nothing open to score.'};
    if (shut.length) notes.push('Scored without ' + shut.map(c => c.species).join(' and ') + ': closed by ODFW' + (shut[0].until ? ' through ' + short(shut[0].until) : '') + '.');
    else if (activeRule(w, t)) notes.push('An in-season rule change applies here. Check it before you go.');
    const found = kind === 'river' ? [reportTone(w), runStrength(w), conditions(w), stocking(w)] : [reportTone(w), stocking(w)];
    const field = fieldCheck(w);
    const factors = [...found.filter(Boolean).map(f => ({...f, label: LABELS[f.key], weight: WEIGHTS[kind][f.key]})), ...(field ? [{...field, label: LABELS.field, weight: FIELD_WEIGHT[kind]}] : [])];
    // A gauge alone, or an area-wide line alone, is not enough: a score needs something said or counted about this water.
    const solid = factors.some(f => f.key !== 'cond' && !f.thin), gauged = factors.some(f => f.key === 'cond');
    if (!solid && !(gauged && factors.some(f => f.thin))) {
      const age = reportAge(w);
      return {status: 'insufficient', reason: (age >= TONE_GONE_DAYS ? 'The last fishing report is ' + age + ' days old, too old to score. ' : factors.some(f => f.thin) ? 'ODFW’s report covers the wider area but says nothing about this water. ' : gauged ? 'Only gauge readings are available. ' : 'No dated report, dam count or stocking record yet. ') + 'A score needs a report from the last 60 days, a dam count or a stocking record.'};
    }
    const total = factors.reduce((s, f) => s + f.weight, 0);
    let value = Math.round(factors.reduce((s, f) => s + f.value * f.weight, 0) / total);
    // Angler posts are applied last and kept only when they raise the score. They never change confidence.
    const angler = anglerPosts(w);
    if (angler) {
      const weight = ANGLER_WEIGHT[kind];
      const raised = Math.round((factors.reduce((s, f) => s + f.value * f.weight, 0) + angler.value * weight) / (total + weight));
      if (raised > value) { value = raised; factors.push({...angler, label: LABELS.angler, weight}); }
    }
    const unverified = p.alerts.filter(a => a.status === 'unverified').length;
    const counted = factors.filter(f => f.key !== 'angler' && !f.thin).length;
    // Caps keep a thin score from reading as a sure thing.
    const season = flowSeason(w), liveFlow = factors.some(f => f.key === 'cond');
    if (season) notes.push(season.note);
    if (season && kind === 'river' && !liveFlow && value > CAP_FAIR) {
      value = CAP_FAIR; notes.push('There is no live flow reading during this switch, so the score is capped at Fair. Check the flow before you go.');
    } else if (value > CAP_GOOD && kind === 'river' && !liveFlow) {
      value = CAP_GOOD; notes.push('There is no live flow reading for this reach, so the score is capped at Good.');
    } else if (value > CAP_GOOD && counted < EXCELLENT_INPUTS) {
      value = CAP_GOOD; notes.push('Only ' + counted + ' inputs are available, so the score is capped at Good.');
    }
    if (value > CAP_ONE && counted < 2) {
      value = CAP_ONE; notes.push('Only one input is available, so the score is capped at ' + CAP_ONE + '.');
    }
    // Conditions that can end a trip come first in the notes and hold the score down whatever else looks good.
    const cond = factors.find(f => f.key === 'cond'), auto = autoReport(w), hold = [];
    if (cond?.water === 'high') { hold.push('High water: ' + cond.times[0].toFixed(1) + ' times its ' + cond.times[1] + ' level, so the score is capped at ' + CAP_HIGH + '. Expect fast, often muddy water.'); value = Math.min(value, CAP_HIGH); }
    else if (cond?.water === 'up') { hold.push('Water is up: ' + cond.times[0].toFixed(1) + ' times its ' + cond.times[1] + ' level, so the score is capped at ' + CAP_UP + '.'); value = Math.min(value, CAP_UP); }
    // Ice, snow or a blocked road holds the score down. A closed ramp is only noted: people can still fish from the bank.
    const caution = auto?.caution && days(reportDay(auto), t) < TONE_GONE_DAYS ? auto : null;
    if (caution?.caution_kind === 'hazard') { hold.push('ODFW warns: “' + caution.caution + '” The score is capped at ' + CAP_CAUTION + '.'); value = Math.min(value, CAP_CAUTION); }
    else if (caution) notes.unshift('ODFW on access: “' + caution.caution + '”');
    notes.unshift(...hold);
    const confidence = counted >= 3 && unverified === 0 ? 'High' : counted >= 2 && unverified <= 1 ? 'Medium' : 'Low';
    const label = value >= 80 ? 'Excellent' : value >= 65 ? 'Good' : value >= 45 ? 'Fair' : 'Slow';
    const missing = Object.keys(WEIGHTS[kind]).filter(k => !factors.some(f => f.key === k)).map(k => LABELS[k]);
    return {status: 'scored', kind, value, label, confidence, factors, used: counted, missing, unverified, notes, held: hold.length > 0, water: cond?.water || null, inputs: Object.keys(WEIGHTS[kind]).length};
  }
  const formula = kind => Object.entries(WEIGHTS[kind]).map(([k, v]) => LABELS[k].toLowerCase() + ' ' + Math.round(v * 100) + '%').join(', ');

  window.ORFFPreview = {get on() { return on; }, set, score, formula, autoReport, odfwDate, reportDay, conditions, closedSpecies, openSpecies, scoreSpecies: species, scoredFor};
})();
