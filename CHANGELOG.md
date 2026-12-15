# Changes

## 0.2.0 · 15 December 2026

The stop comparison finds the largest minimum cutoff margin for each useful number of visits.

Stop C alone leaves Boots zero days. Using A and B raises the minimum margin to two days.

Every stop budget that improves the deadline margin now includes a parcel list grouped by visit, with service, cutoff and days left.

With an overdue Hat left unmatched, Boots and Bag go to C on the one-stop trip. Choosing two stops sends Boots to A and Bag to B with two and three days left.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Group returns into the fewest feasible drop-offs using package-specific counter rules, dates and available trips. Includes offline editing, example inputs, CLI, result exports and automated checks.
