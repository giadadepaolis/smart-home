from fastapi import FastAPI, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from .database import engine, Base, get_db
from .models import Bolletta 
from fastapi.middleware.cors import CORSMiddleware
import os
from shutil import copyfileobj

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/bollette")
def read_bollette(db: Session = Depends(get_db)):
    return db.query(Bolletta).all()

@app.post("/api/bollette")
async def create_bolletta(
    tipologia: str = Form(...),
    mese: str = Form(...),
    anno: int = Form(...),
    importo: float = Form(...),
    file: UploadFile = File(None),
    db: Session = Depends(get_db)
):
    file_location = None
    if file:
        file_location = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_location, "wb+") as file_object:
            copyfileobj(file.file, file_object)

    nuova_bolletta = Bolletta(
        tipologia=tipologia,
        mese=mese,
        anno=anno,
        importo=importo,
        file_path=file_location
    )
    db.add(nuova_bolletta)
    db.commit()
    db.refresh(nuova_bolletta)
    return {"status": "success", "id": nuova_bolletta.id}

@app.delete("/api/bollette/{bolletta_id}")
def delete_bolletta(bolletta_id: int, db: Session = Depends(get_db)):
    db_bolletta = db.query(Bolletta).filter(Bolletta.id == bolletta_id).first()
    if not db_bolletta:
        raise HTTPException(status_code=404, detail="Bolletta non trovata")
    
    if db_bolletta.file_path and os.path.exists(db_bolletta.file_path):
        os.remove(db_bolletta.file_path)
        
    db.delete(db_bolletta)
    db.commit()
    return {"status": "success", "message": "Bolletta eliminata"}

@app.put("/api/bollette/{bolletta_id}")
async def update_bolletta(
    bolletta_id: int, 
    importo: float = Form(...),
    file: UploadFile = File(None),
    db: Session = Depends(get_db)
):
    db_bolletta = db.query(Bolletta).filter(Bolletta.id == bolletta_id).first()
    if not db_bolletta:
        raise HTTPException(status_code=404, detail="Non trovata")
    
    db_bolletta.importo = importo
    
    #sovrascrive il file precendente
    if file:
        file_location = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_location, "wb+") as file_object:
            copyfileobj(file.file, file_object)
        db_bolletta.file_path = file_location

    db.commit()
    return {"status": "success"}

@app.get("/api/dashboard/stats")
def get_dashboard_stats(anno: int, db: Session = Depends(get_db)):
    categorie_target = ["Luce", "Gas", "Acqua"]
    stats = {}
    for cat in categorie_target:
        bollette = db.query(Bolletta).filter(
            Bolletta.tipologia == cat, 
            Bolletta.anno == anno
        ).order_by(Bolletta.id.desc()).limit(2).all()
        
        current_val = bollette[0].importo if len(bollette) > 0 else 0
        prev_val = bollette[1].importo if len(bollette) > 1 else 0
        diff = ((current_val - prev_val) / prev_val * 100) if prev_val > 0 else 0
            
        stats[cat] = {"attuale": current_val, "precedente": prev_val, "variazione": round(diff, 1)}
    return stats

@app.get("/api/dashboard/chart")
def get_chart_data(anno: int, db: Session = Depends(get_db)):
    bollette = db.query(Bolletta).filter(Bolletta.anno == anno).all()
    mesi = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", 
            "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"]
    chart_data = []
    for mese in mesi:
        totale_mese = sum(b.importo for b in bollette if b.mese == mese)
        chart_data.append({"name": mese[:3], "totale": totale_mese})
    return chart_data