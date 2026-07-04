# ==========================================================
# Customer Churn Prediction System
# Flask Backend
# ==========================================================

from flask import Flask, render_template, request
import joblib
import pandas as pd

# ==========================================================
# Create Flask App
# ==========================================================

app = Flask(__name__)

# ==========================================================
# Load Model Files
# ==========================================================

import xgboost as xgb

model = xgb.XGBClassifier()
model.load_model("models/xgb_model.json")

scaler = joblib.load("models/scaler.pkl")
feature_columns = joblib.load("models/feature_columns.pkl")

# ==========================================================
# Home Page
# ==========================================================

@app.route("/")
def home():
    return render_template("index.html")

# ==========================================================
# Prediction Route
# ==========================================================

@app.route("/predict", methods=["POST"])
def predict():

    # ==========================
    # Get Form Data
    # ==========================

    gender = request.form["gender"]
    senior = int(request.form["SeniorCitizen"])
    partner = request.form["Partner"]
    dependents = request.form["Dependents"]
    tenure = int(request.form["tenure"])
    phone = request.form["PhoneService"]
    multiple = request.form["MultipleLines"]
    internet = request.form["InternetService"]
    security = request.form["OnlineSecurity"]
    backup = request.form["OnlineBackup"]
    protection = request.form["DeviceProtection"]
    support = request.form["TechSupport"]
    tv = request.form["StreamingTV"]
    movies = request.form["StreamingMovies"]
    contract = request.form["Contract"]
    paperless = request.form["PaperlessBilling"]
    payment = request.form["PaymentMethod"]
    monthly = float(request.form["MonthlyCharges"])

    # Automatically Calculate
    total = tenure * monthly

    # ==========================
    # Create DataFrame
    # ==========================

    customer = pd.DataFrame({

        "gender":[gender],
        "SeniorCitizen":[senior],
        "Partner":[partner],
        "Dependents":[dependents],
        "tenure":[tenure],
        "PhoneService":[phone],
        "MultipleLines":[multiple],
        "InternetService":[internet],
        "OnlineSecurity":[security],
        "OnlineBackup":[backup],
        "DeviceProtection":[protection],
        "TechSupport":[support],
        "StreamingTV":[tv],
        "StreamingMovies":[movies],
        "Contract":[contract],
        "PaperlessBilling":[paperless],
        "PaymentMethod":[payment],
        "MonthlyCharges":[monthly],
        "TotalCharges":[total]

    })

    # =====================================================
    # One Hot Encoding
    # =====================================================

    customer = pd.get_dummies(customer)

    # =====================================================
    # Match Columns
    # =====================================================

    for col in feature_columns:

        if col not in customer.columns:

            customer[col] = 0

    customer = customer[feature_columns]

    # =====================================================
    # Scaling
    # =====================================================

    numerical = [
        "tenure",
        "MonthlyCharges",
        "TotalCharges"
    ]

    customer[numerical] = scaler.transform(
        customer[numerical]
    )

    # =====================================================
    # Prediction
    # =====================================================

    prediction = model.predict(customer)[0]

    probability = model.predict_proba(customer)[0][1]

    if prediction == 1:

        result = "Customer Will Churn"

    else:

        result = "Customer Will Not Churn"

    # =====================================================
    # Return Result
    # =====================================================

    return render_template(

        "result.html",

        prediction=result,

        probability=round(probability*100,2)

    )

# ==========================================================
# Run Flask
# ==========================================================

if __name__ == "__main__":

    app.run(debug=True)