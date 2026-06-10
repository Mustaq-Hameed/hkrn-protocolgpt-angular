from azure.identity.aio import DefaultAzureCredential
from azure.keyvault.secrets.aio import SecretClient
from backend.core.settings import get_settings
from backend.core.logging import logger

import os

class KeyVaultService:
    """Asynchronous client for Azure Key Vault to manage sensitive credentials."""
    def __init__(self):
        vault_name = os.getenv("KEY_VAULT_NAME", "hkrn-ai-ml-keyvault")
        self.vault_url = f"https://{vault_name}.vault.azure.net/"
        # Uses Managed Identity / Default credentials
        self.credential = DefaultAzureCredential()
        self.client = SecretClient(vault_url=self.vault_url, credential=self.credential)

    async def get_secret(self, secret_name: str) -> str:
        try:
            secret = await self.client.get_secret(secret_name)
            return secret.value
        except Exception as e:
            logger.error(f"Failed to fetch secret '{secret_name}' from Key Vault: {str(e)}")
            raise

keyvault_service = KeyVaultService()
