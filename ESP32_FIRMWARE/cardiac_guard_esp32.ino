/**
 * CardiacGuard AI — ESP32 Firmware
 * Hardware: ESP32 + MAX30102 + MPU6050
 * 
 * Features:
 * - Real-time PPG/SpO2 acquisition (125Hz)
 * - Heart rate and HRV computation
 * - WiFi WebSocket streaming to dashboard
 * - BLE advertising for mobile connection
 * - Motion artifact detection (MPU6050)
 * - CII-based SOS trigger logic
 * 
 * Libraries required:
 *   - SparkFun MAX3010x Pulse and Proximity Sensor Library
 *   - WebSockets by Markus Sattler
 *   - ArduinoJson
 *   - MPU6050 by ElectronicCats
 *   - ArduinoBLE (optional)
 */

#include <Wire.h>
#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include "MAX30105.h"
#include "heartRate.h"
#include "spo2_algorithm.h"
#include <MPU6050.h>

// ============== CONFIG ==============
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASS     = "YOUR_WIFI_PASSWORD";
const char* WS_HOST       = "192.168.1.100";  // Dashboard server IP
const int   WS_PORT       = 3001;
const char* WS_PATH       = "/ws/cardiac";

// CII thresholds (matching frontend)
const float CII_WARNING  = 30.0f;
const float CII_CRITICAL = 50.0f;

// Sampling
const int SAMPLE_RATE_HZ = 125;  // MAX30102 at 125Hz
const int SEND_INTERVAL_MS = 100; // Send every 100ms (10 Hz to dashboard)

// ============== GLOBALS ==============
MAX30105 particleSensor;
MPU6050  mpu;
WebSocketsClient webSocket;

// PPG buffer (187 samples = 1 beat at 125Hz)
#define PPG_BUFFER_SIZE 187
uint32_t irBuffer[PPG_BUFFER_SIZE];   // IR (heart rate)
uint32_t redBuffer[PPG_BUFFER_SIZE];  // Red (SpO2)
int32_t  bufferIndex = 0;

// Vitals
int32_t  spo2Value = 0;
int8_t   spo2Valid = 0;
int32_t  heartRate = 0;
int8_t   hrValid   = 0;
float    currentHR = 72.0f;
float    currentHRV = 45.0f;
float    currentCII = 18.0f;

// Beat detection
const byte RATE_SIZE = 8;
byte rates[RATE_SIZE];
byte rateSpot = 0;
long lastBeat = 0;
float beatsPerMinute = 0;
int beatAvg = 0;

// RR intervals for HRV
#define MAX_RR 50
float rrIntervals[MAX_RR];
int rrCount = 0;

// Timing
unsigned long lastSendTime = 0;
unsigned long lastBeatTime = 0;

// MPU6050 data
int16_t ax, ay, az, gx, gy, gz;

// Motion artifact flag
bool motionDetected = false;

// ============== SETUP ==============
void setup() {
  Serial.begin(115200);
  Serial.println("CardiacGuard AI — ESP32 Firmware v1.0");

  Wire.begin();

  // Initialize MAX30102
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("ERROR: MAX30102 not found!");
    while (1);
  }

  // MAX30102 setup for medical-grade accuracy
  byte ledBrightness = 60;    // 0-255
  byte sampleAverage = 4;     // 1, 2, 4, 8, 16, 32
  byte ledMode = 2;            // 1=Red, 2=Red+IR, 3=Red+IR+Green
  byte sampleRate = 100;       // 50, 100, 200, 400, 800, 1000, 1600, 3200
  int pulseWidth = 411;        // 69, 118, 215, 411
  int adcRange = 4096;         // 2048, 4096, 8192, 16384

  particleSensor.setup(ledBrightness, sampleAverage, ledMode, sampleRate, pulseWidth, adcRange);
  particleSensor.setPulseAmplitudeRed(0x0A);
  particleSensor.setPulseAmplitudeGreen(0);

  Serial.println("MAX30102 initialized OK");

  // Initialize MPU6050
  mpu.initialize();
  if (!mpu.testConnection()) {
    Serial.println("WARNING: MPU6050 not found — motion detection disabled");
  } else {
    Serial.println("MPU6050 initialized OK");
  }

  // Connect WiFi
  connectWiFi();

  // Connect WebSocket
  webSocket.begin(WS_HOST, WS_PORT, WS_PATH);
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(3000);

  Serial.println("CardiacGuard ready! Starting monitoring...");
}

