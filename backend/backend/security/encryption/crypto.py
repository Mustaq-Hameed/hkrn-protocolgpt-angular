import os
from cryptography.fernet import Fernet
from backend.core.logging import logger

class CryptoService:
    """
    Symmetric encryption service for Data-At-Rest compliance.
    Master key should be populated directly from Azure Key Vault in production.
    """
    def __init__(self):
        # Fallback to env var or generate a transient key if none provided
        key = os.environ.get("MASTER_ENCRYPTION_KEY")
        if not key:
            logger.warning("MASTER_ENCRYPTION_KEY not found. Generating transient key.")
            key = Fernet.generate_key().decode()
            
        self.fernet = Fernet(key.encode())

    def encrypt(self, plain_text: str) -> str:
        """Encrypts sensitive PII/PHI strings."""
        if not plain_text:
            return plain_text
        return self.fernet.encrypt(plain_text.encode()).decode()

    def decrypt(self, cipher_text: str) -> str:
        """Decrypts database cipher text."""
        if not cipher_text:
            return cipher_text
        return self.fernet.decrypt(cipher_text.encode()).decode()

crypto_service = CryptoService()
