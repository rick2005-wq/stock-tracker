# 📈 StockVault

StockVault is a sleek, offline-first desktop and mobile stock portfolio tracker designed to give you a consolidated and visually stunning overview of your stock holdings. Built with a modern dark theme, the app puts performance tracking, real-time-like profit calculations, dynamic charts, and seamless data export right at your fingertips.

---

## ✨ Features

*   **Offline-First & Secure**: All your holdings data is stored locally in your browser/device context using `localStorage`. Your financial data stays private to you.
*   **Modern Visual Interface**: Features an immersive dark mode theme with soft glows, smooth slide-in animations, responsive design, and status cards.
*   **Animated Financial Summaries**: Get dynamic count-up animations for your **Total Invested**, **Current Value**, and **Total Profit & Loss (P&L)** metrics.
*   **Dynamic Sparkline Mini-Charts**: Each stock card features an elegant, interactive sparkline (powered by Recharts) showing your holdings' price trajectory.
*   **CSV Data Export**: Easily export your entire portfolio data to a clean CSV file with a single click for analysis in Excel or external sheets.
*   **Interactive Search, Filter & Sort**: Locate stocks immediately using the instant search bar, filter by "Gains only" or "Losses only," or sort by P&L, ticker name, invested amount, or date added.
*   **Capital Confetti Celebrations**: Receive a delightful burst of confetti animations whenever you add or edit stock holdings that are currently in profit!

---

## 💾 Desktop App Installer

StockVault is fully compiled as a native Windows desktop application. 

You can find the pre-built application installer directly in this repository:
👉 **[`release/StockVault Setup 1.0.0.exe`](./release/StockVault%20Setup%201.0.0.exe)**

### How to Install on Windows:
1. Download or locate `StockVault Setup 1.0.0.exe` in the `release` directory.
2. Double-click the installer executable.
3. Follow the custom setup dialogue to choose an installation directory and complete the setup.
4. Launch the **StockVault** app from your desktop or start menu!

---

## 🛠️ Development & Installation Guide

If you want to run the project locally or build/modify it yourself, follow the instructions below.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Install Dependencies
Clone the repository and run:
```bash
npm install
```

### 2. Run the Web App in Development Mode
To start the React/Vite development server:
```bash
npm run dev
```

### 3. Run the Electron Desktop App in Development Mode
To run the Windows Electron wrapper in dev mode concurrently with the Vite hot-reloading server:
```bash
npm run electron:dev
```

### 4. Build and Package Desktop Executable
To package the app into a production-ready Windows standalone installer (`.exe`):
```bash
# This cleans running electron processes, builds the React app, and packages via electron-builder
npm run electron:build
```
The output executable will be placed in the `release/` directory.

### 5. Build/Sync Android (with Capacitor)
StockVault is prepared for Capacitor Android deployment.
```bash
# Build web client and synchronize assets into Android project
npm run cap:sync

# Open the Android workspace inside Android Studio
npm run cap:android
```

---

## 🏗️ Tech Stack

*   **Frontend**: React (v18), Vite
*   **Styling**: Custom CSS (Modern variables, HSL-colors, glassmorphism UI, responsive layouts)
*   **Icons**: Lucide React
*   **Charts**: Recharts (with Custom responsive sparkline wrappers)
*   **Packaging**: Electron (Desktop Wrapper), Capacitor (Android Support), Electron-Builder (Installer packager)
*   **Extras**: Canvas Confetti (Celebration effects), UUID (Unique ID generator)
