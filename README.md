<div align="center">

<img src="assets/uttarakhand-banner-v1.svg" alt="WanderWise AI - Explore Smarter. Travel Better. Devbhoomi Uttarakhand" width="100%"/>

<a href="https://github.com/SyrnaxX/WanderWise-AI">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=3200&pause=900&color=F4C27A&center=true&vCenter=true&width=760&lines=Smart+travel+intelligence+for+Uttarakhand;Recommendation+%C2%B7+Sentiment+%C2%B7+Crowd+%C2%B7+Hotel+Price;Multiple+ML+models.+One+connected+system.;From+Rishikesh+to+Kedarnath+%E2%80%94+plan+smarter" alt="Typing animation" />
</a>

<br/>

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-ML-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Status](https://img.shields.io/badge/Status-In%20Progress-2d7a5f?style=for-the-badge)
![Data](https://img.shields.io/badge/Data-Synthetic-c0392b?style=for-the-badge)

</div>

---

> [!WARNING]
> **Please read first: this project uses synthetic data.**
> All models in this version are trained on **synthetic, generated data**, not real traveler records. This is a **learning and demonstration project**: its goal is to show **how different ML models can work together in one travel-planning system**, not to give real-world-accurate predictions. Do not use its outputs (prices, crowd levels, ratings) for actual travel decisions.

---

## 🏔️ About the Project

**WanderWise AI** is an end-to-end smart tourism system themed around **Devbhoomi Uttarakhand**: its Himalayan peaks, sacred rivers, hill stations, valleys and wildlife reserves.

Instead of building one isolated model, the project combines **several small ML models that feed into each other**, much like a real travel platform would: one suggests places, another reads what travelers feel about them, another estimates how crowded they will be, and another estimates stay costs.

---

## 🧭 Destinations Theme

<details>
<summary><b>🌄 Uttarakhand regions this project is themed around (click to expand)</b></summary>

<br/>

| Region | Example places | Vibe |
|---|---|---|
| 🛕 Spiritual | Haridwar, Rishikesh, Kedarnath, Badrinath | Pilgrimage, Ganga aarti, yoga |
| ⛰️ Hill stations | Mussoorie, Nainital, Ranikhet, Almora | Cool weather, scenic views |
| ❄️ Snow and adventure | Auli, Chopta (Tungnath), Dayara Bugyal | Skiing, trekking, snow views |
| 🌸 Valleys and treks | Valley of Flowers, Har Ki Dun, Kedarkantha | Alpine meadows, high-altitude treks |
| 🐅 Wildlife | Jim Corbett, Rajaji National Park | Safaris, forests |

> The exact places and records in the dataset are generated for demonstration. See [Limitations](#-limitations).

</details>

---

## 🧩 How the Models Work Together

The core idea of this project is **model collaboration**. Each model has one job, and their outputs combine into a single recommendation.

```mermaid
flowchart LR
    U([🧳 Traveler input<br/>interests · budget · month]) --> R[🎯 Recommendation<br/>Model]
    R --> S[💬 Sentiment<br/>Model]
    R --> C[👥 Crowd Prediction<br/>Model]
    R --> H[🏨 Hotel Price<br/>Model]
    S --> F{{🧠 Combined<br/>Decision Layer}}
    C --> F
    H --> F
    F --> O([🏔️ Final travel suggestion])
```

| # | Module | What it does | Status |
|---|---|---|---|
| 1 | 🎯 **Recommendation** | Suggests destinations matching traveler interests | ✅ Done |
| 2 | 💬 **Sentiment Analysis** | Reads review text to score how travelers feel | ✅ Done |
| 3 | 👥 **Crowd Prediction** | Estimates how busy a place will be | ✅ Done |
| 4 | 🏨 **Hotel Price Prediction** | Estimates stay cost by place and season | ✅ Done |
| 5 | 💰 **Budget Planner** | Fits suggestions into a traveler's budget | 🔜 Planned |
| 6 | 🗺️ **Itinerary Generator** | Builds a day-wise plan | 🔜 Planned |
| 7 | ⚙️ **Backend API** | FastAPI service exposing all models | 🔜 Planned |
| 8 | 🎨 **Frontend** | HTML/CSS/JS interface | 🔜 Planned |
| 9 | 🚀 **Deployment** | Vercel (frontend) + Render (backend) | 🔜 Planned |

---

## 🛠️ Tech Stack

| Layer | Tools |
|---|---|
| Language | Python |
| ML | scikit-learn, Pandas, NumPy |
| Visualization | Matplotlib, Seaborn, Plotly |
| Backend | FastAPI |
| Frontend | HTML, CSS, JavaScript |
| Deployment | Vercel, Render |
| Notebooks | Jupyter |

---

## 📁 Suggested Project Structure

> Adjust folder and file names to match your repo.

```text
WanderWise-AI/
├── assets/                 # banner and images
├── data/                   # synthetic datasets
├── notebooks/              # EDA and model experiments
├── models/                 # saved trained models
├── backend/                # FastAPI app
├── frontend/               # HTML/CSS/JS UI
├── requirements.txt
└── README.md
```

---

## 🚀 Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/SyrnaxX/WanderWise-AI.git
cd WanderWise-AI

# 2. Create a virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the backend (once the API module is complete)
uvicorn backend.main:app --reload
```

---

## ⚠️ Limitations

Being honest about what this project is, and is not:

- 🧪 **Synthetic data:** All training data is artificially generated. It follows plausible patterns (seasons, popularity, price ranges) but does **not** come from real travelers, real bookings or real reviews.
- 🎓 **Purpose is demonstration:** The goal is to see **how multiple models contribute together** in one pipeline, not to achieve real-world accuracy.
- 📉 **Metrics are not meaningful for real use:** Scores such as accuracy or RMSE reflect how well models learned the synthetic patterns, not how they would perform on real tourism data.
- 💸 **Prices and crowd levels are illustrative:** They are not live and must not be used for real trip planning.
- 🌦️ **No live signals:** Weather, road closures, festivals, landslide alerts and real-time availability are not included.
- 💬 **Sentiment is simplified:** Review text is generated, so it lacks the noise, slang and mixed languages of real reviews.

---

## 🔮 Future Work

- [ ] Retrain every model on **real-world data** (public tourism statistics, real reviews, booking and price data)
- [ ] Compare synthetic vs real-data performance
- [ ] Complete budget planner and itinerary generator
- [ ] Add live weather and seasonal-closure signals (for example, Char Dham season)
- [ ] Ship the FastAPI backend and interactive frontend
- [ ] Deploy publicly on Vercel and Render

---

## 👨‍💻 Author

**Dheeraj Singh** ([@SyrnaxX](https://github.com/SyrnaxX))
B.Sc. Computer Science (Hons.), University of Delhi · Aspiring Data Scientist

<div align="center">

<br/>

*⭐ If you like the idea, consider starring the repo.*

<sub>Made with ❤️ for the mountains of Uttarakhand 🏔️</sub>

</div>
