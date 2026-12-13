from poisons_seed import POISONS

TEAM = [
    {"id": "team-sylwia", "name": "lek. wet. Sylwia Borycka", "spec": "Interna, diagnostyka obrazowa, chirurgia", "desc": "Certyfikowana specjalistka diagnostyki obrazowej. Prowadzi internę, diagnostykę USG i RTG oraz zabiegi chirurgiczne.", "image": "female"},
    {"id": "team-magdalena", "name": "lek. wet. Magdalena Pabis-Rakiel", "spec": "Interna, zwierzęta egzotyczne", "desc": "Nieoficjalna specjalistka gryzoni, zajęczowatych oraz zwierząt egzotycznych. Prowadzi internę małych ssaków domowych.", "image": "female"},
    {"id": "team-pawel", "name": "lek. wet. Paweł Nowotarski", "spec": "Interna", "desc": "Prowadzi internę psów i kotów — diagnostykę, leczenie oraz opiekę nad pacjentami przewlekłymi.", "image": "male"},
]

PRICING_CATEGORIES = [
    {"id": "primary", "name": "Wizyty i Konsultacje", "nameEn": "Visits & Consultations", "order": 0},
    {"id": "secondary", "name": "Diagnostyka i Zabiegi", "nameEn": "Diagnostics & Procedures", "order": 1},
]

PRICING = [
    {"id": "p1", "name": "Konsultacja internistyczna", "price": "90 zł", "category": "primary", "order": 0},
    {"id": "p2", "name": "Wizyta kontrolna (w trakcie leczenia)", "price": "45 zł", "category": "primary", "order": 1},
    {"id": "p3", "name": "Szczepienie psa / kota", "price": "70 zł", "category": "primary", "order": 2},
    {"id": "p4", "name": "Elektroniczne znakowanie (czip)", "price": "160 zł", "category": "primary", "order": 3},
    {"id": "p5", "name": "Czip z pomiarem temperatury", "price": "190 zł", "category": "primary", "order": 4},
    {"id": "p6", "name": "Badanie USG całej jamy brzusznej", "price": "160 zł", "category": "secondary", "order": 5},
    {"id": "p7", "name": "Badanie USG skupione na 1 organie", "price": "80 zł", "category": "secondary", "order": 6},
    {"id": "p8", "name": "Sanacja zębów", "price": "od 362 zł", "category": "secondary", "order": 7},
    {"id": "p9", "name": "Kastracja kota", "price": "285 zł", "category": "secondary", "order": 8},
    {"id": "p10", "name": "Sterylizacja kotki", "price": "405 zł", "category": "secondary", "order": 9},
    {"id": "p11", "name": "Kastracja psa", "price": "cena zależna od wagi", "category": "secondary", "order": 10},
    {"id": "p12", "name": "Sterylizacja suki", "price": "cena zależna od wagi", "category": "secondary", "order": 11},
]
