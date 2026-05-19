from app.state import MedicalState

def supervisor(state: MedicalState) -> dict:
    """Orchestrateur du workflow"""
    question_count = state.get("question_count", 0)
    current_question = state.get("current_question", "")
    patient_responses = state.get("patient_responses", [])
    diagnostic_summary = state.get("diagnostic_summary", "")
    physician_treatment = state.get("physician_treatment", "")
    final_report = state.get("final_report", "")

    # Étape 1 : Le patient doit répondre à la question actuelle
    if current_question and len(patient_responses) < question_count:
        return {"next": "patient_input"}

    # Étape 2 : Moins de 5 questions posées → continuer avec l'agent diagnostique
    if question_count < 5:
        return {"next": "diagnostic_agent"}

    # Étape 3 : 5 questions posées mais pas encore de synthèse → générer la synthèse
    if question_count >= 5 and not diagnostic_summary:
        return {"next": "diagnostic_agent"}

    # Étape 4 : Synthèse générée → attendre la revue du médecin
    if diagnostic_summary and not physician_treatment:
        return {"next": "physician_review"}

    # Étape 5 : Le médecin a validé → générer le rapport
    if physician_treatment and not final_report:
        return {"next": "report_agent"}

    # Fin du workflow
    return {"next": "FINISH"}
