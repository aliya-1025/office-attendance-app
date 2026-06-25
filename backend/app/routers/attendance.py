from datetime import datetime, date, timezone
from calendar import monthrange
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session, joinedload
from app.core.database import get_db
from app.core.deps import get_current_user, require_admin
from app.core.wifi import verify_office_wifi
from app.models.user import User
from app.models.attendance import Attendance
from app.schemas.attendance import AttendanceOut, ActionResponse, TodayStatus

router = APIRouter(prefix="/api/attendance", tags=["Attendance"])

def _to_out(att: Attendance) -> AttendanceOut:
    return AttendanceOut(
        id=att.id, user_id=att.user_id,
        staff_name=att.user.full_name,
        date=att.date,
        check_in_time=att.check_in_time,
        check_out_time=att.check_out_time,
        break_start_time=att.break_start_time,
        break_end_time=att.break_end_time,
        break_minutes=round(att.break_minutes, 1) if att.break_minutes else None,
        wifi_verified=att.wifi_verified,
        status=att.status,
        total_hours=round(att.total_hours, 2) if att.total_hours is not None else None,
    )

def _now_naive():
    return datetime.now(timezone.utc).replace(tzinfo=None)

def _today():
    return datetime.now(timezone.utc).date()

def _naive(dt):
    if dt is None: return None
    return dt.replace(tzinfo=None) if dt.tzinfo else dt

