import pytest
import os
from unittest.mock import patch, MagicMock
from backend.core.settings import AppSettings, get_settings
from backend.core.dependencies import get_authoring_db, get_app_settings

# --- Settings Tests ---
def test_app_settings_defaults():
    settings = AppSettings()
    assert settings.app_name == "ProtocolGPT"
    assert settings.environment in ["production", "dev"]

@patch.dict(os.environ, {"APP_NAME": "TestApp", "ENVIRONMENT": "test", "DEBUG": "True"})
def test_app_settings_env_override():
    settings = AppSettings()
    assert settings.app_name == "TestApp"
    assert settings.environment == "test"
    assert settings.debug is True

def test_get_settings_cache():
    s1 = get_settings()
    s2 = get_settings()
    assert s1 is s2

# --- Dependencies Tests ---
@pytest.mark.asyncio
async def test_get_authoring_db_yields_session():
    # Mocking the context manager yielding behavior
    async for session in get_authoring_db():
        assert session is not None
        break # Just check the first yield

def test_get_app_settings_dependency():
    settings = get_app_settings()
    assert isinstance(settings, AppSettings)

# --- Logging Tests ---
def test_setup_logging():
    from backend.core.logging import logger
    assert logger.name == "protocolgpt"
    assert len(logger.handlers) >= 1
