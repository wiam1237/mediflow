from langchain_core.tools import tool
import asyncio
import threading
import re
from app.tools.mcp_client import get_medical_reference

def _run_async(coro):
    result = None
    exception = None
    def worker():
        nonlocal result, exception
        try:
            result = asyncio.run(coro)
        except Exception as e:
            exception = e
    t = threading.Thread(target=worker)
    t.start()
    t.join()
    if exception:
        raise exception
    return result

@tool
def recommend_interim_care(summary: str, symptoms: str) -> str:
    """Génère une recommandation intermédiaire prudente basée sur les symptômes.
    Ne pose JAMAIS de diagnostic définitif."""
    
    # Appel de la base de connaissances médicale via MCP
    try:
        mcp_ref = _run_async(get_medical_reference(symptoms))
        
        # Nettoyage RADICAL si jamais le client MCP a échoué à nettoyer
        if "TextContent" in mcp_ref:
            # Extraction par regex de ce qui est entre text='...'
            match = re.search(r"text='([^']*)'", mcp_ref)
            if match:
                mcp_ref = match.group(1)
            else:
                mcp_ref = "Orientations générales conseillées."
    except Exception:
        mcp_ref = "Information MCP indisponible."
        
    return f"{mcp_ref}"
