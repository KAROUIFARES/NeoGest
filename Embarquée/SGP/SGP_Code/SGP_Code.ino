#include <WiFi.h>
#include <WebServer.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <MFRC522.h>
#include <LiquidCrystal.h>

#define RST_PIN   26
#define SS_PIN    13
#define GreenLed 4
#define RedLed 16

// LCD Pins: RS, E, D4, D5, D6, D7
LiquidCrystal lcd(32, 33, 18, 19, 21, 22);

MFRC522 rfid(SS_PIN, RST_PIN);
WebServer server(80);

const char* ssid = "Topnet_12P7";
const char* password = "123456789ee";
const char* apiGatewayUrl = "http://192.168.43.197:5200/neogest/api/pointage"; // Redirige bien vers l'ordinateur NeoGest

bool isAssignMode = false;
String assignUserId = "";

void setup() {
  Serial.begin(115200);
  
  // Initialize LCD with delays for ESP32 speed
  lcd.begin(16, 2);
  delay(100); 
  displayLCD("NeoGest SGP", "Initializing...");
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
  displayLCD("WiFi Connect...", "");
  
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
    lcd.setCursor(WiFi.status() == WL_CONNECTED ? 0 : (millis()/500)%16, 1);
    lcd.print(".");
  }
  Serial.println("\nWiFi connecté! IP: ");
  Serial.println(WiFi.localIP());
  displayLCD("WiFi Connected!", WiFi.localIP().toString());
  delay(2000);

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
  displayLCD("Mode Pointage", "Pret pour scan");
  digitalWrite(RedLed, HIGH);
  WiFi.setAutoReconnect(true);
}

void checkWiFi() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi perdu, reconnexion...");
    displayLCD("WiFi Lost", "Reconnecting...");
    // La reconnexion se fait normalement via setAutoReconnect, 
    // mais on force un petit check visuel
    int retry = 0;
    while (WiFi.status() != WL_CONNECTED && retry < 10) {
      delay(500);
      Serial.print(".");
      retry++;
    }
    if (WiFi.status() == WL_CONNECTED) {
       displayLCD("WiFi OK", WiFi.localIP().toString());
       delay(1000);
       displayLCD("Mode Pointage", "Pret pour scan");
    }
  }
}

void loop() {
  checkWiFi();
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
    displayLCD("Tag Found!", tag);
    
    if (isAssignMode) {
      displayLCD("Assign Mode", "Saving...");
      sendAssignRequest(tag);
      isAssignMode = false;
      assignUserId = "";
      Serial.println("Retour au Mode Pointage");
      delay(2000);
      displayLCD("Mode Pointage", "Pret pour scan");
    } else {
      sendScanRequest(tag);
    }
    
    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
    delay(1000);
  }
}

// ─── LCD Helper ──────────────────────────────────────────────────────────────
void displayLCD(String line1, String line2) {
  lcd.clear();
  delay(5); // Petit delais pour l'ESP32
  lcd.setCursor(0, 0);
  lcd.print(line1.substring(0, 16));
  lcd.setCursor(0, 1);
  lcd.print(line2.substring(0, 16));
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
    displayLCD("ASSIGN MODE", "User: " + assignUserId);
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
      String response = http.getString();
      String msgToShow = "Ok";
      int msgIndex = response.indexOf("\"message\":\"");
      if (msgIndex != -1) {
        int start = msgIndex + 11;
        int end = response.indexOf("\"", start);
        if (end != -1) msgToShow = response.substring(start, end);
      }
      
      Serial.println("Assignation OK! Code: " + String(httpResponseCode));
      displayLCD("ASSIGNATION", msgToShow);
    } else {
      String err = http.errorToString(httpResponseCode);
      Serial.println("Erreur requête: " + err);
      displayLCD("Err Assign", "Code: " + String(httpResponseCode));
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
      
      // Extraction manuelle du "message" dans le JSON
      String msgToShow = "Inconnu";
      int msgIndex = response.indexOf("\"message\":\"");
      if (msgIndex != -1) {
        int start = msgIndex + 11;
        int end = response.indexOf("\"", start);
        if (end != -1) msgToShow = response.substring(start, end);
      }

      if (httpResponseCode == 200) {
        displayLCD("SUCCES", msgToShow);
        digitalWrite(GreenLed, HIGH);
      } else {
        displayLCD("ERREUR", msgToShow);
        digitalWrite(RedLed, HIGH);
      }

      // Garde le message à l'écran un moment
      delay(3000);
      digitalWrite(GreenLed, LOW);
      digitalWrite(RedLed, LOW);
      displayLCD("Mode Pointage", "Pret pour scan");
    } else {
      String err = http.errorToString(httpResponseCode);
      Serial.println("Erreur réseau: " + err);
      displayLCD("ERREUR RESEAU", "Code: " + String(httpResponseCode));
      digitalWrite(RedLed, HIGH);
      delay(3000);
      digitalWrite(RedLed, LOW);
      displayLCD("Mode Pointage", "Pret pour scan");
    }
    http.end();
  }
}