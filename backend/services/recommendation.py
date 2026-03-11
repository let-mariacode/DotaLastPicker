import asyncio
from typing import List, Tuple, Dict

from constants import MIN_POSITION_PICKS, WEIGHTS
from models.hero import Hero
from models.recommendation import HeroRecommendation, ScoreDetails
from services.opendota_service import opendota_service
from services.score_calculators import (
    calculate_counter_score,
    calculate_synergy_score,
    calculate_meta_score,
    calculate_position_performance_score
)


def calculate_hero_score(
    hero: Hero,
    enemy_hero_ids: List[int],
    ally_hero_ids: List[int],
    position: int,
    enemy_matchups_dict: Dict[int, Dict[int, Dict]],
    ally_synergy_dict: Dict[int, Dict[int, Dict]],
    all_heroes: List[Hero]
) -> Tuple[float, ScoreDetails]:
    counter_score = calculate_counter_score(
        hero, enemy_hero_ids, enemy_matchups_dict
    )
    synergy_score = calculate_synergy_score(
        hero, ally_hero_ids, ally_synergy_dict
    )
    meta_score = calculate_meta_score(hero, position, all_heroes)
    position_performance_score = calculate_position_performance_score(hero, position, all_heroes)
    total_score = (
        counter_score * WEIGHTS["counter"] +
        synergy_score * WEIGHTS["synergy"] +
        meta_score * WEIGHTS["meta"] +
        position_performance_score * WEIGHTS["position_performance"]
    )

    details = ScoreDetails(
        counter=counter_score,
        synergy=synergy_score,
        meta=meta_score,
        position_performance=position_performance_score
    )

    return total_score, details


async def get_hero_recommendations(
    enemy_hero_ids: List[int],
    ally_hero_ids: List[int],
    position: int,
    limit: int = 5
) -> List[HeroRecommendation]:
    all_heroes = await opendota_service.get_all_heroes()
    selected_hero_ids = set(enemy_hero_ids + ally_hero_ids)

    available_heroes = [
        hero for hero in all_heroes
        if hero.id not in selected_hero_ids
    ]

    enemy_matchups_list = await opendota_service.get_matchups_batch(enemy_hero_ids)

    enemy_matchups_dict = {}
    for enemy_id, matchups in enemy_matchups_list.items():
        matchup_dict = {m.get('hero_id'): m for m in matchups if m.get('hero_id')}
        enemy_matchups_dict[enemy_id] = matchup_dict

    ally_synergy_dict = {}

    if ally_hero_ids:
        synergy_tasks = [
            opendota_service.get_ally_synergy_with_all_heroes(ally_id)
            for ally_id in ally_hero_ids
        ]

        synergy_results = await asyncio.gather(*synergy_tasks, return_exceptions=True)
        for ally_id, synergy_result in zip(ally_hero_ids, synergy_results):
            if isinstance(synergy_result, Exception):
                ally_synergy_dict[ally_id] = {}
            else:
                ally_synergy_dict[ally_id] = synergy_result

    heroes_with_scores = []
    for hero in available_heroes:
        if hero.get_position_pick(position) < MIN_POSITION_PICKS:
            continue
        score, details = calculate_hero_score(
            hero, enemy_hero_ids, ally_hero_ids, position,
            enemy_matchups_dict, ally_synergy_dict, all_heroes
        )

        heroes_with_scores.append({
            "hero": hero,
            "score": score,
            "details": details
        })

    heroes_with_scores.sort(key=lambda x: x["score"], reverse=True)

    recommendations = []
    seen_hero_ids = set()
    effective_limit = min(max(1, limit), 20)
    for item in heroes_with_scores:
        if len(recommendations) >= effective_limit:
            break
        hero = item["hero"]
        if hero.id in seen_hero_ids:
            continue
        seen_hero_ids.add(hero.id)
        recommendations.append(HeroRecommendation(
            hero_id=hero.id,
            hero_name=hero.name,
            localized_name=hero.localized_name,
            score=round(item["score"], 4),
            details=item["details"],
        ))

    return recommendations
