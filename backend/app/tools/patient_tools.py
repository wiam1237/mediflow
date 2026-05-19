from langchain_core.tools import tool

@tool
def ask_patient(question: str, question_number: int) -> dict:
    """Pose une question au patient lors de la consultation."""
    return {"question": question, "question_number": question_number, "total": 5}
