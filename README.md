# CardiacGuard AI 🫀

**Multimodal AI-Based Early Cardiac Instability Detection and Automated Emergency Response System Using Wearable Sensors**

> Final Year Engineering Project — Production-ready full-stack application

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
cd cardiac-guard
npm install

# 2. Start development server
npm run dev

# 3. Open browser
open http://localhost:3000
```

## 📁 Project Structure

```
cardiac-guard/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # 🏠 Landing page
│   │   ├── about/              # ℹ️ About project
│   │   ├── architecture/       # 🏗️ System architecture
│   │   ├── dashboard/          # 📊 LIVE DASHBOARD (main feature)
│   │   ├── ai-detection/       # 🧠 AI detection explained
│   │   ├── research/           # 📚 Research & references
│   │   ├── chatbot/            # 💬 AI chatbot (no API)
│   │   └── contact/            # 📧 Contact page
│   ├── components/
│   │   ├── charts/
│   │   │   └── ECGChart.tsx    # Canvas-based ECG renderer
│   │   ├── dashboard/
│   │   │   ├── CIIGauge.tsx    # Circular CII meter
│   │   │   ├── VitalCard.tsx   # HR/HRV/SpO2 cards
│   │   │   ├── SOSPanel.tsx    # SOS alert system
│   │   │   ├── AlertsPanel.tsx # Alert history
│   │   │   └── DemoModeSelector.tsx  # ECG mode switcher
│   │   ├── chatbot/
│   │   │   └── ChatbotUI.tsx   # Full chat interface
│   │   └── layout/
│   │       ├── Navbar.tsx      # Glass morphism navbar
│   │       └── Footer.tsx      # Footer
│   ├── hooks/
│   │   └── useECGData.ts       # ECG data management hook
│   ├── lib/
│   │   └── ecgData.ts          # Data loading, CII computation
│   ├── data/
│   │   └── chatbotKnowledge.ts # Chatbot NLP knowledge base
│   └── types/
│       └── ecg.ts              # TypeScript types
├── public/
│   └── data/
│       └── ecg_frontend_data.json  # Pre-processed real ECG data
├── ESP32_FIRMWARE/
│   └── cardiac_guard_esp32.ino    # Arduino firmware for ESP32
├── python_ml/
│   └── analyze_data.py         # ML analysis scripts
└── README.md
```

---

## 🎯 Dashboard Features

### ECG Display Modes (Real Data from PTB-XL & MIT-BIH)
| Mode | Source | Samples |
|------|--------|---------|
| Normal | PTB-XL Normal | 4,046 |
| Abnormal | PTB-XL Pathological | 10,506 |
| MIT-BIH Normal (Class 0) | MIT-BIH Test | 18,118 |
| SVE Beat (Class 1) | MIT-BIH Test | 556 |
| VE Beat (Class 2) | MIT-BIH Test | 1,448 |
| Fusion Beat (Class 3) | MIT-BIH Test | 162 |
| Unclassified (Class 4) | MIT-BIH Test | 1,608 |

### Vital Signs Monitored
- ❤️ **Heart Rate** (BPM) — from MAX30102 PPG
- 📊 **HRV (SDNN)** (ms) — beat-to-beat variability
- ⏱️ **RR Interval** (ms) — time between heartbeats
- 🩸 **SpO2** (%) — blood oxygen saturation
- 🎯 **CII** (0-100) — Cardiac Instability Index

### CII Thresholds (derived from 1000 real ECG samples)
| Range | Status | Action |
|-------|--------|--------|
| 0 – 30 | 🟢 Normal | Monitor |
| 30 – 50 | 🟡 Warning | Alert doctor |
| > 50 | 🔴 Critical | SOS trigger |

---

## 🔧 Hardware Setup

### Components
- **ESP32** — Main MCU + WiFi/BLE
- **MAX30102** — PPG + SpO2 sensor (I2C: SDA=21, SCL=22)
- **MPU6050** — Accelerometer (I2C shared bus)
- **TP4056** — LiPo charger
- **3.7V 500mAh LiPo** — Battery

### Wiring
```
MAX30102:  VIN→3.3V, GND→GND, SDA→GPIO21, SCL→GPIO22, INT→GPIO4
MPU6050:   VCC→3.3V, GND→GND, SDA→GPIO21, SCL→GPIO22, AD0→GND
```

### Arduino Libraries
```
SparkFun MAX3010x (by SparkFun)
WebSockets (by Markus Sattler)
ArduinoJson (by Benoit Blanchon)
MPU6050 (by ElectronicCats)
```

---

## 🤖 Chatbot

The chatbot uses **zero external APIs** — pure rule-based NLP:
- Regex pattern matching
- Keyword scoring
- Multi-word phrase detection
- 12+ knowledge topics
- Rich markdown responses
- Follow-up suggestions

---

## 📊 Data Sources

| Dataset | Provider | License |
|---------|----------|---------|
| PTB-XL ECG Database | PhysioNet | Open Database License |
| MIT-BIH Arrhythmia Database | PhysioNet | Open Database License |

---

## ⚠️ Disclaimer

**This system is NOT a clinical diagnostic device.** It is intended for research and early-warning purposes only. All detections should be verified by a qualified medical professional. Do not use this to diagnose, treat, or manage any medical condition.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, TailwindCSS |
| Animation | Framer Motion |
| Charts | HTML5 Canvas (custom ECG renderer) |
| Hardware | ESP32 + MAX30102 + MPU6050 |
| Data | PTB-XL + MIT-BIH (PhysioNet) |
| ML | Python (scikit-learn, scipy, numpy) |
| Chatbot | Custom NLP (no API) |

---

Built with ❤️ as a Final Year Engineering Project
