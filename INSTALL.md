# Instalacja strony CZTERY ŁAPY na własnym serwerze

## Wymagania
- Serwer z Linux (Ubuntu 22.04 zalecane)
- Node.js 18+ i Python 3.11+
- MongoDB 6.0+ (lokalnie lub MongoDB Atlas)
- Konto Resend (darmowe: https://resend.com) do wysyłki e-maili

## 1. Sklonuj kod lub rozpakuj paczkę
```bash
cd /var/www
git clone <twoje-repo> cztery-lapy
cd cztery-lapy
```

## 2. Backend (FastAPI)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Zmienne środowiskowe
Utwórz plik `backend/.env`:
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=cztery_lapy
CORS_ORIGINS=*
RESEND_API_KEY=re_twoj_klucz_z_resend_com
CLINIC_EMAIL=przychodnia@4lapy.vet
EMAIL_FROM_NAME=Przychodnia CZTERY LAPY
```

**WAŻNE:** Zarejestruj się na https://resend.com, dodaj domenę (lub użyj testowej) i wygeneruj klucz API. Bez tego formularze nie będą wysyłać e-maili.

### Uruchom backend
```bash
# Ręcznie (do testów)
uvicorn server:app --host 0.0.0.0 --port 8001

# Lub jako usługa systemd
sudo nano /etc/systemd/system/cztery-lapy-backend.service
```
Zawartość usługi:
```ini
[Unit]
Description=Cztery Lapy Backend
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/cztery-lapy/backend
Environment="PATH=/var/www/cztery-lapy/backend/venv/bin"
ExecStart=/var/www/cztery-lapy/backend/venv/bin/uvicorn server:app --host 0.0.0.0 --port 8001
Restart=always

[Install]
WantedBy=multi-user.target
```
```bash
sudo systemctl enable cztery-lapy-backend
sudo systemctl start cztery-lapy-backend
```

## 3. Frontend (React)
```bash
cd ../frontend
npm install
```

Utwórz `frontend/.env`:
```env
REACT_APP_BACKEND_URL=https://twoja-domena.pl
```

Zbuduj i serwuj:
```bash
npm run build
# Folder 'build' serwuj przez Nginx/Apache
```

### Przykład konfiguracji Nginx
```nginx
server {
    listen 80;
    server_name twoja-domena.pl;
    root /var/www/cztery-lapy/frontend/build;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api {
        proxy_pass http://localhost:8001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 4. Baza danych MongoDB

### Import danych z Emergent
Rozpakuj `mongodb-export.tar.gz` i zaimportuj:
```bash
tar -xzf mongodb-export.tar.gz
mongorestore --db cztery_lapy mongodb-export/test_database/
```

### Lub zacznij od czystej bazy
Baza utworzy się automatycznie przy pierwszym zgłoszeniu. Nazwy kolekcji:
- `consultations` — zgłoszenia ze zdjęciami
- `medication_orders` — zamówienia leków

## 5. Test
```bash
# Backend
curl http://localhost:8001/api/

# Formularz ze zdjęciem
curl -X POST http://localhost:8001/api/consultation \
  -F "owner_name=Test" \
  -F "pet_name=Reksio" \
  -F "notes=test"

# Formularz leków
curl -X POST http://localhost:8001/api/medication-order \
  -F "owner_name=Test" \
  -F "pet_name=Reksio" \
  -F "needs=Apoquel 16mg"
```

## Struktura projektu
```
cztery-lapy/
├── backend/          # FastAPI + MongoDB
│   ├── server.py     # Główny plik z API
│   ├── .env          # Zmienne środowiskowe (utwórz ręcznie)
│   └── requirements.txt
├── frontend/         # React
│   ├── src/
│   ├── .env          # Zmienne środowiskowe (utwórz ręcznie)
│   └── package.json
├── mongodb-export.tar.gz  # Eksport bazy z Emergent
└── INSTALL.md        # Ten plik
```

## Aktualizacja treści
- **Cennik:** `frontend/src/i18n/LanguageContext.jsx` (sekcja `pricing`)
- **Baza zatruć:** `frontend/src/components/vet/poisonData.js`
- **Artykuły poradnikowe:** `frontend/src/articlesData.js`
- **Godziny, telefon, adres:** `frontend/src/components/vet/Contact.jsx`
- **Opinie:** `frontend/src/i18n/LanguageContext.jsx` (sekcja `reviews.items`)

## Problemy?
- E-maile nie dochodzą → sprawdź `RESEND_API_KEY` i domenę w Resend
- Formularz zwraca 502 → sprawdź logi: `sudo journalctl -u cztery-lapy-backend -f`
- Baza nie działa → sprawdź `MONGO_URL` w `.env`
