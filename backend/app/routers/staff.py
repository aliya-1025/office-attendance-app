from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import hash_password
from app.core.deps import require_admin, get_current_user
from app.models.user import User
from app.schemas.staff import StaffCreate, StaffUpdate, StaffOut

router = APIRouter(prefix="/api/staff", tags=["Staff"])

@router.get("", response_model=list[StaffOut])
def list_staff(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    return db.query(User).filter(User.role == "staff").order_by(User.full_name).all()

@router.post("", response_model=StaffOut, status_code=201)
def create_staff(payload: StaffCreate, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    if db.query(User).filter(User.email == payload.email.lower()).first():
        raise HTTPException(status_code=400, detail="Email already registered.")
    user = User(email=payload.email.lower(), full_name=payload.full_name,
                hashed_password=hash_password(payload.password), role="staff",
                department=payload.department, employee_code=payload.employee_code, is_active=True)
    db.add(user); db.commit(); db.refresh(user)
    return user

@router.put("/{user_id}", response_model=StaffOut)
def update_staff(user_id: int, payload: StaffUpdate, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    user = db.query(User).filter(User.id == user_id, User.role == "staff").first()
    if not user: raise HTTPException(status_code=404, detail="Staff member not found.")
    if payload.full_name is not None: user.full_name = payload.full_name
    if payload.department is not None: user.department = payload.department
    if payload.employee_code is not None: user.employee_code = payload.employee_code
    if payload.is_active is not None: user.is_active = payload.is_active
    if payload.new_password: user.hashed_password = hash_password(payload.new_password)
    db.commit(); db.refresh(user)
    return user

@router.delete("/{user_id}")
def delete_staff(user_id: int, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    user = db.query(User).filter(User.id == user_id, User.role == "staff").first()
    if not user: raise HTTPException(status_code=404, detail="Staff member not found.")
    db.delete(user); db.commit()
    return {"success": True}
