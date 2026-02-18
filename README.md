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

- **Tracking**: Adds detected plastic items to your debit list.
- **RVM Mapping**: Google Maps integration showing real-time locations of Reverse Vending Machines (RVMs) across Sri Lanka.
- **Location Services**: Automatically detects user current location to find the nearest RVM.
- **Trip Navigation**: Calculates distance and suggests the most efficient recycling trip.
- **Reward System**: Earn credits based on:
    - Distance traveled to the RVM (Eco-travel bonus).
    - Total bottle count recycled.
- **QR Verification**: Secure trip completion and reward confirmation by scanning a QR code generated at the RVM upon disposal.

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

## Recycling Flow & Rewards

1. **Map View**: Open the map to see nearby RVM locations in Sri Lanka.
2. **Select Destination**: Pick an RVM; the app calculates the distance and potential credits.
3. **Start Trip**: Navigate to the RVM with your collected plastic.
4. **Deposit & Scan**: After depositing bottles in the RVM, scan the provided QR code to verify the bottle count.
5. **Get Rewards**: Upon successful QR verification, credits are added to your profile (Distance credits + Bottle count credits).
6. **Track Progress**: View your total "Credit" (items saved) vs "Debit" (items used) on the dashboard and details page.