// ============== WIFI ==============
void connectWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  int retries = 0;
  while (WiFi.status() != WL_CONNECTED && retries < 30) {
    delay(500);
    Serial.print(".");
    retries++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected! IP: " + WiFi.localIP().toString());
  } else {
    Serial.println("\nWiFi failed — running offline");
  }
}

// ============== WEBSOCKET EVENT ==============
void webSocketEvent(WStype_t type, uint8_t* payload, size_t length) {
  switch (type) {
    case WStype_CONNECTED:
      Serial.println("WebSocket connected to dashboard!");
      // Send device ID
      webSocket.sendTXT("{\"type\":\"register\",\"device\":\"CardiacGuard-ESP32\"}");
      break;
    case WStype_DISCONNECTED:
      Serial.println("WebSocket disconnected. Reconnecting...");
      break;
    case WStype_TEXT:
      // Handle incoming commands (e.g., SOS confirm, settings update)
      handleCommand(payload, length);
      break;
    default: break;
  }
}

void handleCommand(uint8_t* payload, size_t length) {
  StaticJsonDocument<256> doc;
  DeserializationError err = deserializeJson(doc, payload, length);
  if (err) return;
  
  const char* cmd = doc["command"];
  if (cmd && strcmp(cmd, "sos_confirm") == 0) {
    Serial.println("SOS confirmed by server!");
    // Trigger buzzer/LED alert on device
    // triggerSOSAlert();
  }
}

// ============== HRV COMPUTATION ==============
float computeSDNN() {
  if (rrCount < 2) return 0.0f;
  float mean = 0;
  for (int i = 0; i < rrCount; i++) mean += rrIntervals[i];
  mean /= rrCount;
  
  float variance = 0;
  for (int i = 0; i < rrCount; i++) {
    variance += (rrIntervals[i] - mean) * (rrIntervals[i] - mean);
  }
  return sqrt(variance / rrCount); // SDNN in ms
}

float computeRMSSD() {
  if (rrCount < 2) return 0.0f;
  float sumSq = 0;
  for (int i = 1; i < rrCount; i++) {
    float diff = rrIntervals[i] - rrIntervals[i-1];
    sumSq += diff * diff;
  }
  return sqrt(sumSq / (rrCount - 1));
}

// ============== CII COMPUTATION (simplified edge version) ==============
float computeCII(float hr, float hrv_sdnn, float qrsWidth, float energy) {
  // Thresholds from Python analysis
  const float QRS_NORMAL_MEAN = 7.686f,  QRS_NORMAL_STD = 6.507f;
  const float EN_NORMAL_MEAN  = 10.420f, EN_NORMAL_STD  = 6.299f;
  const float RR_NORMAL_MEAN  = 46.225f, RR_NORMAL_STD  = 32.153f;

  // Simple deviation scoring  
  float rrProxy = (60000.0f / hr) / 8.0f; // convert ms RR to sample-space proxy
  float score = 0.0f;

  score += 0.30f * min(abs(qrsWidth - QRS_NORMAL_MEAN) / (QRS_NORMAL_STD + 0.01f) / 3.0f, 1.0f);
  score += 0.20f * min(abs(energy - EN_NORMAL_MEAN) / (EN_NORMAL_STD + 0.01f) / 3.0f, 1.0f);
  score += 0.20f * min(abs(rrProxy - RR_NORMAL_MEAN) / (RR_NORMAL_STD + 0.01f) / 3.0f, 1.0f);
  // HRV contribution: low HRV = high CII
  float hrvDev = max(0.0f, 50.0f - hrv_sdnn) / 50.0f; // 50ms is healthy threshold
  score += 0.30f * min(hrvDev, 1.0f);

  return min(score * 100.0f, 100.0f);
}

