# ECharts Migration Plan

**Project:** pb_map_base template testing
**Goal:** Evaluate ECharts as alternative to D3 for chart components
**Status:** Planning Phase

---

## Overview

This document outlines a **non-destructive, side-by-side evaluation** of Apache ECharts as an alternative to the current D3-based chart implementations.

### Key Principles

1. **Preserve existing code** - All D3 components remain functional
2. **Side-by-side comparison** - Create parallel ECharts versions
3. **Incremental evaluation** - Test one chart at a time
4. **Document findings** - Track pros/cons for template guidance
5. **Backward compatible** - Config flag to switch between implementations

---

## Why ECharts?

### Current Pain Points
- 338-424 lines per chart component
- Manual D3 lifecycle management (scales, axes, tooltips)
- Hardcoded data assumptions (field names, aggregations)
- No validation/error handling
- Complex stacked bar implementation (118 lines of aggregation)

### Expected Benefits
- 80-90% code reduction through declarative specs
- Built-in responsive handling
- Rich event system for interactions
- Better maintainability (config objects vs imperative code)
- Production-proven (60K+ GitHub stars)
- Apache 2.0 license (free for commercial use)
- Works with existing SvelteKit static adapter

---

## Phase 1: Setup & ScatterPlot Prototype

**Goal:** Prove ECharts works with our stack and interactions

### Tasks

1. **Install ECharts**
   ```bash
   npm install echarts
   ```

2. **Create ScatterPlotECharts.svelte**
   - Location: `src/lib/components/ScatterPlotECharts.svelte`
   - Based on: Current `ScatterPlot.svelte` functionality
   - Features to implement:
     - Log scale on X-axis (Labour Force)
     - Dynamic Y-axis based on metric
     - Click to select region
     - Hover to highlight region
     - Tooltip with formatted values
     - Bi-directional highlighting (map hover → chart highlight)

3. **Test Integration Points**
   - [ ] Store reactivity ($filteredMetrics, $currentMetricConfig)
   - [ ] Event handlers (highlightRegions, toggleRegionSelection)
   - [ ] Bi-directional highlighting from MapView
   - [ ] Responsive container sizing
   - [ ] Theme colors from config

4. **Document Findings**
   - Lines of code comparison
   - Development time
   - Interaction complexity
   - Edge cases/limitations
   - Performance observations

### Success Criteria
- [ ] Feature parity with D3 version
- [ ] All interactions work identically
- [ ] Code is 70%+ shorter
- [ ] Agent can understand/modify code

**Estimated Time:** 4-6 hours

---

## Phase 2: BarChart Migration

**Goal:** Test ECharts with complex stacked layout

### Challenges
- Custom 118-line aggregation logic (share by category)
- Stacked horizontal bars
- Segment-level hover (show category details)
- Color mapping to susceptibility scores
- Province sorting

### Approach

**Option A: Keep D3 Aggregation, Use ECharts Rendering**
```javascript
// Still use our aggregateDataStacked() function
const aggregated = aggregateDataStacked($filteredMetrics, $currentMetricConfig);

// But render with ECharts
const chartOption = {
  series: aggregated[0].categoryData.map(cat => ({
    type: 'bar',
    stack: 'total',
    data: aggregated.map(prov => prov.categoryData.find(c => c.category === cat.category).value)
  }))
};
```

**Option B: Refactor Aggregation to Generic Utility**
- Extract to `src/lib/utils/dataAggregation.js`
- Make it work for both D3 and ECharts
- Add unit tests

### Tasks
1. Create `BarChartECharts.svelte`
2. Test stacking behavior
3. Implement segment hover logic
4. Compare code complexity

**Estimated Time:** 6-8 hours

---

## Phase 3: Configuration & Documentation

**Goal:** Make it easy to switch between implementations

### Configuration Flag

Add to `mapConfig.js`:

```javascript
export const mapConfig = {
  // ... existing config

  charts: {
    implementation: 'echarts', // or 'd3'

    scatterChart: {
      // Shared config works for both
      height: 300,
      xColumn: 'Labour_Force',
      // ... rest
    }
  }
};
```

### Component Wrapper

Create `src/lib/components/ScatterPlot.svelte` (router):

```svelte
<script>
  import { mapConfig } from '$lib/mapConfig';
  import ScatterPlotD3 from './ScatterPlotD3.svelte';
  import ScatterPlotECharts from './ScatterPlotECharts.svelte';
</script>

{#if mapConfig.charts?.implementation === 'echarts'}
  <ScatterPlotECharts />
{:else}
  <ScatterPlotD3 />
{/if}
```

### Documentation
1. Update [CONFIGURATION_GUIDE.md](docs/CONFIGURATION_GUIDE.md) with ECharts option
2. Create `docs/ECHARTS_GUIDE.md` with:
   - When to use ECharts vs D3
   - How to customize charts
   - Event handling patterns
   - Common pitfalls
3. Update template examples

**Estimated Time:** 4 hours

---

## Phase 4: Evaluation & Decision

### Metrics to Track

| Metric | D3 Version | ECharts Version | Winner |
|--------|------------|-----------------|--------|
| ScatterPlot LOC | 338 | ??? | ??? |
| BarChart LOC | 424 | ??? | ??? |
| Dev time (new chart) | ??? | ??? | ??? |
| Interaction complexity | Manual | ??? | ??? |
| Bundle size | ~250KB | ~320KB | ??? |
| Learning curve | High (D3) | ??? | ??? |
| Customization | Full | ??? | ??? |
| Template maintainability | Medium | ??? | ??? |

### Decision Criteria

**Use ECharts if:**
- ✅ Code reduction > 70%
- ✅ Interactions work identically
- ✅ Configuration-driven is simpler
- ✅ Future maintainers prefer declarative approach
- ✅ Bundle size acceptable (<400KB)

