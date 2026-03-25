from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict
import asyncio

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend's origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data models
class CropData(BaseModel):
    crop_id: int
    name: str
    soil_moisture: float
    temperature: float
    pest_activity: bool

class MarketPrice(BaseModel):
    crop_id: int
    price: float

# In-memory storage for simplicity
crop_health_data: Dict[int, CropData] = {}
market_prices: List[MarketPrice] = []

# Route to get crop health data
@app.get("/crop_health", response_model=List[CropData])
async def get_crop_health():
    return list(crop_health_data.values())

# Route to update crop health data
@app.post("/crop_health", response_model=CropData)
async def update_crop_health(crop_data: CropData):
    crop_health_data[crop_data.crop_id] = crop_data
    return crop_data

# Route to get market prices
@app.get("/market_prices", response_model=List[MarketPrice])
async def get_market_prices():
    return market_prices

# Route to update market prices
@app.post("/market_prices", response_model=MarketPrice)
async def update_market_price(price_data: MarketPrice):
    for mp in market_prices:
        if mp.crop_id == price_data.crop_id:
            mp.price = price_data.price
            return mp
    market_prices.append(price_data)
    return price_data

# Route to get alerts (dummy implementation)
@app.get("/alerts")
async def get_alerts():
    alerts = []
    for crop in crop_health_data.values():
        if crop.soil_moisture < 20.0:
            alerts.append(f"Low soil moisture for {crop.name}")
        if crop.temperature > 35.0:
            alerts.append(f"High temperature warning for {crop.name}")
        if crop.pest_activity:
            alerts.append(f"Pest activity detected for {crop.name}")
    return {"alerts": alerts}

# Error handling
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(status_code=exc.status_code, content={"message": exc.detail})

# Run the server
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)