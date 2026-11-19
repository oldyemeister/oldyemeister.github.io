# Persona 4 Golden UI — evidence report

## Scope and evidence quality

**O:** The visible language is Simplified Chinese, with English section names and some values. The requested “Tab menu” corresponds visually to the rainbow-striped vertical field command menu, not Config's horizontal category tabs. It contains **Skill, Item, Equip, Persona, Status, Commu, Quest, System**, in that order. **U:** There is no keypress overlay or input log, and the visible binding list does not reach the menu binding. The physical Tab key as its opener is therefore unverified.

**D:** Latest recording: `references/videos/2026-10-27 22-15-06.mp4`, 226,751,194 bytes, 256.716667 s, 2560×1440, nominal 60 fps, time base 1/60. SHA-256: `6b3496b0feb1651e7060726e843c398f97f9653576882814ac44cf99d5758dd0`. Container has a 48 kHz audio stream. Earlier `2026-10-27 22-11-10.mp4` is 10.6 s; sampled review shows the animated title/logo screen, not additional evidence for the requested interactions. Latest is determined by filename time and file listing, not an assumption about a currently running capture.

**Method:** Read workspace instructions and specification first; review existing 1 s/0.1 s keyframes for navigation; directly decode the latest MP4 with PyAV 19.0.2 and regenerate primary evidence. Review 50 ms samples around the first slot change, menu opening/closing, Skill entry, load confirmation, and Config exit/difficulty entry; use 0.5 s samples across Config browsing and coarser samples for section coverage. Primary `keyframes/tSECONDS.jpg` are newly extracted source frames. Sampled frames have exact source positions, but motion start/end estimates are not certified frame-by-frame. A nominal 200 ms is 12 recorded frames; it does not prove 12 unique engine frames or input latency. Typical boundary uncertainty is ±50 ms for fine sequences, ±0.5–1 s for coarse navigation; easing curves are qualitative.

**REA limitation:** REA tool discovery exposed native/binary/web analysis and a logic/signal-recording decoder, but no relevant MP4 visual or audio analysis operation. The signal decoder requires sigrok/Linux and is not a video decoder. No binary target was opened and no REA Evidence ID was produced for visual claims. REA could not establish hidden input state, engine animation constants, font identity, save semantics, or audio identity. Claims here are recording observations, not decompiler findings. A headless Edge decoder launch failed; a workspace-local PyAV decoder succeeded after moving pip's temporary directory into the task workspace. No game tools or instrumentation were installed.

**Sound limitation (U):** Audio is present, but this review did not achieve a reliable listening audit. Selection ticks, confirmation/cancel effects, ribbon whooshes, BGM continuity, and volume changes are **unverified**, not absent. Every interaction below inherits this sound status. Do not synthesize or specify a particular sound from the visual evidence. This is an outstanding analysis gap, not proof that the recording lacks audio.

## 1. Slot selection and load flows

### Layout and stable states

**O, 00:00–00:26:** This is a **load** list: upper-right prompt reads `请问要读取哪个数据?` (“Which data would you like to load?”). The recording begins with slot 1 already selected; list entry is not shown. It does not show a normal save-slot selector or overwrite dialog. Later Data delete uses the same visual family, but is a separate mode.

The full screen is a bright yellow/orange gradient with broad soft rectangular shading. A full-width charcoal/checker-textured band with gray four-point star motifs marks selection. It lies approximately y=0.51–0.735H, with the list clustered in the lower half and ample yellow space above. Badges and metadata overlap the band's edges. A row pitch is approximately 0.24H (about 345 px at 1440p). The active badge is roughly 0.20W in diameter, slightly oversized relative to neighboring badges; small up/down triangles sit near the left edge. The first-slot boundary shows no preceding slot; later rows appear above and below, clipped at screen edges. The bottom-left Space/确认 and C/返回 prompts stay fixed. No conventional scrollbar is visible in this list.

