import requests
import json

def test():
    print("Testing /ui/auto-generate...")
    res = requests.post("http://127.0.0.1:8000/api/v1/generation/ui/auto-generate", json={
        "disease_name": "Stargardt",
        "phase": "Phase 2",
        "section_name": "Study Design",
        "target_area": "DESIGN"
    })
    
    if res.status_code == 200:
        data = res.json()
        print("Success! Drafted Text Length:", len(data.get("drafted_text", "")))
        print("Recommendations Found:", len(data.get("recommendations", [])))
        
        print("\nTesting /ui/regenerate...")
        res2 = requests.post("http://127.0.0.1:8000/api/v1/generation/ui/regenerate", json={
            "disease_name": "Stargardt",
            "current_draft": data.get("drafted_text", ""),
            "selected_recommendation": "Use an observational design."
        })
        if res2.status_code == 200:
            print("Success! Regenerated Text Length:", len(res2.json().get("drafted_text", "")))
        else:
            print("Failed regenerate:", res2.status_code, res2.text)
    else:
        print("Failed auto-generate:", res.status_code, res.text)

if __name__ == "__main__":
    test()
