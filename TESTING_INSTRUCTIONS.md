# ECharts Migration Testing Instructions

**Branch:** `echarts-migration-15780471750732895590`
**Time Required:** ~15-20 minutes

---

## Pre-Flight Check

You should already be on the echarts branch. Verify:

```bash
git branch --show-current
```

Expected output: `echarts-migration-15780471750732895590`

If not:
```bash
git checkout echarts-migration-15780471750732895590
```

---

## Step 1: Install Dependencies & Start Dev Server

```bash
npm install
npm run dev
```

**Expected:**
- No install errors
- Dev server starts on http://localhost:5173
- No build errors in console

**If errors:** Note them and stop here.

---

## Step 2: Test Main Page (Hybrid: MapLibre + ECharts Charts)

**URL:** http://localhost:5173/

### 2.1 Initial Render ✓

**Check:**
- [ ] Map renders (MapLibre, same as before)
- [ ] Scatter plot renders (bottom section)
- [ ] Bar chart renders (bottom section or sidebar)
- [ ] All charts show data
- [ ] No errors in browser console (F12)

**Screenshot location:** Top right shows which layout you're in

---

### 2.2 Scatter Plot Interactions ✓

**Test: Hover scatter point**
1. Hover mouse over any point in scatter plot
2. **Expected:**
   - [ ] Point enlarges/highlights
   - [ ] Tooltip appears showing region name + values
   - [ ] Corresponding region highlights on MAP
   - [ ] MapLibre feature turns highlighted color

**Test: Click scatter point**
1. Click a point in scatter plot
2. **Expected:**
   - [ ] Point stays selected (gold/yellow color)
   - [ ] Map region stays selected
   - [ ] DetailPanel updates with region info
   - [ ] Click again deselects

**Test: Map hover → Scatter**
1. Hover over a region on the map
2. **Expected:**
   - [ ] Corresponding point in scatter plot highlights
   - [ ] Point enlarges/changes color

---

### 2.3 Bar Chart Interactions ✓

**Test: Hover bar segment**
1. Hover over a colored segment in the bar chart
2. **Expected:**
   - [ ] Tooltip shows province + percentage
   - [ ] Map regions highlight (all census divisions in that province with that susceptibility level)
   - [ ] Multiple regions may highlight (e.g., all Ontario CDs with high susceptibility)

**Test: Map hover → Bar**
1. Hover over a map region
2. **Expected:**
   - [ ] Corresponding bar highlights
   - [ ] The province bar for that region emphasizes

---

### 2.4 Metric Switching ✓

**Test: Change metric**
1. Click on a different metric in the sidebar/controls (e.g., switch from Import to Manufacturing Susceptibility)
2. **Expected:**
   - [ ] Map colors update immediately
   - [ ] Scatter plot Y-axis updates (check axis label)
   - [ ] Bar chart updates (categories change)
   - [ ] No lag or errors
   - [ ] All interactions still work

---

### 2.5 Province Filter ✓

**Test: Filter by province**
1. Use province filter dropdown (if present) or click a province
2. **Expected:**
   - [ ] Map shows only that province's regions
   - [ ] Scatter plot shows only filtered data
   - [ ] Bar chart shows only filtered province(s)

3. Clear filter
4. **Expected:**
   - [ ] All data returns

---

### 2.6 Responsive Behavior ✓

**Test: Resize window**
1. Make browser window narrower
2. Make it wider
3. **Expected:**
   - [ ] Charts resize smoothly
   - [ ] No layout breaks
   - [ ] Axes remain readable
   - [ ] No horizontal scrollbars

---

## Step 3: Test ECharts Full Page (All ECharts)

**URL:** http://localhost:5173/echarts-full

This is a **BONUS** feature the agent created - an alternative using ECharts for the map too.

### 3.1 Initial Render ✓

**Check:**
- [ ] ECharts geo map renders (NOT MapLibre - will look different)
- [ ] Map shows all census divisions
- [ ] Colors match the selected metric
- [ ] Scatter plot renders
- [ ] Bar chart renders
- [ ] No console errors

**Note:** The map will look more "simplified" - it's vector shapes, not tiles.

---

### 3.2 Map Interactions ✓

**Test: Hover map region**
1. Hover over a census division on the ECharts map
2. **Expected:**
   - [ ] Region highlights
   - [ ] Tooltip shows region name + metric value
   - [ ] Scatter point highlights
   - [ ] Bar chart highlights

**Test: Click map region**
1. Click a region
2. **Expected:**
   - [ ] Region stays selected
   - [ ] Visual change (color/emphasis)
   - [ ] DetailPanel updates

