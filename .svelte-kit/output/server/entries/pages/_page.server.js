const prerender = true;
async function load({ fetch }) {
  try {
    const metricsResponse = await fetch("/data/cd_metrics.json");
    const metrics = await metricsResponse.json();
    let supplementary = null;
    try {
      const suppResponse = await fetch("/data/cd_supplementary.json");
      if (suppResponse.ok) {
        supplementary = await suppResponse.json();
      }
    } catch (err) {
      console.log("No supplementary data file found (optional)");
    }
    let aggregatedBars = {};
    try {
      const barImportResponse = await fetch("/data/aggregated_bars_import.json");
      const barManufacturingResponse = await fetch("/data/aggregated_bars_manufacturing.json");
      const barFossilFuelResponse = await fetch("/data/aggregated_bars_fossil_fuel.json");
      const barTopResponse = await fetch("/data/aggregated_bars_top.json");
      if (barImportResponse.ok) {
        aggregatedBars.import_susceptibility = await barImportResponse.json();
      }
      if (barManufacturingResponse.ok) {
        aggregatedBars.manufacturing_susceptibility = await barManufacturingResponse.json();
      }
      if (barFossilFuelResponse.ok) {
        aggregatedBars.fossil_fuel_susceptibility = await barFossilFuelResponse.json();
      }
      if (barTopResponse.ok) {
        aggregatedBars.top_score = await barTopResponse.json();
      }
    } catch (err) {
      console.log("Pre-aggregated bar data not found (will fall back to client-side aggregation)");
    }
    return {
      // GeoJSON will be loaded client-side to avoid SSR bloat
      geoDataUrl: "/data/census_divisions.geojson",
      metrics,
      supplementary,
      aggregatedBars
    };
  } catch (error) {
    console.error("Error loading data:", error);
    return {
      geoDataUrl: "/data/census_divisions.geojson",
      metrics: null,
      supplementary: null,
      aggregatedBars: {},
      error: error.message
    };
  }
}
export {
  load,
  prerender
};
