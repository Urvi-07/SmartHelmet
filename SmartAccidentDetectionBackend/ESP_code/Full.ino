#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <ESP8266WebServer.h>
#include <Wire.h>
#include <MPU6050.h>

MPU6050 mpu;
bool accidentSent = false;
unsigned long lastTrigger = 0;

ESP8266WebServer server(80);

const char* ssid = "Vatsal iPhone";
const char* password = "vatsal06";

// Location variables
String lat = "23.5266841";   // default (in case phone not used)
String lon = "72.4589428";
String names = "";
String phonenos = "";
String emails = "";
String relationships = "";

// ===== Receive location from phone =====
void handleData() {
  String Templat = server.arg("lat");
  String Templon = server.arg("lon");
  String tempNames = server.arg("names");
  String tempPhones = server.arg("phonenos");
  String tempEmails = server.arg("emails");
  String tempRelationships = server.arg("relationships");

  if (Templat != "" && Templon != "") {
    lat = Templat;
    lon = Templon;
    names = tempNames;
    phonenos = tempPhones;
    emails = tempEmails;
    relationships = tempRelationships;
  }else {
    Serial.println("Invalid data received");
    Serial.println("Using default Data");
    lat = "23.5266841";
    lon = "72.4589428";
  }
  Serial.println("Data updated:");
  Serial.println(lat + "," + lon);
  Serial.println("names=" + names);
  Serial.println("phonenos=" + phonenos);
  Serial.println("emails=" + emails);
  Serial.println("relationships=" + relationships);

  server.send(200, "text/plain", "OK");
}

// ===== Send Alert =====
void sendAlert() {
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClient client;
    HTTPClient http;

    String url = "http://172.20.10.3:8000/send-email";
    http.begin(client, url);
    http.addHeader("Content-Type", "application/json");

    String mapsLink = "https://maps.google.com/?q=" + lat + "," + lon;

    String json = "{";
    json += "\"to\":\"\",";
    json += "\"subject\":\"Accident Alert 🚨\",";
    json += "\"message\":\"Accident detected! Location: " + mapsLink + "\",";
    json += "\"names\":\"" + names + "\",";
    json += "\"phones\":\"" + phonenos + "\",";
    json += "\"emails\":\"" + emails + "\",";
    json += "\"relationships\":\"" + relationships + "\"";
    json += "}";

    int code = http.POST(json);

    Serial.println("Sending alert with location:");
    Serial.println("https://maps.google.com/?q=" + lat + "," + lon);

    Serial.println("HTTP Code: " + String(code));
    Serial.println("Response: " + http.getString());

    http.end();
  } else {
    Serial.println("WiFi not connected!");
  }
}

// ===== Setup =====
void setup() {
  Serial.begin(115200);

  pinMode(D7, OUTPUT);
  pinMode(D5, INPUT_PULLUP); // Button pin
  Wire.begin(D2, D1);  // SDA, SCL
  mpu.initialize();

  delay(1000);  // important for ESP8266
  Serial.println("MPU6050 initialized");
  Serial.println("MPU6050 ready");

  WiFi.begin(ssid, password);
  Serial.print("Connecting WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.print(".");
  }

  Serial.println("\nConnected!");
  Serial.print("ESP IP: ");
  Serial.println(WiFi.localIP());

  // Start server
  server.on("/location", handleData);
  server.begin();
}

// ===== Loop =====
void loop() {
  server.handleClient();
  int16_t ax, ay, az;
  int16_t gx, gy, gz;

  mpu.getMotion6(&ax, &ay, &az, &gx, &gy, &gz);

  // Convert to G-force approx
  float acc = sqrt(ax * ax + ay * ay + az * az) / 16384.0;

  Serial.println(acc);

  // ===== Accident Logic =====
  if (acc > 2.0 && !accidentSent) {
    Serial.println("🚨 ACCIDENT DETECTED! Waiting for cancel...");
    bool cancelled = false;
    for (int i = 0; i < 50; i++) {
      digitalWrite(D7, HIGH);
      delay(100);
      digitalWrite(D7, LOW);
      delay(100);
  
      if (digitalRead(D5) == LOW) {
        cancelled = true;
        Serial.println("❌ Alert cancelled");
        break;
      }
    }

    if (!cancelled) {
        sendAlert();
        Serial.println("✅ Alert sent");
        accidentSent = true;
        lastTrigger = millis();
    }
  }

  if (accidentSent && millis() - lastTrigger > 10000) {
    accidentSent = false;
  }

  delay(500);
}