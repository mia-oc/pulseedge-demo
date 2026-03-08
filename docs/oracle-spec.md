# PulseEdge Demo Product Brief & Implementation Spec

## 1) Product Vision (demo now vs product later)

### Vision statement
**PulseEdge** is a mobile-first in-play microbetting companion that helps users spot, understand, and act on short-window betting opportunities during live sport.

### Demo objective (now)
Deliver a realistic, self-contained simulation that proves three things:
1. The UX can feel genuinely live in under 30 seconds.
2. Users can quickly parse changing odds and in-game context.
3. Users can click through to bookmaker links from confidence-building moments (hot bets + expanded line items).

### Product trajectory (later)
Evolve from demo simulation into a production platform with:
- Real-time event ingestion (official feeds + market APIs).
- Personalised signal ranking per user.
- Multi-sport support and portfolio-style bet tracking.
- Compliance controls (geo, age checks, responsible gambling surfaces).
- Event-level explainability (why a line moved).

### Success definition
- **Demo success:** convincing live feel, clear interactions, zero confusion in first 60 seconds.
- **Future product success:** repeat engagement, click-through to partner bookmakers, trust in signal quality.

---

## 2) Brand concept + naming recommendation

### Primary recommendation: **PulseEdge**
**Rationale:**
- “Pulse” signals live tempo and momentum.
- “Edge” communicates informational advantage without promising outcomes.
- Works for both demo storytelling and future product positioning.

### Alternate names
1. **LiveLine IQ**
2. **MicroMoment Odds**

### Brand personality
- Fast, informed, focused, analytical.
- Premium but not intimidating.
- Confidence through clarity, not hype.

### Tagline options
- “Read the game. Catch the moment.”
- “Live signals for split-second bets.”

---

## 3) Target user and jobs-to-be-done

### Primary target user
Mobile-first sports bettor (18+) who watches live matches and places frequent low-stake in-play bets.

### Secondary user
Odds-curious fan who may not bet every match but wants to understand momentum and market movement.

### Jobs-to-be-done
1. **When watching live sport**, I want immediate, readable betting opportunities so I can place quick bets without scanning multiple apps.
2. **When odds move**, I want context for why they changed so I can judge timing confidence.
3. **When I find a good opportunity**, I want one-tap transfer to bookmaker pages.
4. **When I’m uncertain**, I want quick stat signals below the fold to validate or reject the bet.

### User pain points addressed
- Fragmented data across tracker, odds pages, and stats tools.
- Slow interpretation of line movement.
- Too much clutter during fast game phases.

---

## 4) Core UX flows

## 4.1 First load / start flow
1. User lands on app home state.
2. Hero card shows fixture context (teams, clock 00:00, status “Ready”).
3. Primary CTA: **Start Demo**.
4. On tap:
   - Transition to “Live Mode Initialising” state (0.8–1.5s).
   - Top-down pitch/court fades in with first event markers.
   - Odds tiles animate from placeholder to live values.
5. User enters active live loop.

**UI states:**
- Idle (pre-start)
- Initialising
- Live active
- Paused (optional hidden debug state)
- End-of-demo summary

## 4.2 Live mode flow
1. Match clock advances in accelerated demo time (e.g., 1 sec real = 10 sec match).
2. Event feed updates with narrative events (shots, cards, corners, momentum swings).
3. Odds/outcome cards pulse when updated.
4. Hot Bets list refreshes at controlled cadence (every 8-15 sec) to avoid noise.
5. User can scroll to stats panel for deeper context while live updates continue.

## 4.3 Expand odds drawer flow
1. User taps an icon-led outcome tile (e.g., ⚽ Next Goal, 🟨 Next Card, 📈 Total Corners).
2. Bottom drawer slides up (60-75% viewport height).
3. Drawer contains:
   - Micro-market line items (e.g., Next Goal Team A/B/No Goal in 10 min).
   - Price movement indicators (up/down arrows + delta).
   - “Why moving” note (1 sentence).
   - Bookmaker quick links per line item.
4. User can collapse drawer via swipe down or close icon.

## 4.4 Opening bookmaker links
1. User taps bookmaker CTA from Hot Bets or drawer line item.
2. External link opens in **new browser tab**.
3. Demo logs click event (for analytics in future product).
4. On return, live simulation continues from current timeline state.

---

## 5) Information architecture + component map

