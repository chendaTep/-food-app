from sqlalchemy import Boolean, Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class Address(Base):
    __tablename__ = "addresses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    label = Column(String(50))  # Home, Work...
    address_line = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False)
    phone = Column(String(30))
    is_default = Column(Boolean, default=False)

    user = relationship("User", back_populates="addresses")