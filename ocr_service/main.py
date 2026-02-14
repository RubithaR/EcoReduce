from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import cv2
import pytesseract

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import re

@app.post("/scan-bill")
async def ocr_endpoint(file: UploadFile = File(...)):
    # Read image
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # Preprocess
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)[1]

    # OCR
    text = pytesseract.image_to_string(gray)
    print("Extracted Text:\n", text)

    # Keywords for plastic items
    plastic_keywords = ["BAG", "SHAMPOO", "OIL", "DETERGENT", "CREAM", 
                        "BOTTLE", "TUB", "PACK", "WRAP", "PASTE", "JUICE"]

    detected_items = []
    lines = [line.strip() for line in text.split('\n') if line.strip()]

    i = 0
    while i < len(lines):
        line = lines[i]
        found_keyword = None
        for keyword in plastic_keywords:
            if re.search(rf"\b{keyword}\b", line, re.IGNORECASE):
                found_keyword = keyword
                break
        
        # Ignore list (Paper bags, etc.)
        ignore_keywords = ["KEELLES BAG", "KWWLS BAG", "PAPER BAG", "KEELLS BAG", "KEELES BAG", "RE-USE", "REEUND"]
        if any(ignored in line.upper() for ignored in ignore_keywords):
            found_keyword = None

        if found_keyword:
            # Remove item code before ':'
            if ':' in line:
                product_name = line.split(':', 1)[1].strip()
            else:
                product_name = line

            # Default quantity
            qty = 1.0

            # Check next line for numbers (unit_price, quantity, total)
            if i + 1 < len(lines):
                numbers = re.findall(r'\d+(?:[.,]\d+)?', lines[i+1])
                if len(numbers) >= 2:
                    # Usually second number = quantity
                    try:
                        qty = float(numbers[1].replace(',', '.'))
                    except:
                        pass
                elif len(numbers) == 1:
                    try:
                        qty = float(numbers[0].replace(',', '.'))
                    except:
                        pass

            detected_items.append({
                "itemName": product_name,
                "keyword": found_keyword,
                "quantity": qty
            })
        i += 1

    print("Detected Items:", detected_items)
    return {
        "text": text,
        "detectedItems": detected_items
    }