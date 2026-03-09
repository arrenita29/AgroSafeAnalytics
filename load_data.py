import pandas as pd
import mysql.connector

# Connect to MySQL
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="Renita29@",
    database="agrosafe"
)

cursor = db.cursor()

print("Database connected")

# -----------------------
# Load livestock dataset
# -----------------------
livestock = pd.read_csv("data/livestock_details.csv")

for _, row in livestock.iterrows():
    sql = """
    INSERT IGNORE INTO livestock (animal_id, species, age, farm_id)
    VALUES (%s, %s, %s, %s)
    """

    values = (
        row['livestock_id'],
        row['animal_type'],
        int(row['age_months']/12),
        row['farm_id']
    )

    cursor.execute(sql, values)

db.commit()
print("Livestock data loaded")


# ------------------------------
# Load antimicrobial usage data
# ------------------------------
antibiotic = pd.read_csv("data/antimicrobial_usage.csv")

for _, row in antibiotic.iterrows():
    sql = """
    INSERT INTO antibiotic_usage 
    (livestock_id, drug_name, drug_class, dosage_mg, start_date, end_date, purpose)
    VALUES (%s,%s,%s,%s,%s,%s,%s)
    """

    values = (
        row['livestock_id'],
        row['drug_name'],
        row['drug_class'],
        row['dosage_mg'],
        row['start_date'],
        row['end_date'],
        row['purpose']
    )

    cursor.execute(sql, values)

db.commit()
print("Antibiotic data inserted successfully!")


# -----------------------
# Load MRL test results
# -----------------------
# -----------------------
# Load MRL test results
# -----------------------
# -----------------------
# Load MRL test results
# -----------------------
mrl = pd.read_csv("data/mrl_test_results.csv")

for _, row in mrl.iterrows():
    sql = """
    INSERT INTO mrl_test
    (livestock_id, drug_name, residue_ppm, mrl_limit_ppm, status)
    VALUES (%s,%s,%s,%s,%s)
    """

    values = (
        row['livestock_id'],
        row['residue_drug'],        # correct column
        row['residue_value_ppm'],   # correct column
        row['mrl_limit_ppm'],
        row['status']
    )

    cursor.execute(sql, values)

db.commit()

print("MRL test data inserted successfully!")
print("All data loaded successfully!")