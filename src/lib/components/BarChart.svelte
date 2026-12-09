<script>
	import { onMount, onDestroy } from 'svelte';
	import * as echarts from 'echarts';
	import {
		currentMetricConfig,
		highlightRegions,
		clearHighlights,
		selectedRegion,
		highlightedRegions
	} from '$lib/stores/mapStore.js';
	import { mapConfig } from '$lib/mapConfig.js';
	import { page } from '$app/stores';

	/**
	 * Bar Chart Component (Apache ECharts version)
	 *
	 * Renders pre-aggregated bar chart data
	 * Aggregation is done in Python scripts, not client-side
	 * Supports linked highlighting with map
	 */

	const chartConfig = mapConfig.charts?.barChart || {};
	const height = chartConfig.height || 300;

	let chartDiv;
	let myChart;
	let resizeObserver;

	// Current aggregated data for interaction mapping
	let currentAggregatedData = [];

	// Get pre-aggregated data from page data
	$: aggregatedBars = $page.data.aggregatedBars || {};

	// Reactive statements
	$: if (myChart && $currentMetricConfig && aggregatedBars) {
		updateChart($currentMetricConfig);
	}

	$: if (myChart && $highlightedRegions) {
		handleExternalHighlight($highlightedRegions);
	}

	$: if (myChart && $selectedRegion) {
		handleExternalSelection($selectedRegion);
	} else if (myChart && !$selectedRegion) {
		myChart.dispatchAction({
			type: 'downplay',
			seriesIndex: 'all',
			dataIndex: 'all'
		});
	}

	/**
	 * Update chart with pre-aggregated data
	 */
	function updateChart(metricConfig) {
		// Get pre-aggregated data for this metric
		const aggregated = aggregatedBars[metricConfig.id] || [];

		if (!aggregated || aggregated.length === 0) {
			console.warn(`No pre-aggregated data found for metric: ${metricConfig.id}`);
			return;
		}

		currentAggregatedData = aggregated;

		// Extract province names for Y-axis
		const yCategories = aggregated.map((d) => d.group);

		// Build stacked series from segments
		let series = [];

		// Get unique category IDs from the data
		const categoryIds = new Set();
		aggregated.forEach((d) => {
			d.segments.forEach((seg) => categoryIds.add(seg.category_id));
		});

		// Sort categories in descending order (5, 4, 3, ...)
		const sortedCategories = Array.from(categoryIds).sort((a, b) => b - a);

		// Create a series for each category
		sortedCategories.forEach((categoryId) => {
			const seriesData = aggregated.map((d) => {
				// Find the segment for this category
				const segment = d.segments.find((seg) => seg.category_id === categoryId);

				if (segment) {
					return {
						value: segment.value,
						itemIds: segment.item_ids
					};
				} else {
					return {
						value: 0,
						itemIds: []
					};
				}
			});

			// Get category label from first occurrence
			const firstSegment = aggregated
				.flatMap((d) => d.segments)
				.find((seg) => seg.category_id === categoryId);

			series.push({
				name: firstSegment?.category || `Category ${categoryId}`,
				type: 'bar',
				stack: 'total',
				data: seriesData,
				itemStyle: {
					color: chartConfig.colors[categoryId] || '#999'
				},
				emphasis: {
					focus: 'series',
					itemStyle: {
						opacity: 0.8
					}
				}
			});
		});

		const option = {
			tooltip: {
				trigger: 'axis',
				axisPointer: {
					type: 'shadow'
				},
				formatter: (params) => {
					let html = `<strong>${params[0].axisValue}</strong><br/>`;
					params.forEach((p) => {
						if (p.value > 0) {
							const val = p.value * 100;
							html += `${p.marker} ${p.seriesName}: ${val.toFixed(1)}%<br/>`;
						}
					});
					return html;
				}
			},
			grid: {
				left: '3%',
				right: '4%',
				bottom: '3%',
				containLabel: true
			},
			xAxis: {
				type: 'value',
				axisLabel: {
					formatter: (value) => {
						if (chartConfig.xFormat === '.1%') return (value * 100).toFixed(0) + '%';
						return value;
					}
				}
			},
			yAxis: {
				type: 'category',
				data: yCategories
			},
			series: series
		};

		myChart.setOption(option);
	}

	function handleExternalHighlight(highlightedIds) {
		if (!highlightedIds || highlightedIds.length === 0) {
			myChart.dispatchAction({
				type: 'downplay',
				seriesIndex: 'all',
				dataIndex: 'all'
			});
			return;
		}

		// Find indices of provinces that contain highlighted census divisions
		const indicesToHighlight = new Set();

		currentAggregatedData.forEach((province, index) => {
			// Check all segments for matching item IDs
			const hasMatch = province.segments.some((segment) =>
				segment.item_ids.some((id) => highlightedIds.includes(String(id)))
			);
			if (hasMatch) {
				indicesToHighlight.add(index);
			}
		});

		// Highlight matching bars across all series
		const option = myChart.getOption();
		const seriesCount = option.series.length;

		for (let sIndex = 0; sIndex < seriesCount; sIndex++) {
			indicesToHighlight.forEach((dataIndex) => {
				myChart.dispatchAction({
					type: 'highlight',
					seriesIndex: sIndex,
					dataIndex: dataIndex
				});
			});
		}
	}

	function handleExternalSelection(regionId) {
		if (regionId) handleExternalHighlight([regionId]);
	}

	onMount(() => {
		myChart = echarts.init(chartDiv);

		// Handle Resize
		resizeObserver = new ResizeObserver(() => {
			myChart.resize();
		});
		resizeObserver.observe(chartDiv);

		// Event Listeners
		myChart.on('mouseover', (params) => {
			if (!chartConfig.linkedHighlight) return;
			const ids = params.data.itemIds;
			if (ids) {
				highlightRegions(ids);
			}
		});

		myChart.on('mouseout', () => {
			clearHighlights();
		});

		// Initial Render
		if ($currentMetricConfig && aggregatedBars) {
			updateChart($currentMetricConfig);
		}
	});

	onDestroy(() => {
		if (resizeObserver) resizeObserver.disconnect();
		if (myChart) myChart.dispose();
	});
</script>

<div class="bar-chart-container">
	<h3 class="chart-title">{$currentMetricConfig?.label || 'Metric'} {chartConfig.title || ''}</h3>
	<div bind:this={chartDiv} class="chart"></div>
</div>

<style>
	.bar-chart-container {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
	}

	.chart-title {
		margin: 0 0 1rem 0;
		font-size: 1rem;
		font-weight: 600;
		color: #333;
		flex-shrink: 0;
	}

	.chart {
		width: 100%;
		height: 300px;
		min-height: 300px;
	}
</style>
