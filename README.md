<div align="center">

<img src="docs/uttarakhand-banner-v1.svg" alt="WanderWise AI - Explore Smarter. Travel Better. Devbhoomi Uttarakhand" width="100%"/>

<a href="https://github.com/SyrnaxX/WanderWise-AI">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=3200&pause=900&color=F4C27A&center=true&vCenter=true&width=760&lines=Smart+tourism+intelligence+for+Uttarakhand;Recommendation+%C2%B7+Sentiment+%C2%B7+Budget+%C2%B7+Itinerary;Multiple+models.+One+connected+system.;From+Rishikesh+to+Kedarnath+%E2%80%94+plan+smarter" alt="Typing animation" />
</a>

<br/>

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-ML-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)
![XGBoost](https://img.shields.io/badge/XGBoost-Budget-189AB4?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-Planned-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Status](https://img.shields.io/badge/Status-In%20Progress-2d7a5f?style=for-the-badge)
![Data](https://img.shields.io/badge/Data-Synthetic-c0392b?style=for-the-badge)

</div>

---

> [!WARNING]
> **Please read first: this project uses synthetic data.**
> All models in this version are trained on **synthetic, generated data**, not real traveler records. This is a **learning and demonstration project**: its goal is to show **how different ML models can contribute together in one travel-planning system**, not to give real-world-accurate predictions. A future version will be **trained on real-world data**. Do not use the outputs (ratings, costs, plans) for actual travel decisions.

---

## 🏔️ About the Project

**WanderWise AI** is an AI-powered smart tourism system for personalized destination recommendations, budget estimation and day-wise itinerary generation.

**Initial focus:** India, starting with **Devbhoomi Uttarakhand** (Himalayan peaks, sacred rivers, hill stations, valleys and wildlife reserves), with an architecture designed to expand to other states later.

Instead of one isolated model, the project connects **several small models that feed into each other**, the way a real travel platform would: one suggests places, one reads what travelers feel about them, one estimates what the trip will cost, and one arranges everything into a day-by-day plan.

---

## 🧭 Uttarakhand Theme

<details>
<summary><b>🌄 Regions this project is themed around (click to expand)</b></summary>

<br/>

| Region | Example places | Vibe |
|---|---|---|
| 🛕 Spiritual | Haridwar, Rishikesh, Kedarnath, Badrinath | Pilgrimage, Ganga aarti, yoga |
| ⛰️ Hill stations | Mussoorie, Nainital, Ranikhet, Almora | Cool weather, scenic views |
| ❄️ Snow and adventure | Auli, Chopta (Tungnath), Dayara Bugyal | Skiing, trekking, snow views |
| 🌸 Valleys and treks | Valley of Flowers, Har Ki Dun, Kedarkantha | Alpine meadows, high-altitude treks |
| 🐅 Wildlife | Jim Corbett, Rajaji National Park | Safaris, forests |

> Places in the dataset are generated for demonstration. See [Limitations](#️-limitations).

</details>

---

## 🧩 How the Models Work Together

The core idea of this project is **model collaboration**. Each model has one job, and their outputs flow into a single day-wise plan.

```mermaid
flowchart LR
    U([🧳 Traveler input<br/>interests · budget · days]) --> R[🎯 Destination<br/>Recommendation]
    R --> S[💬 Sentiment<br/>Analysis]
    R --> B[💰 Budget<br/>Estimation]
    S --> I{{🗺️ Itinerary<br/>Generator}}
    B --> I
    R --> I
    I --> O([🏔️ Day-wise travel plan])
```

| # | Module | Approach | Status |
|---|---|---|---|
| 1 | 🎯 **Destination Recommendation** | TF-IDF, Cosine Similarity | 🔜 Planned |
| 2 | 💬 **Tourist Sentiment Analysis** | TF-IDF + Linear SVM (chosen after comparing candidate models) | ✅ Completed |
| 3 | 💰 **Travel Budget Estimation** | Rule-based + ML | 🔜 Planned |
| 4 | 🗺️ **Day-wise Itinerary Generation** | Haversine distance, Clustering, Greedy scheduling | 🔜 Planned |

> The recommendation, sentiment and budget modules are the learning models. The itinerary generator combines their outputs with distance-based planning into the final day-wise plan.

---

## 💬 Sentiment Analysis (Completed)

Classifies tourist reviews by sentiment using a text-processing pipeline and a **Linear SVM**, chosen after comparing candidate models.

| Item | Location |
|---|---|
| Trained model files | `models/Sentiment-Analysis/` |
| Training notebook | `Notebooks/` |

---

## 🛠️ Tech Stack

| Layer | Tools |
|---|---|
| ML | Python, Pandas, NumPy, Scikit-learn, XGBoost, NLTK, SHAP |
| Backend (planned) | FastAPI, Pydantic, Docker |
| Frontend (planned) | HTML, CSS, JavaScript |
| Development | Kaggle Notebooks, Google Colab, Git and GitHub |
| Deployment (planned) | Vercel (frontend), Render (backend) |

---

## 📁 Project Structure

```text
WanderWise-AI/
├── Notebooks/                 # Kaggle / Colab notebooks
├── models/
│   └── Sentiment-Analysis/    # Trained sentiment model files
├── docs/                      # Banner and documentation assets
├── requirements.txt
├── .gitignore
└── README.md
```

> Planned: `backend/` (FastAPI) and `frontend/` (HTML, CSS, JS).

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
```

Then open the notebooks in `Notebooks/` locally, on Kaggle or in Google Colab. The backend API and frontend will be added as the project progresses.

---

## ⚠️ Limitations

Being honest about what this project is, and is not:

- 🧪 **Synthetic data:** All models are trained on artificially generated data. It follows plausible patterns but does **not** come from real travelers, real bookings or real reviews.
- 🎓 **Purpose is demonstration:** The goal is to see **how multiple models contribute together** in one pipeline, not to reach real-world accuracy.
- 📉 **Metrics are not meaningful for real use:** Accuracy and error scores show how well the models learned the synthetic patterns, not how they would perform on real tourism data.
- 💸 **Costs and plans are illustrative:** Budget estimates and itineraries are not based on live prices, timings or availability.
- 🌦️ **No live signals:** Weather, road closures, festival crowds, landslide alerts and seasonal closures (for example, Char Dham season) are not included.
- 💬 **Sentiment is simplified:** Synthetic review text lacks the noise, slang and mixed languages of real reviews.

---

## 🔮 Future Work

- [ ] Retrain every model on **real-world data** (public tourism statistics, real reviews, real price data)
- [ ] Compare synthetic-data and real-data performance
- [ ] Complete the recommendation, budget and itinerary modules
- [ ] Build the FastAPI backend and HTML/CSS/JS frontend
- [ ] Add live weather and seasonal-closure signals
- [ ] Deploy on Vercel (frontend) and Render (backend)
- [ ] Expand beyond Uttarakhand to other Indian states

---

## 👨‍💻 Author

**Dheeraj** ([@SyrnaxX](https://github.com/SyrnaxX)), B.Sc. Computer Science, University of Delhi

<div align="center">

<br/>

*⭐ If you like the idea, consider starring the repo.*

<sub>Made with ❤️ for the mountains of Uttarakhand 🏔️</sub>

</div>
