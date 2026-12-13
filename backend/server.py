from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List
import asyncio
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# --- Admin auth (JWT) ---
import bcrypt
import jwt as pyjwt
from datetime import timedelta
from fastapi import Request, Response

JWT_ALGORITHM = "HS256"

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_access_token(email: str) -> str:
    payload = {"sub": email, "exp": datetime.now(timezone.utc) + timedelta(hours=12), "type": "access"}
    return pyjwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)

async def get_current_admin(request: Request) -> dict:
    from fastapi import HTTPException
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Brak autoryzacji")
    try:
        payload = pyjwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Nieprawidłowy token")
        return {"email": payload["sub"]}
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token wygasł")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Nieprawidłowy token")

async def seed_admin():
    from fastapi import Depends
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@4lapy.vet")
    admin_password = os.environ.get("ADMIN_PASSWORD", "cztery-lapy-2025")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": datetime.now(timezone.utc)
        })

async def seed_content():
    """Idempotentny seed treści (zespół, cennik, baza zatruć) — działa na każdej bazie, także produkcyjnej."""
    from content_seed import TEAM, PRICING, PRICING_CATEGORIES, POISONS
    if await db.team.count_documents({}) == 0:
        await db.team.insert_many(TEAM)
        logger.info("Seeded team")
    if await db.pricing.count_documents({}) == 0:
        await db.pricing.insert_many(PRICING)
        logger.info("Seeded pricing")
    if await db.pricing_categories.count_documents({}) == 0:
        await db.pricing_categories.insert_many(PRICING_CATEGORIES)
        logger.info("Seeded pricing categories")
    if await db.poisons.count_documents({}) == 0:
        await db.poisons.insert_many(POISONS)
        logger.info("Seeded poisons")


# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
import re
import base64
import ipaddress
import httpx
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlparse
from fastapi import UploadFile, File, Form, HTTPException

logger = logging.getLogger(__name__)

# --- Email: własny serwer (Resend API) lub platforma Emergent (proxy) ---
EMAIL_BASE_URL = os.environ.get("RESEND_API_KEY") and "https://api.resend.com" or "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ.get("RESEND_API_KEY") or os.environ.get("EMERGENT_EMAIL_KEY", "")
EMAIL_KEY_HEADER = "Authorization" if os.environ.get("RESEND_API_KEY") else "X-Email-Key"
EMAIL_KEY_VALUE = f"Bearer {EMAIL_KEY}" if os.environ.get("RESEND_API_KEY") else EMAIL_KEY
EMAIL_FROM_NAME = os.environ.get("EMAIL_FROM_NAME", "Przychodnia CZTERY ŁAPY")
CLINIC_EMAIL = os.environ.get("CLINIC_EMAIL", "przychodnia@4lapy.vet")

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)

def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)

def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)

class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []
    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []
    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)
    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []

def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan(); scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} != real link host {real!r} (G3)")

async def send_email(*, to: str, subject: str, html: str = None, text: str = None) -> str | None:
    _assert_safe_email(subject, html or text or "")
    if os.environ.get("RESEND_API_KEY"):
        payload = {
            "from": f"{EMAIL_FROM_NAME} <{os.environ.get('RESEND_FROM_EMAIL', 'onboarding@resend.dev')}>",
            "to": [to],
            "subject": subject,
        }
        if text is not None:
            payload["text"] = text
        else:
            payload["html"] = html
        url = f"{EMAIL_BASE_URL}/emails"
    else:
        payload = {"to": [to], "subject": subject, "from_name": EMAIL_FROM_NAME}
        if text is not None:
            payload["text"] = text
            payload["html"] = f'<pre style="font-family:monospace;white-space:pre-wrap">{escape(text)}</pre>'
        else:
            payload["html"] = html
        url = f"{EMAIL_BASE_URL}/api/v1/email/send"
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                url,
                headers={EMAIL_KEY_HEADER: EMAIL_KEY_VALUE},
                json=payload,
            )
        resp.raise_for_status()
        return resp.json().get("id")
    except httpx.HTTPStatusError as e:
        logger.error(f"Email send failed: {e.response.status_code} {e.response.text}")
        raise HTTPException(status_code=502, detail="Failed to send email")
    except Exception as e:
        logger.error(f"Email send error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to send email")

