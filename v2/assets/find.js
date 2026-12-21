/* Finds guide waters for the search boxes: by name, reach, region or species; by nearby town (data/places.js, with the
   approximate positions in data/map.js); and, when nothing matches, by a close spelling ("metolious", "prinevile").
   window.ORFFFind.search(query) returns {list: [{w, miles}], place, guess}. Pure functions, tested in server/find.test.mjs. */
(() => {
  'use strict';
  const NEAR_MILES = 60, NEAR_MAX = 10;
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const text = w => norm([w.name, w.reach, w.region, ...w.planning.target_species].join(' '));

  // Edits between two words, a swap of neighbours counting as one.
  function distance(a, b) {
    const d = Array.from({length: a.length + 1}, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const slack = word => word.length < 5 ? 0 : word.length < 8 ? 1 : 2;
  const close = (word, target) => word === target || (word[0] === target[0] && Math.abs(word.length - target.length) <= slack(word) && distance(word, target) <= slack(word));

  const milesBetween = ([a, b], [c, d]) => {
    const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
    return 7918 * Math.asin(Math.sqrt(h));
  };
  function near(place, waters) {
    const at = window.ORFF_PLACES?.[place], pos = window.ORFF_MAP?.positions || {};
    if (!at) return [];
    return waters.filter(w => pos[w.id]).map(w => ({w, miles: Math.max(1, Math.round(milesBetween(at, pos[w.id])))}))
      .filter(x => x.miles <= NEAR_MILES).sort((a, b) => a.miles - b.miles).slice(0, NEAR_MAX);
  }

  function search(query, waters = window.ORFF_DATA?.waters || []) {
    const q = norm(query);
    if (!q) return {list: [], place: null, guess: null};
    const towns = Object.keys(window.ORFF_PLACES || {});
    const asked = q.replace(/^(?:fishing |waters |rivers |lakes )*(?:near|around|by|close to) /, '').replace(/ (?:or|oregon)$/, '');
    const rank = w => { const n = norm(w.name); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : norm(w.reach).includes(q) ? 2 : 3; };
    const hits = waters.filter(w => text(w).includes(q)).map((w, i) => ({w, r: rank(w), i})).sort((a, b) => a.r - b.r || a.i - b.i);
    // A town in full lists the waters near it, after any water that carries the same name (Sandy, Detroit). The start of a
    // town's name does so only when no water matches.
    const place = towns.find(t => norm(t) === asked) || (!hits.length && asked.length >= 3 && towns.find(t => norm(t).startsWith(asked))) || null;
    if (place) {
      const around = near(place, waters), miles = new Map(around.map(x => [x.w.id, x.miles])), named = hits.filter(h => h.r < 2).map(h => h.w), out = new Map();
      for (const w of [...named, ...around.map(x => x.w), ...hits.map(h => h.w)]) if (!out.has(w.id)) out.set(w.id, {w, miles: miles.get(w.id) ?? null});
      if (out.size) return {list: [...out.values()], place, guess: null};
    }
    if (hits.length) return {list: hits.map(h => ({w: h.w, miles: null})), place: null, guess: null};
    // A fish and a town: "bend trout", "steelhead near maupin".
    const fish = asked.match(/\b(trout|steelhead|salmon|chinook|coho|kokanee|bass|whitefish|sturgeon|perch)\b/)?.[1];
    if (fish) {
      const rest = asked.replace(fish, ' ').replace(/\b(?:fishing|for|near|around|by|in|at)\b/g, ' ').replace(/\s+/g, ' ').trim(), t = towns.find(x => norm(x) === rest);
      const around = t ? near(t, waters.filter(w => norm(w.planning.target_species.join(' ')).includes(fish))) : [];
      if (around.length) return {list: around, place: t, guess: null};
    }
    // Nothing matched as typed: a town spelled closely, then waters whose words are each close to a typed word.
    const town = towns.find(t => { const n = norm(t); return asked.length >= 5 && close(asked, n); });
    if (town) return {list: near(town, waters).map(x => ({w: x.w, miles: x.miles})), place: town, guess: town};
    const words = q.split(' ').filter(x => x.length > 2);
    const loose = words.length && words.some(x => slack(x)) ? waters.filter(w => { const t = text(w).split(' '); return words.every(x => t.some(y => close(x, y) || (y.length > x.length && x.length >= 4 && y.startsWith(x)))); }) : [];
    return {list: loose.map(w => ({w, miles: null})), place: null, guess: loose.length ? loose[0].name : null};
  }
  window.ORFFFind = {search};
})();
