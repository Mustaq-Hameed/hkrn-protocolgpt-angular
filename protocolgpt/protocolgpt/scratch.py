import pandas as pd
import json

df = pd.read_excel(r'C:\Users\Anjali\Downloads\protocol template1 1.xlsx')
# Replace NA with empty strings
df = df.fillna("")

# Convert to dict
data = df.to_dict(orient="records")

with open("excel_dump.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)

print("Dumped to excel_dump.json")
