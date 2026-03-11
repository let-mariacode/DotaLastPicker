DEFAULT_POSITION_THRESHOLDS = {
    "core_gpm_min": 560,
    "support_gpm_max": 450,
    "core_sen_max": 6,
    "support_sen_min": 8,
    "core_last_hits_min": 150,
    "support_last_hits_max": 80,
}

WEIGHTS = {
    "counter": 0.3,
    "synergy": 0.3,
    "meta": 0.3,
    "position_performance": 0.2,
}

MIN_POSITION_PICKS = 10

ROLE_TITLE_KEYWORDS = {
    "carry": ["carry"],
    "mid": ["mid"],
    "offlane": ["offlane", "off lane"],
    "support": ["support"],
}
