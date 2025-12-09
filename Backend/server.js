const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// --- BAZA DANYCH (In-Memory) ---

// Domyślna konfiguracja taryfikatora
let costsData = {
    "monday": [ { "after": 0, "set": 0.00, "every": 0, "increase": 0.00 } ],
    "tuesday":[ { "after": 0, "set": 0.00, "every": 0, "increase": 0.00 } ],
    "wednesday": [ { "after": 0, "set": 0.00, "every": 0, "increase": 0.00 } ],
    "thursday":[ { "after": 0, "set": 0.00, "every": 0, "increase": 0.00 } ],
    "friday": [ { "after": 0, "set": 0.00, "every": 0, "increase": 0.00 } ],
    "saturday":[ { "after": 0, "set": 0.00, "every": 0, "increase": 0.00 } ],
    "sunday": [ { "after": 0, "set": 0.00, "every": 0, "increase": 0.00 } ]
};

// --- ENDPOINTY API ---

// 1. GET /api/costs - Pobieranie taryfikatora
app.get('/api/costs', (req, res) => {
    console.log("Serwer: Otrzymano żądanie GET /api/costs");
    res.json(costsData);
});

// 2. PUT /api/costs - Aktualizacja taryfikatora
app.put('/api/costs', (req, res) => {
    console.log("Serwer: Otrzymano żądanie PUT /api/costs");
    
    // Walidacja: sprawdzamy czy przyszły jakieś dane
    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ error: "Brak danych w żądaniu" });
    }

    // Aktualizacja "bazy danych"
    costsData = req.body;
    
    console.log("Serwer: Dane zaktualizowane pomyślnie.");
    // console.log(JSON.stringify(costsData, null, 2)); // Opcjonalnie: wypisz nowe dane
    
    res.json({ message: "Konfiguracja zapisana", data: costsData });
});

// --- Inne endpointy (dla kompatybilności z resztą projektu) ---
let excludedCars = [{ id: 1, registration: "TEST 123" }];
let allowedCars = [{ id: 1, registration: "WL 12345" }];

app.get('/api/excludedCars', (req, res) => res.json(excludedCars));
app.get('/api/allowedCars', (req, res) => res.json(allowedCars));

// Start serwera
app.listen(port, () => {
    console.log(`Backend gotowy do testów na http://localhost:${port}`);
});

// --- BAZA DANYCH DLA URZĄDZEŃ (Mock Devices) ---
let devicesData = {
    "devices": [
        { "name": "gatus-1", "kind": "in-gate", "address": "127.0.0.1:1234" },
        { "name": "gatus-2", "kind": "out-gate", "address": "127.0.0.2:1234" },
        { "name": "meterus-1", "kind": "meter", "address": "127.0.0.3:1234" }
    ]
};

// --- ENDPOINTY DLA URZĄDZEŃ ---

// GET /settings/devices/ 
app.get('/settings/devices/', (req, res) => {
    console.log("Serwer Mock: Otrzymano żądanie GET /settings/devices/");
    res.json(devicesData);
});

// PUT /settings/devices/ 
app.put('/settings/devices/', (req, res) => {
    console.log("Serwer Mock: Otrzymano żądanie PUT /settings/devices/");
    
    if (!req.body || !req.body.devices) {
        return res.status(400).json({ error: "Brak danych 'devices' w żądaniu" });
    }

    // Aktualizacja "bazy danych" i symulacja statusu 204 No Content
    devicesData = req.body;
    console.log(`Serwer Mock: Zaktualizowano ${devicesData.devices.length} urządzeń.`);
    
    // Axum zwraca 204 NO_CONTENT, symulujemy to
    res.status(204).send(); 
});