Each occupied row contains a large circular `DATA` badge with the slot number, date/day, location and day/night, `PLV` and player name, difficulty tag (`CUSTOM` or `SAFETY` in observed examples), and `PLAY TIME` with hours/minutes. The fields belong to individual slots and travel with their rows. Examples visible at 00:16: slot 1: 11/13 Sunday, shopping district at night, PLV99, 66 h 49 m, CUSTOM; slot 2: 8/7 Sunday, shopping district daytime, PLV64, 66 h 52 m, SAFETY; slot 3: 5/14 Saturday, Dojima residence at night, PLV23, 54 h 37 m, CUSTOM. These are examples, not a complete save inventory.

Selected text is bright yellow against black; inactive text is muted ochre/brown against yellow. Selected slot 2 and 3 badges become vivid pink/magenta with pale blossom art and black numerals. **Do not universally tint every selected badge magenta:** selected slot 1 and 4 are yellow in reviewed frames; their badge artwork differs. Whether this depends on data, decoration, animation phase, or another property is **U**. Preserve the observed per-slot appearances pending more footage. Font identity is **U**: Chinese appears heavy with serif-like stroke terminals; English metadata is narrow/italic in places, numerals large and slanted; title/prompt text has contrasting outlines.

![Slot styles](annotated/slots.jpg)

### Movement: before → transition → after

**O, 00:15.850–00:16.200:** Before: slot 1 occupies the black band. Transition: slot 2 rises from below toward the band; slot 1 rises above it and loses emphasis. The band stays fixed while row contents and badges move; text color/emphasis switches during motion. At 15.950 slot 2 is already magenta and moving into position; at 16.000–16.100 its position continues settling. After: slot 2 rests within the band with slot 1 above, slot 3 below. Estimated active motion **150–250 ms (~9–15 recorded frames)**, with 50 ms sample uncertainty; initial input time is unknown. The first boundary-to-middle change also exposes the preceding row and rearranges list occupancy. Coarse sequence: 1→2 near 15.9 s, 2→3 near 16.8 s, 3→4 near 18.2 s; reversals and revisits occur through 26 s. These timestamps are navigation anchors, not measured input-repeat cadence.

**I:** Movement appears to settle rather than stop with a large bounce; an ease-out is plausible. **U:** Exact interpolation, badge scale curve, key repeat delay, held versus repeated input, wrapping at endpoints, and input queuing during movement. The yellow backdrop remains; there is no field scene behind the list. A single list animation must preserve badge/metadata alignment and change selection styling with the active row.

### Load confirmation and completion

**O, 00:26.800→26.850:** Slot 2 is selected, then a centered opaque charcoal rectangle appears above the list. It spans approximately x=.164–.837W, y=.15–.855H. The underlying list remains visible around it and is not visibly replaced by a separate scene. White centered text asks `将读取数据。确定要继续吗？`. Choices are horizontal: Yes (`是`) on the left, No (`否`) right. Yes has a white rounded rectangle with dark text; No is white text without the white box. Full modal is already present at the next 50 ms sample: appearance **≤50 ms (~≤3 frames) at this sampling**, not a verified instant cut.

**O, 00:27.750→27.800:** The question/choices are replaced by `数据读取完毕。` (“Data loading complete”), with a small yellow/gray circular continuation indicator near the modal's lower right. This change is within a 50 ms sample interval. Roughly 0.95 s of question dwell is operator time, not modal animation duration. No visible load-progress bar was sampled; do not invent one.

**O, 00:28.300→28.800:** The completion screen gives way to a fade: rows wash out/move away, the modal compresses/fades, and the whole yellow composition darkens to black. Estimated **450–550 ms (~27–33 frames)**. At 30 s a small TV loading graphic is visible near the lower right; field scene is visible by 32 s. Actual loading duration is not an invariant animation constant. **U:** Selecting No, changing Yes/No, cancelling the modal, load failure, corrupt/empty-slot behavior.

![Load confirmation](annotated/load-confirm.jpg)

### Later load, delete, and quick-save distinctions

**O, 02:56–02:59:** System > Quick save opens a separate bottom-card confirmation; No is selected in sampled frames and the UI returns to System. The wording states that quick saving returns to the title. **U:** A successful quick save or resulting stored data is not demonstrated by these samples. This is not footage of switching ordinary save slots.

