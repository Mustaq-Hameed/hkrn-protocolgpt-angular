import fitz  # PyMuPDF
import sys

pdf_path = r"C:\Users\Anjali\Documents\Stargardt pdf's\NCT03033108_Protocol_and_SAP_2017-07-13.pdf"

try:
    doc = fitz.open(pdf_path)
    print(f"Total Pages: {len(doc)}")
    
    # Dump first 5 pages
    for i in range(min(5, len(doc))):
        page = doc[i]
        text = page.get_text()
        print(f"\n--- PAGE {i+1} ---\n")
        print(text[:1500]) # First 1500 chars of page
except Exception as e:
    print(f"Error reading PDF: {e}")
