from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import cv2
import pytesseract
import re
from ultralytics import YOLO
import base64
import os
from pathlib import Path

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

# Load YOLO model for bottle detection
# Put your trained best.pt (from Colab) in the ocr_service folder – it will be used for /detect-plastic
_ocr_dir = Path(__file__).resolve().parent
_custom_model = _ocr_dir / "best.pt"
_fallback_model = "yolov8n.pt"

# logical flag to determine if we should use the custom model
use_custom_bottle_model = _custom_model.exists()
model_path = str(_custom_model) if use_custom_bottle_model else _fallback_model
yolo_model = None

try:
    yolo_model = YOLO(model_path)
    if use_custom_bottle_model:
        print(f"Using custom plastic bottle model: {model_path}")
        print(f"Classes: {yolo_model.names}")
    else:
        print("Using fallback YOLO model (COCO) for bottle detection")
except Exception as e:
    print(f"Error loading YOLO model: {e}")
    # Fallback if custom model fails to load
    if use_custom_bottle_model:
        print("Attempting to load fallback model due to error...")
        try:
            yolo_model = YOLO(_fallback_model)
            use_custom_bottle_model = False
            print("Fallback model loaded.")
        except Exception as e2:
            print(f"Critical error loading fallback model: {e2}")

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
        i += 1 # Ensure we increment i if we didn't match keyword to avoid infinite loops if logic was complex, though 'for' loop handles iteration usually, here it is 'while'. User code had 'i += 1' inside 'if'? No, the user code has 'i += 1' at the very end of while loop.
        # Wait, the user code is:
        # i = 0
        # while i < len(lines):
        #   ...
        #   if found_keyword:
        #       ...
        #   i += 1
        # Correct.

    # Re-checking user snippet logic for 'i+=1':
    # The user snippet indent is:
    #       detected_items.append(...)
    #   i += 1
    # So it increments every loop.

    print("Detected Items:", detected_items)
    return {
        "text": text,
        "detectedItems": detected_items
    }

@app.post("/detect-plastic")
async def detect_plastic(file: UploadFile = File(...)):
    if not yolo_model:
        return {"status": "error", "message": "YOLO model not loaded"}

    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return {"status": "error", "message": "Image not valid"}

    # Run inference
    # class 39 is 'bottle' in COCO dataset, 41 is 'cup'
    results = yolo_model(img)
    
    bottle_count = 0
    detected_objects = []

    # Get annotated image (numpy array)
    # plot() returns BGR numpy array
    annotated_img = results[0].plot()

    conf_threshold = 0.25 if use_custom_bottle_model else 0.15
    for r in results:
        boxes = r.boxes
        for box in boxes:
            cls = int(box.cls[0])
            conf = float(box.conf[0])
            class_name = yolo_model.names[cls] if isinstance(yolo_model.names, dict) else yolo_model.names[cls]


            # Custom model: accept all classes (assuming model is trained for this). COCO: 39=bottle, 41=cup, 75=vase
            is_bottle = False
            if use_custom_bottle_model:
                is_bottle = True
            else:
                is_bottle = cls in (39, 41, 75)
            if is_bottle and conf > conf_threshold:
                bottle_count += 1
                print(f"Detected: {class_name} ({conf:.2f})")
                # Custom model already gives class name (water_bottle, coca, pepsi, shampoo_bottle)
                label = class_name.replace("_", " ").title()

                # Logic to refine label using OCR
                # We do this if:
                # 1. We are NOT using the custom model (using COCO 'bottle')
                # 2. We ARE using the custom model but it detected "water_bottle" (which seems to be the default/misclassification for many items)
                should_refine_ocr = (not use_custom_bottle_model) or (class_name == "water_bottle")

                if should_refine_ocr:
                    # COCO or Generic Water Bottle: run OCR on crop for better label (Coca, Pepsi, etc.)
                    try:
                        x1, y1, x2, y2 = map(int, box.xyxy[0])
                        # Ensure coordinates are within image bounds
                        h_img, w_img = img.shape[:2]
                        x1, y1 = max(0, x1), max(0, y1)
                        x2, y2 = min(w_img, x2), min(h_img, y2)

                        crop = img[y1:y2, x1:x2]
                        gray_crop = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
                        # Use OTSU thresholding
                        gray_crop = cv2.threshold(gray_crop, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1]
                        
                        # Run Tesseract
                        crop_text = pytesseract.image_to_string(gray_crop, config='--psm 6').strip()
                        
                        # Clean text
                        clean_text = re.sub(r'[^a-zA-Z0-9\s]', '', crop_text)
                        clean_text = " ".join(clean_text.split())
                        
                        # Heuristics to identify specific products from OCR
                        text_upper = clean_text.upper()
                        if "COCA" in text_upper or "COKE" in text_upper:
                            label = "Coca Cola"
                        elif "PEPSI" in text_upper:
                            label = "Pepsi"
                        elif "SHAMPOO" in text_upper or "HEAD" in text_upper or "SHOULDERS" in text_upper:
                            label = "Shampoo Bottle"
                        elif len(clean_text) > 3:
                            # If we found significant text, use it as the label
                            words = clean_text.split()
                            if words:
                                label = " ".join(words[:3]).title()
                                
                        print(f"OCR Refinement: '{crop_text}' -> '{label}'")

                    except Exception as e:
                        print(f"OCR Error on crop: {e}")
                detected_objects.append({"class": class_name, "confidence": round(conf, 2), "label": label})

    # FALLBACK: If no bottles detected by YOLO, try OCR on the *entire* image
    if bottle_count == 0:
        print("YOLO found nothing, trying OCR fallback...")
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        # Standard threshold for document/text scanning
        gray = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)[1]
        
        full_text = pytesseract.image_to_string(gray).upper()
        print("Fallback OCR Text:", full_text)
        
        fallback_keywords = [
            "SHAMPOO", "CONDITIONER", "BODY WASH", "LOTION", "CREAM", 
            "CLEANSER", "OIL", "HAIR", "FACE", "SKIN", "GEL",
            "BOTTLE", "PLASTIC", "WATER", "SODA", "COLA", "JUICE",
            "DETERGENT", "CLEANER", "SPRAY"
        ]
        
        found_label = None
        for keyword in fallback_keywords:
            if keyword in full_text:
                found_label = keyword.title()
                break
        
        if found_label:
            print(f"OCR Fallback found: {found_label}")
            bottle_count = 1
            detected_objects.append({
                "class": "bottle (ocr)", 
                "confidence": 1.0, 
                "label": found_label
            })
            # Annotate the image with a generic box or text just to show something
            h, w = img.shape[:2]
            cv2.putText(annotated_img, f"Detected: {found_label}", (50, h//2), 
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
            
    # Encode annotated image to base64
    _, buffer = cv2.imencode('.jpg', annotated_img)
    img_str = base64.b64encode(buffer).decode('utf-8')

    return {
        "status": "ok",
        "bottleCount": bottle_count,
        "image": f"data:image/jpeg;base64,{img_str}",
        "details": detected_objects
    }