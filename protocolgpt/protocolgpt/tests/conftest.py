import pytest
from uuid import uuid4

@pytest.fixture
def mock_tenant_id():
    return uuid4()

@pytest.fixture
def mock_user_id():
    return uuid4()

@pytest.fixture
def mock_protocol_id():
    return uuid4()

@pytest.fixture
def mock_rag_context():
    return [
        {"id": "1", "text": "The primary endpoint is Overall Survival (OS) at 12 months.", "protocol_id": "NCT00000001"},
        {"id": "2", "text": "Patients must be >= 18 years of age.", "protocol_id": "NCT00000001"}
    ]
