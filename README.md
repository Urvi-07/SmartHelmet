# Smart Helmet: Accident Detection & Emergency Alert System 🚨

A smart IoT-based solution designed to enhance rider safety. The system detects high-impact accidents in real-time and automatically notifies emergency contacts with the precise location if the rider is unable to respond.

## 🌟 Key Features
- **Impact Detection:** Uses the MPU6050 accelerometer to detect collisions/falls.
- **Grace Period (Safety Mechanism):** Allows the rider to cancel the alert if it's a false alarm or a minor fall.
- **Emergency Notifications:** Sends automated emails to multiple emergency contacts.
- **Location Tracking:** Integrates with the mobile app to include a Google Maps link in the alert.
- **Mobile Dashboard:** Manage emergency contacts, view accident history, and monitor helmet status.

---

## 🏗️ System Architecture

The project consists of three main modules:

1.  **Hardware (Firmware):** An ESP8266-based circuit embedded in the helmet. It monitors G-force and communicates with the backend and mobile app.
2.  **Backend (API):** A FastAPI server that handles logic for sending email alerts via SMTP.
3.  **Mobile App (Frontend):** A React Native (Expo) application for user authentication, contact management, and relaying phone GPS data to the helmet.

---

## 📂 Project Structure

```text
Smart_Helmet/
├── SmartAccidentDetectionBackend/   # FastAPI Python Server
│   ├── main.py                     # API endpoints & Email logic
│   ├── requirements.txt            # Python dependencies
│   └── ESP_code/                   # Arduino/C++ Source Code
│       └── Full.ino                 # Firmware for ESP8266
└── smart-helmet-app/                # React Native (Expo) Mobile App
    ├── src/                         # Application logic and UI
    ├── firebase.js                  # Firebase configuration
    └── package.json                 # Node.js dependencies
```

---

## 🛠️ Tech Stack

-   **Hardware:** ESP8266 (NodeMCU), MPU6050 (Accelerometer), Buzzer, Push Button.
-   **Backend:** Python, FastAPI, SMTP (Gmail).
-   **Mobile App:** React Native, Expo, Firebase (Auth & Database).
-   **Firmware:** C++ (Arduino Framework).

---

## 🚀 Getting Started

### 1. Backend Setup
1.  Navigate to `SmartAccidentDetectionBackend/`.
2.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
3.  Create a `.env` file with your email credentials:
    ```env
    EMAIL_USER=your-email@gmail.com
    EMAIL_PASS=your-app-password
    ```
4.  Run the server:
    ```bash
    uvicorn main:app --host 0.0.0.0 --port 8000
    ```

### 2. Firmware Installation
1.  Open `SmartAccidentDetectionBackend/ESP_code/Full.ino` in Arduino IDE.
2.  Update the `ssid`, `password`, and `url` (point to your backend IP).
3.  Install `MPU6050` and `ESP8266` board libraries.
4.  Upload the code to your NodeMCU.

### 3. Mobile App Setup
1.  Navigate to `smart-helmet-app/`.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Update your Firebase config in `firebase.js`.
4.  Start the app:
    ```bash
    npx expo start
    ```

---

## 🖱️ How It Works

1.  **Syncing:** The mobile app sends the user's current location and emergency contacts to the Helmet (ESP8266) over the local network.
2.  **Monitoring:** The MPU6050 continuously monitors acceleration.
3.  **Detection:** If a force > 2G is detected, the helmet starts beeping.
4.  **Cancellation:** The user has 10 seconds to press the physical button on the helmet to cancel the alert.
5.  **Alert:** If not cancelled, the helmet sends a request to the Backend, which then emails all emergency contacts with the user's location.

---

## 📸 Screenshots
*(Add your screenshots here)*

---

## 📜 License
This project is licensed under the MIT License.
