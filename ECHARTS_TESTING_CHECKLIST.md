# ECharts Component Testing Checklist

Use this checklist when creating or modifying ECharts chart components.

---

## Pre-Development Checks

Before starting work on ECharts components:

- [ ] ECharts installed: `npm list echarts`
- [ ] Integration test passes: `node scripts/test-echarts.js`
- [ ] Reference file reviewed: `src/lib/components/examples/EChartsReference.svelte`
- [ ] Migration plan reviewed: `ECHARTS_MIGRATION_PLAN.md`

---

## Component Creation Checklist

When creating a new ECharts component (e.g., `ScatterPlotECharts.svelte`):

### Structure
- [ ] Component file created in `src/lib/components/`
- [ ] File name follows convention: `{ComponentName}ECharts.svelte`
- [ ] Imports include: `import * as echarts from 'echarts'`
- [ ] Imports include: `import { onMount, onDestroy } from 'svelte'`

### Initialization
- [ ] Container div with `bind:this={chartContainer}`
- [ ] Chart instance created in `onMount()`
- [ ] Initial `setOption()` called in `onMount()`
- [ ] Cleanup in `onDestroy()` with `chartInstance?.dispose()`

### Data Binding
- [ ] Store imports for data (e.g., `$filteredMetrics`)
- [ ] Store imports for config (e.g., `$currentMetricConfig`)
- [ ] Reactive chartOption: `$: chartOption = { ... }`
- [ ] Reactive update: `$: if (chartInstance) chartInstance.setOption(chartOption)`

### Interactions
- [ ] Click handler registered: `chartInstance.on('click', ...)`
- [ ] Hover handler registered: `chartInstance.on('mouseover', ...)`
- [ ] Mouse out handler registered: `chartInstance.on('mouseout', ...)`
- [ ] Handlers call correct store functions (e.g., `toggleRegionSelection()`)

### Bi-Directional Highlighting
- [ ] External highlight triggers chart highlight
- [ ] Uses `chartInstance.dispatchAction({ type: 'highlight', ... })`
- [ ] Clears highlight with `downplay` action
- [ ] Reactive statement watches store changes

---

## Static Validation (No Dev Server)

Run these checks WITHOUT starting the dev server:

### Code Quality
```bash
npm run check
```
- [ ] No TypeScript errors
- [ ] No Svelte syntax errors
- [ ] No missing imports

### Import Verification
```bash
node scripts/test-echarts.js
```
- [ ] ECharts imports successfully
- [ ] Version is displayed
- [ ] No import errors

### File Structure
- [ ] Component is in correct directory
- [ ] Naming convention followed
- [ ] Original D3 version preserved (not overwritten)

---

## Runtime Validation (Dev Server Required)

Start dev server: `npm run dev`

Visit: http://localhost:5173

### Initial Render
- [ ] Chart appears on page load
- [ ] No console errors
- [ ] Chart fills container correctly
- [ ] Axes render with correct labels
- [ ] Data points/bars appear

### Data Reactivity
- [ ] Switch metric → Chart updates
- [ ] Switch province filter → Chart updates
- [ ] Clear filter → Chart shows all data
- [ ] Search → Chart updates

### Click Interactions
- [ ] Click chart point → Region selected
- [ ] Click again → Region deselected
- [ ] DetailPanel shows correct data
- [ ] Map highlights selected region

### Hover Interactions
- [ ] Hover chart point → Region highlighted
- [ ] Map region highlights
- [ ] Tooltip appears
- [ ] Tooltip shows correct data
- [ ] Mouse out → Highlights clear

### Bi-Directional Highlighting
- [ ] Hover map → Chart point highlights
- [ ] Hover chart → Map region highlights
- [ ] Hover bar chart → Scatter point highlights (if applicable)
- [ ] Highlights clear when mouse leaves

### Responsive Behavior
- [ ] Resize window → Chart resizes
- [ ] No layout breaks
- [ ] Axes adjust appropriately
- [ ] Text remains legible

---

## Performance Checks

### Initial Load
- [ ] Chart renders in < 1 second
- [ ] No lag when switching pages
- [ ] Bundle size acceptable (check Network tab)

