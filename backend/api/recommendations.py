from fastapi import APIRouter, HTTPException

from models.recommendation import RecommendationRequest, RecommendationResponse
from services.recommendation import get_hero_recommendations

router = APIRouter()


@router.post("/recommendations", response_model=RecommendationResponse)
async def get_recommendations(request: RecommendationRequest):
    try:
        recommendations = await get_hero_recommendations(
            enemy_hero_ids=request.enemy_hero_ids,
            ally_hero_ids=request.ally_hero_ids,
            position=request.position,
            limit=request.limit
        )

        return RecommendationResponse(recommendations=recommendations)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
