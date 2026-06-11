import asyncio
import httpx
import json
from backend.security.keyvault.azure_keyvault import KeyVaultService

async def main():
    kv = KeyVaultService()
    api_key = await kv.get_secret("prod-claude-api-key")
    
    headers = {
        "x-api-key": api_key,
        "anthropic-version": "2023-06-01"
    }
    
    async with httpx.AsyncClient() as client:
        resp = await client.get("https://api.anthropic.com/v1/models", headers=headers)
        with open("models_out.json", "w") as f:
            json.dump(resp.json(), f, indent=2)

asyncio.run(main())
