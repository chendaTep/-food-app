from sqlalchemy import Column, DateTime, Integer, String, func 
from sqlalchemy.orm import relationship 

from app.database import Base 

class User(Base): 
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100),nullable=False)
    email = Column(String(255),unique=True, nullable=False)
    password_hash = Column(String(100),nullable=False) # this will turn user password into random letters instead of the original 
    role = Column(String(50),nullable=False, default="customer") # use default role for user
    created_at = Column(DateTime, server_default=func.now())
    
    addresses = relationship("Address", back_populates="user",cascade="all, delete-orphan")
    restaurants = relationship("Restaurant", back_populates="owner")
    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user")