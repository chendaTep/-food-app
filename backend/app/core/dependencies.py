
import jwt

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.core.config import settings


bearer_scheme = HTTPBearer()


# Get the currently logged-in user
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:

    error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token.",
    )

    try:
        payload = jwt.decode(
            credentials.credentials,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise error

        user_id = int(user_id)

    except (jwt.InvalidTokenError, TypeError, ValueError):
        raise error

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise error

    return user


# Check whether the user has permission
def require_role(*roles: str):

    def checker(
        user: User = Depends(get_current_user),
    ) -> User:

        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not allowed.",
            )

        return user

    return checker
