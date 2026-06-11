import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Text, ForeignKey, JSON, DateTime, Uuid, Boolean
from sqlalchemy.orm import relationship
from ..base import Base, AuditMixin, SoftDeleteMixin, TenantMixin

class Template(Base, AuditMixin, SoftDeleteMixin, TenantMixin):
    """EPIC-02: ICH M11 and NIH-FDA templates."""
    __tablename__ = "authoring_templates"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    is_standard = Column(Boolean, default=False) # True for system-seeded read-only templates

class Project(Base, AuditMixin, SoftDeleteMixin, TenantMixin):
    __tablename__ = "authoring_projects"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text)

class Protocol(Base, AuditMixin, SoftDeleteMixin, TenantMixin):
    __tablename__ = "authoring_protocols"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(Uuid(as_uuid=True), ForeignKey('authoring_projects.id', ondelete='CASCADE'), nullable=False, index=True)
    template_id = Column(Uuid(as_uuid=True), ForeignKey('authoring_templates.id'), nullable=True) # Link to EPIC-02 Template
    title = Column(String(500), nullable=False)
    indication = Column(String(255), index=True)
    status = Column(String(50), default="DRAFT", index=True)

class ProtocolVersion(Base, AuditMixin, SoftDeleteMixin, TenantMixin):
    __tablename__ = "authoring_protocol_versions"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    protocol_id = Column(Uuid(as_uuid=True), ForeignKey('authoring_protocols.id', ondelete='CASCADE'), nullable=False, index=True)
    version_number = Column(Integer, nullable=False)
    
class Section(Base, AuditMixin, SoftDeleteMixin, TenantMixin):
    """Granular chunks of text mapping to the ICH M11 template."""
    __tablename__ = "authoring_sections"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    version_id = Column(Uuid(as_uuid=True), ForeignKey('authoring_protocol_versions.id', ondelete='CASCADE'), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    sequence_order = Column(Integer, nullable=False)
    
    # EPIC-05: Collaboration & Locking
    locked_by_user_id = Column(Uuid(as_uuid=True), nullable=True)
    locked_at = Column(DateTime, nullable=True)

class AuditLog(Base, TenantMixin): 
    """Strictly immutable system audit trail. No soft delete allowed."""
    __tablename__ = "authoring_audit_logs"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid(as_uuid=True), index=True)
    action = Column(String(255), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(Uuid(as_uuid=True), nullable=False, index=True)
    old_values = Column(JSON)
    new_values = Column(JSON)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    ip_address = Column(String(50))
