import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def seed_data():
    client = AsyncIOMotorClient(os.environ['MONGO_URL'])
    db = client[os.environ['DB_NAME']]

    # Team
    team_count = await db.team.count_documents({})
    if team_count == 0:
        await db.team.insert_many([
            {"id": "team-sylwia", "name": "lek. wet. Sylwia Borycka", "spec": "Interna, diagnostyka obrazowa, chirurgia", "desc": "Certyfikowana specjalistka diagnostyki obrazowej. Prowadzi internę, diagnostykę USG i RTG oraz zabiegi chirurgiczne.", "image": "female"},
            {"id": "team-magdalena", "name": "lek. wet. Magdalena Pabis-Rakiel", "spec": "Interna, zwierzęta egzotyczne", "desc": "Nieoficjalna specjalistka gryzoni, zajęczowatych oraz zwierząt egzotycznych. Prowadzi internę małych ssaków domowych.", "image": "female"},
            {"id": "team-pawel", "name": "lek. wet. Paweł Nowotarski", "spec": "Interna", "desc": "Prowadzi internę psów i kotów — diagnostykę, leczenie oraz opiekę nad pacjentami przewlekłymi.", "image": "male"},
        ])
        print("Team seeded")

    # Pricing
    pricing_count = await db.pricing.count_documents({})
    if pricing_count == 0:
        await db.pricing.insert_many([
            {"id": "p1", "name": "Konsultacja internistyczna", "price": "90 zł", "category": "primary"},
            {"id": "p2", "name": "Wizyta kontrolna (w trakcie leczenia)", "price": "45 zł", "category": "primary"},
            {"id": "p3", "name": "Szczepienie psa / kota", "price": "70 zł", "category": "primary"},
            {"id": "p4", "name": "Elektroniczne znakowanie (czip)", "price": "160 zł", "category": "primary"},
            {"id": "p5", "name": "Czip z pomiarem temperatury", "price": "190 zł", "category": "primary"},
            {"id": "p6", "name": "Badanie USG całej jamy brzusznej", "price": "160 zł", "category": "secondary"},
            {"id": "p7", "name": "Badanie USG skupione na 1 organie", "price": "80 zł", "category": "secondary"},
            {"id": "p8", "name": "Sanacja zębów", "price": "od 362 zł", "category": "secondary"},
            {"id": "p9", "name": "Kastracja kota", "price": "285 zł", "category": "secondary"},
            {"id": "p10", "name": "Sterylizacja kotki", "price": "405 zł", "category": "secondary"},
            {"id": "p11", "name": "Kastracja psa", "price": "cena zależna od wagi", "category": "secondary"},
            {"id": "p12", "name": "Sterylizacja suki", "price": "cena zależna od wagi", "category": "secondary"},
        ])
        print("Pricing seeded")

    # Poisons
    poisons_count = await db.poisons.count_documents({})
    if poisons_count == 0:
        from poisons_seed import POISONS
        await db.poisons.insert_many(POISONS)
        print("Poisons seeded")

    client.close()

if __name__ == "__main__":
    asyncio.run(seed_data())
