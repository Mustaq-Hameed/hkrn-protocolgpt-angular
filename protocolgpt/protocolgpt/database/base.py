import uuid
from datetime import datetime
from sqlalchemy import Column, DateTime, String, Boolean, Uuid
from sqlalchemy.orm import declarative_base, declared_attr

Base = declarative_base()

class AuditMixin:
    """Standardized audit columns for tracing record creation and modification."""
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    created_by = Column(Uuid(as_uuid=True), nullable=True) # Mapped to User ID
    updated_by = Column(Uuid(as_uuid=True), nullable=True)

class SoftDeleteMixin:
    """Enforces soft deletion to preserve relational integrity and historical data."""
    is_deleted = Column(Boolean, default=False, nullable=False, index=True)
    deleted_at = Column(DateTime, nullable=True)
    deleted_by = Column(Uuid(as_uuid=True), nullable=True)

class TenantMixin:
    """Multi-tenant data isolation at the schema level."""
    @declared_attr
    def tenant_id(cls):
        return Column(Uuid(as_uuid=True), index=True, nullable=False)
