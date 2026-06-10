from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from .settings import get_settings
from .logging import logger

settings = get_settings()

try:
    # 1. Platform DB Engine (Identity & Subscriptions)
    platform_engine = create_async_engine(
        settings.platform_db_url,
        echo=settings.debug,
        pool_size=settings.db_pool_size,
        max_overflow=settings.db_max_overflow,
        pool_pre_ping=True
    )
    PlatformSessionLocal = async_sessionmaker(
        bind=platform_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False
    )

    # 2. Authoring DB Engine (Tenant-Isolated Protocol Data)
    authoring_engine = create_async_engine(
        settings.authoring_db_url,
        echo=settings.debug,
        pool_size=settings.db_pool_size,
        max_overflow=settings.db_max_overflow,
        pool_pre_ping=True
    )
    AuthoringSessionLocal = async_sessionmaker(
        bind=authoring_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False
    )

    # 3. Corpus DB Engine (Global Reference Data)
    corpus_engine = create_async_engine(
        settings.corpus_db_url,
        echo=settings.debug,
        pool_size=settings.db_pool_size,
        max_overflow=settings.db_max_overflow,
        pool_pre_ping=True
    )
    CorpusSessionLocal = async_sessionmaker(
        bind=corpus_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False
    )

except Exception as e:
    logger.error(f"Failed to initialize database engines: {str(e)}")
    raise
