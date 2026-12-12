import json
from contextlib import asynccontextmanager
import joblib
from fastapi import FastAPI
from pydantic import BaseModel, Field
from baseline import ROOT

@asynccontextmanager
async def lifespan(app):
    # Load only the trusted artifact created by train.py, never a user upload.
    app.state.model=joblib.load(ROOT/'models/ticket.joblib')
    app.state.manifest=json.loads((ROOT/'models/manifest.json').read_text(encoding='utf-8'))
    yield
app=FastAPI(lifespan=lifespan)
class Ticket(BaseModel):
    text:str=Field(min_length=1,max_length=2000)
@app.post('/classify')
def classify(ticket:Ticket):
    probabilities=app.state.model.predict_proba([ticket.text])[0]
    index=int(probabilities.argmax())
    score=float(probabilities[index])
    return {'category':str(app.state.model.classes_[index]),'score':score,'needs_review':score<0.75,'model_version':app.state.manifest['version'],'score_is_calibrated':False}
@app.get('/health')
def health():return {'status':'ok','version':app.state.manifest['version']}
