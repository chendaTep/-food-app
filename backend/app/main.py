from contextlib import asynccontextmanager
from app.routers import payments

from fastapi import Depends, FastAPI, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import models  
from app.core.config import settings
from app.database import Base, engine, get_db
from app.routers import auth, cart, menu, orders, payments, restaurants, search, users 

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

# 1. CREATE 'app' FIRST
app = FastAPI(title="Food Ordering API", lifespan=lifespan)

# 2. THEN ADD MIDDLEWARE USING 'app'
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        settings.FRONTEND_URL,
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api = APIRouter()

# Include your routers...
app.include_router(auth.router)
app.include_router(users.router, prefix="/users", tags=["User Profile"])
app.include_router(restaurants.router, prefix="/restaurants", tags=["Restaurants"])
app.include_router(menu.router, tags=["Menu"])
app.include_router(search.router, prefix="/search", tags=["Search"])
app.include_router(cart.router, prefix="/cart", tags=["Cart"])
app.include_router(orders.router, prefix="/orders", tags=["Orders"])
app.include_router(payments.router, prefix="/payments", tags=["Payments"])
@app.get("/")
def root():
    return {"message": "Food Ordering API is running"}

@app.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}