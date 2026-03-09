from flask import Flask, request, jsonify
from flask_cors import CORS
from database import db
from models import Livestock, AntibioticUsage, MRLTest
from datetime import datetime, timedelta

app = Flask(__name__)
CORS(app)

# Database connection
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:Renita29%40@localhost/agrosafe'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()


# --------------------------------
# Home Route
# --------------------------------
@app.route('/')
def home():
    return {"message": "AgroSafe Analytics Backend Running Successfully"}


# --------------------------------
# Livestock API
# --------------------------------
@app.route('/livestock')
def get_livestock():

    animals = Livestock.query.all()

    result = []

    for row in animals:
        result.append({
            "animal_id": row.animal_id,
            "species": row.species,
            "age": row.age,
            "farm_id": row.farm_id
        })

    return jsonify({"livestock": result})


# --------------------------------
# Antibiotic Usage API
# --------------------------------
@app.route('/antibiotics')
def get_antibiotics():

    records = AntibioticUsage.query.all()

    result = []

    for row in records:
        result.append({
            "livestock_id": row.livestock_id,
            "drug_name": row.drug_name,
            "drug_class": row.drug_class,
            "dosage_mg": row.dosage_mg,
            "start_date": str(row.start_date),
            "end_date": str(row.end_date),
            "purpose": row.purpose
        })

    return jsonify({"antibiotics": result})


# --------------------------------
# MRL Test API
# --------------------------------
@app.route('/mrl')
def get_mrl():

    tests = MRLTest.query.all()

    result = []

    for row in tests:
        result.append({
            "livestock_id": row.livestock_id,
            "drug_name": row.drug_name,
            "residue_ppm": row.residue_ppm,
            "mrl_limit_ppm": row.mrl_limit_ppm,
            "status": row.status
        })

    return jsonify({"mrl_tests": result})


# --------------------------------
# Food Safety Violations API
# --------------------------------
@app.route('/violations')
def get_violations():

    data = MRLTest.query.filter(
        MRLTest.residue_ppm > MRLTest.mrl_limit_ppm
    ).all()

    result = []

    for row in data:
        result.append({
            "livestock_id": row.livestock_id,
            "drug_name": row.drug_name,
            "residue_ppm": row.residue_ppm,
            "mrl_limit": row.mrl_limit_ppm,
            "status": "Violation"
        })

    return jsonify({"violations": result})


# --------------------------------
# Meat Safety Checker API
# --------------------------------
@app.route("/check-safety", methods=["POST"])
def check_safety():

    data = request.json

    drug = data.get("drug_name")
    residue = float(data.get("residue", 0))
    treatment_date = data.get("treatment_date")
    species = data.get("species")

    # MRL limit
    mrl_limit = 3

    # Withdrawal periods (days)
    withdrawal_table = {

        "Enrofloxacin": {
            "chicken": 7,
            "cattle": 14,
            "pig": 10,
            "goat": 12,
            "sheep": 12,
            "buffalo": 15
        },

        "Penicillin": {
            "chicken": 5,
            "cattle": 10,
            "pig": 7,
            "goat": 8,
            "sheep": 8,
            "buffalo": 10
        },

        "Tetracycline": {
            "chicken": 6,
            "cattle": 12,
            "pig": 9,
            "goat": 10,
            "sheep": 10,
            "buffalo": 12
        },

        "Amoxicillin": {
            "chicken": 5,
            "cattle": 10,
            "pig": 7,
            "goat": 8,
            "sheep": 8,
            "buffalo": 10
        }

    }

    withdrawal_days = withdrawal_table.get(drug, {}).get(species, 7)

    safe_date = None

    if treatment_date:
        treatment = datetime.strptime(treatment_date, "%Y-%m-%d")
        safe_date = treatment + timedelta(days=withdrawal_days)
        safe_date = safe_date.strftime("%Y-%m-%d")

    status = "Safe"

    if residue > mrl_limit:
        status = "Unsafe"

    return jsonify({
        "drug": drug,
        "species": species,
        "residue": residue,
        "mrl_limit": mrl_limit,
        "withdrawal_days": withdrawal_days,
        "safe_date": safe_date,
        "status": status
    })


# --------------------------------
# Run Server
# --------------------------------
if __name__ == "__main__":
    app.run(debug=True)