"""
Prepare Pre-Aggregated Bar Chart Data

This script transforms raw CTP susceptibility data into pre-aggregated format
that the template can render directly without client-side aggregation.

Input:  data/raw/CTP-EN_CommunitySusceptibilityScores.csv
Output: static/data/aggregated_bars.json

Schema: See src/lib/DATA_SCHEMA.md
"""

import pandas as pd
import json
from pathlib import Path

# Province name mapping (CSV uses abbreviations)
PROVINCE_NAMES = {
    'N.L.': 'Newfoundland and Labrador',
    'P.E.I.': 'Prince Edward Island',
    'N.S.': 'Nova Scotia',
    'N.B.': 'New Brunswick',
    'Que.': 'Quebec',
    'Ont.': 'Ontario',
    'Man.': 'Manitoba',
    'Sask.': 'Saskatchewan',
    'Alta.': 'Alberta',
    'B.C.': 'British Columbia',
    'Y.T.': 'Yukon',
    'N.W.T.': 'Northwest Territories',
    'Nvt.': 'Nunavut'
}

# Category labels (High/Medium/Low susceptibility)
CATEGORY_LABELS = {
    5: 'Highest',
    4: 'High',
    3: 'Medium',
    2: 'Low',
    1: 'Lowest',
    0: 'No susceptibility'
}

# Colors matching mapConfig.js
CATEGORY_COLORS = {
    5: '#b30000',
    4: '#e34a33',
    3: '#fc8d59',
    2: '#fdcc8a',
    1: '#fef0d9',
    0: '#E0E0E0'
}


def load_raw_data():
    """Load raw CTP susceptibility data"""
    csv_path = Path('data/raw/CTP-EN_CommunitySusceptibilityScores.csv')

    if not csv_path.exists():
        raise FileNotFoundError(f"Raw data not found: {csv_path}")

    df = pd.read_csv(csv_path)
    print(f"[OK] Loaded {len(df)} census divisions from {csv_path}")
    return df


def aggregate_by_province(df, score_column):
    """
    Aggregate susceptibility data by province and category.

    Args:
        df: Raw dataframe
        score_column: Column name for the score (e.g., 'IS', 'MS', 'FS')

    Returns:
        List of aggregated bar data matching template schema
    """
    # Standardize column names
    df = df.rename(columns={
        'CD UID': 'GeoUID',
        'CD name': 'CD_Name',
        'Province or Territory': 'Province',
        'Labour force (2021) ': 'Labour_Force',  # Note trailing space!
        'Top Score': 'Top_Score',
        'IS score': 'IS_score',
        'MS score': 'MS_score',
        'FS score': 'FS_score'
    })

    # Add province names
    df['Province_Name'] = df['Province'].astype(str).map(PROVINCE_NAMES)

    # Group by province
    grouped = df.groupby('Province_Name')

    result = []

    for province_name, province_df in grouped:
        # Calculate total labour force for this province
        total_labour_force = province_df['Labour_Force'].sum()

        # Skip if no labour force data
        if pd.isna(total_labour_force) or total_labour_force == 0:
            continue

        # Build segments for each susceptibility category
        segments = []
        total_share = 0

        # Process categories in reverse order (5, 4, 3, 2, 1, 0) for stacking
        for category in [5, 4, 3, 2, 1, 0]:
            # Filter to census divisions with this exact score
            category_rows = province_df[province_df[score_column] == category]

            # Sum labour force for this category
            category_labour_force = category_rows['Labour_Force'].sum()

            # Skip if no data for this category
            if pd.isna(category_labour_force) or category_labour_force == 0:
                continue

            # Calculate share (0-1 scale)
            share = category_labour_force / total_labour_force

            # Get IDs for linked highlighting
            item_ids = category_rows['GeoUID'].astype(str).tolist()

            segments.append({
                'category': CATEGORY_LABELS[category],
                'category_id': category,
                'value': round(share, 4),  # Percentage as decimal
                'absolute_value': int(category_labour_force),
                'count': len(category_rows),
                'item_ids': item_ids
            })

            total_share += share

        # Calculate weighted average for sorting
        # Higher categories weighted more heavily
        sort_value = sum(seg['value'] * seg['category_id'] for seg in segments)

        result.append({
            'group': province_name,
            'sort_value': round(sort_value, 4),
            'total_share': round(total_share, 4),
            'total_labour_force': int(total_labour_force),
            'segments': segments
        })

    # Sort by sort_value (descending - highest susceptibility first)
    result.sort(key=lambda x: x['sort_value'], reverse=True)

    return result


def aggregate_all_metrics(df):
    """
    Create aggregated data for all susceptibility metrics.

    Returns dict with keys: 'import', 'manufacturing', 'fossil_fuel', 'top'
    """
    return {
        'import': aggregate_by_province(df, 'IS'),
        'manufacturing': aggregate_by_province(df, 'MS'),
        'fossil_fuel': aggregate_by_province(df, 'FS'),
        'top': aggregate_by_province(df, 'Top_Score')
    }


def save_aggregated_data(data, metric_name):
    """Save aggregated data to JSON"""
    output_dir = Path('static/data')
    output_dir.mkdir(parents=True, exist_ok=True)

    # Save metric-specific file
    output_path = output_dir / f'aggregated_bars_{metric_name}.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    print(f"[OK] Saved {output_path} ({len(data)} provinces)")


def validate_output(data):
    """Validate aggregated data matches schema"""
    for item in data:
        assert 'group' in item, "Missing 'group' field"
        assert 'segments' in item, "Missing 'segments' field"

        for segment in item['segments']:
            assert 'category' in segment, "Missing segment 'category'"
            assert 'category_id' in segment, "Missing segment 'category_id'"
            assert 'value' in segment, "Missing segment 'value'"
            assert 'item_ids' in segment, "Missing segment 'item_ids'"
            assert isinstance(segment['item_ids'], list), "'item_ids' must be list"

    print(f"[OK] Validation passed ({len(data)} groups)")


def main():
    """Main execution"""
    print("\n" + "="*60)
    print("  Preparing Aggregated Bar Chart Data")
    print("="*60 + "\n")

    # Load data
    df = load_raw_data()

    # Aggregate for all metrics
    print("\nAggregating by province...")
    all_data = aggregate_all_metrics(df)

    # Save each metric
    print("\nSaving aggregated data...")
    for metric_name, data in all_data.items():
        validate_output(data)
        save_aggregated_data(data, metric_name)

    # Also save a default (import susceptibility) for backward compatibility
    default_data = all_data['import']
    default_path = Path('static/data/aggregated_bars.json')
    with open(default_path, 'w', encoding='utf-8') as f:
        json.dump(default_data, f, indent=2, ensure_ascii=False)
    print(f"[OK] Saved {default_path} (default)")

    print("\n" + "="*60)
    print("  [SUCCESS] Aggregation Complete!")
    print("="*60)
    print("\nGenerated files:")
    print("  - static/data/aggregated_bars_import.json")
    print("  - static/data/aggregated_bars_manufacturing.json")
    print("  - static/data/aggregated_bars_fossil_fuel.json")
    print("  - static/data/aggregated_bars_top.json")
    print("  - static/data/aggregated_bars.json (default)")
    print("\nNext step: Update BarChart.svelte to load and render this data")
    print("")


if __name__ == '__main__':
    main()