@router.get("/today", response_model=TodayStatus)
def today_status(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    att = db.query(Attendance).options(joinedload(Attendance.user)).filter(
        Attendance.user_id == user.id, Attendance.date == _today()).first()
    if not att:
        return TodayStatus(has_checked_in=False, has_checked_out=False, on_break=False, attendance=None)
    return TodayStatus(
        has_checked_in=att.check_in_time is not None,
        has_checked_out=att.check_out_time is not None,
        on_break=att.status == "On Break",
        attendance=_to_out(att),
    )

@router.post("/check-in", response_model=ActionResponse)
def check_in(request: Request, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    on_wifi, client_ip = verify_office_wifi(request)
    if not on_wifi:
        return ActionResponse(success=False, message=f"Please connect to the office WiFi to check in. Your current IP ({client_ip}) is not recognized as the office network.")

    today = _today()
    existing = db.query(Attendance).options(joinedload(Attendance.user)).filter(
        Attendance.user_id == user.id, Attendance.date == today).first()

    if existing and existing.check_in_time:
        return ActionResponse(success=False, message="You've already checked in today.", attendance=_to_out(existing))

    now = _now_naive()
    if existing:
        att = existing
    else:
        att = Attendance(user_id=user.id, date=today)
        db.add(att)

    att.check_in_time = now
    att.wifi_verified = True
    att.client_ip = client_ip
    att.status = "Present"
    db.commit(); db.refresh(att)
    return ActionResponse(success=True, message=f"Checked in at {now.strftime('%I:%M %p')}. Have a productive day!", attendance=_to_out(att))

@router.post("/break-start", response_model=ActionResponse)
def break_start(request: Request, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    on_wifi, client_ip = verify_office_wifi(request)
    if not on_wifi:
        return ActionResponse(success=False, message=f"Please connect to the office WiFi. IP {client_ip} not recognized.")

    att = db.query(Attendance).options(joinedload(Attendance.user)).filter(
        Attendance.user_id == user.id, Attendance.date == _today()).first()

    if not att or not att.check_in_time:
        return ActionResponse(success=False, message="You need to check in before starting a break.")
    if att.check_out_time:
        return ActionResponse(success=False, message="You've already checked out for today.")
    if att.status == "On Break":
        return ActionResponse(success=False, message="You're already on a break.", attendance=_to_out(att))

    now = _now_naive()
    att.break_start_time = now
    att.status = "On Break"
    db.commit(); db.refresh(att)
    return ActionResponse(success=True, message=f"Break started at {now.strftime('%I:%M %p')}. Enjoy!", attendance=_to_out(att))

@router.post("/break-end", response_model=ActionResponse)
def break_end(request: Request, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    on_wifi, client_ip = verify_office_wifi(request)
    if not on_wifi:
        return ActionResponse(success=False, message=f"Please connect to the office WiFi. IP {client_ip} not recognized.")

    att = db.query(Attendance).options(joinedload(Attendance.user)).filter(
        Attendance.user_id == user.id, Attendance.date == _today()).first()

    if not att or att.status != "On Break":
        return ActionResponse(success=False, message="You're not currently on a break.")

    now = _now_naive()
    att.break_end_time = now
    break_duration = (_naive(now) - _naive(att.break_start_time)).total_seconds() / 60
    att.break_minutes = (att.break_minutes or 0) + break_duration
    att.status = "Present"
    db.commit(); db.refresh(att)
    return ActionResponse(success=True, message=f"Break ended at {now.strftime('%I:%M %p')}. Welcome back!", attendance=_to_out(att))

@router.post("/check-out", response_model=ActionResponse)
def check_out(request: Request, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    on_wifi, client_ip = verify_office_wifi(request)
    if not on_wifi:
        return ActionResponse(success=False, message=f"Please connect to the office WiFi to check out. IP {client_ip} not recognized.")

    att = db.query(Attendance).options(joinedload(Attendance.user)).filter(
        Attendance.user_id == user.id, Attendance.date == _today()).first()

    if not att or not att.check_in_time:
        return ActionResponse(success=False, message="You need to check in before checking out.")
    if att.check_out_time:
        return ActionResponse(success=False, message="You've already checked out today.", attendance=_to_out(att))
    if att.status == "On Break":
        return ActionResponse(success=False, message="Please end your break before checking out.")

    now = _now_naive()
    att.check_out_time = now
    total_seconds = (_naive(now) - _naive(att.check_in_time)).total_seconds()
    break_seconds = (att.break_minutes or 0) * 60
    att.total_hours = round((total_seconds - break_seconds) / 3600, 2)
    att.status = "Present"
    db.commit(); db.refresh(att)
    return ActionResponse(success=True, message=f"Checked out at {now.strftime('%I:%M %p')}. Total: {att.total_hours}h. See you tomorrow!", attendance=_to_out(att))

# Admin endpoints
@router.get("/today-all", response_model=list[AttendanceOut])
def today_all(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    return [_to_out(r) for r in db.query(Attendance).options(joinedload(Attendance.user)).filter(Attendance.date == _today()).all()]

@router.get("/monthly", response_model=list[AttendanceOut])
def monthly(year: int = Query(...), month: int = Query(...), user_id: int | None = Query(None),
            db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        user_id = current_user.id
    start = date(year, month, 1)
    end = date(year, month, monthrange(year, month)[1])
    q = db.query(Attendance).options(joinedload(Attendance.user)).filter(Attendance.date >= start, Attendance.date <= end)
    if user_id: q = q.filter(Attendance.user_id == user_id)
    return [_to_out(r) for r in q.order_by(Attendance.date.desc()).all()]

@router.get("/search", response_model=list[AttendanceOut])
def search(q: str | None = Query(None), start_date: date | None = Query(None),
           end_date: date | None = Query(None), status_filter: str | None = Query(None, alias="status"),
           db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    query = db.query(Attendance).options(joinedload(Attendance.user).joinedload(User))
    if q:
        like = f"%{q}%"
        query = query.join(User).filter(User.full_name.ilike(like) | User.employee_code.ilike(like))
    if start_date: query = query.filter(Attendance.date >= start_date)
    if end_date: query = query.filter(Attendance.date <= end_date)
    if status_filter: query = query.filter(Attendance.status == status_filter)
    return [_to_out(r) for r in query.order_by(Attendance.date.desc()).limit(500).all()]
