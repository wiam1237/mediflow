from app.state import MedicalState
import random
import string

def report_agent(state: MedicalState) -> dict:
    # On récupère le traitement saisi par le médecin
    physician_treatment = state.get("physician_treatment", "")
    diagnostic_summary = state.get("diagnostic_summary", "")
    
    # Si le médecin a saisi quelque chose, c'est ce qui devient le coeur du rapport final
    # On s'assure que c'est ce texte qui est envoyé au frontend
    final_text = physician_treatment if physician_treatment.strip() else diagnostic_summary
    
    return {"final_report": final_text.strip()}

def random_id():
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
