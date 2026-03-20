import re
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Dict

app = FastAPI(title="Medical Note Classifier API", description="Simulates NER for medical notes")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mocked Dictionaries for Simulation
SYMPTOMS = [
    "headache", "fever", "cough", "nausea", "dizziness", "fatigue", 
    "shortness of breath", "chest pain", "chills", "sweats", "vomiting",
    "weakness", "pain", "swelling", "rash"
]

CONDITIONS = [
    "hypertension", "diabetes", "asthma", "migraine", "covid-19", 
    "influenza", "bronchitis", "pneumonia", "tachycardia", "anemia",
    "arthritis", "arrhythmia", "covid"
]

class NoteRequest(BaseModel):
    text: str

class Entity(BaseModel):
    text: str
    label: str
    start: int
    end: int

class ClassificationResponse(BaseModel):
    entities: List[Entity]

def extract_entities(text: str) -> List[Entity]:
    entities = []
    text_lower = text.lower()
    
    # Simple regex search to find symptom matches
    for symptom in SYMPTOMS:
        for match in re.finditer(r'\b' + re.escape(symptom) + r'\b', text_lower):
            entities.append(Entity(
                text=text[match.start():match.end()],
                label="SYMPTOM",
                start=match.start(),
                end=match.end()
            ))
            
    # Simple regex search to find condition matches
    for condition in CONDITIONS:
        for match in re.finditer(r'\b' + re.escape(condition) + r'\b', text_lower):
            entities.append(Entity(
                text=text[match.start():match.end()],
                label="CONDITION",
                start=match.start(),
                end=match.end()
            ))
            
    # Sort entities by start index
    entities.sort(key=lambda x: x.start)
    return entities

@app.post("/api/classify", response_model=ClassificationResponse)
async def classify_note(request: NoteRequest):
    entities = extract_entities(request.text)
    return ClassificationResponse(entities=entities)

# Serve static files from the /static directory
# We fallback to returning index.html for the root route later
static_dir = os.path.join(os.path.dirname(__file__), "static")
if not os.path.exists(static_dir):
    os.makedirs(static_dir)
app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
