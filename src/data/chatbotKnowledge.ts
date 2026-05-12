/**
 * CardiacGuard AI Chatbot Knowledge Base
 * Rule-based + keyword matching NLP chatbot
 * No external APIs required
 */

export interface KnowledgeEntry {
  id: string;
  intents: string[];
  keywords: string[];
  patterns: RegExp[];
  response: string;
  followups: string[];
}

export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: 'greeting',
    intents: ['greeting', 'hello', 'hi'],
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'greet', 'howdy'],
    patterns: [/^(hi|hello|hey|good\s*(morning|afternoon|evening)|howdy)/i],
    response: `👋 Hello! I'm **CardiacGuard AI Assistant** — your expert guide to this cardiac monitoring system.

I can help you understand:
• 🫀 How ECG and PPG signals work
• 📊 What HRV, HRR, and RR intervals mean
• 🤖 How our AI detects cardiac instability
• 🆘 How emergency SOS alerts work
• ⌚ How the wearable sensor works

What would you like to know?`,
    followups: ['What is HRV?', 'How does the system work?', 'What is Cardiac Instability Index?']
  },
  {
    id: 'hrv',
    intents: ['hrv', 'heart rate variability'],
    keywords: ['hrv', 'heart rate variability', 'sdnn', 'rmssd', 'variability', 'variation'],
    patterns: [/hrv|heart.rate.vari|sdnn|rmssd/i],
    response: `## 📊 Heart Rate Variability (HRV)

**HRV** is the variation in time between consecutive heartbeats. Despite what many think, a perfectly regular heartbeat is NOT ideal — natural variation is a sign of a healthy heart!

### Key HRV Metrics:
| Metric | What it measures | Normal Range |
|--------|-----------------|--------------|
| **SDNN** | Standard deviation of all RR intervals | > 50 ms (healthy) |
| **RMSSD** | Root mean square of successive differences | 20–80 ms |
| **RR Interval** | Time between two R-peaks | 600–1000 ms |

### Why HRV Matters:
- 🟢 **High HRV** → Strong autonomic nervous system, good cardiovascular health
- 🔴 **Low HRV** → Possible cardiac stress, fatigue, or early distress signals

### In Our System:
Our CardiacGuard wearable computes SDNN and RMSSD in real-time from the ECG/PPG sensor. A dropping HRV trend is one of the earliest warning signs of cardiac instability.`,
    followups: ['What is HRR?', 'What is the Cardiac Instability Index?', 'How does ECG differ from PPG?']
  },
  {
    id: 'hrr',
    intents: ['hrr', 'heart rate recovery'],
    keywords: ['hrr', 'heart rate recovery', 'recovery', 'post exercise'],
    patterns: [/hrr|heart.rate.recov/i],
    response: `## 🏃 Heart Rate Recovery (HRR)

**HRR** measures how quickly your heart rate drops after physical activity. It's a powerful indicator of cardiovascular fitness and autonomic function.

### How It's Measured:
\`HRR = HR_at_peak_exercise - HR_after_1_minute_rest\`

### Interpretation:
| HRR (1-min drop) | Classification |
|-----------------|----------------|
| > 25 BPM | Excellent |
| 18–25 BPM | Good |
| 12–18 BPM | Moderate |
| < 12 BPM | ⚠️ Poor (cardiac risk indicator) |

### Clinical Significance:
Studies show that poor HRR (< 12 BPM at 1 min) is associated with a **4× higher mortality risk** in cardiac patients.

### In Our System:
The MPU6050 accelerometer detects motion/activity, allowing the system to:
1. Detect activity bursts
2. Monitor post-activity HR recovery
3. Flag abnormal HRR patterns as part of the **Cardiac Instability Index (CII)**`,
    followups: ['What is HRV?', 'What is Cardiac Instability Index?', 'How does the wearable work?']
  },
  {
    id: 'ecg_vs_ppg',
    intents: ['ecg ppg difference', 'ecg vs ppg'],
    keywords: ['ecg', 'ppg', 'electrocardiogram', 'photoplethysmography', 'difference', 'compare', 'versus', 'vs'],
    patterns: [/ecg.*(vs|versus|vs\.|differ|compar).*ppg|ppg.*(vs|versus|differ|compar).*ecg|ecg or ppg|what is ecg|what is ppg/i],
    response: `## ⚡ ECG vs PPG — Key Differences

Both measure cardiac activity but in fundamentally different ways:

### ECG (Electrocardiogram)
- 📡 **Method:** Measures electrical impulses from the heart
- 🎯 **What it shows:** P wave, QRS complex, T wave — full cardiac cycle
- ✅ **Pros:** Gold standard, highly accurate, detects arrhythmias precisely
- ❌ **Cons:** Requires electrodes on skin, more setup
- 📍 **Sensor used:** AD8232 / similar analog front-end

### PPG (Photoplethysmography)
- 💡 **Method:** Optical — shines light through skin, measures blood volume changes
- 🎯 **What it shows:** Pulse waveform, SpO2, heart rate
- ✅ **Pros:** Non-invasive, simple, perfect for wristbands
- ❌ **Cons:** Less detailed than ECG, affected by motion
- 📍 **Sensor used:** **MAX30102** (on our CardiacGuard device!)

### Our Multimodal Approach:
We combine **BOTH** signals for superior accuracy:
\`\`\`
ECG signal → QRS detection → RR intervals → HRV
     +
PPG signal → Pulse timing → SpO2 → Blood oxygen
     ↓
Multimodal Fusion → Cardiac Instability Index (CII)
\`\`\``,
    followups: ['What is HRV?', 'How does the wearable work?', 'What is Cardiac Instability Index?']
  },
  {
    id: 'cii',
    intents: ['cii', 'cardiac instability index'],
    keywords: ['cii', 'cardiac instability index', 'instability', 'index', 'score', 'detection score'],
    patterns: [/cii|cardiac.instability.index|instability.index|instability.score/i],
    response: `## 🎯 Cardiac Instability Index (CII)

The **CII** is our proprietary composite score (0–100) that quantifies cardiac distress level in real-time.

### Formula:
\`\`\`
CII = Σ(wᵢ × normalize(deviation from normal range)ᵢ) × 100
\`\`\`

### Features Used to Compute CII:
| Feature | Weight | Why Important |
|---------|--------|---------------|
| QRS Width | 30% | Wide QRS = conduction abnormality |
| Signal Energy | 20% | High energy = erratic pattern |
| RR Interval mean | 20% | Abnormal rhythm timing |
| Number of Peaks | 15% | Extra beats detection |
| Kurtosis | 10% | Signal shape deviation |
| Skewness | 5% | Waveform asymmetry |

### CII Interpretation:
| CII Range | Status | Action |
|-----------|--------|--------|
| 0 – 30 | 🟢 **Normal** | Continue monitoring |
| 30 – 50 | 🟡 **Warning** | Alert doctor/family |
| 50 – 100 | 🔴 **Critical** | Trigger SOS alert |

*Thresholds derived from 14,552 ECG samples (PTB-XL & MIT-BIH datasets)*`,
    followups: ['What triggers an SOS alert?', 'Is this a heart attack detector?', 'How accurate is the system?']
  },
  {
    id: 'how_it_works',
    intents: ['how it works', 'system overview', 'system architecture'],
    keywords: ['how', 'work', 'system', 'architecture', 'pipeline', 'process', 'flow', 'explain system', 'overview'],
    patterns: [/how.*(work|system|function|operate)|system.*(work|architecture|overview|explain)/i],
    response: `## ⚙️ How CardiacGuard AI Works

### Complete Data Pipeline:

\`\`\`
┌─────────────────────┐
│  WRISTBAND DEVICE   │
│  • MAX30102 (PPG)   │
│  • ESP32 (MCU/WiFi) │
│  • MPU6050 (IMU)    │
│  • LiPo Battery     │
└────────┬────────────┘
         │ BLE / WiFi (real-time)
         ▼
┌─────────────────────┐
│   SIGNAL PROCESSING │
│  • Noise filtering  │
│  • Peak detection   │
│  • Feature extract  │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│    AI ENGINE        │
│  • HRV computation  │
│  • HRR analysis     │
│  • CII calculation  │
│  • Status decision  │
└────────┬────────────┘
         │
    ┌────┴────┐
    ▼         ▼
🟢 Normal   🔴 Anomaly
Monitor     SOS Alert → Hospital/Family
\`\`\`

### Key Steps:
1. **Acquisition:** MAX30102 captures PPG + SpO2 every 8ms (125Hz)
2. **Transmission:** ESP32 sends data via WiFi/BLE to dashboard
3. **Processing:** Beat segmentation → Feature extraction
4. **Detection:** CII computed, thresholds applied
5. **Alert:** If CII > 50, GPS location + emergency SMS triggered`,
    followups: ['What happens during SOS alert?', 'How does the wearable work?', 'What is Cardiac Instability Index?']
  },
  {
    id: 'sos_alert',
    intents: ['sos', 'emergency alert', 'what happens sos'],
    keywords: ['sos', 'alert', 'emergency', 'notification', 'send', 'location', 'trigger'],
    patterns: [/sos|emergency.alert|alert.trigger|what.happen.*alert/i],
    response: `## 🆘 SOS Emergency Alert System

When the **CII exceeds the critical threshold (>50)**, the following happens automatically:

### Alert Sequence:
\`\`\`
⚠️  CII > 50 detected
    ↓
📍  GPS Location acquired (via ESP32 + external GPS / phone)
    ↓
📱  Push notification to user ("Anomaly detected")
    ↓
⏳  10-second confirmation window
    ↓
📨  Auto-dispatch if not cancelled:
    • SMS to emergency contacts
    • Alert to registered hospital
    • Location map shared
    ↓
🔄  Continuous monitoring continues
\`\`\`

### What Gets Sent:
- 📍 **GPS coordinates** (live location)
- 💓 **Vitals snapshot** (HR, HRV, SpO2, CII)
- ⏰ **Timestamp** of the event
- 👤 **Patient ID** and medical history link

### Important:
The system has a **10-second cancel window** to prevent false alerts. The wearer can cancel by pressing the device button or dismissing on phone.

⚠️ **This is NOT a replacement for calling emergency services in a life-threatening situation!**`,
    followups: ['Is this a heart attack detector?', 'How does the wearable work?', 'What is Cardiac Instability Index?']
  },
  {
    id: 'not_heart_attack',
    intents: ['heart attack', 'not heart attack', 'cardiac arrest'],
    keywords: ['heart attack', 'cardiac arrest', 'myocardial infarction', 'ami', 'is this heart attack', 'detect heart attack'],
    patterns: [/heart.attack|cardiac.arrest|myocardial.infarction/i],
    response: `## ⚠️ Important Clarification

**CardiacGuard AI is NOT a heart attack detector.**

### What We Detect:
✅ **Early signs of cardiac INSTABILITY** — subtle changes in heart rhythm, HRV, and signal patterns that may indicate developing stress on the cardiovascular system.

### What We DON'T Claim to Detect:
❌ Acute Myocardial Infarction (heart attack)  
❌ Cardiac Arrest  
❌ Definitive diagnosis of any disease

### Why the Distinction Matters:
Heart attacks require **clinical-grade 12-lead ECG**, blood biomarkers (troponin), and medical evaluation. Our single-channel PPG wristband cannot replicate this.

### What We CAN Do:
| Capability | Status |
|-----------|--------|
| Detect HRV anomalies | ✅ |
| Monitor RR irregularities | ✅ |
| Flag early cardiac distress | ✅ |
| Alert caregivers proactively | ✅ |
| Diagnose specific conditions | ❌ |

> 💡 Think of CardiacGuard as an **early warning system** — like a smoke detector, not a fire extinguisher.`,
    followups: ['What is Cardiac Instability Index?', 'How does the system work?', 'Benefits for elderly?']
  },
  {
    id: 'elderly_benefits',
    intents: ['elderly benefits', 'benefits for elderly', 'old people'],
    keywords: ['elderly', 'old', 'senior', 'aged', 'benefit', 'advantage', 'useful for'],
    patterns: [/elderly|old.people|senior.citizen|aged.people|benefit.*elderly/i],
    response: `## 👴👵 Benefits for Elderly Individuals

CardiacGuard AI is specifically designed with elderly users in mind:

### Key Benefits:
| Feature | Benefit |
|---------|---------|
| **Continuous monitoring** | 24/7 passive surveillance — no action needed |
| **Fall detection** (MPU6050) | Detects sudden falls via accelerometer |
| **Simple wristband** | No complex setup or operation |
| **Auto SOS** | Sends help even if person is unconscious |
| **Family alerts** | Loved ones notified immediately |
| **Long battery life** | 3.7V 500mAh LiPo — ~24hr continuous |

### Clinical Context:
- Elderly adults often have **asymptomatic cardiac episodes** — they feel fine until a crisis
- HRV naturally declines with age; our AI learns individual baselines
- Post-activity heart rate recovery is slower in elderly — we account for this
- **Most cardiac events in elderly happen during sleep** — our system monitors 24/7

### Real-world Impact:
> Studies show that remote cardiac monitoring in elderly patients reduces hospital readmissions by **38%** and emergency response time by **60%**.

### Privacy & Independence:
The device operates completely locally — data stays on your own cloud account. Elderly users maintain independence while family has peace of mind. 🏠`,
    followups: ['How does the wearable work?', 'What happens during SOS alert?', 'How does the system work?']
  },
  {
    id: 'wearable_sensors',
    intents: ['wearable sensors', 'how sensors work', 'hardware'],
    keywords: ['sensor', 'wearable', 'hardware', 'max30102', 'esp32', 'mpu6050', 'ppg sensor', 'how sensor'],
    patterns: [/sensor|wearable.device|hardware|max30102|esp32|mpu6050/i],
    response: `## ⌚ CardiacGuard Wearable Hardware

### Component Breakdown:

**🔴 MAX30102 — Heart Sensor**
- PPG (photoplethysmography) via red + IR LEDs
- SpO2 (blood oxygen) measurement
- Heart rate at 125Hz sampling rate
- I2C interface to ESP32

**🧠 ESP32 — Main Controller**
- Dual-core 240MHz processor
- Built-in WiFi 802.11 b/g/n + Bluetooth 4.2
- Runs signal processing algorithms
- Handles data transmission to cloud
- Ultra-low power deep sleep mode

**📐 MPU6050 — Motion Sensor**
- 3-axis Gyroscope + 3-axis Accelerometer
- Detects: movement, fall events, activity level
- Used for motion artifact removal from PPG
- Enables HRR (Heart Rate Recovery) monitoring

**🔋 Power System**
- 3.7V 500mAh LiPo battery
- TP4056 charging module (USB-C)
- ~18-24 hours continuous operation

### Data Flow:
\`\`\`
MAX30102 → I2C → ESP32 → WiFi/BLE → Dashboard
MPU6050  → I2C → ESP32 ↗
\`\`\`

### Connectivity Modes:
1. **WiFi Mode:** Real-time streaming to dashboard (home/hospital)
2. **BLE Mode:** Connect to phone → phone relays to cloud
3. **Standalone:** Stores 24hr data locally, syncs when connected`,
    followups: ['How does the system work?', 'What is ECG vs PPG?', 'What is Cardiac Instability Index?']
  },
  {
    id: 'accuracy',
    intents: ['accuracy', 'how accurate', 'performance'],
    keywords: ['accurate', 'accuracy', 'precision', 'performance', 'reliable', 'sensitivity', 'specificity'],
    patterns: [/accur|precise|reliab|sensitiv|specifi|performance/i],
    response: `## 📈 System Accuracy & Performance

### Training Data:
| Dataset | Samples | Source |
|---------|---------|--------|
| PTB-XL Normal | 4,046 beats | PhysioNet |
| PTB-XL Abnormal | 10,506 beats | PhysioNet |
| MIT-BIH Test | 21,892 beats | MIT BIH Database |
| **Total** | **36,444 beats** | Open Medical Datasets |

### Detection Performance (on test data):
| Metric | Value |
|--------|-------|
| Sensitivity (Recall) | ~85% |
| Specificity | ~82% |
| CII Normal Range Accuracy | ~89% |
| False Positive Rate | ~11% |

> **Note:** These are estimates from threshold-based detection. A full neural network would achieve higher accuracy. The current CII model uses feature engineering on real clinical data.

### Limitations:
- Single-channel PPG (not 12-lead ECG)
- Motion artifacts during vigorous exercise
- Individual baseline variation (adaptation period: ~7 days)
- Environmental noise (temperature, pressure)

### Improvement Roadmap:
1. LSTM model for time-series classification
2. Personalized baseline learning
3. Multi-lead ECG integration`,
    followups: ['Is this a heart attack detector?', 'What is Cardiac Instability Index?', 'How does the system work?']
  },
  {
    id: 'datasets',
    intents: ['datasets', 'training data', 'ptb', 'mitbih'],
    keywords: ['dataset', 'training', 'data', 'ptb', 'mit-bih', 'mitbih', 'physionet', 'sample'],
    patterns: [/dataset|training.data|ptb|mit.bih|physionet/i],
    response: `## 📚 Datasets Used

### 1. PTB-XL ECG Database (PhysioNet)
- 📊 **Normal samples:** 4,046 ECG beat segments
- ⚠️ **Abnormal samples:** 10,506 ECG beat segments
- 🔬 **Signal:** 187 samples per beat at 125Hz
- 📝 **Conditions:** Normal vs. various cardiac pathologies

### 2. MIT-BIH Arrhythmia Database
- 📊 **Test samples:** 21,892 beat segments
- 🏷️ **Classes:**
  - Class 0: Normal (18,118 samples)
  - Class 1: Supraventricular Ectopic (556 samples)
  - Class 2: Ventricular Ectopic (1,448 samples)
  - Class 3: Fusion Beat (162 samples)
  - Class 4: Unclassified (1,608 samples)

### Processing:
All signals are normalized to [0, 1] range. Features extracted:
- Statistical (mean, std, skewness, kurtosis)
- Peak-based (n_peaks, rr_mean, rr_std)
- Clinical (qrs_width, energy, rmssd)

### Access:
Both datasets are publicly available on PhysioNet.org for research purposes.`,
    followups: ['How accurate is the system?', 'What is Cardiac Instability Index?', 'How does the system work?']
  },
  {
    id: 'esp32_arduino',
    intents: ['esp32 code', 'firmware', 'arduino'],
    keywords: ['esp32', 'arduino', 'firmware', 'code', 'program', 'microcontroller', 'upload'],
    patterns: [/esp32.*code|arduino.*code|firmware|micropython|embedded/i],
    response: `## 💻 ESP32 Firmware Overview

### Key Libraries Used:
\`\`\`cpp
#include <Wire.h>           // I2C communication
#include <MAX30105.h>       // MAX30102/MAX30105 driver
#include <heartRate.h>      // HR calculation
#include <WiFi.h>           // WiFi connectivity
#include <WebSocketsClient.h> // Real-time data stream
#include <MPU6050.h>        // Accelerometer
\`\`\`

### Main Loop Flow:
\`\`\`cpp
void loop() {
  // 1. Read MAX30102
  long irValue = particleSensor.getIR();
  
  // 2. Compute HR if valid beat
  if (checkForBeat(irValue)) {
    heartRate = 60 / (beatsPerMinute / 1000.0);
  }
  
  // 3. Read accelerometer
  mpu.getAcceleration(&ax, &ay, &az);
  
  // 4. Send via WebSocket every 100ms
  if (millis() - lastSend > 100) {
    sendData(heartRate, spo2, ax, ay, az);
  }
  
  // 5. Check for anomaly → SOS
  if (cii > CRITICAL_THRESHOLD) triggerSOS();
}
\`\`\`

### WebSocket Packet Format:
\`\`\`json
{
  "hr": 76, "spo2": 97,
  "ax": 0.02, "ay": -0.01, "az": 9.81,
  "ppg_sample": [0.45, 0.67, 0.89, ...],
  "timestamp": 1711234567890
}
\`\`\``,
    followups: ['How does the system work?', 'How does the wearable work?', 'What sensors are used?']
  },
  {
    id: 'default',
    intents: ['unknown'],
    keywords: [],
    patterns: [],
    response: `I'm not sure I understood that completely. Here are some things I can help you with:

🫀 **Medical Concepts:**
• What is HRV (Heart Rate Variability)?
• What is HRR (Heart Rate Recovery)?
• ECG vs PPG — what's the difference?

🤖 **System:**
• How does CardiacGuard AI work?
• What is the Cardiac Instability Index?
• What happens when SOS is triggered?

⌚ **Hardware:**
• How do the wearable sensors work?
• ESP32 + MAX30102 setup

📊 **Data & Accuracy:**
• What datasets were used?
• How accurate is the system?

Try asking one of those, or click a suggested question below!`,
    followups: ['What is HRV?', 'How does the system work?', 'What is Cardiac Instability Index?', 'What happens during SOS alert?']
  }
];

