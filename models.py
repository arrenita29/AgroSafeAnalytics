from database import db

class Livestock(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    animal_id = db.Column(db.String(50), unique=True, nullable=False)
    species = db.Column(db.String(50), nullable=False)
    age = db.Column(db.Integer)
    farm_id = db.Column(db.String(50))

class AntibioticUsage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    livestock_id = db.Column(db.String(50))
    drug_name = db.Column(db.String(100))
    drug_class = db.Column(db.String(100))
    dosage_mg = db.Column(db.Float)
    start_date = db.Column(db.String(50))
    end_date = db.Column(db.String(50))
    purpose = db.Column(db.String(100))

class MRLTest(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    livestock_id = db.Column(db.String(50))
    drug_name = db.Column(db.String(100))
    residue_ppm = db.Column(db.Float)
    mrl_limit_ppm = db.Column(db.Float)
    status = db.Column(db.String(50))