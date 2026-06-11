from .settings import get_settings

# Expose a global settings instance for non-dependency-injected contexts
settings = get_settings()
