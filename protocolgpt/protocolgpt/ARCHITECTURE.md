# ProtocolGPT Enterprise Architecture Design
**Status**: Final | **Role**: Principal Software Architect

## 1. Complete Architecture Overview
ProtocolGPT operates on an asynchronous, event-driven, microservices-oriented architecture designed to handle long-running, multi-agent AI generation tasks. 

* **Presentation Layer (Client):** Angular SPA providing real-time workflow status via Server-Sent Events (SSE) or WebSockets.
* **API Gateway & App Layer:** **FastAPI** serves as the synchronous API entry point for project management, authentication, and kicking off workflows. 
* **Event Bus:** **Azure Service Bus** decouples synchronous API requests from long-running AI tasks. Workflows are queued and picked up by background workers.
* **Orchestration & Reasoning Layer:** **Microsoft Agent Framework (MAF)** governs workflow state machines and specialized agent interactions. Agents leverage **Claude Models** (Opus, Sonnet, Haiku) routed via a central Model Hub.
* **Knowledge Layer (RAG):** **Azure AI Search** drives semantic, vector, and hybrid search across historical protocols, regulatory guidances, and CT.gov literature.
* **Persistence Layer:** **Azure SQL** provides ACID-compliant storage for users, projects, audit logs (21 CFR Part 11 compliant), and protocol versions.

---

## 2. Folder Structure
The architecture adheres to Domain-Driven Design (DDD) principles.

```text
protocolgpt/
├── backend/
│   ├── api/                    # FastAPI routers and endpoints
│   ├── core/                   # Dependency injection, settings, logging
│   ├── domain/                 # Core business models and interfaces
│   ├── schemas/                # Pydantic schemas for request/response validation
│   ├── services/               # Stateless business logic and orchestrators
│   ├── repositories/           # Azure SQL Data access layer (Unit of Work, SQLAlchemy)
│   ├── messaging/              # Azure Service Bus producers and consumers
│   ├── llm/                    # Claude Model Hub and API abstractions
│   ├── search/                 # Azure AI Search hybrid retrieval logic
│   ├── agents/                 # MAF Agent implementations
│   │   ├── retrieval/
│   │   ├── recommendation/
│   │   ├── drafting/
│   │   ├── soa_builder/
│   │   └── schematic_generator/
│   ├── workflows/              # MAF state machines and graph definitions
│   └── state/                  # Shared state definitions for agent workflows
├── database/                   # Alembic migrations and seed data
├── infrastructure/             # IaC (Terraform/Bicep) for Azure resources
├── deployment/                 # Dockerfiles, Kubernetes manifests, CI/CD
└── docs/                       # Architecture diagrams and BRD
```

---

## 3. Database Architecture (Azure SQL)
The persistence layer is highly relational to support auditability, multi-tenancy, and version control.

* **Identity & Access Management:**
  * `Tenants`, `Users`, `Roles`, `Permissions` (Supports RBAC and organization isolation).
* **Core Authoring Schema:**
  * `Projects`: Container for clinical trial designs.
  * `Protocols`: 1-to-many with Projects. Holds metadata (Indication, Phase).
  * `ProtocolVersions`: Immutable historical snapshots for 21 CFR Part 11 compliance.
  * `Sections`: Granular text blocks (e.g., Objectives, Eligibility) mapped to versions.
* **Collaboration Schema:**
  * `Reviews`, `Comments`, `Approvals` (Tied to electronic signatures).
* **Audit & Telemetry Schema:**
  * `AuditLogs`: Captures every state mutation, user action, and AI generation trigger.
  * `WorkflowExecutions`: Tracks MAF job states, LLM token usage, and latency.

---

## 4. Agent Architecture (Microsoft Agent Framework)
Agents are specialized, single-responsibility units that communicate via a shared MAF `WorkflowState`.

* **Tier 1: Pre-Processing Agents (Claude Haiku - High Speed/NLP)**
  * *Retrieval:* Executes Azure AI Search queries and formats context.
* **Tier 2: Reasoning & Strategy Agents (Claude Sonnet - Balanced)**
  * *Recommendation:* Synthesizes retrieved data into trial design blueprints.
  * *SoA Builder:* Constructs the Schedule of Activities matrix and dependency logic.
* **Tier 3: Generation Agents (Claude Opus - Heavy Reasoning)**
  * *Drafting:* Iteratively generates the massive protocol prose section-by-section.
  * *Schematic Generator:* Constructs visual protocol diagrams.

---

## 5. Service Architecture
Services are stateless, specialized components that wrap external dependencies and business logic.

* **Workflow Orchestrator Service:** Handles incoming requests to start/stop MAF workflows. Dispatches events to Azure Service Bus.
* **Document Assembly Service:** Aggregates individual `Sections` and the `SoA` matrix into a final, formatted DOCX or PDF export.
* **Search Context Service:** Wraps the Azure AI Search SDK. Handles document chunking logic, vector embedding generation, and Reciprocal Rank Fusion (RRF).
* **Auth & Security Service:** Validates JWTs from Azure AD, enforces tenant boundaries, and manages Azure Key Vault secrets.
* **Electronic Signature Service:** Ensures 21 CFR Part 11 compliance by requiring re-authentication during state transition to "Approved".

---

## 6. Workflow Architecture
The core Protocol Generation loop operates as a Directed Acyclic Graph (DAG) managed by MAF.

1. **Trigger:** User submits a request via FastAPI. FastAPI creates a `WorkflowExecution` record in Azure SQL, queues a message in Azure Service Bus, and immediately returns a `202 Accepted` with a Job ID.
2. **Phase A (Context):** The MAF runtime picks up the job. The `RetrievalAgent` queries Azure AI Search.
3. **Phase B (Strategy):** The `RecommendationAgent` defines the blueprint.
4. **Phase C (Generation):** The `DraftingAgent` drafts sections iteratively. The `SoA Builder` and `Schematic Generator` run in parallel to build matrices and diagrams.
5. **Completion:** MAF persists the final `ProtocolState` to Azure SQL. An event is emitted via Service Bus. The Angular UI (listening via WebSockets/SSE) alerts the user that the draft is ready for Human Review.
