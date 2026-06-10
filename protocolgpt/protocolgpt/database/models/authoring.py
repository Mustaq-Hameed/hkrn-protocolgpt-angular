import uuid
import enum
from datetime import datetime
from sqlalchemy import Column, String, Integer, Text, ForeignKey, DateTime, JSON, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from .base import Base

class ProjectStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    REVIEW = "REVIEW"
    APPROVED = "APPROVED"

class Project(Base):
    __tablename__ = "projects"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), nullable=False, index=True) # Logical link to identity
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    protocols = relationship("Protocol", back_populates="project", cascade="all, delete-orphan")

class Protocol(Base):
    __tablename__ = "protocols"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey('projects.id', ondelete='CASCADE'), nullable=False, index=True)
    title = Column(String(500), nullable=False)
    indication = Column(String(255), index=True)
    phase = Column(String(50))
    status = Column(Enum(ProjectStatus), default=ProjectStatus.DRAFT, index=True)
    
    project = relationship("Project", back_populates="protocols")
    versions = relationship("ProtocolVersion", back_populates="protocol", cascade="all, delete-orphan")

class ProtocolVersion(Base):
    __tablename__ = "protocol_versions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    protocol_id = Column(UUID(as_uuid=True), ForeignKey('protocols.id', ondelete='CASCADE'), nullable=False, index=True)
    version_number = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by = Column(UUID(as_uuid=True), nullable=False) # Logical link to user
    
    protocol = relationship("Protocol", back_populates="versions")
    sections = relationship("Section", back_populates="version", cascade="all, delete-orphan")

class Section(Base):
    __tablename__ = "sections"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    version_id = Column(UUID(as_uuid=True), ForeignKey('protocol_versions.id', ondelete='CASCADE'), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    sequence_order = Column(Integer, nullable=False)
    
    version = relationship("ProtocolVersion", back_populates="sections")

class AuditLog(Base):
    """Strict 21 CFR Part 11 compliant audit trail."""
    __tablename__ = "audit_logs"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), index=True)
    user_id = Column(UUID(as_uuid=True), index=True)
    action = Column(String(255), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    old_values = Column(JSON)
    new_values = Column(JSON)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    ip_address = Column(String(50))
