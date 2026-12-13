import pandas as pd
import os

# Path to your budget CSV
# Change this line:
BUDGET_CSV_PATH = os.path.join(os.path.dirname(__file__), "../../data/uttarakhand_travel_budget_dataset.csv")

def load_budget_data():
    """Loads the budget dataset."""
    if not os.path.exists(BUDGET_CSV_PATH):
        raise FileNotFoundError(f"Budget CSV not found at {BUDGET_CSV_PATH}")
    return pd.read_csv(BUDGET_CSV_PATH)

def calculate_trip_budget(destination, travel_style, season, duration_days, group_size=1):
    """
    Calculates the total budget based on the exact formula found in the dataset:
    Total = (Acc_per_day + Food_per_day) * Duration + Transport_Total + Activity_Total
    """
    data = load_budget_data()
    
    # Normalize inputs to match dataset (Title Case)
    dest = destination.strip().title()
    style = travel_style.strip().title()
    season = season.strip().title()
    
    # 1. Try EXACT match (Dest + Style + Season)
    subset = data[
        (data['destination_name'] == dest) & 
        (data['travel_style'] == style) & 
        (data['season'] == season)
    ]
    
    # 2. FALLBACK: If no exact season match, use all-season data for that Dest + Style
    if subset.empty:
        print(f"⚠️ No exact match for {season} in {dest}. Using fallback.")
        subset = data[
            (data['destination_name'] == dest) & 
            (data['travel_style'] == style)
        ]
        
    if subset.empty:
        return {"error": f"No budget data found for {dest} with {style} style."}
    
    # Get the first matching row
    row = subset.iloc[0]
    
    # 3. Extract costs using EXACT column names from your dataset
    acc_per_day = row['accommodation_cost_per_day']
    food_per_day = row['food_cost_per_day']
    transport_total = row['transport_cost_total']
    activity_total = row['activity_cost_total']
    
    # 4. Apply the DISCOVERED FORMULA
    daily_cost = acc_per_day + food_per_day
    total_accommodation_food = daily_cost * duration_days
    
    total_budget = total_accommodation_food + transport_total + activity_total
    
    # 5. Return clean JSON response (converted to standard Python types)
    return {
        "status": "success",
        "destination": dest,
        "travel_style": style,
        "season": season,
        "duration_days": int(duration_days),
        "group_size": int(group_size),
        "breakdown": {
            "accommodation_and_food": float(total_accommodation_food),
            "transport": float(transport_total),
            "activities": float(activity_total)
        },
        "total_budget_inr": float(total_budget),
        "currency": "INR"
    }