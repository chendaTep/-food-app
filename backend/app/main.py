from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import models  # noqa: F401  (loads all tables so create_all can see them)
from app.core.config import settings
from app.database import Base, engine, get_db

from fastapi import APIRouter 
from app.routers import auth,cart,menu,orders,payments,restaurants,search,users 


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Creates any missing tables when the server starts
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Food Ordering API", lifespan=lifespan)
api = APIRouter()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Each module owner adds their router here, for example:
# from app.routers import auth
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/users", tags=["User Profile"])
app.include_router(restaurants.router, prefix="/restaurants", tags=["Restaurants"])
app.include_router(menu.router, tags=["Menu"])
app.include_router(search.router, prefix="/search", tags=["Search"])
app.include_router(cart.router, prefix="/cart", tags=["Cart"])
app.include_router(orders.router, prefix="/orders", tags=["Orders"])
app.include_router(payments.router, tags=["Payments"])

@app.get("/")
def root():
    return {"message": "Food Ordering API is running"}


@app.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}