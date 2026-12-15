import { test } from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("One joint counter wins on the last allowed day", () => {
  const data = structuredClone(example);
  const r = analyze(data);
  assert.equal(r.itinerary[0].stop, "C");
  assert.equal(r.itinerary[0].parcels, 2);
  assert.equal(r.packing.length, 2);
});
test("Moving that counter past the cutoff forces two stops", () => {
  const data = structuredClone(example);
  data.stops[2].day = "2026-06-06";
  assert.deepEqual(
    analyze(data).itinerary.map((s) => s.stop),
    ["A", "B"],
  );
});
test("A carrier and a label type must occur in the same service row", () => {
  const data = structuredClone(example);
  data.returns[0].service = "code";
  const r = analyze(data);
  assert.equal(r.unmatched[0].parcel, "Boots");
  assert.equal(r.packing.length, 1);
});
test("A cancelled visit cannot keep orphan counter services", () => {
  const data = structuredClone(example);
  data.stops.pop();
  assert.throws(() => analyze(data), /Unknown stop/);
});

test("Report the first compatible late stop regardless of input order", () => {
  const x = structuredClone(example);
  x.stops.reverse();
  x.returns[1].byDate = "2026-06-03";
  const bag = analyze(x).unmatched[0];
  assert.deepEqual([bag.earliestStop, bag.earliestDay, bag.daysLate], ["B", "2026-06-04", 1]);
  x.services = [];
  assert.equal(analyze(x).unmatched[0].daysLate, "");
});

test("One extra errand gains two days on the tightest parcel", () => {
  assert.deepEqual(
    analyze(example).stopTradeoffs.map((t) => [t.stops, t.visits, t.minimumDaysLeft, t.limitingParcels]),
    [
      [1, "C", 0, "Boots"],
      [2, "A, B", 2, "Boots"],
    ],
  );
});
test("A late or unserved return never pads the margin", () => {
  const d = structuredClone(example);
  d.returns[1].byDate = "2026-06-03";
  const [one] = analyze(d).stopTradeoffs;
  assert.deepEqual([one.visits, one.unmatched, one.minimumDaysLeft], ["A", 1, 2]);
  d.services = [];
  assert.deepEqual(analyze(d).stopTradeoffs, []);
});
test("Redundant stops and shuffled inputs leave the improving options unchanged", () => {
  const d = structuredClone(example);
  d.stops.push({ ...d.stops[2], stop: "D" });
  d.services.push(...d.services.slice(2).map((s) => ({ ...s, stop: "D" })));
  d.stops.reverse();
  d.services.reverse();
  assert.deepEqual(analyze(d).stopTradeoffs, analyze(example).stopTradeoffs);
});

test("Every improved budget packs each eligible parcel once and leaves unmatched returns out", () => {
  const x = structuredClone(example);
  x.returns[0].prep = "X".repeat(20000);
  x.returns.push({ ...x.returns[1], parcel: "Hat", byDate: "2026-06-02" });
  const r = analyze(x);
  assert.deepEqual(
    r.packingByBudget.map((p) => [p.stops, p.stop, p.parcel, p.daysLeft]),
    [
      [1, "C", "Bag", 2],
      [1, "C", "Boots", 0],
      [2, "A", "Boots", 2],
      [2, "B", "Bag", 3],
    ],
  );
  assert.equal(r.unmatched[0].parcel, "Hat");
  assert.ok(!JSON.stringify(r.packingByBudget).includes(x.returns[0].prep));
  assert.equal(r.packing.find((p) => p.parcel === "Boots").prep.length, 20000);
});