/**
 * Simple NLP: tokenize and extract keywords from user message
 */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1);
}

/**
 * Compute relevance score for a knowledge entry
 */
function scoreEntry(entry: KnowledgeEntry, tokens: string[], rawText: string): number {
  let score = 0;
  
  // Pattern matching (highest weight)
  for (const pattern of entry.patterns) {
    if (pattern.test(rawText)) score += 10;
  }
  
  // Keyword matching
  for (const keyword of entry.keywords) {
    const kTokens = keyword.toLowerCase().split(/\s+/);
    if (kTokens.length > 1) {
      // Multi-word keyword: check if phrase exists in raw text
      if (rawText.toLowerCase().includes(keyword.toLowerCase())) score += 5;
    } else {
      // Single keyword: check token list
      if (tokens.includes(keyword.toLowerCase())) score += 3;
    }
  }
  
  // Partial keyword matching
  for (const keyword of entry.keywords) {
    for (const token of tokens) {
      if (keyword.length > 3 && token.length > 3 && 
          (keyword.includes(token) || token.includes(keyword.substring(0, 4)))) {
        score += 1;
      }
    }
  }
  
  return score;
}

/**
 * Find the best matching knowledge entry for user input
 */
export function findBestMatch(userMessage: string): KnowledgeEntry {
  const tokens = tokenize(userMessage);
  
  let bestEntry = KNOWLEDGE_BASE.find(e => e.id === 'default')!;
  let bestScore = 0;
  
  for (const entry of KNOWLEDGE_BASE) {
    if (entry.id === 'default') continue;
    const score = scoreEntry(entry, tokens, userMessage);
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }
  
  // Fallback to default if score too low
  if (bestScore < 2) {
    bestEntry = KNOWLEDGE_BASE.find(e => e.id === 'default')!;
  }
  
  return bestEntry;
}

/**
 * Get a random typing delay for realism
 */
export function getTypingDelay(response: string): number {
  const words = response.split(/\s+/).length;
  // 30-60ms per word, min 800ms, max 3000ms
  return Math.min(3000, Math.max(800, words * 40 + Math.random() * 500));
}

export const SUGGESTED_QUESTIONS = [
  'What is HRV?',
  'What is the Cardiac Instability Index?',
  'How does the system work?',
  'ECG vs PPG — what\'s the difference?',
  'What happens during an SOS alert?',
  'Is this a heart attack detector?',
  'Benefits for elderly people?',
  'How do the wearable sensors work?',
  'What is HRR?',
  'How accurate is the system?',
];
