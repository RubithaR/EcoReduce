from ultralytics import YOLO
import sys

try:
    model = YOLO("f:/RESEARCH/ocr_service/best.pt")
    print("Model names:", model.names)
except Exception as e:
    print(f"Error loading model: {e}")