# --- Photo consultation form ---
MAX_PHOTO_BYTES = 15 * 1024 * 1024
CONTENT_TYPE_EXT = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/heic": ".heic", "image/heif": ".heif"}

# --- Emergent object storage (photos persist in deployed apps); fallback: local disk (own server) ---
import requests as _requests
from fastapi.responses import Response as _Response

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
APP_NAME = "cztery-lapy"
USE_STORAGE = bool(EMERGENT_KEY)
storage_key = None

def init_storage(force: bool = False):
    global storage_key
    if storage_key and not force:
        return storage_key
    resp = _requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key

def put_object(path: str, data: bytes, content_type: str) -> dict:
    if USE_STORAGE:
        key = init_storage()
        resp = _requests.put(
            f"{STORAGE_URL}/objects/{path}",
            headers={"X-Storage-Key": key, "Content-Type": content_type},
            data=data, timeout=120,
        )
        resp.raise_for_status()
        return resp.json()
    import selfhost_storage
    if not selfhost_storage.is_enabled():
        raise HTTPException(status_code=500, detail="Brak konfiguracji przechowywania plików (EMERGENT_LLM_KEY lub LOCAL_UPLOAD_DIR).")
    return selfhost_storage.put_file(path, data)

def get_object(path: str):
    if USE_STORAGE:
        key = init_storage()
        resp = _requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key}, timeout=60)
        resp.raise_for_status()
        return resp.content, resp.headers.get("Content-Type", "application/octet-stream")
    import selfhost_storage
    if selfhost_storage.is_enabled():
        content, ctype = selfhost_storage.get_file(path)
        if content is not None:
            return content, ctype
    raise HTTPException(status_code=404, detail="Plik nie znaleziony")

def delete_object(path: str):
    try:
        if USE_STORAGE:
            key = init_storage()
            _requests.delete(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key}, timeout=30)
        else:
            import selfhost_storage
            if selfhost_storage.is_enabled():
                selfhost_storage.delete_file(path)
    except Exception as e:
        logger.warning(f"delete_object failed for {path}: {e}")

