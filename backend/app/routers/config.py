from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(prefix="/api/config", tags=["Config"])

@router.get("/info")
def get_info():
    return {
        "company_name": settings.COMPANY_NAME,
        "wifi_check_enabled": settings.WIFI_CHECK_ENABLED,
        "office_wifi_prefix": settings.OFFICE_WIFI_PREFIX if settings.WIFI_CHECK_ENABLED else None,
    }
