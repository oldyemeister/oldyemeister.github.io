# Constrained reconstruction specification

This is an analysis deliverable, not an implementation. **O** requirements come from visible evidence; **I** approximations are proposed for a future reconstruction; **U** behavior must stay configurable/unclaimed until recorded. Use the source frame positions and table in `transitions.csv`. Finish verification gaps before representing this as a complete behavioral clone.

## State model and triggers

| State | Visible composition | Trigger → next state | Evidence status |
|---|---|---|---|
| Field | Sharp street, date/weather, location tag | Menu-open action → RootEntering | O composition; U physical Tab key |
| RootEntering | Ribbons fan/gather; labels emerge | Animation complete → Root(selectedSection) | O |
| Root(section) | Rainbow column; enlarged selected English name, Chinese help, money/footer | Navigate → Root(newSection); close → RootExiting; confirm → SectionEntering(section) | O visible response; U exact binding/repeat/wrap |
| RootExiting | Labels fade, ribbons fan outward | Complete → Field | O |
| SectionEntering(Skill) | Ribbon exit, growing yellow diamonds, yellow cover, content reveal | Complete → Skill | O; other section sequences require independent evidence |
| Section(section) | Section-specific list/panel content | Back → root retaining section in observed cases | O retention examples; U all cases |
| System(command) | Field-backed translucent yellow panel, rainbow trim, command focus/help | Config → ConfigEntering; Difficulty → DifficultyEntering; Data load/delete → List(mode); other commands → confirmation | O |
| List(load/delete,index,scrollOffset) | Yellow background, fixed black band, scrolling badge+metadata rows | Up/down → ListMoving; confirm in load → LoadQuestion; back → System/title context | O load and delete family; U ordinary save mode |
| ListMoving | Rows move together; selected badge/text styling changes | Settle → List(index±1) | O; U wrapping/input queue |
| LoadQuestion(index,choice) | Centered opaque charcoal modal; horizontal Yes/No; sampled Yes selected | Yes → LoadCompletion (possibly intervening unknown work); No/cancel → unknown | O Yes/completion; U other branches |
| LoadCompletion | Completion text and small circular cue | Continue → LoadExit → black/loading → Field | O visual path; U input and loading-time invariant |
| Config(category,focusedRow) | Six tabs, setting rows, focused apply/OK, footer/help | Category action → category transition; exit → ConfigExiting | O; U edit/dirty/apply/restore state graph |
| ConfigExiting | Page shrinks/fades; brief field; System re-forms | Complete → System(Config) | O |
| Difficulty(preset,row) | Current/Safety/Easy/Normal/Hard/Risky, six rows, OK | Category → Safety sample; focus movement → OK; exit → System | O visible states; U commit semantics |
| SystemQuestion | Bottom dialogue card and stacked vertical Yes/No | Cancel/No observed → System | O; successful save/delete/exit semantics remain U |

## Animation sequences and estimated envelopes

| Sequence | Ordered phases | Reference envelope | Reconstruction treatment |
|---|---|---|---|
| Slot 1→2 | Move rows up through fixed band; switch emphasis; settle | ~150–250 ms / 9–15 frames | I: begin at 200 ms, tune against 15.85–16.20 s samples; do not infer input latency |
| Root entry | Spread bowed ribbons → gather around x=.22–.52W → text/help/currency/footer settle | ~250–350 ms / 15–21 frames | I: 300 ms starting value; deformation and layered alpha required |
| Root exit | Fade text; fan bands right/outward; clear; restore location tag | ~150–250 ms / 9–15 frames, tag follows | I: 200 ms ribbons, compare 36.15–36.50 s |
| Skill entry | Root ribbon exit → growing yellow diamond mask → yellow cover → content fade-in/right trim | ~600–750 ms / 36–45 frames | I: ~700 ms total; overlapping phases, not additive hard cuts |
| Load modal appearance | List remains; centered opaque question arrives | ≤50 ms sampled / ≤3 frames | U exact duration; do not assert zero-frame cut |
| Completion exit | Modal compresses/fades; list washes out; global fade to black | ~450–550 ms / 27–33 frames | I: ~500 ms, loading wait is independent |
| Config category | Colored active tab slides/overlaps boundary; body replaces | Not finely measured; ≤500 ms coarse interval | U exact timer/easing; require finer verification |
| Config exit | Shrink/translucency ~150–200 ms → short field gap → System ribbons/panel reveal | ~500–600 ms / 30–36 frames total | I: start at 550 ms; preserve the brief field gap |
| Difficulty entry | System leaves → field → yellow panel → top-to-bottom rows → footer/OK | ~450–550 ms / 27–33 frames | I: start at 500 ms; per-row stagger unknown |
| Current→Safety | Active category changes yellow→cyan; six values stay same | ~100–150 ms / 6–9 frames | O visible transition; U data commit |

