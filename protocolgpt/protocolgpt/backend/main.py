import time
from typing import Dict, Any

from fastapi import FastAPI, Request, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy import text

from backend.core.settings import get_settings
from backend.core.logging import logger
from backend.core.dependencies import get_authoring_db

settings = get_settings()

def create_app() -> FastAPI:
    """Factory pattern to construct the FastAPI application with its configurations."""
    
    # 1. OpenAPI Configuration
    # We disable docs in production per security best practices.
    app = FastAPI(
        title=settings.app_name,
        description="ProtocolGPT: AI-Powered Clinical Trial Protocol Authoring Platform",
        version="1.0.0",
        docs_url="/docs" if settings.environment != "production" else None,
        redoc_url="/redoc" if settings.environment != "production" else None,
        openapi_url="/openapi.json" if settings.environment != "production" else None,
    )

    # 2. CORS Middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # Restrict this to Angular SPA domains in true prod!
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # 3. Request Logging & Timing Middleware
    @app.middleware("http")
    async def log_requests(request: Request, call_next):
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        
        # Leverages the structured App Insights logger from backend.core
        logger.info(
            f"Method={request.method} Path={request.url.path} "
            f"Status={response.status_code} Duration={process_time:.4f}s"
        )
        return response

    # 4. Exception Handling
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logger.error(f"Unhandled Server Error on {request.url.path}: {str(exc)}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "An unexpected server error occurred. Support has been notified."}
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        logger.warning(f"Validation Failure on {request.url.path}: {exc.errors()}")
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={"detail": "Invalid payload submitted.", "errors": exc.errors()}
        )

    # 5. API Registration
    from backend.api.routers import projects, protocols, generation, approval, corpus, test_agents
    app.include_router(projects.router)
    app.include_router(protocols.router)
    app.include_router(generation.router)
    app.include_router(approval.router)
    app.include_router(corpus.router)
    app.include_router(test_agents.router)

    # 5b. Pre-warm the retrieval index in the background so the first AI generation
    # after startup doesn't pay the ~2 min cold-start embedding cost.
    @app.on_event("startup")
    async def _prewarm_index() -> None:
        from backend.api.routers.generation import start_prewarm
        start_prewarm()

    # 6. Health Checks & Dependency Injection
    @app.get("/health", tags=["System"])
    async def health_check() -> Dict[str, Any]:
        """Fast Liveness Probe for Kubernetes/Azure App Gateway."""
        return {
            "status": "healthy",
            "environment": settings.environment,
            "version": app.version
        }

    @app.get("/health/db", tags=["System"])
    async def db_health_check(db = Depends(get_authoring_db)) -> Dict[str, Any]:
        """
        Deep Readiness Probe.
        Demonstrates Dependency Injection using the Async SQLAlchemy Session.
        """
        try:
            await db.execute(text("SELECT 1"))
            return {"status": "healthy", "database": "connected"}
        except Exception as e:
            logger.error(f"Readiness probe failed: {str(e)}")
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={"status": "unhealthy", "detail": "Database connection lost."}
            )

    return app

# Initialize the global app instance
app = create_app()