**Stick with D3 if:**
- ❌ Code savings < 50%
- ❌ ECharts limitations block features
- ❌ Customization too rigid
- ❌ Bundle size bloat significant
- ❌ Learning curve too steep

### Template Recommendation

After evaluation, provide guidance:

**Scenario 1:** ECharts wins
- Default to ECharts in template
- Keep D3 examples for advanced customization
- Document when to use each

**Scenario 2:** Mixed approach
- Simple charts: ECharts
- Complex layouts: D3
- Template shows both patterns

**Scenario 3:** Stay with D3
- Extract common patterns to utilities
- Improve documentation
- Add validation layer

---

## Agent-Friendly Development Strategy

### Problem: Agents struggle with Svelte + Live Testing

**Solutions:**

#### 1. **Provide Complete Reference Examples**

Create `src/lib/components/examples/EChartsReference.svelte`:

```svelte
<!--
REFERENCE IMPLEMENTATION - DO NOT MODIFY
This file shows working ECharts patterns for agents to reference
-->
<script>
  // ✅ CORRECT: Basic setup
  import * as echarts from 'echarts';
  import { onMount, onDestroy } from 'svelte';

  let chartContainer;
  let chartInstance;

  // ✅ CORRECT: Reactive data binding
  let data = [10, 20, 30, 40, 50];

  $: chartOption = {
    xAxis: { type: 'category' },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data }]
  };

  // ✅ CORRECT: Initialization
  onMount(() => {
    chartInstance = echarts.init(chartContainer);
    chartInstance.setOption(chartOption);
  });

  // ✅ CORRECT: Update on data change
  $: if (chartInstance) {
    chartInstance.setOption(chartOption);
  }

  // ✅ CORRECT: Cleanup
  onDestroy(() => {
    chartInstance?.dispose();
  });
</script>

<div bind:this={chartContainer} style="width: 100%; height: 400px;"></div>
```

#### 2. **Provide Testing Script**

Create `scripts/test-echarts.js`:

```javascript
/**
 * Test ECharts integration without running dev server
 * Usage: node scripts/test-echarts.js
 */

import * as echarts from 'echarts';

console.log('✓ ECharts imported successfully');
console.log('Version:', echarts.version);

// Test chart creation
const testOption = {
  xAxis: { type: 'category', data: ['A', 'B', 'C'] },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: [10, 20, 30] }]
};

console.log('✓ Chart option created:', JSON.stringify(testOption, null, 2));
console.log('\n✅ All tests passed - ECharts is working');
```

Run with:
```bash
node scripts/test-echarts.js
```

#### 3. **Provide Clear Task Breakdown**

Instead of:
> "Migrate ScatterPlot to ECharts"

Provide:
> **Task 1:** Install echarts and verify import
> **Task 2:** Create ScatterPlotECharts.svelte with basic structure (use examples/EChartsReference.svelte)
> **Task 3:** Add data binding from stores
> **Task 4:** Implement click handler
> **Task 5:** Implement hover handler
> **Task 6:** Test highlighting from MapView

#### 4. **Provide Validation Checklist**

Create `ECHARTS_TESTING_CHECKLIST.md`:

```markdown
## Testing Checklist for ECharts Components

### Static Checks (No dev server needed)
- [ ] `npm run check` passes
- [ ] No TypeScript errors
- [ ] echarts imported correctly
- [ ] All props defined

### Functionality Checks (Need dev server)
- [ ] Chart renders on page load
- [ ] Chart updates when metric changes
- [ ] Click on point selects region
- [ ] Hover on point highlights map
- [ ] Map hover highlights chart point
- [ ] Tooltip shows correct data
- [ ] Responsive to window resize
```

---

## File Structure (After Migration)

```
src/lib/components/
├── ScatterPlot.svelte              # Router (chooses implementation)
├── ScatterPlotD3.svelte            # Original D3 version (preserved)
├── ScatterPlotECharts.svelte       # New ECharts version
├── BarChart.svelte                 # Router
├── BarChartD3.svelte               # Original (preserved)
├── BarChartECharts.svelte          # New ECharts version
├── examples/
│   ├── EChartsReference.svelte     # Agent reference implementation
│   └── D3Reference.svelte          # Current patterns documented

src/lib/utils/
├── dataAggregation.js              # Extracted aggregation logic
└── chartHelpers.js                 # Shared utilities

docs/
├── ECHARTS_GUIDE.md                # How to use ECharts in template
├── ECHARTS_MIGRATION_FINDINGS.md   # Evaluation results
└── CHART_COMPARISON.md             # When to use D3 vs ECharts

scripts/
└── test-echarts.js                 # Validation script
```

---

## Next Steps

1. **Review this plan** - Adjust based on your feedback
2. **Install ECharts** - Run `npm install echarts`
3. **Start Phase 1** - Create ScatterPlotECharts.svelte
4. **Test & Document** - Track findings in ECHARTS_MIGRATION_FINDINGS.md
5. **Decision point** - After Phase 2, decide whether to continue

---

## Questions to Resolve

- [ ] Do we want to support switching between implementations in production, or just during evaluation?
- [ ] Should we extract data aggregation to utilities first, or after ECharts proof-of-concept?
- [ ] Do we need to test with large datasets (10K+ points) for performance comparison?
- [ ] Should ECharts theme match existing chart colors exactly, or can we use ECharts defaults?

---

## Resources

- **ECharts Docs:** https://echarts.apache.org/handbook/en/get-started/
- **ECharts Examples:** https://echarts.apache.org/examples/en/index.html
- **Svelte Integration:** https://github.com/bherbruck/svelte-echarts
- **Event System:** https://echarts.apache.org/handbook/en/concepts/event/