**Test: Pan/Zoom map**
1. Try to drag the map (pan)
2. Try to zoom (scroll wheel)
3. **Expected:**
   - [ ] Map pans/zooms (check if this works - might not be enabled)
   - OR: Map doesn't respond (ECharts geo has limited interactivity by default)

**Note:** If pan/zoom doesn't work, that's EXPECTED - ECharts geo is simpler than MapLibre.

---

### 3.3 Chart → Map Interactions ✓

**Test: Hover scatter point**
1. Hover a point in scatter plot
2. **Expected:**
   - [ ] Map region highlights

**Test: Hover bar segment**
1. Hover a bar segment
2. **Expected:**
   - [ ] Map regions highlight

---

### 3.4 Performance Check ✓

**Subjective assessment:**
- [ ] Does the ECharts map feel slower than MapLibre?
- [ ] Is initial load time acceptable?
- [ ] Are interactions laggy?

**Rate:**
- MapLibre map performance: ____/10
- ECharts map performance: ____/10

---

## Step 4: Edge Cases & Error Testing

### 4.1 Empty State ✓

**Test: Search for non-existent region**
1. If there's a search box, search for "ZZZZ"
2. **Expected:**
   - [ ] Charts handle empty data gracefully
   - [ ] No JavaScript errors
   - [ ] Shows "No data" message OR empty charts

---

### 4.2 Console Errors ✓

**Open browser console (F12 → Console tab)**

Go through all the interactions above again, watching for:
- [ ] No errors (red text)
- [ ] Warnings are acceptable (yellow)
- [ ] No "undefined" or "null" errors

**If you see errors:** Copy the full error message.

---

### 4.3 Network Tab ✓

**Open Network tab (F12 → Network)**

1. Refresh the page
2. **Check:**
   - [ ] `echarts` library loads (should see echarts.js in list)
   - [ ] Size of echarts bundle: __________ KB
   - [ ] Total page size: __________ KB

**Compare to master branch** (optional):
```bash
git checkout master
npm run dev
```
Check bundle size difference.

---

## Step 5: Build Test (Production)

```bash
npm run build
```

**Check:**
- [ ] Build completes successfully
- [ ] No TypeScript errors
- [ ] No build warnings (or note them)

```bash
npm run preview
```

**Open:** http://localhost:4173/ctp-susceptibility-map

**Test:**
- [ ] Main page works in production build
- [ ] Charts render
- [ ] Interactions work
- [ ] Navigate to `/echarts-full` - works in production?

**Check bundle size:**
Look at terminal output from `npm run build`:
- Look for `build/assets/*.js` file sizes
- Note the total build size: __________ KB

---

## Results Summary

Fill this out after testing:

### ✅ Working Features

List everything that worked correctly:
-
-
-

### ⚠️ Issues Found

List any issues, bugs, or weird behavior:
-
-
-

### ❌ Broken Features

List anything that doesn't work:
-
-

### 🤔 Observations

General thoughts:
- **Code reduction:** Worth it?
- **Performance:** Better/worse/same?
- **Developer experience:** Easier to understand?
- **ECharts map:** Usable alternative to MapLibre?

---

## Decision Checklist

After testing, answer these:

1. **Are all original D3 features working in ECharts?**
   - [ ] Yes, feature parity achieved
   - [ ] No, missing: _______________

2. **Are there any regressions (things that got worse)?**
   - [ ] No regressions
   - [ ] Yes, regressions: _______________

3. **Is the code easier to understand?**
   - [ ] Yes, ScatterPlot is much simpler
   - [ ] BarChart is about the same complexity
   - [ ] No, harder to understand

4. **Is performance acceptable?**
   - [ ] Same or better than D3
   - [ ] Slightly slower but acceptable
   - [ ] Noticeably slower

5. **Would you use this in production?**
   - [ ] Yes, merge it
   - [ ] Yes, with fixes (list fixes needed)
   - [ ] No, stick with D3

---

## Quick Command Reference

```bash
# Switch to echarts branch
git checkout echarts-migration-15780471750732895590

# Install and run
npm install
npm run dev

# Test production build
npm run build
npm run preview

# Switch back to master
git checkout master

# Compare files
git diff master..echarts-migration-15780471750732895590 src/lib/components/ScatterPlot.svelte
```

---

## What to Report Back

After testing, tell me:

1. **Overall grade:** A/B/C/D/F
2. **Biggest win:** What improved the most?
3. **Biggest concern:** What's the main issue?
4. **Recommendation:** Merge? Fix first? Abandon?
5. **Specific bugs/errors:** Copy any console errors

Then we'll dig into what was hard to simplify!
