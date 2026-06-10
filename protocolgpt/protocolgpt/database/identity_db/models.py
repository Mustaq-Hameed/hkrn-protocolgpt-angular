import uuid
from sqlalchemy import Column, String, Boolean, Table, ForeignKey, Uuid
from sqlalchemy.orm import relationship
from ..base import Base, AuditMixin, SoftDeleteMixin

user_roles = Table(
    'identity_user_roles', Base.metadata,
    Column('user_id', Uuid(as_uuid=True), ForeignKey('identity_users.id', ondelete='CASCADE'), primary_key=True),
    Column('role_id', Uuid(as_uuid=True), ForeignKey('identity_roles.id', ondelete='CASCADE'), primary_key=True)
)

class Tenant(Base, AuditMixin, SoftDeleteMixin):
    """Organizations/Sponsors isolated at the Tenant layer."""
    __tablename__ = "identity_tenants"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False, unique=True, index=True)
    domain = Column(String(255), unique=True)
    
class Role(Base, AuditMixin, SoftDeleteMixin):
    """Granular RBAC profiles (e.g. Protocol Author, Reviewer, Admin)."""
    __tablename__ = "identity_roles"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(50), nullable=False, unique=True)
    permissions_json = Column(String(2000)) # JSON string of permissions

class User(Base, AuditMixin, SoftDeleteMixin):
    """System users with MFA required for 21 CFR Part 11 signing."""
    __tablename__ = "identity_users"
    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(Uuid(as_uuid=True), ForeignKey('identity_tenants.id', ondelete='CASCADE'), nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(500))
    is_active = Column(Boolean, default=True)
    mfa_enabled = Column(Boolean, default=False)
    
    roles = relationship("Role", secondary=user_roles)
