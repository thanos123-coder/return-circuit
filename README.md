# Return Circuit

Group returns into the fewest feasible drop-offs using package-specific counter rules, dates and available trips.

Casey has two returns and three planned errands. One counter accepts a printed label, another scans a code and a third accepts both. If the third visit falls before both deadlines, Casey can prepare the two packages for one stop.

## Trade extra stops for time

The stop comparison finds the largest minimum cutoff margin for each useful number of visits. Stop C alone leaves Boots zero days. Using A and B raises the minimum margin to two days.

Every stop budget that improves the deadline margin now includes a parcel list grouped by visit, with service, cutoff and days left.

![Return Circuit offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `stopTradeoffs` in Results. Compare minimumDaysLeft across the listed stop combinations. Each extra row improves the tightest parcel’s margin. Any unmatched parcels still need another arrangement.

Choose a row in stopTradeoffs, filter packingByBudget by its stops count and pack each visit together. Match parcel codes to packing for preparation instructions.

Only matching parcels count toward the margin. Queue times and processing delays remain outside the calculation. Unmatched parcels stay off every packing list. Long preparation notes are kept once in packing.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**The bag deadline moves forward** — Move the Bag cutoff to June 3. The first compatible South visit is June 4, so only Boots can join the itinerary.

Choose **Compare examples** to load the second case and inspect `unmatched`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Check the earliest compatible visit for each late parcel. Bringing the errand forward helps only if that counter accepts both the carrier and the service.

## Input reference

- **`returns`** · Give each parcel a unique parcel code, required carrier and service labels, inclusive last day byDate in YYYY-MM-DD and a prep note.
  
  Headers — `parcel`, `carrier`, `service`, `byDate`, `prep`
- **`stops`** · Enter a unique stop for each planned visit, day in YYYY-MM-DD and a place name. Two visits to one place are separate options.
  
  Headers — `stop`, `day`, `place`
- **`services`** · Each row links stop to one accepted carrier and service pair. Keep the two labels together to avoid assuming every combination works.
  
  Headers — `stop`, `carrier`, `service`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `itinerary` · 1 sample rows
- `packing` · 2 sample rows
- `unmatched` · 0 sample rows
- `stopTradeoffs` · 2 sample rows
- `packingByBudget` · 4 sample rows

First row of `stopTradeoffs` from the included example

```json
{
  "stops": 1,
  "visits": "C",
  "minimumDaysLeft": 0,
  "gainFromPrior": 0,
  "limitingParcels": "Boots",
  "unmatched": 0
}
```

Take itinerary for stop counts and packing for parcel-specific preparation. Review unmatched before making an extra trip. Confirm counter hours, then remove a cancelled stop and run again.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv stopTradeoffs
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace returns=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `return-circuit --demo`. Remove it with `npm uninstall --global return-circuit`.

## Method and limits

Build eligible stops for each parcel using exact service pairs and visit dates. Separate parcels without a match. Search subsets of up to 16 stops by increasing size until all remaining parcels are covered. Prefer earlier visits, then stop codes. Assign each parcel to its earliest chosen compatible stop.

The plan uses supplied cutoffs and independently confirmed counter capabilities. It ignores detours, queues, capacity and any unlisted restrictions.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
