"""
WiFi-based attendance verification.

How it works:
- The backend receives the client's IP address from the HTTP request headers.
- If the IP starts with the configured OFFICE_WIFI_PREFIX (e.g. "192.168.1"),
  the staff member is considered to be on the office WiFi → allowed.
- If the IP doesn't match (mobile data, home WiFi, VPN etc.) → blocked.

Note: This works reliably when the backend runs on the same local network
(e.g. a local server) OR when using a reverse proxy that forwards the real
client IP via X-Forwarded-For header (Render, Railway, etc. do this).
"""
from fastapi import Request
from app.core.config import settings


def get_client_ip(request: Request) -> str:
    """Extract the real client IP, accounting for reverse proxies."""
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        # X-Forwarded-For can be a comma-separated list; first is the real client
        return forwarded_for.split(",")[0].strip()
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip.strip()
    return request.client.host if request.client else "unknown"


def verify_office_wifi(request: Request) -> tuple[bool, str]:
    """
    Returns (is_on_office_wifi, client_ip).
    If WIFI_CHECK_ENABLED is False, always returns True (useful for testing).
    """
    if not settings.WIFI_CHECK_ENABLED:
        return True, "wifi-check-disabled"

    client_ip = get_client_ip(request)

    # Allow localhost always (for local development/testing)
    if client_ip in ("127.0.0.1", "::1", "localhost"):
        return True, client_ip

    is_on_wifi = client_ip.startswith(settings.OFFICE_WIFI_PREFIX)
    return is_on_wifi, client_ip
