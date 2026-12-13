
import re
import joblib
import nltk

from pathlib import Path
from functools import lru_cache
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize


# --------------------------------------------------
# 1. PROJECT PATHS
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[2]

MODEL_DIR = PROJECT_ROOT / "models" / "sentiment-analysis"

MODEL_PATH = MODEL_DIR / "sentiment_lr_model.pkl"
VECTORIZER_PATH = MODEL_DIR / "tfidf_vectorizer.pkl"


# --------------------------------------------------
# 2. LOAD NLTK RESOURCES
# --------------------------------------------------

def load_nltk_resources():
    """
    Check that the NLTK resources needed for text
    preprocessing are available.
    """

    try:
        stopwords.words("english")
    except LookupError as exc:
        raise RuntimeError(
            "NLTK stopwords are missing. Run: "
            "python -m nltk.downloader stopwords"
        ) from exc

    try:
        word_tokenize("Test sentence.")
    except LookupError as exc:
        raise RuntimeError(
            "NLTK tokenizer data is missing. Run: "
            "python -m nltk.downloader punkt punkt_tab"
        ) from exc


# --------------------------------------------------
# 3. TEXT CLEANING
# --------------------------------------------------

def clean_text(text: str) -> str:
    """
    Clean a user-submitted Uttarakhand travel review.

    This follows the preprocessing shown in the
    sentiment training notebook:
    - Lowercase conversion
    - Remove punctuation and special characters
    - Tokenization
    - English stop-word removal
    - Join cleaned tokens
    """

    if not isinstance(text, str):
        raise ValueError("Review must be a text string.")

    text = text.strip()

    if not text:
        raise ValueError("Review cannot be empty.")

    # Convert to lowercase
    text = text.lower()

    # Remove punctuation and special characters
    text = re.sub(r"[^a-zA-Z\s]", " ", text)

    # Tokenize text
    tokens = word_tokenize(text)

    # Remove English stop words
    stop_words = set(stopwords.words("english"))

    cleaned_tokens = [
        word for word in tokens
        if word not in stop_words
    ]

    # Join tokens into a sentence
    cleaned_review = " ".join(cleaned_tokens)

    if not cleaned_review:
        raise ValueError(
            "Review contains no meaningful words after cleaning."
        )

    return cleaned_review


# --------------------------------------------------
# 4. LOAD TRAINED MODEL AND VECTORIZER
# --------------------------------------------------

@lru_cache(maxsize=1)
def load_sentiment_model():
    """
    Load the previously trained Logistic Regression
    model and fitted TF-IDF vectorizer.
    """

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Sentiment model not found: {MODEL_PATH}"
        )

    if not VECTORIZER_PATH.exists():
        raise FileNotFoundError(
            f"TF-IDF vectorizer not found: {VECTORIZER_PATH}"
        )

    model = joblib.load(MODEL_PATH)
    vectorizer = joblib.load(VECTORIZER_PATH)

    return model, vectorizer


# --------------------------------------------------
# 5. SENTIMENT PREDICTION
# --------------------------------------------------

def predict_sentiment(review: str) -> dict:
    """
    Predict whether a submitted review is Positive,
    Negative, or Neutral.
    """

    # Validate input
    if not isinstance(review, str):
        raise ValueError("Review must be a string.")

    if not review.strip():
        raise ValueError("Please enter a review.")

    # Clean review
    cleaned_review = clean_text(review)

    # Load trained components
    model, vectorizer = load_sentiment_model()

    # Convert cleaned review into TF-IDF features
    review_vector = vectorizer.transform([cleaned_review])

    # Predict sentiment
    prediction = model.predict(review_vector)[0]

    # Convert prediction to a readable string
    sentiment = str(prediction).strip().capitalize()

    # Optional prediction probabilities
    confidence = None

    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(review_vector)[0]

        confidence = round(
            float(max(probabilities)) * 100,
            2
        )

    # Return prediction result
    return {
        "original_review": review,
        "cleaned_review": cleaned_review,
        "sentiment": sentiment,
        "confidence": confidence
    }