**O, 03:00–03:03:** A black transition and load list appear with slot 2 active; the recording returns to System without a demonstrated second successful load. **O, 03:05–03:17:** Data delete opens the slot-list family; selection progresses from slot 2 through 3, 4, 5, 6 to 9 in coarse samples. At 03:16, slot 9 is active with slot 10 below displaying `NEW GAME`. This is a visible empty-slot style, not proof of its activation behavior. No deletion result or deletion-confirmation text is verified. The list then returns to System. **U:** Scrolling past slot 10, wrap, and effects of deleting data.

**O, 03:20:** Return-to-title confirmation uses a different design from the centered load dialog: a translucent dark choices panel, vertically stacked Yes/No, long white selection capsule on No, and a broad dark bottom dialogue card with orange/yellow offset layers. At 03:21 it returns to System; another confirmation is opened around 03:23, and title imagery appears by 03:40 in coarse review. Confirmation animation timings here are not finely measured.

![System modal family](annotated/system-confirm.jpg)

## 2. Field command menu (“Tab menu”)

### Entry and exit

**O, 00:33.950:** Field scene only: protagonist on shopping street, date/weather HUD upper-right, location tag lower-left. **O, 00:34.000–34.150:** Long multicolor ribbon outlines expand across the scene, with rounded/bowed vertical edges. Translucent yellow center and colored bands sweep inward; much of the field remains visible through gaps and transparency. At 34.150 the text is visible but translucent amid still-spread ribbons. **O, 34.200–34.300:** Ribbons gather into a vertical column around x=.22–.52W; labels become opaque and the menu settles. Skill is enlarged and its help text appears below the list. Currency `¥4,931,109` appears lower-left; angled confirm/back prompts appear lower-right. Estimated whole entry **250–350 ms (~15–21 frames)**, sampled every 50 ms. Text/currency/prompts follow the main ribbon expansion; no reliable per-element stagger constant is established.

**O, 00:36.150–36.350:** Before: settled Skill-selected menu. At 36.200 menu text begins fading while ribbons fan outward toward the right and across the scene; 36.250 shows a broad curved outline bundle; 36.300 shows only edge ribbons/translucent yellow traces; 36.350 is effectively field-only. The location tag returns by ~36.450. Estimated ribbon/text exit **150–250 ms (~9–15 frames)**, location-tag recovery another ~50–100 ms. Entry is repeated near 37.0 and 38.85 s, exit near 38.2 s, supporting the same motif.

**O:** The field retains sharp detail; no obvious global blur or uniform dark scrim is visible in settled menu frames. The retained street/HUD is a backdrop; whether gameplay simulation is paused is **U**. Rounded ribbon edges move laterally while their vertical extents exceed the screen. Bands include yellow, orange, red, white, green, cyan and darker blue/purple; translucent yellow overlays sit above field pixels and below labels. Text is bold rounded sans-like English with thick white edging and dark fill; selected section is substantially larger (Skill roughly 120 px high in the source versus roughly 65–75 px for ordinary labels). Approximate measurements depend on glyph and outline; font asset is unknown.

**I:** Entry/exit is a nonlinear fan/gather motion, likely eased, not a rigid rectangle translated horizontally. **U:** Exact spline, spring/damping, opacity values and draw-order internals. Do not replace the ribbon deformation with a plain uniform fade and claim equivalence.

![Entry in progress](annotated/menu-open-motion.jpg)
![Settled menu](annotated/menu-open.jpg)

### Section selection and entry

**O:** Moving the menu selection enlarges the new English label and updates the Chinese help line; list order remains. Navigation anchors: Skill 34–53 s, Item selected around 54 s and entered by 56 s; Equip entered near 62 s; return with Equip selected by 80 s; Persona entered by 82 s; Status selected by 92 s and entered by 94 s; Commu entered by 122 s; Quest entered near 146–148 s; System entered by 154 s. These anchors show routes and states, not exact transition durations for every section. Subsection inventory/content changes (equipment, party portraits, social-link details) are visible but outside the requested reconstruction of the menu shell.

