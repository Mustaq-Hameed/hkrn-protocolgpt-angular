import logging
import sys
from .settings import get_settings

def setup_logging() -> logging.Logger:
    """
    Configures structured logging and Azure Application Insights integration.
    """
    settings = get_settings()
    logger = logging.getLogger("protocolgpt")
    
    # Prevent duplicate handlers
    if logger.handlers:
        return logger

    logger.setLevel(logging.DEBUG if settings.debug else logging.INFO)
    
    formatter = logging.Formatter(
        '{"timestamp": "%(asctime)s", "level": "%(levelname)s", "module": "%(module)s", "message": "%(message)s"}'
    )
    
    # Stdout Console Handler
    stream_handler = logging.StreamHandler(sys.stdout)
    stream_handler.setFormatter(formatter)
    logger.addHandler(stream_handler)
    
    # Azure Application Insights Handler
    if settings.app_insights_connection_string:
        try:
            from opencensus.ext.azure.log_exporter import AzureLogHandler
            az_handler = AzureLogHandler(connection_string=settings.app_insights_connection_string)
            az_handler.setFormatter(formatter)
            logger.addHandler(az_handler)
        except ImportError:
            logger.warning("opencensus-ext-azure not installed; skipping App Insights logging.")

    return logger

logger = setup_logging()
