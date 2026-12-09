# Template Data Schema Proposal

**Philosophy:** The template should be a **dumb renderer** that visualizes pre-processed data. All aggregation, calculation, and business logic should happen in Python scripts before data enters the template.

---

## Current Problem

The template currently does:
- ✅ Rendering (good)
- ❌ Data aggregation (bad - should be in Python)
- ❌ Business logic (bad - hardcoded CTP-specific mappings)
- ❌ Complex calculations (bad - 118 lines in BarChart)

**Example of what's wrong:**
```javascript
// BarChart.svelte - lines 67-130
function aggregateDataStacked(data, config) {
    // 118 lines of province grouping, share calculation, category filtering
    // This is PROJECT-SPECIFIC logic that should be in Python!
}
```

---

## Proposed Solution: Two-Tier Data Architecture

### Tier 1: Raw Data (Input to Python Scripts)
```
data/raw/
├── CTP-EN_CommunitySusceptibilityScores.csv
└── Overview of Canadian census divisions.csv
```

### Tier 2: Processed Data (Output from Python, Input to Template)
```
static/data/
├── metrics.json           # Point-level data for scatter/map
├── aggregated_bars.json   # Pre-aggregated for bar chart
└── geometry.json          # GeoJSON
```

---

## Data Schemas

### 1. Metrics Data (`metrics.json`)

**Purpose:** Point-level data for scatter plot and map coloring

**Schema:**
```json
[
  {
    "id": "1001",                    // Required: Unique identifier
    "name": "Division of No. 1",     // Required: Display name
    "province": "NL",                // Optional: For filtering
    "province_name": "Newfoundland", // Optional: Display name

    // Metric values (flexible schema)
    "metric_value": 3,               // The actual metric (categorical or continuous)
    "metric_label": "High",          // Optional: Category label

    // Scatter plot axes (flexible)
    "x_value": 12500,                // X-axis value
    "y_value": 0.75,                 // Y-axis value

    // Additional context for tooltips
    "population": 12500,
    "labour_force": 6200,
    // ... any other fields for display
  }
]
```

**Key Points:**
- ✅ Generic field names (`metric_value`, `x_value`, `y_value`)
- ✅ Python decides what goes in these fields
- ✅ Template just renders them
- ✅ Config maps generic fields to display labels

---

### 2. Aggregated Data (`aggregated_bars.json`)

**Purpose:** Pre-calculated aggregations for bar charts

**Schema:**
```json
[
  {
    "group": "Ontario",              // Required: Bar label (province, sector, etc.)
    "sort_value": 0.85,              // Optional: For sorting

    // Option A: Simple bars
    "value": 125000,

    // Option B: Stacked bars
    "segments": [
      {
        "category": "High",
        "category_id": 3,
        "value": 0.45,               // Share (0-1)
        "absolute_value": 56250,     // Optional: For tooltips
        "item_ids": ["1001", "1002"] // IDs that make up this segment (for highlighting)
      },
      {
        "category": "Medium",
        "category_id": 2,
        "value": 0.30,
        "absolute_value": 37500,
        "item_ids": ["1003", "1004", "1005"]
      },
      {
        "category": "Low",
        "category_id": 1,
        "value": 0.25,
        "absolute_value": 31250,
        "item_ids": ["1006"]
      }
    ]
  }
]
```

**Key Points:**
- ✅ Python does ALL aggregation
- ✅ Template just renders the segments
- ✅ `item_ids` enables linked highlighting without searching
- ✅ Clear separation: calculation vs visualization

---

### 3. GeoJSON (`geometry.json`)

**Purpose:** Map boundaries

**Schema:**
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "id": "1001",        // Must match metrics.json id
        "name": "Division of No. 1"
      },
      "geometry": { ... }
    }
  ]
}
```

**Key Points:**
- ✅ Minimal properties (just ID and name)
- ✅ Metrics joined via ID
- ✅ No duplication of data

---

## Python Script Responsibilities

### `scripts/prepare_data.py`

```python
"""
Prepares all data for the template.
Input: Raw CSV files
Output: JSON files matching template schema
"""

def prepare_metrics_data():
    """
    Transform raw metrics into template-friendly format.

    Tasks:
    - Standardize column names
    - Calculate derived values
    - Filter/clean data
    - Export as metrics.json
    """
    pass

def prepare_aggregated_bars():
    """
    Pre-aggregate data for bar charts.

    Tasks:
    - Group by specified dimension (province, sector, etc.)
    - Calculate shares/percentages
    - Build segment structure
    - Track item IDs for each segment
    - Export as aggregated_bars.json
    """
    pass

def prepare_geometry():
    """
    Prepare GeoJSON with minimal properties.

    Tasks:
    - Load GeoJSON
    - Filter to only needed properties
    - Ensure ID field matches metrics
    - Export as geometry.json
    """
    pass
