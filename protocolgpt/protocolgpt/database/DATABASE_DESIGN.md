# ProtocolGPT Enterprise Database Architecture

## 1. Multi-Tenant Strategy
Every table representing user-generated or proprietary data is strictly isolated using the `TenantMixin`, which injects a `tenant_id` column.
*   **Tenant Isolation**: `authoring_projects`, `authoring_protocols`, `identity_users`, and all `analytics` metrics.
*   **System Shared**: `corpus_disease_taxonomy` (MedDRA ontology) is shared globally across all tenants.

## 2. 21 CFR Part 11 Compliance
*   **Audit Trail**: The `authoring_audit_logs` table stores an immutable ledger of every CUD (Create, Update, Delete) operation. The `old_values` and `new_values` are stored natively as Postgres `JSON` blobs.
*   **Soft Deletes**: Deletion of any record (Users, Projects, Protocols) does not drop the row. Instead, the `SoftDeleteMixin` toggles `is_deleted = True` and records the `deleted_at` timestamp to preserve relational integrity for historic audits.

## 3. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    %% Identity DB
    identity_tenants ||--o{ identity_users : "has"
    identity_users }|--|{ identity_roles : "assigned"
    
    %% Authoring DB
    identity_tenants ||--o{ authoring_projects : "owns"
    authoring_projects ||--o{ authoring_protocols : "contains"
    authoring_protocols ||--o{ authoring_protocol_versions : "versions"
    authoring_protocol_versions ||--o{ authoring_sections : "has"
    
    %% Audit
    identity_users ||--o{ authoring_audit_logs : "performs"
    identity_tenants ||--o{ authoring_audit_logs : "tracks"
    
    %% Corpus DB
    identity_tenants ||--o{ corpus_historical_protocols : "uploads (optional)"
    corpus_historical_protocols ||--o{ corpus_protocol_chunks : "chunked into"
    
    %% Analytics DB
    identity_tenants ||--o{ analytics_agent_metrics : "measures"
    identity_tenants ||--o{ analytics_workflow_metrics : "measures"

    identity_tenants {
        UUID id PK
        string name
        boolean is_deleted
    }
    identity_users {
        UUID id PK
        UUID tenant_id FK
        string email
        boolean is_deleted
    }
    authoring_protocols {
        UUID id PK
        UUID project_id FK
        string title
        string status
        boolean is_deleted
    }
    authoring_protocol_versions {
        UUID id PK
        UUID protocol_id FK
        integer version_number
    }
    authoring_audit_logs {
        UUID id PK
        UUID tenant_id FK
        UUID user_id FK
        string action
        json old_values
        json new_values
    }
```

## 4. Foreign Keys & Cascades
*   `ON DELETE CASCADE` is implemented heavily on hierarchical data. For example, if a `authoring_protocol_versions` row is force-deleted (bypassing soft deletes), all child `authoring_sections` are inherently pruned at the database level.
*   The mapping table `identity_user_roles` leverages cascading deletes on both ends.

## 5. Indexing Strategy
*   **B-Tree Indexes**: Applied strictly to `tenant_id` columns globally to optimize tenant-scoped queries.
*   **Status & Lookup Indexes**: Added to `status` columns and unique identifiers (`email`, `nct_id`).
*   *(Future)* **Vector Indexes**: The `corpus_protocol_chunks` table is scaffolded to accept `pgvector` indexing for HNSW/IVFFlat similarity searches.
