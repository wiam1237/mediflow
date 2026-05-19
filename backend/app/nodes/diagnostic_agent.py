import random
from app.state import MedicalState
from app.tools.care_tools import recommend_interim_care

class HeuristicBrain:
    """Moteur de diagnostic dynamique personnalisé sans API."""
    
    QUESTIONS_POOL = {
        "respiratoire": [
            "Avez-vous remarqué des sifflements ou des bruits inhabituels lors de votre respiration ?",
            "Vos symptômes ont-ils tendance à s'aggraver la nuit ou lors d'un effort physique ?",
            "Ressentez-vous une oppression ou une lourdeur particulière au niveau de la poitrine ?",
            "La toux est-elle sèche ou s'accompagne-t-elle de crachats (précisez la couleur) ?",
            "Avez-vous été en contact récent avec une personne présentant des symptômes similaires ?"
        ],
        "cardiaque": [
            "Ressentez-vous des palpitations ou la sensation que votre cœur saute des battements ?",
            "La douleur irradie-t-elle vers le bras gauche, le cou ou entre les omoplates ?",
            "Éprouvez-vous des essoufflements ou une fatigue extrême lors d'activités habituelles ?",
            "Avez-vous remarqué un gonflement récent au niveau de vos pieds ou chevilles ?",
            "Ressentez-vous des étourdissements ou des sueurs froides lors de ces épisodes ?"
        ],
        "digestif": [
            "La douleur abdominale est-elle calme ou augmente-t-elle après les repas ?",
            "Avez-vous constaté un changement notable de la couleur ou de la consistance de vos selles ?",
            "Votre ventre vous semble-t-il anormalement gonflé ou sensible à la pression ?",
            "Ressentez-vous des reflux acides ou une sensation de brûlure remontant vers la gorge ?",
            "Avez-vous eu des épisodes de nausées ou de vomissements depuis le début des symptômes ?"
        ],
        "general": [
            "Température exacte mesurée ?",
            "Traitement médical ou compléments réguliers ?",
            "Antécédents chroniques (diabète, tension, asthme) ?",
            "Lassitude générale ou courbatures diffuses ?",
            "Modification de l'appétit ?"
        ]
    }

    @staticmethod
    def analyze_case(text: str):
        text = text.lower()
        if any(w in text for w in ["coeur", "poitrine", "thoracique", "bras", "palpitation"]):
            return "cardiaque"
        if any(w in text for w in ["toux", "respirer", "souffle", "poumon", "gorge", "mal de gorge"]):
            return "respiratoire"
        if any(w in text for w in ["ventre", "estomac", "diarrhée", "nausée", "vomissements", "digestif", "douleur au ventre"]):
            return "digestif"
        return "general"

    @classmethod
    def get_question(cls, case_text: str, history: list):
        category = cls.analyze_case(case_text)
        asked_questions = [r.get('question') for r in history if r.get('question')]
        current_pool = cls.QUESTIONS_POOL.get(category, cls.QUESTIONS_POOL["general"])
        options = [q for q in current_pool if q not in asked_questions]
        if not options and category != "general":
            options = [q for q in cls.QUESTIONS_POOL["general"] if q not in asked_questions]
        return options[0] if options else "Pouvez-vous me donner plus de détails sur l'évolution de vos symptômes ?"

    @staticmethod
    def generate_personalized_content(state: MedicalState):
        """Génère un contenu dynamique basé sur les données réelles du patient."""
        case_text = state.get("patient_case", "")
        history = state.get("patient_responses", [])
        category = HeuristicBrain.analyze_case(case_text)
        
        # Extraction de la fièvre si présente
        fever = "non mesurée"
        for h in history:
            if "température" in h['question'].lower():
                fever = h['answer']
        
        # Extraction de la durée si présente
        duration = "3 jours" # par défaut ou extraire du texte
        
        # -- SYNTHÈSE CLINIQUE --
        summary = f"Le patient présente depuis {duration} un tableau clinique évocateur d'une problématique {category}. "
        if category == "respiratoire":
            summary += "Les symptômes dominants incluent une gêne respiratoire et des signes inflammatoires ORL. "
        elif category == "digestif":
            summary += "Les plaintes se concentrent sur la sphère gastro-intestinale avec une possible irritation muqueuse. "
        elif category == "cardiaque":
            summary += "Une vigilance cardio-thoracique est de mise au vu de la localisation des douleurs. "
        
        summary += f"La température rapportée est de {fever}. "
        summary += "L'examen complémentaire devra confirmer l'absence de signes de gravité immédiate."

        # -- RECOMMANDATIONS --
        recs = []
        if category == "respiratoire":
            recs = [
                "Lavage nasal fréquent au sérum physiologique",
                "Position demi-assise pour faciliter la respiration nocturne",
                "Consultation urgente si apparition d'une gêne respiratoire (dyspnée)"
            ]
        elif category == "digestif":
            recs = [
                "Régime alimentaire sans résidus pendant 48h",
                "Réhydratation par petites gorgées fréquentes",
                "Surveillance de la douleur abdominale (recherche de défense)"
            ]
        else:
            recs = [
                "Repos strict et surveillance de la température",
                "Hydratation abondante (eau, bouillons)",
                "Avis médical si les symptômes persistent au-delà de 3 jours"
            ]
            
        # -- PLACEHOLDER TRAITEMENT MÉDECIN --
        treatment = ""
        if category == "respiratoire":
            treatment = "Amoxicilline 1g x3/jour (si suspicion bactérienne). Paracétamol 1g pour la fièvre. Surveillance saturation."
        elif category == "digestif":
            treatment = "Antispasmodiques (Phloroglucinol). Réhydratation orale. Repos digestif transitoire."
        else:
            treatment = "Traitement symptomatique. Paracétamol. Repos. Bilan sanguin si pas d'amélioration sous 48h."

        return {
            "summary": summary,
            "recommendations": "\n".join([f"- {r}" for r in recs]),
            "physician_placeholder": treatment
        }

def diagnostic_agent(state: MedicalState) -> dict:
    question_count = state.get("question_count", 0)
    patient_case = state.get("patient_case", "")
    patient_responses = state.get("patient_responses", [])
    
    if question_count < 5:
        question = HeuristicBrain.get_question(patient_case, patient_responses)
        return {
            "current_question": question,
            "question_count": question_count + 1
        }
    else:
        results = HeuristicBrain.generate_personalized_content(state)
        
        # NE PAS retourner physician_treatment ici :
        # cela court-circuiterait l'étape physician_review (Human-in-the-Loop).
        # physician_treatment sera rempli uniquement lors de la validation du médecin.
        return {
            "diagnostic_summary": results["summary"],
            "interim_care": results["recommendations"],
            "current_question": ""
        }
