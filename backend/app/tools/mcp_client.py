import os
import httpx
from mcp import ClientSession
from mcp.client.sse import sse_client
from dotenv import load_dotenv
import asyncio

load_dotenv()
MCP_SERVER_URL = os.getenv("MCP_SERVER_URL", "http://localhost:8001")

async def get_medical_reference(symptom: str) -> str:
    """Client MCP pour interroger la base de connaissances médicale."""
    try:
        url = f"{MCP_SERVER_URL}/sse"
        async with sse_client(url) as streams:
            async with ClientSession(streams[0], streams[1]) as session:
                await session.initialize()
                result = await session.call_tool("medical_reference_lookup", arguments={"symptom": symptom})
                
                # Nettoyage de la réponse brute MCP
                # On extrait uniquement le texte de l'objet TextContent
                if hasattr(result, 'content') and isinstance(result.content, list):
                    texts = []
                    for item in result.content:
                        # Si l'item a un attribut text (TextContent)
                        if hasattr(item, 'text'):
                            texts.append(item.text)
                        # Sinon si c'est un dictionnaire
                        elif isinstance(item, dict) and 'text' in item:
                            texts.append(item['text'])
                        else:
                            texts.append(str(item))
                    return " ".join(texts)
                
                return str(result.content)
    except Exception as e:
        return f"Information MCP non disponible pour le moment."
