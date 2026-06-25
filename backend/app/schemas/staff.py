from datetime import datetime
from pydantic import BaseModel, EmailStr, Field

class StaffCreate(BaseModel):
    full_name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)
    department: str | None = None
    employee_code: str | None = None

class StaffUpdate(BaseModel):
    full_name: str | None = None
    department: str | None = None
    employee_code: str | None = None
    is_active: bool | None = None
    new_password: str | None = Field(None, min_length=6)

class StaffOut(BaseModel):
    id: int
    email: str
    full_name: str
    department: str | None
    employee_code: str | None
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True
