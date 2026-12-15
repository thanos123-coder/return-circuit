function unique(seen, code, field) {
  ensure(!seen.has(code), "Duplicate " + field + " " + code);
  seen.add(code);
}
function dayNumber(text) {
  ensure(
    /^\d{4}-\d{2}-\d{2}$/.test(text) &&
      Number.isFinite(Date.parse(text)) &&
      new Date(text).toISOString().slice(0, 10) === text,
    "Use a valid YYYY-MM-DD date, received " + text,
  );
  return Date.parse(text) / 86400000;
}
function key(...fields) {
  return JSON.stringify(fields);
}
function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function indexBy(table, field, maximum = 500, minimum = 1) {
  rows(table, field, maximum, minimum);
  const map = new Map();
  for (const row of table) {
    const code = label(row[field], field);
    ensure(!map.has(code), "Duplicate " + field + " " + code);
    map.set(code, row);
  }
  return map;
}
function label(value, field) {
  ensure(
    typeof value === "string" && value.trim().length > 0 && value === value.trim() && value.length <= 150,
    field + " must be a nonblank code up to 150 characters without surrounding spaces",
  );
  return value;
}
function rows(table, name, maximum = 500, minimum = 1) {
  ensure(
    Array.isArray(table) && table.length >= minimum && table.length <= maximum,
    name + " needs " + minimum + " to " + maximum + " rows",
  );
}
function ensure(condition, message) {
  if (!condition) throw new Error(message);
}
export const example = {
  returns: [
    {
      parcel: "Boots",
      carrier: "North",
      service: "label",
      byDate: "2026-06-05",
      prep: "Attach printed label",
    },
    { parcel: "Bag", carrier: "South", service: "code", byDate: "2026-06-07", prep: "Bring scan code" },
  ],
  stops: [
    { stop: "A", day: "2026-06-03", place: "Station" },
    { stop: "B", day: "2026-06-04", place: "Newsstand" },
    { stop: "C", day: "2026-06-05", place: "Market" },
  ],
  services: [
    { stop: "A", carrier: "North", service: "label" },
    { stop: "B", carrier: "South", service: "code" },
    { stop: "C", carrier: "North", service: "label" },
    { stop: "C", carrier: "South", service: "code" },
  ],
};
export function analyze({ returns, stops, services }) {
  indexBy(returns, "parcel", 500);
  const known = indexBy(stops, "stop", 16, 0),
    capabilities = new Set();
  rows(services, "services", 1000, 0);
  for (const s of services) {
    ensure(known.has(s.stop), "Unknown stop " + s.stop);
    unique(
      capabilities,
      key(s.stop, label(s.carrier, "carrier"), label(s.service, "service")),
      "counter service",
    );
  }
  for (const s of stops) {
    dayNumber(s.day);
    label(s.place, "place");
  }
  const visits = [...stops].sort((a, b) => cmp(a.day, b.day) || cmp(a.stop, b.stop));
  const eligible = [],
    unmatched = [],
    masks = new Set();
  for (const r of returns) {
    dayNumber(r.byDate);
    label(r.carrier, "carrier");
    label(r.service, "service");
    let mask = 0,
      late;
    for (const [i, s] of visits.entries())
      if (capabilities.has(key(s.stop, r.carrier, r.service))) {
        if (s.day <= r.byDate) mask |= 1 << i;
        else late ??= s;
      }
    if (mask) {
      eligible.push({ r, mask });
      masks.add(mask);
    } else
      unmatched.push({
        ...r,
        earliestStop: late?.stop ?? "",
        earliestDay: late?.day ?? "",
        daysLate: late ? dayNumber(late.day) - dayNumber(r.byDate) : "",
        reason: late
          ? "Matching counters are after the cutoff"
          : "No visit offers this carrier and service together",
      });
  }
  // Chronological combination order resolves ties as soon as the first cover is found.
  const requirements = [...masks].sort((a, b) => a - b);
  function select(next, count, bits) {
    if (count === 0) return requirements.every((m) => (m & bits) !== 0) ? bits : -1;
    for (let i = next; i <= visits.length - count; i++) {
      const answer = select(i + 1, count - 1, bits | (1 << i));
      if (answer !== -1) return answer;
    }
    return -1;
  }
  let chosen = -1;
  for (let count = 0; count <= visits.length && chosen === -1; count++) chosen = select(0, count, 0);
  const itinerary = [],
    packing = [];
  for (const [i, s] of visits.entries()) {
    if (!(chosen & (1 << i))) continue;
    const before = packing.length;
    for (const { r, mask } of eligible) {
      // Lowest set bit identifies this parcel's earliest chosen visit.
      const feasible = mask & chosen;
      if ((feasible & -feasible) === 1 << i) packing.push({ stop: s.stop, day: s.day, place: s.place, ...r });
    }
    itinerary.push({ ...s, parcels: packing.length - before });
  }
  const stopTradeoffs = [],
    packingByBudget = [];
  if (eligible.length) {
    const days = visits.map((v) => dayNumber(v.day));
    const targets = eligible.map(({ r, mask }) => ({ parcel: r.parcel, mask, due: dayNumber(r.byDate) }));
    const earliestIndex = (bits) => 31 - Math.clz32(bits & -bits);
    // For a fixed stop subset every parcel does best at its first compatible visit.
    const absoluteBest = Math.min(...targets.map((t) => t.due - days[earliestIndex(t.mask)]));
    let achieved = -1;
    for (let n = itinerary.length; n <= visits.length && achieved < absoluteBest; n++) {
      let maximum = achieved,
        bestBits = 0;
      function improve(next, remaining, bits) {
        if (maximum === absoluteBest) return;
        if (!remaining) {
          let margin = Infinity;
          for (const t of targets) {
            const ok = t.mask & bits;
            if (!ok) return;
            margin = Math.min(margin, t.due - days[earliestIndex(ok)]);
            if (margin <= maximum) return;
          }
          maximum = margin;
          bestBits = bits;
          return;
        }
        for (let i = next; i <= visits.length - remaining; i++)
          improve(i + 1, remaining - 1, bits | (1 << i));
      }
      improve(0, n, 0);
      if (!bestBits) continue;
      const tight = targets.filter((t) => t.due - days[earliestIndex(t.mask & bestBits)] === maximum);
      stopTradeoffs.push({
        stops: n,
        visits: visits
          .filter((_, i) => bestBits & (1 << i))
          .map((v) => v.stop)
          .join(", "),
        minimumDaysLeft: maximum,
        gainFromPrior: achieved < 0 ? 0 : maximum - achieved,
        limitingParcels: tight.map((t) => t.parcel).join(", "),
        unmatched: unmatched.length,
      });
      // Keep preparation text in the original packing table. A long set of
      // instructions can otherwise be repeated once for each stop budget.
      const assignments = eligible.map(({ r, mask }) => {
        const i = earliestIndex(mask & bestBits),
          visit = visits[i];
        return {
          stops: n,
          stop: visit.stop,
          day: visit.day,
          place: visit.place,
          parcel: r.parcel,
          carrier: r.carrier,
          service: r.service,
          byDate: r.byDate,
          daysLeft: dayNumber(r.byDate) - days[i],
        };
      });
      assignments.sort((a, b) => cmp(a.day, b.day) || cmp(a.stop, b.stop) || cmp(a.parcel, b.parcel));
      packingByBudget.push(...assignments);
      achieved = maximum;
    }
  }
  return { itinerary, packing, unmatched, stopTradeoffs, packingByBudget };
}
