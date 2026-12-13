# WanderWise AI — HTML/CSS/JavaScript frontend

## Run
1. Keep this `frontend` folder inside your existing WanderWise-AI project.
2. Start FastAPI from the project root:
   `python -m uvicorn backend.main:app --reload`
3. Open `frontend/index.html` in your browser. If browser restrictions interfere with local file requests, run a tiny static server from the frontend folder:
   `python -m http.server 5500`
   Then visit `http://localhost:5500`.

## API assumptions
The frontend calls:
- `POST http://127.0.0.1:8000/generate-itinerary`
- `POST http://127.0.0.1:8000/estimate-budget`
- `GET http://127.0.0.1:8000/search-destination-images?destination=...`

The itinerary and budget request fields match the Pydantic schemas shown in the supplied project PDF. The photo endpoint assumes it accepts a `destination` query parameter and returns an array or an object containing `results`, `photos`, or `images`, with `image_url`, `photographer`, `photographer_url`, and `photo_url` fields.

If your actual photo endpoint uses a different query parameter or response shape, update the photo fetch/normalizer in `app.js`.
