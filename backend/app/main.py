
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import models
from app.core.config import settings
from app.database import Base, engine, get_db
from app.routers import (
    admin,
    auth,
    menu,
    orders,
    payments,
    restaurants,
    search,
    users,
    owner_applications,
    owner
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Food Ordering API", lifespan=lifespan)


# CORS configuration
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


# Include routers
app.include_router(auth.router)

app.include_router(
    users.router,
    prefix="/users",
    tags=["User Profile"],
)

app.include_router(
    restaurants.router,
    prefix="/restaurants",
    tags=["Restaurants"],
)

app.include_router(menu.router, tags=["Menu"])

app.include_router(
    search.router,
    prefix="/search",
    tags=["Search"],
)

app.include_router(
    orders.router,
    prefix="/orders",
    tags=["Orders"],
)

app.include_router(
    payments.router,
    prefix="/payments",
    tags=["Payments"],
)

app.include_router(
    owner_applications.router,
    prefix="/owner-applications",
    tags=["Owner Applications"],
)
app.include_router(
    owner.router, 
    prefix="/owner", 
    tags=["owner"]
    )
app.include_router(
    admin.router,
    prefix="/admin",
    tags=["Admin"],
)


# Root endpoint
@app.get("/")
def root():
    return {"message": "Food Ordering API is running"}


# Database health check
@app.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {
        "status": "ok",
        "database": "connected",
    }
