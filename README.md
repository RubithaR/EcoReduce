# EcoReduce - Plastic Tracking Application

EcoReduce is a mobile application designed to help users track their plastic consumption. It allows users to scan bills using their phone camera or upload images to detect plastic items and track their usage.

## Project Structure

- **`/backend`**: Node.js & Express server connected to MongoDB. Handles user authentication and data storage.
- **`/ocr_service`**: Python FastAPI service using Tesseract OCR to process bill images and detect plastic items.
- **`/plastic`**: React Native (Expo) mobile application.

## Prerequisites

- Node.js (v14+)
- Python (v3.8+)
- MongoDB (Local or Atlas)
- Tesseract OCR installed on your system
- Expo Go app on your mobile device

## Setup Instructions

### 1. Backend

 Navigate to the `backend` directory:
 ```bash
 cd backend
 ```

 Install dependencies:
 ```bash
 npm install
 ```

 Start the server:
 ```bash
 npm start
 # Runs on http://localhost:5001
 ```

### 2. OCR Service

 Navigate to the `ocr_service` directory:
 ```bash
 cd ocr_service
 ```

 Create a virtual environment (optional but recommended):
 ```bash
 python -m venv venv
 source venv/bin/activate  # On Windows: venv\Scripts\activate
 ```

 Install dependencies:
 ```bash
 pip install -r requirements.txt
 ```

 Start the service:
 ```bash
 uvicorn main:app --host 0.0.0.0 --port 8000 --reload
 # Runs on http://localhost:8000
 ```

 **Note**: Ensure `Tesseract-OCR` is installed and the path in `main.py` matches your installation path (default: `C:\Program Files\Tesseract-OCR\tesseract.exe`).

### 3. Mobile App (Frontend)

 Navigate to the `plastic` directory:
 ```bash
 cd plastic
 ```

 Install dependencies:
 ```bash
 npm install
 ```

 **Configuration**:
 Update `src/constants/api.js` with your machine's local IP address so the app can connect to the backend and OCR service.

 Start the app:
 ```bash
 npm start
 ```
 Scan the QR code with the Expo Go app on your phone.

## Features

- **User Authentication**: Sign up and Login.
- **Dashboard**: View daily/weekly plastic usage stats (Debit) and saved plastic (Credit).
- **Scan Bill**: Use the camera to take a picture of a shopping bill.
- **Upload Bill**: Upload an existing image of a bill.
- **Plastic Detection**: Automatically detects plastic items (e.g., "Shampoo", "Bottle") and ignores paper bags (e.g., "Keells Bag").
- **Tracking**: Adds detected plastic items to your debit list.

## YOLO Model Details

The project utilizes a custom-trained **YOLOv8** model for detecting plastic items.

- **Classes**:
  - `water_bottle`
  - `coca`
  - `pepsi`
  - `shampoo_bottle`

- **Dataset**:
  The model was trained on a dataset of approximately **3,272 images**:
  - **Train**: 2,619 images
  - **Valid**: 254 images
  - **Test**: 399 images

