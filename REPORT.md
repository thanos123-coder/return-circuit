# Return Circuit

Household logistics · Product report · Version 0.2.0 · 15 December 2026

**Group returns into the fewest feasible drop-offs using package-specific counter rules, dates and available trips.**

## Who would open it

Casey has two returns and three planned errands. One counter accepts a printed label, another scans a code and a third accepts both. If the third visit falls before both deadlines, Casey can prepare the two packages for one stop.

## Trade extra stops for time

The example’s single Market trip puts Boots on its last return day even though two earlier errands could cover both parcels. Return Circuit minimizes stops and favors earlier visits among equal-sized covers. It does not show how much deadline margin an extra stop would buy.

The stop comparison finds the largest minimum cutoff margin for each useful number of visits.

Select `stopTradeoffs` in **Results**. Compare minimumDaysLeft across the listed stop combinations. Each extra row improves the tightest parcel’s margin. Any unmatched parcels still need another arrangement.

**Worked example** — Stop C alone leaves Boots zero days. Using A and B raises the minimum margin to two days.

## Research and comparison

* [Amazon returns at Whole Foods Market](https://www.aboutamazon.com/news/retail/whole-foods-amazon-returns) — The retailer describes selecting a return location and receiving a QR code for its desk. A return method belongs with a particular eligible location.

* [FedEx at Walgreens in Mesa](https://local.fedex.com/en-us/az/mesa/fp14x) — The location listing describes pre-labeled drop-offs and printing a return label from a FedEx QR code. A labeled parcel and a code can share this counter only when their actual service pairs are accepted.

Retailer and carrier instructions establish which parcels a visit can handle. Return Circuit combines those visits. Looking at the least time remaining for any assigned parcel exposes the cost of consolidating every errand into the last possible day.

## Design and verification for version 0.2

Show the trade between stop count and minimum calendar days left before any cutoff. Give the best stop list at the fewest stops and each larger stop budget that improves this margin, with the parcels that constrain it.

Precompute a day margin for each eligible parcel and visit. For a selected set, each parcel uses its earliest compatible visit. Maximize the smallest resulting margin for each stop budget, using chronological order for ties. The 16-stop bound allows subset enumeration. Leave unmatched parcels separate so they cannot make a partial itinerary look complete.

**Check this case** — Market on June 5 gives Boots zero days and Bag two. Station on June 3 plus Newsstand on June 4 gives Boots two days and Bag three, raising the minimum to two. If Bag is due June 3, keep it unmatched even when another service is available at Station.

This uses calendar dates and the supplied counter capabilities. It does not account for store hours, processing delays or the effort of a detour.

**Implementation limits** — Only matching parcels count toward the margin. Queue times and processing delays remain outside the calculation.

## Follow-up review

Every stop budget that improves the deadline margin now includes a parcel list grouped by visit, with service, cutoff and days left.

Choose a row in stopTradeoffs, filter packingByBudget by its stops count and pack each visit together. Match parcel codes to packing for preparation instructions.

**Regression case** — With an overdue Hat left unmatched, Boots and Bag go to C on the one-stop trip. Choosing two stops sends Boots to A and Bag to B with two and three days left.

Unmatched parcels stay off every packing list. Long preparation notes are kept once in packing.

## Alternate example · The bag deadline moves forward

Move the Bag cutoff to June 3. The first compatible South visit is June 4, so only Boots can join the itinerary.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `unmatched` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Check the earliest compatible visit for each late parcel. Bringing the errand forward helps only if that counter accepts both the carrier and the service.

## Why build a separate tool

Match each return to a planned stop with the right label service and carrier before its entered cutoff, and list prep work per stop.

Try that task with [open-parcels/open-parcels](https://github.com/open-parcels/open-parcels) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`parcel return planner stars:>=1000`](https://github.com/search?type=repositories&q=parcel+return+planner+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`parcel return planner in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=parcel+return+planner+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 0 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`returns`** — Give each parcel a unique parcel code, required carrier and service labels, inclusive last day byDate in YYYY-MM-DD and a prep note.

* **`stops`** — Enter a unique stop for each planned visit, day in YYYY-MM-DD and a place name. Two visits to one place are separate options.

* **`services`** — Each row links stop to one accepted carrier and service pair. Keep the two labels together to avoid assuming every combination works.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Build eligible stops for each parcel using exact service pairs and visit dates. Separate parcels without a match. Search subsets of up to 16 stops by increasing size until all remaining parcels are covered. Prefer earlier visits, then stop codes. Assign each parcel to its earliest chosen compatible stop.

## What to do with the result

Take itinerary for stop counts and packing for parcel-specific preparation. Review unmatched before making an extra trip. Confirm counter hours, then remove a cancelled stop and run again.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`returns`** — `parcel` (string), `carrier` (string), `service` (string), `byDate` (string), `prep` (string)

* **`stops`** — `stop` (string), `day` (string), `place` (string)

* **`services`** — `stop` (string), `carrier` (string), `service` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`itinerary`** · 1 → 1 rows. `stop`, `day`, `place`, `parcels`.

* **`packing`** · 2 → 1 rows. `stop`, `day`, `place`, `parcel`, `carrier`, `service`, `byDate`, `prep`.

* **`unmatched`** · 0 → 1 rows. `parcel`, `carrier`, `service`, `byDate`, `prep`, `earliestStop`, `earliestDay`, `daysLate`, `reason`.

* **`stopTradeoffs`** · 2 → 1 rows. `stops`, `visits`, `minimumDaysLeft`, `gainFromPrior`, `limitingParcels`, `unmatched`.

* **`packingByBudget`** · 4 → 1 rows. `stops`, `stop`, `day`, `place`, `parcel`, `carrier`, `service`, `byDate`, `daysLeft`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

The plan uses supplied cutoffs and independently confirmed counter capabilities. It ignores detours, queues, capacity and any unlisted restrictions.

## Acceptance cases

One joint counter beats two separate visits. Moving it past the first deadline forces two stops. A carrier accepting codes elsewhere cannot use an unrelated service pair.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* One joint counter wins on the last allowed day
* Moving that counter past the cutoff forces two stops
* A carrier and a label type must occur in the same service row
* A cancelled visit cannot keep orphan counter services
* Report the first compatible late stop regardless of input order
* One extra errand gains two days on the tightest parcel
* A late or unserved return never pads the margin
* Redundant stops and shuffled inputs leave the improving options unchanged
* Every improved budget packs each eligible parcel once and leaves unmatched returns out

## Pilot before broader release

Compare with the stops you would have made manually. Count visits saved and parcels refused at the counter.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