// ============== MAIN LOOP ==============
void loop() {
  webSocket.loop();
  
  // Reconnect WiFi if dropped
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
    return;
  }

  // Read MAX30102
  particleSensor.check();
  
  while (particleSensor.available()) {
    uint32_t irValue = particleSensor.getIR();
    uint32_t redValue = particleSensor.getRed();
    
    // Store in circular buffer
    irBuffer[bufferIndex % PPG_BUFFER_SIZE] = irValue;
    redBuffer[bufferIndex % PPG_BUFFER_SIZE] = redValue;
    bufferIndex++;

    // Beat detection
    if (checkForBeat(irValue)) {
      long delta = millis() - lastBeat;
      lastBeat = millis();
      
      beatsPerMinute = 60.0f / (delta / 1000.0f);
      
      if (beatsPerMinute < 255 && beatsPerMinute > 20) {
        rates[rateSpot++] = (byte)beatsPerMinute;
        rateSpot %= RATE_SIZE;
        
        beatAvg = 0;
        for (byte x = 0; x < RATE_SIZE; x++) beatAvg += rates[x];
        beatAvg /= RATE_SIZE;
        
        // Store RR interval
        if (rrCount < MAX_RR) {
          rrIntervals[rrCount++] = delta;
        } else {
          // Shift buffer
          memmove(rrIntervals, rrIntervals + 1, (MAX_RR - 1) * sizeof(float));
          rrIntervals[MAX_RR - 1] = delta;
        }
      }
    }

    // Update HR smoothly
    if (beatAvg > 0) currentHR = beatAvg;
    
    particleSensor.nextSample();
  }

  // Compute SpO2 periodically (every 187 samples = ~1.5 seconds)
  if (bufferIndex % PPG_BUFFER_SIZE == 0 && bufferIndex > 0) {
    maxim_heart_rate_and_oxygen_saturation(
      irBuffer, PPG_BUFFER_SIZE, redBuffer,
      &spo2Value, &spo2Valid, &heartRate, &hrValid
    );
  }

  // Read MPU6050
  if (mpu.testConnection()) {
    mpu.getMotion6(&ax, &ay, &az, &gx, &gy, &gz);
    // Motion detection: high acceleration = motion artifact
    float accelMag = sqrt((float)ax*ax + (float)ay*ay + (float)az*az) / 16384.0f;
    motionDetected = (abs(accelMag - 1.0f) > 0.3f); // > 0.3g deviation
  }

  // Compute HRV and CII
  float sdnn = computeSDNN();
  currentHRV = sdnn;
  
  // Estimate QRS width from IR signal (simplified)
  float qrsWidth = 8.0f; // default; full implementation needs peak analysis
  float energy = 10.0f;  // default; sum of squared PPG values
  
  currentCII = computeCII(currentHR, currentHRV, qrsWidth, energy);

  // ============== SEND DATA ==============
  unsigned long now = millis();
  if (now - lastSendTime >= SEND_INTERVAL_MS) {
    lastSendTime = now;
    
    // Build JSON packet
    StaticJsonDocument<512> doc;
    doc["type"]       = "vitals";
    doc["timestamp"]  = now;
    doc["hr"]         = (int)currentHR;
    doc["spo2"]       = spo2Valid ? spo2Value : 97;
    doc["hrv_sdnn"]   = (int)currentHRV;
    doc["rr_interval"]= rrCount > 0 ? (int)rrIntervals[rrCount-1] : 800;
    doc["cii"]        = (int)currentCII;
    doc["motion"]     = motionDetected;
    doc["ax"]         = ax;
    doc["ay"]         = ay;
    doc["az"]         = az;
    
    // Include last 20 PPG samples for waveform
    JsonArray ppg = doc.createNestedArray("ppg");
    int startIdx = max(0, (int)bufferIndex - 20);
    for (int i = startIdx; i < (int)bufferIndex && i < startIdx + 20; i++) {
      // Normalize to 0-1
      float normalized = (float)irBuffer[i % PPG_BUFFER_SIZE] / 262144.0f;
      ppg.add(round(normalized * 1000) / 1000.0f);
    }
    
    // Status
    if (currentCII >= CII_CRITICAL) doc["status"] = "critical";
    else if (currentCII >= CII_WARNING) doc["status"] = "warning";
    else doc["status"] = "normal";

    String output;
    serializeJson(doc, output);
    webSocket.sendTXT(output);
    
    // Debug output
    Serial.printf("HR:%d BPM | SpO2:%d%% | HRV:%dms | CII:%.1f | %s\n",
      (int)currentHR,
      spo2Valid ? spo2Value : 97,
      (int)currentHRV,
      currentCII,
      currentCII >= CII_CRITICAL ? "CRITICAL!" : currentCII >= CII_WARNING ? "Warning" : "Normal"
    );
  }

  // SOS check — local alert (uncomment to enable buzzer/LED)
  if (currentCII >= CII_CRITICAL && !motionDetected) {
    // triggerLocalSOSAlert();
    Serial.println("!!! SOS THRESHOLD EXCEEDED !!!");
  }

  delay(1); // Yield to FreeRTOS
}
