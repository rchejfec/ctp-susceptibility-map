
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	export interface AppTypes {
		RouteId(): "/" | "/echarts-full" | "/embed" | "/two-column" | "/two-row";
		RouteParams(): {
			
		};
		LayoutParams(): {
			"/": Record<string, never>;
			"/echarts-full": Record<string, never>;
			"/embed": Record<string, never>;
			"/two-column": Record<string, never>;
			"/two-row": Record<string, never>
		};
		Pathname(): "/" | "/echarts-full" | "/echarts-full/" | "/embed" | "/embed/" | "/two-column" | "/two-column/" | "/two-row" | "/two-row/";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): "/.nojekyll" | "/data/aggregated_bars.json" | "/data/aggregated_bars_fossil_fuel.json" | "/data/aggregated_bars_import.json" | "/data/aggregated_bars_manufacturing.json" | "/data/aggregated_bars_top.json" | "/data/cd_metrics.csv" | "/data/cd_metrics.json" | "/data/cd_metrics.TEMPLATE_EXAMPLE.csv" | "/data/cd_supplementary.csv" | "/data/cd_supplementary.json" | "/data/census_divisions.geojson" | string & {};
	}
}