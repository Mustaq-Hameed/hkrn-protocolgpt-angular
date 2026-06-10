from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Depends
from .database import PlatformSessionLocal, AuthoringSessionLocal, CorpusSessionLocal
from .settings import get_settings, AppSettings
from .logging import logger

async def get_platform_db() -> AsyncGenerator[AsyncSession, None]:
    async with PlatformSessionLocal() as session:
        try:
            yield session
        except Exception as e:
            logger.error(f"Platform DB error: {str(e)}")
            await session.rollback()
            raise

async def get_authoring_db() -> AsyncGenerator[AsyncSession, None]:
    async with AuthoringSessionLocal() as session:
        try:
            yield session
        except Exception as e:
            logger.error(f"Authoring DB error: {str(e)}")
            await session.rollback()
            raise

async def get_corpus_db() -> AsyncGenerator[AsyncSession, None]:
    async with CorpusSessionLocal() as session:
        try:
            yield session
        except Exception as e:
            logger.error(f"Corpus DB error: {str(e)}")
            await session.rollback()
            raise

def get_app_settings() -> AppSettings:
    return get_settings()
