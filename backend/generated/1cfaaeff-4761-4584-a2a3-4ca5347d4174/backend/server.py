from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
from pydantic import BaseModel
from datetime import datetime

app = FastAPI()

# Allow CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock data
crops = [
    {"id": 1, "name": "Wheat", "growth_stage": "Seedling", "health": "Good"},
    {"id": 2, "name": "Corn", "growth_stage": "Vegetative", "health": "Excellent"}
]

weather_alerts = [
    {"id": 1, "type": "Frost", "message": "Frost warning for tomorrow night."},
    {"id": 2, "type": "Rain", "message": "Heavy rain expected this weekend."}
]

class Crop(BaseModel):
    id: int
    name: str
    growth_stage: str
    health: str

class WeatherAlert(BaseModel):
    id: int
    type: str
    message: str

@app.get("/crops", response_model=List[Crop])
async def get_crops():
    return crops

@app.get("/crops/{crop_id}", response_model=Crop)
async def get_crop(crop_id: int):
    crop = next((crop for crop in crops if crop["id"] == crop_id), None)
    if crop is None:
        raise HTTPException(status_code=404, detail="Crop not found")
    return crop

@app.get("/weather-alerts", response_model=List[WeatherAlert])
async def get_weather_alerts():
    return weather_alerts

@app.post("/crops", response_model=Crop, status_code=201)
async def create_crop(crop: Crop):
    crops.append(crop.dict())
    return crop

@app.put("/crops/{crop_id}", response_model=Crop)
async def update_crop(crop_id: int, crop_data: Crop):
    crop = next((crop for crop in crops if crop["id"] == crop_id), None)
    if crop is None:
        raise HTTPException(status_code=404, detail="Crop not found")
    crop.update(crop_data.dict())
    return crop

@app.delete("/crops/{crop_id}", status_code=204)
async def delete_crop(crop_id: int):
    global crops
    crops = [crop for crop in crops if crop["id"] != crop_id]
    return