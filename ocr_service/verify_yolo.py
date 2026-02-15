import requests
import os

url = "http://127.0.0.1:8000/detect-plastic"
image_path = "bill.jpg" # Assuming this exists from previous steps

if not os.path.exists(image_path):
    print(f"Error: {image_path} not found.")
    # Create a dummy image if needed or just skip
    exit(1)

try:
    with open(image_path, 'rb') as f:
        files = {'file': f}
        response = requests.post(url, files=files)
    
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
