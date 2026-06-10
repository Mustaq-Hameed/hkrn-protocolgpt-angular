import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, JSON
from sqlalchemy.dialects.postgresql import UUID
from .base import Base

class HistoricalProtocol(Base):
    """Source documents for RAG (e.g., CT.gov trials)."""
    __tablename__ = "historical_protocols"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    nct_id = Column(String(50), unique=True, index=True)
    title = Column(Text)
    disease = Column(String(255), index=True)
    sponsor = Column(String(255), index=True)
    ingested_at = Column(DateTime, default=datetime.utcnow)

class ProtocolChunk(Base):
    """Chunked vector-ready text for Azure AI Search synchronization."""
    __tablename__ = "protocol_chunks"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    protocol_id = Column(UUID(as_uuid=True), index=True)
    text = Column(Text, nullable=False)
    metadata_json = Column(JSON)
    # Note: If pgvector is enabled, add Column(Vector(1536)) here
    
class DiseaseTaxonomy(Base):
    """Medical Dictionary for Regulatory Activities (MedDRA) mappings."""
    __tablename__ = "disease_taxonomy"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    standard_term = Column(String(255), unique=True, index=True)
    synonyms = Column(JSON)
    parent_term = Column(String(255), index=True)