**O, Skill entry 00:39.650–40.350:** Before: Skill selected. 39.700–39.800: labels fade and ribbons fan away. 39.800–40.050: yellow diamonds grow across the retained field until almost all field pixels are covered. 40.100–40.150: the screen is essentially yellow. 40.150–40.350: Skill label, HP/SP panel and skill list fade in, while rainbow trim settles at the right edge. Estimated total **600–750 ms (~36–45 frames)**. Suggested sequence envelope: ribbon exit 150–200 ms, diamond cover ~200–250 ms, content reveal ~200 ms, with some overlap. These are estimates, not independent additive engine timers. No field background remains after the section fills the screen.

![Section wipe](annotated/menu-section-wipe.jpg)

**O:** Layouts vary by section: Skill/Item put heading bottom-left and list toward the upper right; Equip has a central vertical stripe divider before equipment-list subviews; Persona has a left list and large right character; Status pairs party list and portrait; Commu uses horizontal stripes across the top and portrait on the right; Quest has a list and bottom help pane. System is a translucent yellow panel over the field, not the same full yellow page as Skill. **U:** Do not assume every section uses the exact Skill diamond sequence: coarse frames of Equip/Quest show expanding yellow panels and ribbon treatments, but their timing and full sequences need targeted recording or finer review. Returning to the root retains an observed selected section (Equip at ~80 s, Status at ~120 s), rather than always resetting to Skill.

**O, System 02:34:** Heading near x=.19W, y=.12H, panel starts x≈.21W, y≈.225H and extends to right edge/bottom ~.88H. Config is initially selected by a dark rectangle with white Chinese text and lighter English subtitle. Visible commands: Config, Difficulty, Quick save, Data load, Data delete, Return to title; scrolling later exposes End Game. Help changes with selection, e.g. Config describes settings, Difficulty describes changing difficulty, Quick save describes saving progress and returning to title, Data load describes choosing saved data. Slim right scrollbar and left rainbow trim remain. **U:** Menu opener binding, mouse hover behavior, arrow-key mapping, wrap, repeat, blocked commands, and simultaneous key handling.

![System](annotated/system.jpg)

## 3. Config and Difficulty settings

### Shared Config behavior and design

**O, 02:35.5–02:49.85:** Full-screen yellow/orange Config page; six top tabs: Audio, Game, Graphics, Display, Keyboard, Controller. Active tab has black text on a category color: yellow, cyan, orange, lime, violet, hot pink respectively; inactive tabs use gray text/charcoal tiles. Q/E keycap prompts flank the strip. Category names are thin sans-like Latin type, unlike the heavy Chinese settings labels and serif-like Latin values. Config title is large violet/purple at bottom-left over white/gray and multicolor horizontal stripes. Rounded pale-yellow rows occupy x≈.313–.962W; first OK/apply row y≈.16–.235H is dark with white `确定` and lime `OK` cell. Rows below are about .075H high with .01H gaps. A right scrollbar exists on longer pages. Footer prompts: X `恢复初始设定` (restore defaults), Space `确定`, C `返回`. Orange lower-right help for focused OK reads `应用更改后的设定` (“apply changed settings”). These labels state available actions; their effects are not established merely by display.

**O:** Sequence in 0.5 s samples: Audio 155.5–156.5; Game 157–158; Graphics 158.5–159; Display 159.5–160; Keyboard 160.5–161; Controller 161.5–162.5; Keyboard 163–163.5; Display 164–164.5; Graphics 165; Game 165.5–166; Audio 166.5–167; Controller 167.5–168; Keyboard 168.5–169.85. The rapid Audio→Controller change is consistent with leftward wrap, but intermediate frames/input need checking before asserting wrap. A category change around 164.0 shows a sliding/overlapping colored tab boundary. **I:** Horizontal active-tab tween. **U:** Exact duration; coarse sampling only constrains most tab replacements to ≤500 ms, not a reliable 100 ms timer. Settings contents are replaced without a demonstrated long full-screen wipe between categories.

