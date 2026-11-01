from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List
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

async def send_email(*, to: str, subject: str, html: str) -> str | None:
    _assert_safe_email(subject, html)
    if os.environ.get("RESEND_API_KEY"):
        payload = {
            "from": f"{EMAIL_FROM_NAME} <{os.environ.get('RESEND_FROM_EMAIL', 'onboarding@resend.dev')}>",
            "to": [to],
            "subject": subject,
            "html": html,
        }
        url = f"{EMAIL_BASE_URL}/emails"
    else:
        payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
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

# --- Emergent object storage (photos persist in deployed apps) ---
import requests as _requests
from fastapi.responses import Response as _Response

STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
APP_NAME = "cztery-lapy"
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
    key = init_storage()
    resp = _requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120,
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str):
    key = init_storage()
    resp = _requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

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

    html = (f'<table role="presentation" width="100%"><tr><td style="padding:24px;'
            f'font-family:Arial,sans-serif">'
            f'<h2 style="margin:0 0 12px">Nowe zgłoszenie ze zdjęciem — {escape(pet_name)}</h2>'
            f'<p><strong>Opiekun:</strong> {escape(owner_name)}<br>'
            f'<strong>Zwierzak:</strong> {escape(pet_name)}</p>'
            f'<p><strong>Uwagi:</strong><br>{escape(notes) or "(brak)"}</p>'
            f'<p style="font-size:14px;background:#fff3cd;padding:12px;border-left:4px solid #f97316">'
            f'📷 <strong>Nowe zdjęcie do sprawdzenia w panelu administracyjnym</strong>'
            f'</p>'
            f'<p style="font-size:12px;color:#888">Wysłano z formularza na stronie przychodni CZTERY ŁAPY. '
            f'Zdjęcie dostępne w panelu /admin → zakładka Zgłoszenia.</p>'
            f'</td></tr></table>')
    await send_email(to=CLINIC_EMAIL, subject=f"Nowe zgłoszenie ze zdjęciem: {pet_name} ({owner_name})", html=html)
    return {"status": "success"}

@api_router.post("/medication-order")
async def create_medication_order(
    owner_name: str = Form(..., min_length=2, max_length=120),
    phone: str = Form(..., min_length=9, max_length=20),
    pet_name: str = Form(..., min_length=1, max_length=80),
    needs: str = Form("", max_length=3000),
):
    await db.medication_orders.insert_one({
        "id": str(uuid.uuid4()),
        "owner_name": owner_name,
        "phone": phone,
        "pet_name": pet_name,
        "needs": needs,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    html = (f'<table role="presentation" width="100%"><tr><td style="padding:24px;'
            f'font-family:Arial,sans-serif">'
            f'<h2 style="margin:0 0 12px">Zamówienie leków ze strony — {escape(pet_name)}</h2>'
            f'<p><strong>Opiekun:</strong> {escape(owner_name)}<br>'
            f'<strong>Telefon:</strong> {escape(phone)}<br>'
            f'<strong>Zwierzak:</strong> {escape(pet_name)}</p>'
            f'<p><strong>Potrzeby:</strong><br>{escape(needs).replace(chr(10), "<br>") if needs.strip() else "(brak)"}</p>'
            f'<p style="font-size:12px;color:#888">Wysłano z formularza zamówienia leków na stronie przychodni CZTERY ŁAPY.</p>'
            f'</td></tr></table>')
    await send_email(to=CLINIC_EMAIL, subject="przygotowanie/zamówienie leków", html=html)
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

# Medication orders
@api_router.get("/admin/medication-orders")
async def get_medication_orders(admin: dict = Depends(get_current_admin)):
    orders = await db.medication_orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"orders": orders}

@api_router.put("/admin/medication-orders/{order_id}/status")
async def update_order_status(order_id: str, data: dict, admin: dict = Depends(get_current_admin)):
    update = {"status": data["status"]}
    if data.get("completed_at") is not None:
        update["completed_at"] = data["completed_at"]
    await db.medication_orders.update_one({"id": order_id}, {"$set": update})
    return {"status": "success"}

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
@api_router.get("/content/team")
async def public_team():
    members = await db.team.find({}, {"_id": 0}).sort("id", 1).to_list(100)
    return {"members": members}

@api_router.get("/content/pricing")
async def public_pricing():
    items = await db.pricing.find({}, {"_id": 0}).to_list(100)
    items.sort(key=lambda x: x.get("order", 0))
    primary = [i for i in items if i.get("category") == "primary"]
    secondary = [i for i in items if i.get("category") == "secondary"]
    return {"primary": primary, "secondary": secondary}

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
    try:
        init_storage()
        logger.info("Object storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
