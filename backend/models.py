from sqlalchemy import Column, Integer, String, Float
from .database import Base

class Bolletta(Base):
    __tablename__ = "bollette"
    id = Column(Integer, primary_key=True, index=True)
    tipologia = Column(String(50))
    mese = Column(String(20))
    anno = Column(Integer)
    importo = Column(Float)
    file_path = Column(String(255), nullable=True)