Qualitative easing: fan/gather and settling suggest nonlinear interpolation (I). No cubic-bezier coefficients, opacity percentages, spring constants or overshoot values are verified. Match sample silhouettes first; do not invent exact engine constants. All frame durations refer to the 60 fps capture.

## Visual constraints

At 2560×1440, preserve proportional anchors rather than assuming unknown DPI. Slot list: full-width dark textured/star band y≈.51–.735H, ~.24H row pitch, selected badge about .20W diameter, fixed upper-right prompt/bottom-left keys. Keep each slot's date/location/name/difficulty/playtime together. Selected slot 2/3 magenta and slot 1/4 yellow are observed: color rule remains unresolved.

Root: retain sharp field and upper-right HUD, bowed vertical ribbons and translucent yellow under labels, bold rounded outlined English text, selected name enlarged, lower help/money and angled keys. Skill uses full yellow cover; System retains the field under a yellow translucent panel. Config: top six-tile tab strip, category colors yellow/cyan/orange/lime/violet/pink, pale rows starting near .313W, dark apply row and lime OK, violet Config title/footer stripes. Difficulty: six pill rows, black focused label/lime focused value, orange unfocused values, cyan Safety and focused OK outline.

Approximate palette from decoded imagery: charcoal near #222222, bright lemon/yellow in #FFF02A–#FFFF45 range, orange near #FFA000, lime #DFFF00, cyan #42CFEA, violet #B94FEA, hot pink #FF0757; selected slot blossoms use pink/magenta different from Controller tab. These are visual approximations affected by compression/gradients, not extracted asset constants. Exact font families, textures, outline widths and alpha require asset or pixel matching; classify them as U/I. No audio asset or cue timing is specified as verified.

## Acceptance criteria

1. Overlay reconstruction against annotated source plates at matching states: band, rows, badges, prompt and footer anchors should align within a proposed **1% of viewport dimension** (I tolerance); preserve clipping/overlap and text hierarchy. Resolve font/asset mismatch visibly rather than declaring a family match without evidence.
2. Slot movement keeps the band fixed and badge+metadata aligned, shows muted versus active contrast and the observed badge variants, and lands at the reviewed after state within the estimated timing envelope. Do not substitute selection-box movement for row scrolling.
3. Root opening/closing must show the documented ribbon fan/gather silhouette and reveal order. Compare 33.95/34.05/34.15/34.30 and 36.15/36.20/36.30/36.50 s. A flat fade is insufficient. Preserve field detail; verify unknown paused/live-world behavior separately.
4. Skill entry must pass through field with diamonds, almost solid yellow, then faded-in section content around the documented timestamps. Do not impose this exact transition on all other sections without evidence.
5. Load question matches centered horizontal-choice style; System confirmations match the separate bottom-card/vertical-choice style. Completion, black fade and variable loading are distinct states. No unobserved overwrite/No/cancel behavior may be presented as verified.
6. Display every inventory value exactly as recorded; preserve disabled-looking gray rows and scrollbar visibility, while flagging unknown editability. Category browsing must not itself invent a value change. Difficulty Current→Safety retains the six visible values, with explicit distinction between preview, focus, and an unverified commit.
7. Timing comparisons accept the stated sample uncertainty (normally ±50 ms for fine sequences); they do not claim exact engine-frame identity. Input latency, easing functions and audio remain open acceptance items pending additional verification.
8. Complete the missing recording checklist before accepting normal saves, Config apply/cancel/restore, all settings/bindings, endpoint navigation, physical Tab binding, or sound fidelity. Until then acceptance is limited to the observed visual subset.
