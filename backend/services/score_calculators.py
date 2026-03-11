from typing import List, Dict

from models.hero import Hero


def calculate_counter_score(
    hero: Hero,
    enemy_hero_ids: List[int],
    enemy_matchups_dict: Dict[int, Dict[int, Dict]]
) -> float:
    if not enemy_hero_ids:
        return 0.0

    total_score = 0.0
    matched_enemies = 0

    for enemy_id in enemy_hero_ids:
        enemy_matchups = enemy_matchups_dict.get(enemy_id, {})

        if hero.id in enemy_matchups:
            matchup = enemy_matchups[hero.id]
            games = matchup.get("games_played", 0)
            enemy_wins = matchup.get("wins", 0)

            if games > 0:
                our_wins = games - enemy_wins
                win_rate = our_wins / games
                score = (win_rate - 0.5) * 2
                total_score += score
                matched_enemies += 1

    if matched_enemies == 0:
        return 0.0

    avg_score = total_score / matched_enemies
    return max(0.0, min(1.0, (avg_score + 1) / 2))


def calculate_synergy_score(
    hero: Hero,
    ally_hero_ids: List[int],
    ally_synergy_dict: Dict[int, Dict[int, Dict]]
) -> float:
    if not ally_hero_ids:
        return 0.0

    try:
        total_score = 0.0
        matched_allies = 0

        for ally_id in ally_hero_ids:
            ally_synergy = ally_synergy_dict.get(ally_id, {})
            synergy_info = ally_synergy.get(hero.id)

            if synergy_info and synergy_info.get("games", 0) > 0:
                games = synergy_info.get("games", 0)
                wins = synergy_info.get("wins", 0)
                win_rate = wins / games
                score = (win_rate - 0.5) * 2
                total_score += score
                matched_allies += 1

        if matched_allies == 0:
            return 0.0

        avg_score = total_score / matched_allies
        return max(0.0, min(1.0, (avg_score + 1) / 2))

    except Exception as e:
        print(f"Error calculating synergy score for hero {hero.id}: {e}")
        return 0.0


def calculate_position_performance_score(
    hero: Hero, position: int, all_heroes: List[Hero]
) -> float:
    position_picks = hero.get_position_pick(position)
    position_wins = hero.get_position_win(position)

    if position_picks == 0:
        return 0.0

    if not all_heroes:
        return position_wins / position_picks if position_picks > 0 else 0.0

    position_win_rate = position_wins / position_picks if position_picks > 0 else 0.0

    max_position_picks = 0
    min_position_picks = float("inf")
    max_position_win_rate = 0.0
    min_position_win_rate = 1.0

    for h in all_heroes:
        h_position_picks = h.get_position_pick(position)
        h_position_wins = h.get_position_win(position)

        if h_position_picks > 0:
            if h_position_picks > max_position_picks:
                max_position_picks = h_position_picks
            if h_position_picks < min_position_picks:
                min_position_picks = h_position_picks

            h_position_wr = h_position_wins / h_position_picks
            if h_position_wr > max_position_win_rate:
                max_position_win_rate = h_position_wr
            if h_position_wr < min_position_win_rate:
                min_position_win_rate = h_position_wr

    if max_position_picks == 0:
        return 0.0

    normalized_position_pick_rate = (
        (position_picks - min_position_picks) / (max_position_picks - min_position_picks)
        if max_position_picks > min_position_picks
        else 0.0
    )
    normalized_position_win_rate = (
        (position_win_rate - min_position_win_rate)
        / (max_position_win_rate - min_position_win_rate)
        if max_position_win_rate > min_position_win_rate
        else 0.0
    )

    normalized_position_pick_rate = max(0.0, min(1.0, normalized_position_pick_rate))
    normalized_position_win_rate = max(0.0, min(1.0, normalized_position_win_rate))

    position_score = (
        normalized_position_pick_rate * 0.4 + normalized_position_win_rate * 0.6
    )

    return max(0.0, min(1.0, position_score))


def calculate_meta_score(
    hero: Hero, position: int, all_heroes: List[Hero]
) -> float:
    if not all_heroes:
        position_picks = hero.get_position_pick(position)
        if position_picks == 0:
            return 0.0
        return (
            hero.get_position_win(position) / position_picks
            if position_picks > 0
            else 0.0
        )

    total_picks = hero.pub_pick or 0
    total_wins = hero.pub_win or 0
    overall_win_rate = total_wins / total_picks if total_picks > 0 else 0.0

    max_total_picks = 0
    min_total_picks = float("inf")
    max_overall_win_rate = 0.0
    min_overall_win_rate = 1.0

    for h in all_heroes:
        h_total_picks = h.pub_pick or 0
        h_total_wins = h.pub_win or 0

        if h_total_picks > 0:
            if h_total_picks > max_total_picks:
                max_total_picks = h_total_picks
            if h_total_picks < min_total_picks:
                min_total_picks = h_total_picks

            h_overall_wr = h_total_wins / h_total_picks
            if h_overall_wr > max_overall_win_rate:
                max_overall_win_rate = h_overall_wr
            if h_overall_wr < min_overall_win_rate:
                min_overall_win_rate = h_overall_wr

    if max_total_picks == 0:
        return 0.0

    normalized_popularity = (
        (total_picks - min_total_picks) / (max_total_picks - min_total_picks)
        if max_total_picks > min_total_picks
        else 0.0
    )
    normalized_overall_win_rate = (
        (overall_win_rate - min_overall_win_rate)
        / (max_overall_win_rate - min_overall_win_rate)
        if max_overall_win_rate > min_overall_win_rate
        else 0.0
    )

    normalized_popularity = max(0.0, min(1.0, normalized_popularity))
    normalized_overall_win_rate = max(0.0, min(1.0, normalized_overall_win_rate))

    meta_score = (
        normalized_popularity * 0.3 + normalized_overall_win_rate * 0.3
    )

    return meta_score
