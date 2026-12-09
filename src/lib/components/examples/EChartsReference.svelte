<!--
╔════════════════════════════════════════════════════════════════════════════════╗
║  ECHARTS REFERENCE IMPLEMENTATION - DO NOT MODIFY                              ║
║                                                                                ║
║  This file demonstrates correct ECharts patterns in Svelte.                   ║
║  Agents and developers should reference this when creating new chart          ║
║  components using ECharts.                                                     ║
║                                                                                ║
║  Key Patterns:                                                                 ║
║  1. Initialization in onMount                                                  ║
║  2. Reactive updates with $: statements                                        ║
║  3. Event handling for interactions                                            ║
║  4. Cleanup in onDestroy                                                       ║
║  5. Store integration                                                          ║
╚════════════════════════════════════════════════════════════════════════════════╝
-->

<script>
	import { onMount, onDestroy } from 'svelte';
	import * as echarts from 'echarts';

	// ============================================================================
	// PATTERN 1: Container Binding
	// ============================================================================
	// Always bind to a div element that ECharts will render into
	let chartContainer;
	let chartInstance;

	// ============================================================================
	// PATTERN 2: Sample Data (Replace with Store Subscriptions in Real Components)
	// ============================================================================
	// In real components, this would be: import { someStore } from '$lib/stores/...'
	let sampleData = [
		{ name: 'Region A', x: 100, y: 50, id: 'A' },
		{ name: 'Region B', x: 200, y: 75, id: 'B' },
		{ name: 'Region C', x: 150, y: 90, id: 'C' },
		{ name: 'Region D', x: 300, y: 60, id: 'D' },
		{ name: 'Region E', x: 250, y: 85, id: 'E' }
	];

	// ============================================================================
	// PATTERN 3: State for Interactions
	// ============================================================================
	// Track selected/highlighted items (would come from stores in real components)
	let selectedId = null;
	let highlightedIds = [];

	// ============================================================================
	// PATTERN 4: Reactive Chart Option
	// ============================================================================
	// ✅ CORRECT: Use reactive statement to rebuild option when data changes
	// The $: makes this recompute whenever dependencies change
	$: chartOption = {
		// Title
		title: {
			text: 'ECharts Reference: Scatter Plot',
			left: 'center'
		},

		// Grid (margins)
		grid: {
			left: 60,
			right: 40,
			top: 60,
			bottom: 60
		},

		// X Axis
		xAxis: {
			type: 'value',
			name: 'X Value',
			nameLocation: 'middle',
			nameGap: 30,
			min: 0
		},

		// Y Axis
		yAxis: {
			type: 'value',
			name: 'Y Value',
			nameLocation: 'middle',
			nameGap: 40,
			min: 0
		},

		// Tooltip
		tooltip: {
			trigger: 'item',
			formatter: function (params) {
				const point = sampleData[params.dataIndex];
				return `<strong>${point.name}</strong><br/>X: ${point.x}<br/>Y: ${point.y}`;
			}
		},

		// Series (the actual data visualization)
		series: [
			{
				type: 'scatter',
				// Map data to [x, y] format ECharts expects
				data: sampleData.map((d) => [d.x, d.y]),
				// Symbol size
				symbolSize: 10,
				// Color
				itemStyle: {
					color: function (params) {
						const point = sampleData[params.dataIndex];
						// Highlight selected/hovered points
						if (point.id === selectedId) return '#FFD700'; // Gold for selected
						if (highlightedIds.includes(point.id)) return '#FF6B6B'; // Red for highlighted
						return '#4A90E2'; // Default blue
					}
				},
				// Enable emphasis (hover) effect
				emphasis: {
					scale: 1.5,
					itemStyle: {
						borderColor: '#333',
						borderWidth: 2
					}
				}
			}
		]
	};

	// ============================================================================
	// PATTERN 5: Initialization
	// ============================================================================
	// ✅ CORRECT: Initialize chart in onMount
	onMount(() => {
		if (!chartContainer) {
			console.error('Chart container not found');
			return;
		}

		// Create ECharts instance
		chartInstance = echarts.init(chartContainer);

		// Set initial option
		chartInstance.setOption(chartOption);

		// ========================================================================
		// PATTERN 6: Event Handlers
		// ========================================================================

		// Click event
		chartInstance.on('click', function (params) {
			const point = sampleData[params.dataIndex];
			console.log('Clicked:', point.name);

			// Toggle selection
			if (selectedId === point.id) {
				selectedId = null; // Deselect
			} else {
				selectedId = point.id; // Select
			}

			// Trigger re-render (Svelte reactivity will update chartOption)
			selectedId = selectedId; // This triggers reactivity
		});

		// Hover event
		chartInstance.on('mouseover', function (params) {
			const point = sampleData[params.dataIndex];
			console.log('Hovered:', point.name);
			highlightedIds = [point.id];
		});

		// Mouse out event
		chartInstance.on('mouseout', function () {
			highlightedIds = [];
		});

		// ========================================================================
		// PATTERN 7: Resize Handling
		// ========================================================================
		// Make chart responsive to window resize
		const resizeObserver = new ResizeObserver(() => {
			chartInstance?.resize();
		});
		resizeObserver.observe(chartContainer);

		// Return cleanup function
		return () => {
			resizeObserver.disconnect();
		};
	});

	// ============================================================================
	// PATTERN 8: Reactive Updates
	// ============================================================================
	// ✅ CORRECT: Update chart when data changes
	// This runs whenever chartOption changes (due to data/state changes)
	$: if (chartInstance && chartOption) {
		chartInstance.setOption(chartOption, {
			// notMerge: false means merge with existing option (default)
			// replaceMerge: specify which components to replace instead of merge
			notMerge: false
		});
	}

	// ============================================================================
	// PATTERN 9: Cleanup
	// ============================================================================
	// ✅ CORRECT: Dispose chart instance on component destroy
	onDestroy(() => {
		if (chartInstance) {
			chartInstance.dispose();
			chartInstance = null;
		}
	});

	// ============================================================================
	// PATTERN 10: Manual Highlight (from External Source)
	// ============================================================================
	// Example: If map hovers over a region, highlight that point in chart
	// In real components, this would react to store changes
	$: if (chartInstance && highlightedIds.length > 0) {
		const dataIndex = sampleData.findIndex((d) => highlightedIds.includes(d.id));
		if (dataIndex >= 0) {
			chartInstance.dispatchAction({
				type: 'highlight',
				seriesIndex: 0,
				dataIndex: dataIndex
			});
		}
	}

	// Clear highlight
	$: if (chartInstance && highlightedIds.length === 0) {
		chartInstance.dispatchAction({
			type: 'downplay',
			seriesIndex: 0
		});
	}
</script>

<!--
  ============================================================================
  TEMPLATE
  ============================================================================
  Keep template minimal - just a container div
-->
<div class="reference-chart">
	<div bind:this={chartContainer} class="chart-container"></div>

	<!-- Debug info -->
	<div class="debug-info">
		<p><strong>Selected:</strong> {selectedId || 'None'}</p>
		<p><strong>Highlighted:</strong> {highlightedIds.join(', ') || 'None'}</p>
		<p><small>Click points to select, hover to highlight</small></p>
	</div>
</div>

<!--
  ============================================================================
  STYLES
  ============================================================================
-->
<style>
	.reference-chart {
		width: 100%;
		padding: 20px;
		background: #f9f9f9;
		border-radius: 8px;
	}

	.chart-container {
		width: 100%;
		height: 400px;
		background: white;
		border-radius: 4px;
	}

	.debug-info {
		margin-top: 16px;
		padding: 12px;
		background: white;
		border-radius: 4px;
		font-family: monospace;
		font-size: 12px;
	}

	.debug-info p {
		margin: 4px 0;
	}
</style>