### Mobile IA (top to bottom)
1. **Top Bar**
   - Brand mark + live status chip + match timer
2. **Live Arena Module (top-down visual)**
   - Team direction indicators
   - Event markers and moment highlights
3. **Outcome/Odds Icon Rail**
   - Compact cards with icon, market name, current odds, trend indicator
4. **Hot Bets Feed**
   - Ranked cards with confidence badge, odds, reason, bookmaker links
5. **Stats & Signals Panel (below fold)**
   - Possession trend, xG proxy, pressure index, set-piece frequency, card risk
6. **Expandable Odds Drawer**
   - Detailed line items and movements

### Core components
- `StartStateCard`
- `LiveClock`
- `ArenaMap`
- `EventTicker`
- `OddsTile`
- `HotBetCard`
- `SignalStatBlock`
- `OddsDrawer`
- `BookmakerLinkButton`
- `LiveStatusChip`

### Navigation model
Single-page, vertically scrollable interface with modal/drawer overlays. No deep routing required for demo.

---

## 6) Data simulation design

### 6.1 Event timeline model
Use a deterministic seeded timeline with slight random variance.

**Suggested demo length:** 4-6 minutes real-time.

**Timeline phases:**
1. **Phase A (Kick-off / settle)**: low volatility, explanatory onboarding.
2. **Phase B (pressure build)**: increased event frequency, moderate odds drift.
3. **Phase C (key moment)**: high-impact event (goal/card/VAR-style swing), sharp repricing.
4. **Phase D (post-event recalibration)**: stabilisation, new hot bet opportunities.
5. **Phase E (closing sequence)**: final opportunities and end-state summary.

### 6.2 Odds movement logic (simulation)
For each market, maintain:
- `base_probability`
- `live_adjustment`
- `volatility_factor`
- `event_impact_weight`

Pseudo-logic:
1. Convert probability to decimal odds with margin.
2. On each timeline tick, apply small drift by momentum.
3. On event trigger, apply weighted jump (positive/negative).
4. Clamp odds to sensible min/max ranges.
5. Animate changes only when delta exceeds threshold (avoid flicker).

### 6.3 Hot bet ranking logic
Score formula (demo):
`hot_bet_score = momentum_signal * 0.35 + price_dislocation * 0.30 + event_relevance * 0.20 + novelty_decay * 0.15`

Display top 3-5 opportunities only.

### 6.4 Bot narrative orchestration
Narrative layer generates concise commentary tied to event + market movement.

**Narrative schema:**
- `trigger_event` (e.g., dangerous attack, yellow card)
- `market_affected`
- `interpretation`
- `user_action_hint` (optional)

Example:
- “Sustained pressure from Home side has shortened Home Next Goal from 2.40 to 2.10.”

### 6.5 Data realism safeguards
- No impossible sequences (e.g., red card before first booking if chosen model disallows).
- Ensure hot bets align with recent event context.
- Keep bookmaker links plausible but clearly demo-safe where needed.

---

## 7) Visual system (mobile-first)

### Layout principles
- Design for 390x844 viewport first.
- Minimum tap target 44x44 px.
- Sticky top status and timer for orientation.
- Progressive disclosure: summary first, detail via drawer.

### Colour system (example tokens)
- `bg-primary`: #0B1020 (deep navy)
- `bg-surface`: #141B34
- `text-primary`: #F5F7FF
- `text-secondary`: #A9B4D0
- `accent-live`: #00D084 (live/positive)
- `accent-alert`: #FF5A5F (sharp movement/risk)
- `accent-info`: #4DA3FF
- `odds-up`: #35D07F
- `odds-down`: #FF6B6B

### Typography
- Primary: **Inter** or **Manrope**.
- Scale:
  - H1 24/30 semibold
  - H2 18/24 semibold
  - Body 14/20 regular
  - Micro 12/16 medium
- Monospaced numerals for odds/match clock.

### Iconography guidance
Use a consistent rounded-line set (e.g., Lucide/Phosphor style equivalent).
Core icons:
- Goal/attack
- Card risk
- Corners
- Possession pressure
- Trend up/down
- External link

### Favicon concept
- Circular pulse ring + diagonal “edge” slash.
- Two-tone: electric green on deep navy.
- Must remain legible at 16x16 and 32x32.

---

## 8) Non-functional requirements

