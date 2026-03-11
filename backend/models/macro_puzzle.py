from pydantic import BaseModel, Field


class MacroQuestionOption(BaseModel):
    letter: str = Field(..., description="Option letter (A, B, C, D)")
    text: str = Field(..., description="Option text")


class MacroQuestion(BaseModel):
    id: int = Field(..., description="Question order (1-5)")
    question: str = Field(..., description="Question text")
    options: list[MacroQuestionOption] = Field(..., description="Answer options")
    correct_answer: str = Field(..., description="Correct option letter (A, B, C, D)")
    video_id: str = Field(..., description="YouTube video ID for embed")


class MacroPuzzleResponse(BaseModel):
    questions: list[MacroQuestion] = Field(..., description="List of questions")