```

---

## Template Configuration

### `mapConfig.js` (Simplified)

```javascript
export const mapConfig = {
  project: {
    title: "Community Transition Pathways",
  },

  // Data field mappings (generic → project-specific labels)
  fields: {
    id: "id",
    name: "name",
    province: "province"
  },

  // Metric configuration (describes the data, doesn't transform it)
  metric: {
    column: "metric_value",        // Which field to color by
    label: "Susceptibility",       // Display name
    type: "categorical",           // How to color it

    categories: {
      1: { label: "Low", color: "#fee5d9" },
      2: { label: "Medium", color: "#fcae91" },
      3: { label: "High", color: "#fb6a4a" }
    }
  },

  // Chart configurations
  charts: {
    scatter: {
      x: {
        field: "x_value",
        label: "Labour Force",
        scale: "log"
      },
      y: {
        field: "y_value",
        label: "Susceptibility Score"
      }
    },

    bar: {
      dataSource: "aggregated_bars",  // Use pre-aggregated data
      groupBy: "group",               // Bar label
      valueField: "segments",         // Stacked segments

      segmentConfig: {
        labelField: "category",
        valueField: "value",
        colorField: "category_id"
      }
    }
  }
};
```

---

## Chart Component Simplification

### BarChart.svelte (NEW - Much Simpler)

```svelte
<script>
  import { onMount, onDestroy } from 'svelte';
  import * as echarts from 'echarts';

  // No more complex aggregation!
  // Just load pre-aggregated data

  let aggregatedData = []; // Loaded from aggregated_bars.json

  function renderChart(data, config) {
    // Data is already in the right format!
    const series = config.segmentConfig.categories.map(cat => ({
      name: cat.label,
      type: 'bar',
      stack: 'total',
      data: data.map(d => {
        const segment = d.segments.find(s => s.category_id === cat.id);
        return {
          value: segment?.value || 0,
          itemIds: segment?.item_ids || []  // For highlighting
        };
      })
    }));

    myChart.setOption({
      yAxis: { type: 'category', data: data.map(d => d.group) },
      xAxis: { type: 'value' },
      series: series
    });
  }
</script>
```

**Before:** 424 lines (with aggregation)
**After:** ~150 lines (just rendering)

---

## Benefits of This Approach

### For Template Maintainers
- ✅ **65% simpler** - No business logic in components
- ✅ **Reusable** - Works for any dataset with this schema
- ✅ **Testable** - Python scripts have clear inputs/outputs
- ✅ **Debuggable** - Data issues caught in Python, not runtime

### For Template Users
- ✅ **Clear contract** - "Give me these JSON files, I'll render them"
- ✅ **Flexible** - Use pandas, SQL, R, whatever for data prep
- ✅ **Powerful** - Python for complex aggregations, not JavaScript
- ✅ **Fast iteration** - Change data schema, re-run script, refresh page

### For Projects
- ✅ **Scalable** - Complex calculations in Python (optimized)
- ✅ **Reproducible** - Data pipeline documented in scripts
- ✅ **Version controlled** - Scripts track how data is prepared
- ✅ **Portable** - Same data prep logic across multiple viz tools

---

## Migration Path

### Phase 1: Define Schema (Now)
1. Finalize data schemas above
2. Document in `src/lib/DATA_SCHEMA.md`
3. Create example Python scripts

### Phase 2: Create Python Scripts
1. `scripts/prepare_metrics.py` - Transform raw → metrics.json
2. `scripts/prepare_aggregated_bars.py` - Calculate aggregations
3. `scripts/prepare_geometry.py` - Prepare GeoJSON
4. `scripts/build_all.py` - Run all prep scripts

### Phase 3: Simplify Template
1. Remove aggregation logic from BarChart.svelte
2. Update components to use generic field names
3. Load pre-aggregated data instead of raw data
4. Test with new data files

### Phase 4: Update Config
1. Simplify mapConfig.js (no more hardcoded mappings)
2. Generic field mappings
3. Clear documentation of what config controls

---

## Example: CTP Project Migration

### Before (Current)
```
data/raw/CTP-EN_CommunitySusceptibilityScores.csv
  ↓ (loaded directly into template)
BarChart.svelte aggregates on-the-fly
  → Hardcoded 'IS', 'MS', 'FS' mappings
  → 118 lines of aggregation code
```

### After (Proposed)
```
data/raw/CTP-EN_CommunitySusceptibilityScores.csv
  ↓ scripts/prepare_ctp_data.py
static/data/metrics.json (point data)
static/data/aggregated_bars.json (pre-aggregated)
  ↓ (loaded into template)
BarChart.svelte renders segments
  → Generic 'segments' array
  → ~30 lines of rendering code
```

---

## Decision Points

1. **Do we want both simple and stacked bar schemas?**
   - Option A: One schema with optional `segments` field
   - Option B: Separate schemas for simple vs stacked

2. **How flexible should field names be?**
   - Option A: Strict schema (must be `metric_value`, `x_value`, etc.)
   - Option B: Config maps arbitrary field names

3. **Where does data validation happen?**
   - Option A: Python scripts validate before export
   - Option B: Template validates on load (with helpful errors)

4. **Support for multiple metrics?**
   - Option A: One metric per deployment (current)
   - Option B: Multiple metrics in one file, switched client-side

---

## Next Steps

If we adopt this approach:

1. **Review and refine schemas** (is this structure right?)
2. **Create example Python script** (prepare_ctp_data.py)
3. **Simplify one chart** (BarChart without aggregation)
4. **Document the contract** (DATA_SCHEMA.md in template)
5. **Update deployment guide** (how to prepare data)

**This is the real value of ECharts** - not just simpler rendering, but forcing us to think about proper data architecture!