### Interactions
- [ ] Click response < 100ms
- [ ] Hover response instant
- [ ] Metric switch < 500ms
- [ ] No memory leaks (check Memory profiler)

### Large Datasets
If using test data with 1000+ points:
- [ ] Initial render < 2 seconds
- [ ] Interactions still responsive
- [ ] No browser freezing

---

## Cross-Browser Testing

Test in multiple browsers:
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari (if available)

---

## Comparison with D3 Version

### Feature Parity
- [ ] All D3 features implemented
- [ ] Interactions work identically
- [ ] Visual appearance similar (or improved)
- [ ] No regressions

### Code Metrics
- [ ] Line count: D3=___, ECharts=___, Reduction=___%
- [ ] Development time: D3=___, ECharts=___
- [ ] Complexity: D3=___, ECharts=___

### Edge Cases
- [ ] Empty data → Shows "No data" message
- [ ] Single data point → Renders correctly
- [ ] Null values → Handled gracefully
- [ ] Invalid metric → No crash

---

## Documentation Checks

### Code Comments
- [ ] Purpose of component documented
- [ ] Complex logic explained
- [ ] ECharts patterns referenced

### Migration Plan
- [ ] Findings documented in `ECHARTS_MIGRATION_PLAN.md`
- [ ] Pros/cons listed
- [ ] Recommendations updated

---

## Build & Deploy Checks

### Static Build
```bash
npm run build
```
- [ ] Build succeeds
- [ ] No build errors
- [ ] ECharts included in bundle
- [ ] Bundle size acceptable

### Preview
```bash
npm run preview
```
- [ ] Preview site works
- [ ] Charts render correctly
- [ ] Interactions work in production build

### GitHub Pages
If deploying to GH Pages:
- [ ] Base path configured correctly
- [ ] Assets load (check Network tab)
- [ ] No 404 errors
- [ ] Charts work on deployed site

---

## Agent Development Checklist

If using async agent to develop:

### Agent Preparation
- [ ] Agent has access to `EChartsReference.svelte`
- [ ] Agent has access to `ECHARTS_MIGRATION_PLAN.md`
- [ ] Agent knows to reference D3 version for feature requirements
- [ ] Agent knows testing script: `node scripts/test-echarts.js`

### Task Breakdown
- [ ] Tasks are small (1 feature at a time)
- [ ] Clear acceptance criteria
- [ ] Static validation specified
- [ ] Reference patterns linked

### Example Task for Agent:
```
Task: Create basic ScatterPlotECharts.svelte structure

Steps:
1. Read src/lib/components/examples/EChartsReference.svelte
2. Create src/lib/components/ScatterPlotECharts.svelte
3. Copy initialization pattern (onMount, onDestroy)
4. Import stores: filteredMetrics, currentMetricConfig
5. Create basic chartOption with scatter series
6. Run: node scripts/test-echarts.js
7. Run: npm run check

Acceptance:
- File exists
- No build errors
- Follows reference patterns
- Ready for next task (add interactions)
```

---

## Troubleshooting

### Chart doesn't render
- Check: Container has height (not 0px)
- Check: chartInstance is not null
- Check: setOption called with valid option
- Check: Console for errors

### Data doesn't update
- Check: Reactive statement uses `$:` prefix
- Check: Dependencies listed correctly
- Check: chartInstance exists before setOption
- Check: notMerge option

### Interactions don't work
- Check: Event handlers registered in onMount
- Check: dataIndex maps to correct data array
- Check: Store functions imported correctly
- Check: Console logs in handlers

### Highlighting from map doesn't work
- Check: Reactive statement watching store
- Check: dispatchAction called with correct parameters
- Check: dataIndex calculation correct
- Check: seriesIndex matches series position

---

## Sign-Off

Before marking component complete:

- [ ] All checklist items above completed
- [ ] Code reviewed (self or peer)
- [ ] Findings documented
- [ ] Recommendation made (use ECharts or stick with D3)
- [ ] Next steps identified

**Completed by:** _______________
**Date:** _______________
**Recommendation:** ☐ Use ECharts  ☐ Use D3  ☐ Need more testing
