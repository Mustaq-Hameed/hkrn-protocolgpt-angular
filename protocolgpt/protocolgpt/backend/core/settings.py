from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict

class AppSettings(BaseSettings):
    """
    Core application settings managed by Pydantic V2.
    Automatically loaded from environment variables or a .env file.
    """
    app_name: str = "ProtocolGPT"
    environment: str = "production"
    debug: bool = False
    
    # Database Configuration (PostgreSQL 3-DB Topology)
    platform_db_url: str = "postgresql+asyncpg://postgres:root@localhost:5433/kari_platform"
    authoring_db_url: str = "postgresql+asyncpg://postgres:root@localhost:5433/kari_pgpt_authoring"
    corpus_db_url: str = "postgresql+asyncpg://postgres:root@localhost:5433/kari_pgpt_corpus" 
    db_pool_size: int = 20
    db_max_overflow: int = 10
    
    # Observability
    app_insights_connection_string: str = ""
    
    # Azure AD / Security
    tenant_id: str = ""
    client_id: str = ""
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

@lru_cache
def get_settings() -> AppSettings:
    """Returns a cached instance of the settings."""
    return AppSettings()