@api_router.post("/consultation")
async def create_consultation(
    owner_name: str = Form(..., min_length=2, max_length=120),
    pet_name: str = Form(..., min_length=1, max_length=80),
    notes: str = Form("", max_length=2000),
    photo: UploadFile | None = File(None),
):
    consultation_id = str(uuid.uuid4())
    photo_filename = None
    storage_path = None
    if photo and photo.filename:
        if not (photo.content_type or "").startswith("image/"):
            raise HTTPException(status_code=400, detail="Dozwolone są tylko zdjęcia (JPG, PNG, WEBP, HEIC).")
        data = await photo.read()
        if len(data) > MAX_PHOTO_BYTES:
            raise HTTPException(status_code=400, detail="Zdjęcie jest za duże (maks. 15 MB).")
        ext = Path(photo.filename).suffix.lower()
        if ext not in CONTENT_TYPE_EXT.values():
            ext = CONTENT_TYPE_EXT.get(photo.content_type, ".jpg")
        photo_filename = photo.filename
        storage_path = f"{APP_NAME}/photos/{consultation_id}{ext}"
        result = put_object(storage_path, data, photo.content_type)
        storage_path = result["path"]

    await db.consultations.insert_one({
        "id": consultation_id,
        "owner_name": owner_name,
        "pet_name": pet_name,
        "notes": notes,
        "photo_filename": photo_filename,
        "storage_path": storage_path,
        "status": "new",
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    text_body = (
        f"Nowe zgłoszenie ze zdjęciem\n"
        f"\n"
        f"Opiekun: {owner_name}\n"
        f"Zwierzak: {pet_name}\n"
        f"Uwagi: {notes.strip() or '(brak)'}\n"
        f"\n"
        f"Zdjęcie do sprawdzenia w panelu administracyjnym: /admin -> zakładka Zgłoszenia.\n"
        f"\n"
        f"-- Wysłano z formularza na stronie przychodni CZTERY ŁAPY."
    )
    await send_email(to=CLINIC_EMAIL, subject=f"Nowe zgłoszenie ze zdjęciem: {pet_name} ({owner_name})", text=text_body)
    return {"status": "success"}

@api_router.post("/medication-order")
async def create_medication_order(
    request: Request,
    owner_name: str = Form(..., min_length=2, max_length=120),
    phone: str = Form(..., min_length=9, max_length=20),
    pet_name: str = Form(..., min_length=1, max_length=80),
    needs: str = Form("", max_length=3000),
    city: str = Form("", max_length=80),
    country: str = Form("", max_length=80),
):
    # Wymagany polski numer komórkowy (9 cyfr, opcjonalnie +48) — powiadomienia SMS
    digits = re.sub(r"[\s\-]", "", phone)
    if digits.startswith("+48"):
        digits = digits[3:]
    if not re.fullmatch(r"[4-8]\d{8}", digits):
        raise HTTPException(
            status_code=400,
            detail="Podaj poprawny numer komórkowy — 9 cyfr, np. 600 123 456.",
        )
    phone = f"+48{digits}"
    if not city and not country:
        city, country = await _geo_from_request(request)
        city = city or ""
        country = country or ""
    await db.medication_orders.insert_one({
        "id": str(uuid.uuid4()),
        "owner_name": owner_name,
        "phone": phone,
        "pet_name": pet_name,
        "needs": needs,
        "city": city,
        "country": country,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    text_body = (
        f"Nowe zamówienie leków ze strony\n"
        f"\n"
        f"Opiekun: {owner_name}\n"
        f"Telefon: {phone}\n"
        f"Zwierzak: {pet_name}\n"
        f"Miasto (z IP): {city or 'nieznane'}{f' ({country})' if country else ''}\n"
        f"\n"
        f"Zamówione produkty:\n"
        f"{needs.strip() or '(brak)'}\n"
        f"\n"
        f"-- Wysłano z formularza na stronie przychodni CZTERY ŁAPY."
    )
    await send_email(to=CLINIC_EMAIL, subject="przygotowanie/zamówienie leków", text=text_body)
    return {"status": "success"}

# --- Admin endpoints ---
from fastapi import Depends

@api_router.post("/auth/login")
async def admin_login(response: Response, email: str = Form(...), password: str = Form(...)):
    email = email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Nieprawidłowy e-mail lub hasło")
    token = create_access_token(email)
    response.set_cookie(key="access_token", value=token, httponly=True, secure=True, samesite="none", max_age=43200, path="/")
    return {"status": "success", "email": email}

@api_router.post("/auth/logout")
async def admin_logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"status": "success"}

@api_router.get("/auth/me")
async def get_me(admin: dict = Depends(get_current_admin)):
    return admin

# Team CRUD
@api_router.get("/admin/team")
async def get_team(admin: dict = Depends(get_current_admin)):
    members = await db.team.find({}, {"_id": 0}).to_list(100)
    return {"members": members}

@api_router.put("/admin/team")
async def update_team(member: dict, admin: dict = Depends(get_current_admin)):
    await db.team.update_one({"id": member["id"]}, {"$set": member}, upsert=True)
    return {"status": "success"}

# Pricing CRUD
@api_router.get("/admin/pricing")
async def get_pricing(admin: dict = Depends(get_current_admin)):
    items = await db.pricing.find({}, {"_id": 0}).to_list(100)
    items.sort(key=lambda x: (x.get("category", ""), x.get("order", 0)))
    return {"items": items}

@api_router.put("/admin/pricing")
async def update_pricing(item: dict, admin: dict = Depends(get_current_admin)):
    await db.pricing.update_one({"id": item["id"]}, {"$set": item}, upsert=True)
    return {"status": "success"}

@api_router.delete("/admin/pricing/{item_id}")
async def delete_pricing(item_id: str, admin: dict = Depends(get_current_admin)):
    await db.pricing.delete_one({"id": item_id})
    return {"status": "success"}

# Pricing categories CRUD
@api_router.get("/admin/pricing-categories")
async def get_pricing_categories(admin: dict = Depends(get_current_admin)):
    categories = await db.pricing_categories.find({}, {"_id": 0}).sort("order", 1).to_list(50)
    return {"categories": categories}

@api_router.post("/admin/pricing-categories")
async def create_pricing_category(data: dict, admin: dict = Depends(get_current_admin)):
    name = (data.get("name") or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="Nazwa kategorii jest wymagana")
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or f"kat-{int(datetime.now(timezone.utc).timestamp())}"
    existing = await db.pricing_categories.find_one({"id": slug})
    if existing:
        slug = f"{slug}-{int(datetime.now(timezone.utc).timestamp())}"
    count = await db.pricing_categories.count_documents({})
    category = {"id": slug, "name": name, "nameEn": data.get("nameEn", ""), "order": count}
    await db.pricing_categories.insert_one(category)
    category.pop("_id", None)
    return {"status": "success", "category": category}

@api_router.put("/admin/pricing-categories/{cat_id}")
async def update_pricing_category(cat_id: str, data: dict, admin: dict = Depends(get_current_admin)):
    update = {}
    if data.get("name") is not None:
        update["name"] = data["name"]
    if data.get("nameEn") is not None:
        update["nameEn"] = data["nameEn"]
    if data.get("order") is not None:
        update["order"] = data["order"]
    await db.pricing_categories.update_one({"id": cat_id}, {"$set": update})
    return {"status": "success"}

# Medication orders
@api_router.get("/admin/medication-orders")
async def get_medication_orders(admin: dict = Depends(get_current_admin)):
    orders = await db.medication_orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"orders": orders}

SMS_READY_TEXT = "Zamówienie czeka na odbiór. Pozdrawiamy, CZTERY ŁAPY"

async def send_ready_sms(phone: str):
    """Wysyła SMS „Zamówienie czeka na odbiór..." przez SMSPlanet (api2.smsplanet.pl).
    Wymaga w .env: SMSPLANET_TOKEN (Bearer). Opcjonalnie SMSPLANET_SENDER (domyślnie TEST).
    Numer przyjmujemy w formacie 9 cyfr (o +48 usuwamy prefix).
    Zwraca dict {"sent": bool, "message_id": str|None, "sms_to": str|None}."""
    token = os.environ.get("SMSPLANET_TOKEN", "")
    if not token:
        logging.warning("SMS nie wysłany — brak SMSPLANET_TOKEN w .env")
        return {"sent": False}
    sender = os.environ.get("SMSPLANET_SENDER", "TEST")
    digits = re.sub(r"[\s\-]", "", phone)
    if digits.startswith("+48"):
        digits = digits[3:]
    form = {"from": sender, "to": digits, "msg": SMS_READY_TEXT}
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "application/json",
    }
    try:
        async with httpx.AsyncClient(timeout=15) as client_http:
            resp = await client_http.post("https://api2.smsplanet.pl/sms", data=form, headers=headers)
        try:
            payload = resp.json()
        except Exception:
            logging.error(f"SMSPlanet non-JSON response {resp.status_code}: {resp.text[:300]}")
            return {"sent": False}
        if resp.status_code < 400 and payload.get("messageId"):
            return {"sent": True, "message_id": payload["messageId"], "sms_to": digits}
        logging.error(f"SMSPlanet error {resp.status_code}: {payload}")
        return {"sent": False}
    except Exception as e:
        logging.error(f"SMS send failed: {e}")
        return {"sent": False}

async def fetch_sms_delivery(order: dict) -> dict:
    """Odpytuje SMSPlanet o raport doręczenia dla zapisanego messageId.
    Zwraca {"sms_delivered": bool, "sms_delivery": "delivered"|"undelivered"|"pending"|"unavailable"}."""
    message_id = order.get("sms_message_id")
    if not message_id:
        return {"sms_delivered": False, "sms_delivery": "unavailable"}
    token = os.environ.get("SMSPLANET_TOKEN", "")
    if not token:
        return {"sms_delivered": False, "sms_delivery": "unavailable"}
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/json"}
    for path in ("report", "getReport"):
        try:
            async with httpx.AsyncClient(timeout=15) as client_http:
                resp = await client_http.post(
                    f"https://api2.smsplanet.pl/{path}",
                    data={"messageId": message_id},
                    headers=headers,
                )
            try:
                payload = resp.json()
            except Exception:
                continue
            if isinstance(payload, dict) and payload.get("report"):
                report = payload["report"]
                # statusy SMSPlanet: QUE (w kolejce), DEL (doręczony), UND (niedoręczony)
                # czasem dodatkowo: SNT (wysłany do operatora), EXP (przeterminowany)
                status_map = {
                    "DEL": "delivered", "SNT": "delivered",
                    "UND": "undelivered", "EXP": "undelivered",
                    "QUE": "pending",
                }
                state = status_map.get(report.get("status"), "pending")
                if state in ("delivered", "undelivered"):
                    return {"sms_delivered": state == "delivered", "sms_delivery": state}
        except Exception:
            continue
    return {"sms_delivered": False, "sms_delivery": "unavailable"}

@api_router.get("/admin/medication-orders/{order_id}/sms-status")
async def get_order_sms_status(order_id: str, admin: dict = Depends(get_current_admin)):
    order = await db.medication_orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Zamówienie nie znalezione")
    if not order.get("sms_ready_sent"):
        return {"sms_sent": False, "sms_delivery": "not_sent"}
    if order.get("sms_delivery") in ("delivered", "undelivered"):
        return {"sms_sent": True, "sms_delivery": order["sms_delivery"]}
    # raport SMSPlanet nie jest natychmiastowy — zapytaj po krótkim oczekiwaniu
    await asyncio.sleep(2)
    result = await fetch_sms_delivery(order)
    if result["sms_delivery"] in ("delivered", "undelivered", "pending"):
        await db.medication_orders.update_one(
            {"id": order_id}, {"$set": {"sms_delivery": result["sms_delivery"]}}
        )
    return {"sms_sent": True, "sms_delivery": result["sms_delivery"]}

@api_router.put("/admin/medication-orders/{order_id}/status")
async def update_order_status(order_id: str, data: dict, admin: dict = Depends(get_current_admin)):
    update = {"status": data["status"]}
    if data.get("completed_at") is not None:
        update["completed_at"] = data["completed_at"]
    sms_sent = None
    # SMS tylko przy przejściu w status "done" — i tylko raz
    if data["status"] == "done":
        order = await db.medication_orders.find_one({"id": order_id}, {"_id": 0})
        if order and not order.get("sms_ready_sent") and order.get("phone"):
            sms_result = await send_ready_sms(order["phone"])
            sms_sent = sms_result.get("sent")
            update["sms_ready_sent"] = bool(sms_sent)
            if sms_sent:
                if sms_result.get("message_id"):
                    update["sms_message_id"] = sms_result["message_id"]
                if sms_result.get("sms_to"):
                    update["sms_to"] = sms_result["sms_to"]
                update["sms_delivery"] = "pending"
    await db.medication_orders.update_one({"id": order_id}, {"$set": update})
    result = {"status": "success"}
    if sms_sent is not None:
        result["sms_sent"] = sms_sent
    return result

@api_router.delete("/admin/medication-orders/{order_id}")
async def delete_medication_order(order_id: str, admin: dict = Depends(get_current_admin)):
    await db.medication_orders.delete_one({"id": order_id})
    return {"status": "success"}

@api_router.post("/admin/medication-orders/purge")
async def purge_medication_orders(data: dict, admin: dict = Depends(get_current_admin)):
    result = await db.medication_orders.delete_many({"status": "done"})
    return {"status": "success", "deleted": result.deleted_count}

# Photo consultations (admin)
@api_router.get("/admin/consultations")
async def get_consultations(admin: dict = Depends(get_current_admin)):
    items = await db.consultations.find({"is_deleted": {"$ne": True}}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"consultations": items}

@api_router.put("/admin/consultations/{consultation_id}/status")
async def update_consultation_status(consultation_id: str, data: dict, admin: dict = Depends(get_current_admin)):
    update = {"status": data["status"]}
    if data.get("completed_at") is not None:
        update["completed_at"] = data["completed_at"]
    await db.consultations.update_one({"id": consultation_id}, {"$set": update})
    return {"status": "success"}

@api_router.get("/admin/consultations/{consultation_id}/photo")
async def get_consultation_photo(consultation_id: str, admin: dict = Depends(get_current_admin)):
    record = await db.consultations.find_one({"id": consultation_id, "is_deleted": {"$ne": True}})
    if not record or not record.get("storage_path"):
        raise HTTPException(status_code=404, detail="Zdjęcie nie znalezione")
    data, content_type = get_object(record["storage_path"])
    return _Response(content=data, media_type=content_type)

@api_router.delete("/admin/consultations/{consultation_id}")
async def delete_consultation(consultation_id: str, admin: dict = Depends(get_current_admin)):
    record = await db.consultations.find_one({"id": consultation_id})
    if record and record.get("storage_path"):
        delete_object(record["storage_path"])
    await db.consultations.delete_one({"id": consultation_id})
    return {"status": "success"}

@api_router.post("/admin/consultations/purge")
async def purge_consultations(data: dict, admin: dict = Depends(get_current_admin)):
    records = await db.consultations.find({"status": "done"}).to_list(1000)
    for r in records:
        if r.get("storage_path"):
            delete_object(r["storage_path"])
    result = await db.consultations.delete_many({"status": "done"})
    return {"status": "success", "deleted": result.deleted_count}

# Visit statistics (admin)
def _parse_ua(ua: str) -> tuple[str, str]:
    if "Windows NT" in ua:
        os_name = "Windows"
    elif "Android" in ua:
        os_name = "Android"
    elif any(k in ua for k in ("iPhone", "iPad", "Macintosh", "Mac OS X")):
        os_name = "AppleOS"
    elif "Linux" in ua:
        os_name = "Linux"
    else:
        os_name = "Inne"
    if "Edg" in ua:
        browser = "Edge"
    elif "OPR" in ua or "Opera" in ua:
        browser = "Opera"
    elif "Chrome" in ua:
        browser = "Chrome"
    elif "Firefox" in ua:
        browser = "Firefox"
    elif "Safari" in ua:
        browser = "Safari"
    else:
        browser = "Inna"
    return browser, os_name

@api_router.get("/admin/stats/visits")
async def get_visit_list(admin: dict = Depends(get_current_admin)):
    items = await db.visits.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for v in items:
        browser, os_name = _parse_ua(v.get("user_agent", ""))
        v["browser"] = browser
        v["os"] = os_name
        v.pop("user_agent", None)
    return {"visits": items}

@api_router.get("/admin/stats/daily")
async def get_daily_stats(admin: dict = Depends(get_current_admin)):
    from collections import Counter
    days = [(datetime.now(timezone.utc) - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(13, -1, -1)]
    items = await db.visits.find({}, {"created_at": 1}).to_list(10000)
    counts = Counter(str(v.get("created_at", ""))[:10] for v in items)
    return {"days": [{"date": d, "count": counts.get(d, 0)} for d in days]}

@api_router.get("/admin/stats/os")
async def get_os_stats(admin: dict = Depends(get_current_admin)):
    from collections import Counter
    items = await db.visits.find({}, {"user_agent": 1}).to_list(10000)
    counts = Counter(_parse_ua(v.get("user_agent", ""))[1] for v in items)
    order = ["AppleOS", "Android", "Windows", "Linux", "Inne"]
    return {"systems": [{"os": o, "count": counts.get(o, 0)} for o in order]}

@api_router.get("/admin/stats/cities")
async def get_city_stats(admin: dict = Depends(get_current_admin)):
    pipeline = [
        {"$group": {"_id": {"city": "$city", "country": "$country"}, "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 30},
    ]
    rows = []
    async for row in db.visits.aggregate(pipeline):
        key = row["_id"]
        rows.append({"city": key.get("city") or "Nieznane", "country": key.get("country") or "—", "count": row["count"]})
    return {"cities": rows}

# Poisons CRUD
@api_router.get("/admin/poisons")
async def get_poisons(admin: dict = Depends(get_current_admin)):
    items = await db.poisons.find({}, {"_id": 0}).to_list(100)
    return {"items": items}

@api_router.put("/admin/poisons")
async def update_poison(item: dict, admin: dict = Depends(get_current_admin)):
    await db.poisons.update_one({"id": item["id"]}, {"$set": item}, upsert=True)
    return {"status": "success"}

@api_router.delete("/admin/poisons/{poison_id}")
async def delete_poison(poison_id: str, admin: dict = Depends(get_current_admin)):
    await db.poisons.delete_one({"id": poison_id})
    return {"status": "success"}

# --- Public content endpoints (site reads live data) ---
# --- Visit tracking (public, fire-and-forget) ---
def _client_ip(request: Request) -> str | None:
    candidates = []
    cf = request.headers.get("cf-connecting-ip", "").strip()
    if cf:
        candidates.append(cf)
    candidates.extend(p.strip() for p in request.headers.get("x-forwarded-for", "").split(",") if p.strip())
    if request.client and request.client.host:
        candidates.append(request.client.host)
    for raw in candidates:
        try:
            ip = ipaddress.ip_address(raw)
            if not (ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved):
                return str(ip)
        except ValueError:
            continue
    return None

async def _geo_from_request(request: Request) -> tuple[str | None, str | None]:
    """Miasto/kraj: 1) nagłówki Cloudflare (produkcja), 2) ipwho.is, 3) None."""
    cf_city = request.headers.get("cf-ipcity")
    cf_country = request.headers.get("cf-ipcountry")
    if cf_city or cf_country:
        return cf_city, cf_country
    ip = _client_ip(request)
    if ip:
        return await _locate(ip)
    return None, None

async def _locate(ip: str) -> tuple[str | None, str | None]:
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(1.5, connect=0.5)) as client:
            resp = await client.get(f"https://ipwho.is/{ip}")
        data = resp.json()
        if data.get("success") is False:
            return None, None
        return data.get("city"), data.get("country")
    except Exception:
        return None, None

@api_router.post("/track")
async def track_visit(request: Request):
    try:
        body = await request.json()
        path = str(body.get("path", "/"))[:120]
    except Exception:
        body = {}
        path = "/"
    # Miasto/kraj z przeglądarki odwiedzającego (pełne IP); fallback: geolokalizacja serwerowa
    city = (body.get("city") or "")[:80] or None
    country = (body.get("country") or "")[:80] or None
    if not city and not country:
        city, country = await _geo_from_request(request)
    await db.visits.insert_one({
        "id": str(uuid.uuid4()),
        "path": path,
        "city": city,
        "country": country,
        "user_agent": request.headers.get("user-agent", "")[:200],
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"ok": True}

# --- Public content endpoints (site reads live data) ---
@api_router.get("/content/team")
async def public_team():
    members = await db.team.find({}, {"_id": 0}).sort("id", 1).to_list(100)
    return {"members": members}

@api_router.get("/content/pricing")
async def public_pricing():
    categories = await db.pricing_categories.find({}, {"_id": 0}).sort("order", 1).to_list(50)
    items = await db.pricing.find({}, {"_id": 0}).sort("order", 1).to_list(200)
    result_categories = []
    for cat in categories:
        cat_items = [i for i in items if i.get("category") == cat["id"]]
        result_categories.append({"id": cat["id"], "name": cat["name"], "nameEn": cat.get("nameEn", ""), "items": cat_items})
    primary = [i for i in items if i.get("category") == "primary"]
    secondary = [i for i in items if i.get("category") == "secondary"]
    return {"primary": primary, "secondary": secondary, "categories": result_categories}

@api_router.get("/content/poisons")
async def public_poisons():
    items = await db.poisons.find({}, {"_id": 0}).to_list(200)
    return {"items": items}





@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def startup_db_client():
    await db.users.create_index("email", unique=True)
    await seed_admin()
    await seed_content()
    try:
        init_storage()
        logger.info("Object storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
