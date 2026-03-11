import os


def _str(key: str, default: str) -> str:
    val = os.environ.get(key)
    return val.strip() if (val and val.strip()) else default


def _int(key: str, default: int) -> int:
    val = os.environ.get(key)
    if val is None or val.strip() == "":
        return default
    try:
        return int(val.strip())
    except ValueError:
        return default


def _float(key: str, default: float) -> float:
    val = os.environ.get(key)
    if val is None or val.strip() == "":
        return default
    try:
        return float(val.strip())
    except ValueError:
        return default


YOUTUBE_API_KEY = _str("YOUTUBE_API_KEY", "")
YOUTUBE_API_BASE = _str("YOUTUBE_API_BASE", "https://www.googleapis.com/youtube/v3")
YOUTUBE_DEFAULT_CHANNEL_HANDLE = _str("YOUTUBE_DEFAULT_CHANNEL_HANDLE", "ProGameplayDota2")
YOUTUBE_FETCH_MULTIPLIER_WHEN_ROLE_FILTER = _int("YOUTUBE_FETCH_MULTIPLIER_WHEN_ROLE_FILTER", 8)


OPENDOTA_BASE_URL = _str("OPENDOTA_BASE_URL", "https://api.opendota.com/api")
OPENDOTA_REQUEST_DELAY = _float("OPENDOTA_REQUEST_DELAY", 1.0)
OPENDOTA_MAX_CONCURRENT_REQUESTS = _int("OPENDOTA_MAX_CONCURRENT_REQUESTS", 2)
OPENDOTA_MAX_RETRIES = _int("OPENDOTA_MAX_RETRIES", 3)
OPENDOTA_RETRY_DELAY_BASE = _float("OPENDOTA_RETRY_DELAY_BASE", 2.0)
OPENDOTA_RECENT_MATCHES_LIMIT = _int("OPENDOTA_RECENT_MATCHES_LIMIT", 150000)
