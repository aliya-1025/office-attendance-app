from datetime import datetime, date
from pydantic import BaseModel

class AttendanceOut(BaseModel):
    id: int
    user_id: int
    staff_name: str
    date: date
    check_in_time: datetime | None
    check_out_time: datetime | None
    break_start_time: datetime | None
    break_end_time: datetime | None
    break_minutes: float | None
    wifi_verified: bool
    status: str
    total_hours: float | None
    class Config:
        from_attributes = True

class ActionResponse(BaseModel):
    success: bool
    message: str
    attendance: AttendanceOut | None = None

class TodayStatus(BaseModel):
    has_checked_in: bool
    has_checked_out: bool
    on_break: bool
    attendance: AttendanceOut | None = None
