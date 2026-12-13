
from pathlib import Path
import os

import httpx
import pandas as pd

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# ==================================================
# 1. PROJECT PATHS AND ENVIRONMENT VARIABLES
# ==================================================

PROJECT_ROOT = Path(__file__).resolve().parent.parent

ENV_PATH = PROJECT_ROOT / ".env"

load_dotenv(dotenv_path=ENV_PATH, override=True)

UNSPLASH_ACCESS_KEY = os.getenv("UNSPLASH_ACCESS_KEY")

print("Environment file exists:", ENV_PATH.exists())
print("Unsplash API key loaded:", bool(UNSPLASH_ACCESS_KEY))


# ==================================================
# 2. IMPORT SCHEMAS
# ==================================================

from backend.schemas import itineraryRequest, BudgetRequest


# ==================================================
# 3. IMPORT LOGIC / ENGINES
# ==================================================

from src.itinerary.itinerary_engine import (
    clean_and_build_database,
    generate_itinerary_api,
    tag_categories_and_regions
)

from src.budget.budget_engine import calculate_trip_budget
from src.sentiment.sentiment_engine import predict_sentiment


# ==================================================
# 4. INITIALIZE FASTAPI
# ==================================================

app = FastAPI(
    title="WanderWise AI Backend",
    description="AI-powered travel planning and recommendation API",
    version="1.0.0"
)


# ==================================================
# 5. CORS CONFIGURATION
# ==================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this to frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================================================
# 6. LOAD ITINERARY DATABASE
# ==================================================

print("Building itinerary database at startup...")

ITINERARY_CSV = PROJECT_ROOT / "data" / "itinerary_plans.csv"

if not ITINERARY_CSV.exists():
    raise FileNotFoundError(
        f"Itinerary dataset not found: {ITINERARY_CSV}"
    )

RAW_DATA = pd.read_csv(ITINERARY_CSV)

for col in ["day_1_plan", "day_2_plan", "day_3_plan"]:

    if col not in RAW_DATA.columns:
        raise ValueError(f"Missing required column: {col}")

    RAW_DATA[col] = RAW_DATA[col].apply(
        lambda x: [
            place.strip()
            for place in x.split(", ")
        ] if pd.notna(x) and x else []
    )

PLACES_DB = clean_and_build_database(RAW_DATA)

PLACES_DB = tag_categories_and_regions(PLACES_DB)

print("Itinerary database ready!")


# ==================================================
# 7. HOME ROUTE
# ==================================================

@app.get("/")
def root():

    return {
        "status": "success",
        "message": "Welcome to WanderWise AI API!",
        "documentation": "/docs"
    }


# ==================================================
# 8. UNSPLASH DESTINATION IMAGE SEARCH
# ==================================================

@app.get("/search-destination-images")
async def search_destination_images(destination: str):

    if not UNSPLASH_ACCESS_KEY:
        raise HTTPException(
            status_code=500,
            detail="Unsplash API key is missing. Check your .env file."
        )

    if not destination.strip():
        raise HTTPException(
            status_code=400,
            detail="Destination cannot be empty."
        )

    url = "https://api.unsplash.com/search/photos"

    headers = {
        "Authorization": f"Client-ID {UNSPLASH_ACCESS_KEY}"
    }

    params = {
        "query": f"{destination} travel landscape",
        "per_page": 6,
        "orientation": "landscape"
    }

    try:

        async with httpx.AsyncClient(timeout=20.0) as client:

            response = await client.get(
                url,
                headers=headers,
                params=params
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=response.status_code,
                detail="Unsplash API request failed."
            )

        data = response.json()

        images = []

        for photo in data.get("results", []):

            images.append({
                "image_url": photo["urls"]["regular"],
                "photographer": photo["user"]["name"],
                "photographer_url": photo["user"]["links"]["html"],
                "photo_url": photo["links"]["html"]
            })

        return {
            "status": "success",
            "destination": destination,
            "total_images": len(images),
            "images": images
        }

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="Unsplash request timed out."
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Unable to connect to Unsplash."
        )


# ==================================================
# 9. ITINERARY GENERATION
# ==================================================

@app.post("/generate-itinerary")
def get_itinerary(req: itineraryRequest):

    try:

        return generate_itinerary_api(
            req.model_dump(),
            PLACES_DB
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Itinerary generation failed: {str(e)}"
        )


# ==================================================
# 10. TRAVEL BUDGET ESTIMATION
# ==================================================

@app.post("/estimate-budget")
def get_budget(req: BudgetRequest):

    try:

        return calculate_trip_budget(
            req.destination,
            req.travel_style,
            req.season,
            req.duration_days,
            req.group_size
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=f"Budget calculation failed: {str(e)}"
        )
@app.post("/analyze-sentiment")
def analyze_review(review: str):
    return predict_sentiment(review)
