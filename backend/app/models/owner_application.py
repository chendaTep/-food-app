
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import relationship

from app.database import Base


class OwnerApplication(Base):
    __tablename__ = "owner_applications"

    id = Column(Integer, primary_key=True, index=True)

    # The customer who wants to become an owner
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # Restaurant information
    restaurant_name = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)
    address = Column(String(255), nullable=False)
    phone = Column(String(30), nullable=False)

    # pending, approved, or rejected
    status = Column(String(20), nullable=False, default="pending")

    created_at = Column(DateTime, server_default=func.now())
    reviewed_at = Column(DateTime, nullable=True)

    # Relationship with User
    user = relationship(
        "User",
        back_populates="owner_applications",
    )

    @property
    def applicant_name(self) -> str | None:
        return self.user.name if self.user else None

    @property
    def applicant_email(self) -> str | None:
        return self.user.email if self.user else None
