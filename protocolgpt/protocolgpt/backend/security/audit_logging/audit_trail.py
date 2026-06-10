from typing import Dict, Any, Optional
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
import json
from backend.core.logging import logger

async def log_audit_event(
    db: AsyncSession, 
    tenant_id: str, 
    user_id: str, 
    action: str, 
    entity_type: str, 
    entity_id: str, 
    old_values: Optional[Dict[str, Any]] = None, 
    new_values: Optional[Dict[str, Any]] = None,
    ip_address: str = "Unknown"
):
    """
    Persists a strict 21 CFR Part 11 compliant audit log.
    Ensures that every state change is indelibly recorded to the database.
    """
    query = text("""
        INSERT INTO authoring_audit_logs 
        (id, tenant_id, user_id, action, entity_type, entity_id, old_values, new_values, timestamp, ip_address)
        VALUES 
        (gen_random_uuid(), :tenant, :user, :action, :type, :entity, :old, :new, :time, :ip)
    """)
    
    try:
        await db.execute(query, {
            "tenant": tenant_id,
            "user": user_id,
            "action": action,
            "type": entity_type,
            "entity": entity_id,
            "old": json.dumps(old_values) if old_values else None,
            "new": json.dumps(new_values) if new_values else None,
            "time": datetime.utcnow(),
            "ip": ip_address
        })
        await db.commit()
    except Exception as e:
        logger.error(f"CRITICAL: Failed to write audit log! Action: {action}, Entity: {entity_id}. Error: {str(e)}")
        await db.rollback()
        raise
