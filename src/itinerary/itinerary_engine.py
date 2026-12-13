import pandas as pd
import numpy as np
import math
from collections import Counter

# ==========================================
# 1. DATA CLEANING & DATABASE BUILDING
# ==========================================
def clean_and_build_database(raw_data):
    """Takes raw dataframe, cleans day plans, and returns places_df."""
    day_columns = ['day_1_plan', 'day_2_plan', 'day_3_plan']
    # (Assuming raw_data is already cleaned for this snippet, 
    # in reality, we will pass the pre-cleaned CSV data here)
    
    all_places = []
    for col in day_columns:
        if col in raw_data.columns:
            for places_list in raw_data[col]:
                if isinstance(places_list, list):
                    all_places.extend(places_list)
                    
    place_counts = Counter(all_places)
    places_df = pd.DataFrame({
        'place_name': list(place_counts.keys()),
        'frequency': list(place_counts.values())
    }).sort_values('frequency', ascending=False).reset_index(drop=True)
    
    places_df.insert(0, 'place_id', ['PLC-' + str(i+1).zfill(4) for i in range(len(places_df))])
    return places_df

# ==========================================
# 2. CATEGORY & REGION TAGGING
# ==========================================
def tag_categories_and_regions(places_df):
    """Adds category and region columns to the places dataframe."""
    # Category Rules
    CATEGORY_RULES = [
        ('Heritage',  ['temple', 'mandir', 'fort', 'heritage', 'museum', 'church', 'gurudwara']),
        ('Adventure', ['trek', 'summit', 'trail', 'ridge', 'cave', 'rafting', 'glacier', 'cliff']),
        ('Nature',    ['lake', 'forest', 'park', 'falls', 'valley', 'river', 'point', 'viewpoint']),
    ]
    
    def assign_category(name):
        n = str(name).lower()
        for category, keywords in CATEGORY_RULES:
            if any(k in n for k in keywords): return category
        return 'Other'
        
    places_df['category'] = places_df['place_name'].apply(assign_category)
    
    # Region Rules (Vectorized)
    name = places_df["place_name"].str.lower()
    places_df["region"] = "Other"
    places_df.loc[name.str.contains("auli|joshimath|gorson", na=False), "region"] = "Auli"
    places_df.loc[name.str.contains("mussoorie|landour|gun hill", na=False), "region"] = "Mussoorie"
    places_df.loc[name.str.contains("nainital|bhimtal|mukteshwar", na=False), "region"] = "Nainital"
    places_df.loc[name.str.contains("rishikesh|haridwar", na=False), "region"] = "Rishikesh"
    
    # Mock Coordinates
    REGION_COORDS = {
        "Nainital": (29.3919, 79.4542), "Mussoorie": (30.4598, 78.0643),
        "Auli": (30.5276, 79.2413), "Rishikesh": (30.0869, 78.2676), "Other": (30.0646, 79.0158)
    }
    np.random.seed(42)
    base = np.array([REGION_COORDS.get(r, REGION_COORDS["Other"]) for r in places_df["region"]])
    places_df["latitude"] = base[:, 0] + np.random.normal(0, 0.03, len(places_df))
    places_df["longitude"] = base[:, 1] + np.random.normal(0, 0.03, len(places_df))
    
    return places_df

# ==========================================
# 3. SCORING & ITINERARY GENERATION
# ==========================================
def haversine_distance(lat1, lon1, lat2, lon2):
    R = 6371
    lat1_rad, lat2_rad = math.radians(lat1), math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    a = math.sin(delta_lat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))

def generate_itinerary_api(user_request, places_df):
    """Main API function to generate the itinerary."""
    theme = user_request.get('primary_theme', 'Nature')
    duration = user_request.get('trip_duration_days', 3)
    max_places = user_request.get('max_places_per_day', 3)
    
    # Scoring Matrix
    SCORING_MATRIX = {
        'Adventure': {'Adventure': 10, 'Nature': 5, 'Heritage': 2, 'Other': 1},
        'Nature':    {'Nature': 10, 'Adventure': 6, 'Heritage': 3, 'Other': 1},
        'Heritage':  {'Heritage': 10, 'Nature': 4, 'Adventure': 2, 'Other': 1},
    }
    
    # Calculate Scores
    def calculate_score(row):
        base = SCORING_MATRIX.get(theme, {}).get(row['category'], 1)
        return base + (row['frequency'] / 10.0)
        
    df_scored = places_df.copy()
    df_scored['pref_score'] = df_scored.apply(calculate_score, axis=1)
    df_scored = df_scored.sort_values('pref_score', ascending=False)
    
    # Build Itinerary
    raw_itinerary = {}
    remaining_df = df_scored.copy()
    
    for day in range(1, duration + 1):
        if remaining_df.empty: break
        best_region = remaining_df.groupby('region')['pref_score'].max().idxmax()
        day_places = remaining_df[remaining_df['region'] == best_region].head(max_places)
        raw_itinerary[f'Day {day}'] = day_places[['place_name', 'category', 'pref_score', 'region', 'latitude', 'longitude']].to_dict('records')
        remaining_df = remaining_df[~remaining_df['place_name'].isin(day_places['place_name'])]
        
    # Add Feasibility (Time check)
    final_response = {}
    for day, places_list in raw_itinerary.items():
        total_time = 0
        for i in range(len(places_list) - 1):
            p1 = places_list[i]
            p2 = places_list[i+1]
            dist = haversine_distance(p1['latitude'], p1['longitude'], p2['latitude'], p2['longitude'])
            total_time += (dist / 30) + 1.5  # 30km/h mountain speed + 1.5hr visit
            
        final_response[day] = {
            "places": places_list,
            "total_hours": round(total_time, 1),
            "is_feasible": total_time <= 10
        }
        
    return {"status": "success", "itinerary": final_response}