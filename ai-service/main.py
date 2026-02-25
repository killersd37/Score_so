from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import pickle
import os
from contextlib import asynccontextmanager

MODEL_PATH = "models/model.pkl"
TRAINING_DATA_PATH = "models/training_data.npz"

model = RandomForestClassifier(n_estimators=100)

class TransactionFeatures(BaseModel):
    transaction_frequency: float
    average_amount: float
    regularity_score: float
    diversification_index: float
    account_seniority_days: int

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model
    os.makedirs("models", exist_ok=True)
    
    if os.path.exists(TRAINING_DATA_PATH):
        data = np.load(TRAINING_DATA_PATH)
        X, y = data['X'], data['y']
        model.fit(X, y)
        with open(MODEL_PATH, "wb") as f:
            pickle.dump(model, f)
    elif os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, "rb") as f:
            model = pickle.load(f)
    else:
        np.random.seed(42)
        X = np.random.rand(1000, 5)
        y = (X[:, 0] * 30 + X[:, 1] * 25 + X[:, 2] * 20 + X[:, 3] * 15 + X[:, 4] * 10) > 50
        model.fit(X, y)
        os.makedirs("models", exist_ok=True)
        np.savez(TRAINING_DATA_PATH, X=X, y=y)
        with open(MODEL_PATH, "wb") as f:
            pickle.dump(model, f)
    yield

app = FastAPI(title="Score'So AI Service", lifespan=lifespan)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

@app.post("/score")
async def predict_score(features: TransactionFeatures):
    try:
        data = [[
            features.transaction_frequency,
            features.average_amount,
            features.regularity_score,
            features.diversification_index,
            features.account_seniority_days
        ]]

        from sklearn.utils.validation import check_is_fitted
        from sklearn.exceptions import NotFittedError
        try:
            check_is_fitted(model)
        except NotFittedError:
            X = np.random.rand(100, 5)
            y = np.random.randint(0, 100, 100) > 50
            model.fit(X, y)

        prob = model.predict_proba(data)[0][1]
        raw_score = (prob * 60) + (features.regularity_score * 20) + (features.transaction_frequency * 20)
        final_score = int(np.clip(raw_score, 0, 100))

        return {
            "score": final_score,
            "status": "success",
            "model_version": "1.0.0"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