**O:** No changed Config value is established in the reviewed samples; repeated visits show the same values. Focus stays on the apply/OK row in those samples. Gray Display monitor row and gray Controller binding rows look disabled/read-only; **I**, not verified interaction rules. **U:** Keyboard/mouse field editing, sliders' legal min/max/step, dirty-state markers, restore-confirmation dialog, applying, cancellation/reversion, persistence after reopening. A short change between sampled frames cannot be excluded; do not label any option “tested.”

### Every visible Config setting

All following rows are **O: displayed only**, with **U: effect not demonstrated**. English glosses paraphrase the visible Chinese label and are not external documentation. Rows below the visible viewport are unknown, not silently omitted from an assumed complete game configuration.

| Category / evidence | Visible label → meaning | Displayed value | Stated/implied purpose; actual demonstrated effect |
|---|---|---|---|
| Audio 156.000 | 背景音乐 → background music | 5, slider near midpoint | Music volume; no verified audible change |
| Audio | 音效 → sound effects | 5 | Effects volume; no verified audible change |
| Audio | 语音 → voice | 5 | Voice volume; no voice comparison |
| Audio | 台词语音 → voiced dialogue | ON | Enable dialogue voices; no dialogue test |
| Audio | 语音选择 → voice language | 日语 (Japanese) | Voice-language choice; no language switch |
| Audio | 选择音频设备 → audio device | Default Device | Output selection; no device change |
| Game 157.000 | 自动播放 → autoplay | OFF | Dialogue autoplay by label; no event playback test |
| Game | 记忆光标位置 → remember cursor position | ON | Cursor memory; no controlled on/off comparison |
| Game | 记忆战斗指示 → remember battle instructions | ON | Battle-command memory; no battle test |
| Game | 记忆人格面具装备 → remember Persona equipment | ON | Persona-equipment memory; no test |
| Game | 节目表自动通知 → program-list automatic notification | OFF | Notification feature; no notification event |
| Game | 镜头反转 → invert camera | OFF | Camera direction; no controlled camera input |
| Graphics 158.500 | 预设 → preset | Low | Quality preset; no alteration |
| Graphics | 渲染比例 → rendering scale | 50% | Render scale by label; no image-quality comparison |
| Graphics | 阴影质量 → shadow quality | Low | Shadow quality; no alteration |
| Graphics | 阴影渲染 → shadow rendering | OFF | Shadows; no alteration |
| Graphics | 各向异性过滤 → anisotropic filtering | OFF | Filtering; no alteration |
| Graphics | 抗锯齿 → antialiasing | OFF | Edge smoothing; no alteration |
| Display 160.000 | 分辨率 → resolution | 2560×1440 | Output resolution; no change; matches recording dimensions but does not independently establish DPI |
| Display | 显示器 → monitor | 1, gray row | Monitor choice; apparent disabled state untested |
| Display | 屏幕模式 → screen mode | Window | Window mode; no switching comparison |
| Display | V Sync | ON | Synchronization by label; no tearing/latency test |
| Display | 帧率上限 → frame cap | 120 | Intended cap; 60 fps recording cannot verify 120 fps engine output |
| Keyboard 160.500 | 角色移动（前/后/左/右） → move forward/back/left/right | W / S / A / D | Four bindings; no rebinding |
| Keyboard | 确定・动作 → confirm/action | Space | Binding shown; no rebind or conflict test |
| Controller 168.000 | 按键图标 → button icons | 类型1 (Type 1) | Glyph style; no style change |
| Controller | 角色移动（前/后/左/右） | Matching D-pad direction / LS direction pictograms | Four gray binding rows; no edit or controller test |

Keyboard and Controller also name **Common, Field/Dungeon, Battle, Event** groups in a left index. Only the top Common rows are reviewed; these group names are not additional changed settings. The scrollbars explicitly warn against treating this as a complete list of all possible bindings or all Game/Graphics settings.

![Audio](annotated/audio.jpg)
![Game](annotated/game.jpg)
![Graphics](annotated/graphics.jpg)
![Display](annotated/display.jpg)
![Keyboard](annotated/keyboard.jpg)
![Controller](annotated/controller.jpg)

