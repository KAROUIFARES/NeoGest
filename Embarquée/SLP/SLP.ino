#include <WiFi.h>
#include <WebServer.h>
#include <CD74HC4067.h>

// --- Configuration WiFi ---
const char* ssid = "Topnet_12P7";
const char* password = "123456789ee";

// Définir les broches de contrôle sur l'ESP32
#define PIN_S0 14
#define PIN_S1 27
#define PIN_S2 26
#define PIN_S3 25

// Créer l'objet multiplexeur
CD74HC4067 mux(PIN_S0, PIN_S1, PIN_S2, PIN_S3);

// La broche commune (COM) du multiplexeur est connectée à la broche 32 de l'ESP32
#define MUX_COMMON_PIN 32

WebServer server(80);

// État de la localisation (Multi-LED Support)
unsigned long pinExpiries[16] = {0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0};
const unsigned long DISPLAY_DURATION = 10000; // 10 secondes par défaut

void handleLocate() {
  if (server.hasArg("pin")) {
    int pin = server.arg("pin").toInt();
    if (pin >= 0 && pin <= 15) {
      // On définit ou on rafraîchit le timer pour cette pin spécifique
      pinExpiries[pin] = millis() + DISPLAY_DURATION;
      
      server.send(200, "application/json", "{\"status\":\"success\", \"pin\":" + String(pin) + "}");
      Serial.println("Localisation ajoutée/activée pour le pin : " + String(pin));
    } else {
      server.send(400, "application/json", "{\"status\":\"error\", \"message\":\"Invalid pin\"}");
    }
  } else {
    server.send(400, "application/json", "{\"status\":\"error\", \"message\":\"Missing pin argument\"}");
  }
}

void setup() {
  pinMode(MUX_COMMON_PIN, OUTPUT);
  digitalWrite(MUX_COMMON_PIN, LOW);
  
  Serial.begin(115200);
  Serial.println("NeoGest SLP System Starting (Multi-LED v2)...");

  // Connexion WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected.");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  // Configuration du serveur
  server.on("/locate", HTTP_GET, handleLocate);
  server.begin();
  Serial.println("HTTP Server started.");
}

unsigned long lastIpPrint = 0;
const unsigned long IP_PRINT_INTERVAL = 2000;

void loop() {
  server.handleClient();

  // 1. Diffusion périodique de l'IP
  if (millis() - lastIpPrint >= IP_PRINT_INTERVAL) {
    if (WiFi.status() == WL_CONNECTED) {
      Serial.print("[NEOGEST_SLP_IP:" + WiFi.localIP().toString() + "]\n");
    }
    lastIpPrint = millis();
  }

  // 2. Gestion Multiplexée des LEDs (Permet d'allumer plusieurs LEDs "en même temps")
  bool anyPinActive = false;
  unsigned long now = millis();

  for (int i = 0; i < 16; i++) {
    if (pinExpiries[i] > now) {
      anyPinActive = true;
      
      // On sélectionne le canal sur le multiplexeur
      mux.channel(i);
      
      // On allume brièvement
      digitalWrite(MUX_COMMON_PIN, HIGH);
      delay(2); // Pulse de 2ms (invisible à l'oeil car cyclé rapidement)
      digitalWrite(MUX_COMMON_PIN, LOW);
      
      // Petit délai pour éviter les résidus sur le multiplexeur (optionnel)
      delayMicroseconds(100);
    }
  }

  // Si aucune pin n'est active, on s'assure que tout est éteint
  if (!anyPinActive) {
    digitalWrite(MUX_COMMON_PIN, LOW);
  }
}