export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "ctp-susceptibility-map/_app",
	assets: new Set([".nojekyll","data/aggregated_bars.json","data/aggregated_bars_fossil_fuel.json","data/aggregated_bars_import.json","data/aggregated_bars_manufacturing.json","data/aggregated_bars_top.json","data/cd_metrics.csv","data/cd_metrics.json","data/cd_metrics.TEMPLATE_EXAMPLE.csv","data/cd_supplementary.csv","data/cd_supplementary.json","data/census_divisions.geojson"]),
	mimeTypes: {".json":"application/json",".csv":"text/csv",".geojson":"application/geo+json"},
	_: {
		client: {start:"_app/immutable/entry/start.H8Og-4GC.js",app:"_app/immutable/entry/app.C3TDiRlX.js",imports:["_app/immutable/entry/start.H8Og-4GC.js","_app/immutable/chunks/B2cHuGxz.js","_app/immutable/chunks/DV_tBHdv.js","_app/immutable/chunks/CMzyQ4zk.js","_app/immutable/entry/app.C3TDiRlX.js","_app/immutable/chunks/CMzyQ4zk.js","_app/immutable/chunks/B2cHuGxz.js","_app/immutable/chunks/DiUzFTXj.js","_app/immutable/chunks/BNfkSfs5.js","_app/immutable/chunks/fByJQ8BW.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js')),
			__memo(() => import('./nodes/2.js')),
			__memo(() => import('./nodes/3.js')),
			__memo(() => import('./nodes/4.js')),
			__memo(() => import('./nodes/5.js')),
			__memo(() => import('./nodes/6.js')),
			__memo(() => import('./nodes/7.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 3 },
				endpoint: null
			},
			{
				id: "/echarts-full",
				pattern: /^\/echarts-full\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 4 },
				endpoint: null
			},
			{
				id: "/embed",
				pattern: /^\/embed\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,,], leaf: 5 },
				endpoint: null
			},
			{
				id: "/two-column",
				pattern: /^\/two-column\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 6 },
				endpoint: null
			},
			{
				id: "/two-row",
				pattern: /^\/two-row\/?$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 7 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();
