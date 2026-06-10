import uuid
from sqlalchemy import Column, String, Text, JSON, Uuid
from ..base import Base, AuditMixin, SoftDeleteMixin, TenantMixin

class HistoricalProtocol(Base, AuditMixin, SoftDeleteMixin, TenantMixin):
    __tablename__ = "corpus_historical_protocols"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    nct_id = Column(String(50), unique=True, index=True)
    title = Column(Text)
    disease = Column(String(255), index=True)
    sponsor = Column(String(255), index=True)
    source_url = Column(String(500))

class ProtocolChunk(Base, AuditMixin, SoftDeleteMixin, TenantMixin):
    __tablename__ = "corpus_protocol_chunks"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    protocol_id = Column(Uuid(as_uuid=True), index=True)
    text = Column(Text, nullable=False)
    metadata_json = Column(JSON)
    
class DiseaseTaxonomy(Base, AuditMixin, SoftDeleteMixin):
    """MedDRA mappings (System-wide, no Tenant isolation)."""
    __tablename__ = "corpus_disease_taxonomy"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    standard_term = Column(String(255), unique=True, index=True)
    synonyms = Column(JSON)
    parent_term = Column(String(255), index=True)
