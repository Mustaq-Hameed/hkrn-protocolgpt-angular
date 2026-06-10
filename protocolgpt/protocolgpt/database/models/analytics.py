import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, DateTime
from sqlalchemy.dialects.postgresql import UUID
from .base import Base

class AgentMetric(Base):
    """Tracks token consumption and latency for Claude models per MAF agent."""
    __tablename__ = "agent_metrics"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workflow_id = Column(String(255), index=True)
    agent_name = Column(String(100), index=True)
    model_used = Column(String(50))
    tokens_prompt = Column(Integer)
    tokens_completion = Column(Integer)
    latency_ms = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class WorkflowMetric(Base):
    """Tracks MAF orchestration durations and failure rates."""
    __tablename__ = "workflow_metrics"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workflow_id = Column(String(255), unique=True, index=True)
    status = Column(String(50), index=True)
    total_duration_sec = Column(Float)
    error_count = Column(Integer, default=0)
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
