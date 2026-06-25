from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import hash_password
from app.models.user import User

def ensure_default_admin(db: Session) -> None:
    if db.query(User).filter(User.role == "admin").first():
        return
    admin = User(
        email=settings.DEFAULT_ADMIN_EMAIL.lower(),
        hashed_password=hash_password(settings.DEFAULT_ADMIN_PASSWORD),
        full_name=settings.DEFAULT_ADMIN_NAME,
        role="admin",
        is_active=True,
    )
    db.add(admin)
    db.commit()
    print(f"[bootstrap] Admin created: {settings.DEFAULT_ADMIN_EMAIL}")
