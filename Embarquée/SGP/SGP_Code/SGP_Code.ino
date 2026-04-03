#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <MFRC522.h>

#define RST_PIN   26
#define SS_PIN    13
#define GreenLed 4
#define RedLed 16

MFRC522 rfid(SS_PIN, RST_PIN);
WebServer server(80);

const char* ssid = "Topnet_12P7";
const char* password = "123456789ee";
const char* apiGatewayUrl = "http://192.168.43.197:5200/neogest/api/pointage"; // Redirige bien vers l'ordinateur NeoGest

bool isAssignMode = false;
String assignUserId = "";

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  pinMode(RST_PIN, OUTPUT);
  digitalWrite(RST_PIN, LOW);
  delay(10);
  digitalWrite(RST_PIN, HIGH);
  delay(100);

  pinMode(GreenLed, OUTPUT);
  pinMode(RedLed, OUTPUT);
  
  SPI.begin(12, 27, 14, 13);  // SCK, MISO, MOSI, SS
  rfid.PCD_Init();
  
  // Connection WiFi
  Serial.print("Connexion au WiFi...");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connecté! IP: ");
  Serial.println(WiFi.localIP());

  // Configuration routes Serveur Web
  server.on("/mode/assign", HTTP_GET, handleAssignMode);
  server.on("/mode/assign", HTTP_OPTIONS, handleAssignMode);
  
  // CORS Fallback pour tout trafic OPTIONS orphelins
  server.onNotFound([]() {
    if (server.method() == HTTP_OPTIONS) {
      server.sendHeader("Access-Control-Allow-Origin", "*");
      server.sendHeader("Access-Control-Allow-Methods", "*");
      server.sendHeader("Access-Control-Allow-Headers", "*");
      server.send(204);
    } else {
      server.send(404, "text/plain", "Not Found");
    }
  });
  
  // server.enableCORS(true); // Désactivé car on gère les headers manuellement
  server.begin();
  
  Serial.println("SGP Prêt - Mode Pointage");
  digitalWrite(RedLed, HIGH);
}

void loop() {
  server.handleClient();
  
  if (rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {
    String tag = "";
    for (byte i = 0; i < rfid.uid.size; i++) {
      if (rfid.uid.uidByte[i] < 0x10) tag += "0";
      tag += String(rfid.uid.uidByte[i], HEX);
      if (i < rfid.uid.size - 1) tag += ":";
    }
    tag.toUpperCase();

    digitalWrite(GreenLed, HIGH);
    delay(200);
    digitalWrite(GreenLed, LOW);
    
    Serial.println("\n--- Badge Detecté ---");
    Serial.println("UID: " + tag);
    
    if (isAssignMode) {
      sendAssignRequest(tag);
      isAssignMode = false;
      assignUserId = "";
      Serial.println("Retour au Mode Pointage");
    } else {
      sendScanRequest(tag);
    }
    
    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
    delay(1000);
  }
}

void handleAssignMode() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  
  if (server.method() == HTTP_OPTIONS) {
    server.sendHeader("Access-Control-Allow-Methods", "*");
    server.sendHeader("Access-Control-Allow-Headers", "*");
    server.send(204);
    return;
  }

  if (server.hasArg("userId")) {
    assignUserId = server.arg("userId");
    isAssignMode = true;
    server.send(200, "text/plain", "Mode assignation activé pour userId: " + assignUserId);
    Serial.println("\n---> Mode ASSIGNATION pour ID: " + assignUserId);
  } else {
    server.send(400, "text/plain", "Paramètre userId manquant");
  }
}

void sendAssignRequest(String tag) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    String url = String(apiGatewayUrl) + "/assign";
    http.begin(url);
    http.addHeader("Content-Type", "application/json");
    
    String payload = "{\"userId\":\"" + assignUserId + "\", \"tag\":\"" + tag + "\"}";
    int httpResponseCode = http.POST(payload);
    
    if (httpResponseCode > 0) {
      Serial.println("Assignation OK! Code: " + String(httpResponseCode));
    } else {
      Serial.println("Erreur requête: " + String(http.errorToString(httpResponseCode).c_str()));
    }
    http.end();
  }
}

void sendScanRequest(String tag) {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    String url = String(apiGatewayUrl) + "/scan";
    http.begin(url);
    http.addHeader("Content-Type", "application/json");
    
    String payload = "{\"tag\":\"" + tag + "\"}";
    int httpResponseCode = http.POST(payload);
    
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Réponse POINTAGE: " + response);
      // On fait clignoter la LED verte pour succès
      digitalWrite(GreenLed, HIGH);
      delay(500);
      digitalWrite(GreenLed, LOW);
    } else {
      Serial.println("Erreur requête: " + String(http.errorToString(httpResponseCode).c_str()));
      digitalWrite(RedLed, HIGH);
      delay(500);
      digitalWrite(RedLed, LOW);
    }
    http.end();
  }
}