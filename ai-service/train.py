import numpy as np
from sklearn.ensemble import RandomForestClassifier
import pickle
import os

def train_model():
    os.makedirs("models", exist_ok=True)
    
    np.random.seed(42)
    n_samples = 1000
    
    X = np.random.rand(n_samples, 5)
    
    y = (
        (X[:, 0] * 0.30) +  # transaction_frequency
        (X[:, 1] * 0.25) +  # average_amount
        (X[:, 2] * 0.20) +  # regularity_score
        (X[:, 3] * 0.15) +  # diversification_index
        (X[:, 4] * 0.10)    # account_seniority_days
    ) > 0.5
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    np.savez("models/training_data.npz", X=X, y=y)
    
    with open("models/model.pkl", "wb") as f:
        pickle.dump(model, f)
    
    print(f"Model trained with {n_samples} samples")
    print(f"Accuracy: {model.score(X, y):.2%}")
    print(f"Model saved to models/model.pkl")

if __name__ == "__main__":
    train_model()
