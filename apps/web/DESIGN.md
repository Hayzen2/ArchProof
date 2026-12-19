# ArchProof design system

## Operate and read

Overview separates run history from current findings. The pass rate divides passes by all reported checks, including warnings, skipped and inconclusive outcomes. A running verification contributes only the checks it has reported. Expand By Guardian for the breakdown.

Needs attention shows the latest reported result for each project, Guardian and rule when that result is a failure or warning. Failures come first. Selecting a finding shows the expected behavior, observed behavior and source beside the list on wide screens and below it on phones. Keep a single primary action in the page heading. Verification runs is a fixed-layout table: Status names the execution lifecycle in neutral text and Result names reported check outcomes in status colours, led by the most severe count with the rest as icon tallies. Running rows show a 64px bar and done / total checks. The toolbar holds search, project, a Filters popover (Guardian, lifecycle, outcome checkboxes) and sort; applied filters appear as removable chips only when present, and filters persist in the URL. Columns merge by container width (Run + Project and Started + Duration under 1000px, Status + Result under 760px) and a labelled list replaces the table under 560px. Guardian icons and start times carry tooltips that open on hover and focus and close on Escape. Documentation uses a narrower reading column with section references.

## Tokens

The source of truth is app/assets/workspace.css. Graphite text #222A33 on #F5F7F9, white work surfaces and steel #3D6386 actions switch to #E5EAF0 on #14181D, #1D232A surfaces and #729CC5 actions. Use selection tint only for actionable selection. Green checks signal PASS, red crosses FAIL, amber triangles WARNING. Neutral skip and question icons distinguish SKIPPED and INCONCLUSIVE. Pair every status with text.

Geist at 24px for page headings, 16px for sections, 14px for controls and 12px for metadata. Use tabular numerals for totals. IBM Plex Mono at 13px marks identifiers like ARCH-21 and source evidence.

## Assembly

Dark selection uses the lighter #8CB2D6 token for text and focus on #263747. The primary action keeps its #729CC5 fill. On small screens the outcome totals wrap and the Guardian table scrolls within its own region. The sticky 60px header reserves 72px of scroll padding for keyboard focus.

Use a 4px unit, 8px gaps, 16px rows of related controls and 24px section spacing. Controls are 36px high and 44px on touch. Use 6px corners, single borders and shadows only for floating surfaces. A filled Play button starts verification. Outline buttons perform secondary actions. Use native selects, disclosures and modal dialogs with visible focus rings.

Use the shared dropdown rules in app/assets/dropdowns.css for native selects. Browsers with customizable select support use the Graphite menu surface, a Steel Blue selection and a checkmark. Other browsers retain their platform picker. Keep filter widths stable across selections and allow long option names to wrap.

A 224px rail folds to 64px. Below 900px it becomes a modal drawer. Stack the evidence reader, then replace wide run columns with labelled rows. Keep code scrolling local. Use a 120ms press, 200ms selection and 260ms panel movement with ease-out. Reduced motion removes travel.