### Config exit: before → transition → after

**O, 02:49.850–02:50.400:** Before: Keyboard page, OK focused. 169.900: Config compresses toward a small central yellow rectangle and becomes translucent over the field; 169.950–170.000: small yellow remnant; 170.050: field briefly unobstructed. 170.100–170.300: System panel and rainbow trim re-form with text initially transparent. By 170.400: System restored, Config selected. Estimated total **500–600 ms (~30–36 frames)**; Config shrink itself roughly **150–200 ms (~9–12 frames)**, then System reveal ~300 ms. **I:** Back action is consistent with footer C. **U:** Actual pressed key; whether a no-op apply could also leave the screen; dirty-state handling. No “discard changes?” prompt was observed in this exit.

### Difficulty settings: distinct screen, distinct semantics

**O, 02:51.050:** System focus changes Config→Difficulty and help changes. **O, 171.450–171.950:** System panel/ribbons leave, field briefly appears, full yellow difficulty panel enters with rows appearing top to bottom, then footer/OK. Estimated **450–550 ms (~27–33 frames)**. Tabs are Current Settings (`当前设定`), Safety, Easy, Normal, Hard, Risky, with Q/E prompts. F `说明` offers explanation; Space confirm and C back are shown.

| Visible option at 172.000 | Displayed value | Label's purpose | Demonstrated effect |
|---|---|---|---|
| 遭遇敌人攻击时承受的伤害 | 小 (Small) | Incoming enemy damage | None |
| 我方攻击时造成的伤害 | 大 (Large) | Outgoing party damage | None |
| 打倒敌人获得的经验值 | 多 (More) | Experience reward | None |
| 打倒敌人获得的金钱 | 多 (More) | Money reward | None |
| 从迷宫中重新开始 | 使用 (Use/enabled) | Restart from dungeon | None |
| 从战斗中重新开始 | 使用 (Use/enabled) | Restart from battle | None |

Before: Current Settings tab yellow, first row black with white label and lime value cell; other rows pale-yellow capsules with orange value cells/white text. At **173.200–173.300** selection moves to Safety (cyan tab), about **100–150 ms (~6–9 frames)** at 50 ms sampling; all six displayed values remain Small/Large/More/More/Use/Use. At **174.000** OK is focused: black fill, cyan outline, white OK, and first row loses its black focus. By 175 s the difficulty screen is leaving; by 176 s System is back. **I:** Safety preset preview/selection and probable acceptance via OK. **U:** The exact confirm event, storage commit, persistent preset, and gameplay outcome. Existing values already match the visible Safety preview, so no numeric/rule change is demonstrated. Do not claim incoming damage or rewards changed.

![Current difficulty](annotated/difficulty-current.jpg)
![Safety and OK focus](annotated/difficulty-safety.jpg)

### Late new-game difficulty chooser

**O, ~04:00–04:16.7:** Separate new-game list displays SAFETY/EASY/NORMAL/HARD/RISKY vertically. Selection moves among visible choices; snapshots include Easy 244 s, Safety 246/252 s, Hard 248/250 s. Bright yellow upper area ends near selected row, dark area continues below; a colored triangular cursor and black scooter/rider silhouette track selected height. Bottom gray text pane changes with the selected difficulty. Easy's text states lower difficulty than Normal; Safety states easier than Easy and immediate restart after a party wipe; Hard states harder than Normal. These are **stated descriptions**, not demonstrated battle behavior. No completed new-game confirmation or combat test follows. Normal/Risky descriptive text is not transcribed as verified here. This chooser is not the in-game six-row difficulty editor.

## Findings that must remain unknown

No normal save/overwrite flow, full binding inventory, full scrolled Game/Graphics inventory, Config dirty/apply/cancel/restore result, engine easing constant, exact font family, measured alpha, unique render cadence, recorded physical input, or verified sound effect can be reconstructed as a fact from this review. See [record-next.md](record-next.md) for precise recording actions, and [reconstruction-spec.md](reconstruction-spec.md) for the constrained state/animation specification.
