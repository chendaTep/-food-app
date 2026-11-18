from sqlalchemy import Column, Integer, String, Text, ForeignKey

from app.database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    favorite_place = Column(String(150), nullable=True)
    avatar = Column(Text, nullable=True)