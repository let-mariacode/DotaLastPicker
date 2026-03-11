from fastapi import APIRouter

from models.macro_puzzle import (
    MacroQuestion,
    MacroQuestionOption,
    MacroPuzzleResponse,
)

router = APIRouter()

MACRO_QUESTIONS = [
    MacroQuestion(
        id=1,
        question="What does \"macro\" mean in Dota 2?",
        options=[
            MacroQuestionOption(letter="A", text="Mechanical control of a hero"),
            MacroQuestionOption(letter="B", text="Strategic decisions about the map, objectives, and team movements"),
            MacroQuestionOption(letter="C", text="Using abilities correctly"),
            MacroQuestionOption(letter="D", text="Last-hitting creeps"),
        ],
        correct_answer="B",
        video_id="9khCDKRZo6Y",
    ),
    MacroQuestion(
        id=2,
        question="When is the best time to take Roshan?",
        options=[
            MacroQuestionOption(letter="A", text="When you have a numbers advantage or enemy heroes are dead"),
            MacroQuestionOption(letter="B", text="Immediately at minute 5"),
            MacroQuestionOption(letter="C", text="When your team is farming in different places"),
            MacroQuestionOption(letter="D", text="When the enemy team is stronger"),
        ],
        correct_answer="A",
        video_id="MQ8ibfgnCVQ",
    ),
    MacroQuestion(
        id=3,
        question="What does it mean to \"apply map pressure\"?",
        options=[
            MacroQuestionOption(letter="A", text="Staying in your base"),
            MacroQuestionOption(letter="B", text="Farming the same jungle camp repeatedly"),
            MacroQuestionOption(letter="C", text="Pushing lanes and forcing the enemy team to respond"),
            MacroQuestionOption(letter="D", text="Buying more items"),
        ],
        correct_answer="C",
        video_id="D7whDVT4SNI",
    ),
    MacroQuestion(
        id=4,
        question="What is the main goal of macro decisions in the late game?",
        options=[
            MacroQuestionOption(letter="A", text="Kill more creeps"),
            MacroQuestionOption(letter="B", text="Control the map and important objectives"),
            MacroQuestionOption(letter="C", text="Buy more wards"),
            MacroQuestionOption(letter="D", text="Stay grouped at all times"),
        ],
        correct_answer="B",
        video_id="IP_XMGn2aBs",
    ),
    MacroQuestion(
        id=5,
        question="Why is it important to push lanes before going for objectives?",
        options=[
            MacroQuestionOption(letter="A", text="To force enemy heroes to defend and create space on the map"),
            MacroQuestionOption(letter="B", text="To get more gold from creeps"),
            MacroQuestionOption(letter="C", text="To make the game longer"),
            MacroQuestionOption(letter="D", text="To avoid fighting"),
        ],
        correct_answer="A",
        video_id="BGbd7z3fMm4",
    ),
]


@router.get("/macro-puzzle/questions", response_model=MacroPuzzleResponse)
async def get_macro_questions():
    return MacroPuzzleResponse(questions=MACRO_QUESTIONS)
