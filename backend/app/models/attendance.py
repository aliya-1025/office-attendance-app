from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Date, Float, Boolean
from sqlalchemy.orm import relationship
from app.core.database import Base

class Attendance(Base):
    __tablename__ = "attendance"

    id              = Column(Integer, primary_key=True, index=True)
    user_id         = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    date            = Column(Date, nullable=False, index=True)

    check_in_time   = Column(DateTime, nullable=True)
    check_out_time  = Column(DateTime, nullable=True)

    # Break tracking
    break_start_time= Column(DateTime, nullable=True)
    break_end_time  = Column(DateTime, nullable=True)
    break_minutes   = Column(Float, nullable=True)   # total break duration in minutes

    # WiFi verification
    wifi_verified   = Column(Boolean, default=False)
    client_ip       = Column(String, nullable=True)

    # Computed
    total_hours     = Column(Float, nullable=True)   # net hours (excluding break)
    status          = Column(String, default="Absent")  # Present | Absent | Incomplete | On Break

    user = relationship("User", backref="attendance_records")