### Performance
- First meaningful render < 2.0s on mid-range mobile.
- UI updates should remain smooth at 60fps target (acceptable floor 30fps during heavy animation).
- Timeline tick and odds updates must not block touch interactions.

### Accessibility
- WCAG 2.1 AA contrast for text and key controls.
- Screen-reader labels for odds cards, drawer controls, external links.
- Motion reduction mode support (disable pulse/flash for users preferring reduced motion).

### Reliability
- Demo runs without network dependency after initial load (except external bookmaker links).
- If simulation stream fails, graceful fallback message + restart control.
- Deterministic seed mode for repeatable demos.

---

## 9) Demo scope boundary + stretch goals

### In scope (must-have)
- Single match simulation (one sport).
- Start button and full live transition.
- Arena visual + event ticker + odds cards.
- Hot bets feed with external bookmaker links in new tab.
- Stats panel below fold.
- Expandable odds drawer with line items and movement indicators.
- Branded theme + favicon concept implementation-ready guidance.

### Out of scope (for this demo)
- User accounts/login.
- Payments, staking, wallet, bet slips.
- Real sportsbook API integrations.
- Personalisation and long-term history.
- Regulatory workflow implementation.

### Stretch goals (if time permits)
- Quick market filter chips.
- Light/dark mode toggle.
- End-of-demo recap card with “best opportunities spotted”.
- Multi-match selector (still simulated).

---

## 10) QA checklist + acceptance criteria

### Functional QA checklist
- [ ] Start Demo CTA appears on first load and begins simulation.
- [ ] Clock advances consistently and remains visible.
- [ ] At least 12 meaningful event updates appear during run.
- [ ] Odds values update with visible trend indicators.
- [ ] Hot Bets feed refreshes and remains contextually aligned.
- [ ] Tapping odds tile opens drawer with line items.
- [ ] Drawer closes via explicit close and swipe/gesture alternative.
- [ ] Bookmaker links open in new tab every time.
- [ ] Stats panel is scroll-accessible and readable on mobile.
- [ ] End-of-demo state is clear and restartable.

### UX acceptance criteria
1. New user can understand what to do in < 5 seconds.
2. User perceives app as “live” within first 15 seconds.
3. Primary interactions are one-handed and thumb-reachable.
4. Odds movement is noticeable but not visually chaotic.
5. Context (“why this bet”) is available in 1 tap from main surface.

### Technical acceptance criteria
1. No critical console/runtime errors during a complete demo cycle.
2. App remains interactive during continuous data updates.
3. Deterministic replay mode yields same major events and odds path.
4. External link behaviour consistently opens new tab/window.
5. Lighthouse mobile performance score target: 80+ (demo baseline).

---

## 11) Build plan (single developer, 1-2 days)

## Day 1 (Core demo spine)

### Phase 1: Product shell and branding (2-3 hours)
- Define brand tokens (colour, typography, spacing, icon style).
- Build mobile layout skeleton and top bar.
- Add initial start state with CTA and empty placeholders.

**Exit criteria:** Branded static screen with clear hierarchy and Start Demo action.

### Phase 2: Simulation engine + live states (3-4 hours)
- Implement timeline model (phases + event queue).
- Implement odds calculation + update cadence.
- Wire live clock and event ticker.

**Exit criteria:** Start button triggers a full simulated timeline with visible updates.

## Day 2 (Interaction depth + polish)

### Phase 3: Hot bets + drawer interactions (2-3 hours)
- Build hot bet ranking/rendering.
- Add outcome icon tiles and expandable odds drawer.
- Wire bookmaker link behaviour (new tab).

**Exit criteria:** User can inspect detailed lines and click out from both key entry points.

### Phase 4: Stats panel + QA + tuning (2-3 hours)
- Build below-fold signals panel.
- Tune animation cadence and reduce visual jitter.
- Run QA checklist and fix critical UX/perf issues.

**Exit criteria:** End-to-end demo flow feels realistic, stable, and presentation-ready.

### Optional buffer (1-2 hours)
- Add end-of-demo summary and one stretch feature.

---

## Appendix: suggested demo script arc
- 00:00-00:40: Set context and baseline odds.
- 00:40-02:00: Build pressure, introduce first hot bet.
- 02:00-03:00: Major event repricing moment.
- 03:00-04:30: New equilibrium + high-confidence micro-market.
- 04:30-05:30: Closing opportunities and summary state.

This arc gives stakeholders a coherent narrative and clear proof of concept in one pass.
