-- Raw DDL for Postgres (SQLAlchemy's db.create_all() generates the equivalent
-- automatically, but this file is here to show the schema explicitly in SQL,
-- and can be run by hand against a Postgres instance, e.g. on AWS Lightsail:
--   psql -U ledger -d ledger -f schema.sql

CREATE TABLE IF NOT EXISTS returns (
    id                VARCHAR(64) PRIMARY KEY,
    client_name       VARCHAR(120) NOT NULL,
    entity_type       VARCHAR(20)  NOT NULL,
    tax_year          INTEGER      NOT NULL,
    status            VARCHAR(40)  NOT NULL DEFAULT 'not_started',
    assigned_preparer VARCHAR(120),
    assigned_reviewer VARCHAR(120),
    due_date          DATE,
    urgency           VARCHAR(10)  DEFAULT 'medium',
    blocking_reason   VARCHAR(255),
    progress_pct      INTEGER      DEFAULT 0
);

CREATE TABLE IF NOT EXISTS documents (
    id           VARCHAR(64) PRIMARY KEY,
    return_id    VARCHAR(64) NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
    name         VARCHAR(255) NOT NULL,
    doc_type     VARCHAR(40),
    uploaded_by  VARCHAR(120),
    uploaded_at  TIMESTAMP DEFAULT NOW(),
    pages        INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS return_fields (
    id                  VARCHAR(64) PRIMARY KEY,
    return_id           VARCHAR(64) NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
    label               VARCHAR(255) NOT NULL,
    value               VARCHAR(120),
    data_state          VARCHAR(20) DEFAULT 'editable',
    confidence          FLOAT,
    source_document_id  VARCHAR(64) REFERENCES documents(id)
);

CREATE TABLE IF NOT EXISTS tasks (
    id          VARCHAR(64) PRIMARY KEY,
    return_id   VARCHAR(64) NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
    title       VARCHAR(255) NOT NULL,
    owner       VARCHAR(20),
    owner_name  VARCHAR(120),
    urgency     VARCHAR(10) DEFAULT 'medium',
    status      VARCHAR(20) DEFAULT 'open'
);

CREATE INDEX IF NOT EXISTS idx_documents_return_id ON documents(return_id);
CREATE INDEX IF NOT EXISTS idx_fields_return_id ON return_fields(return_id);
CREATE INDEX IF NOT EXISTS idx_tasks_return_id ON tasks(return_id);
CREATE INDEX IF NOT EXISTS idx_returns_status ON returns(status);
CREATE INDEX IF NOT EXISTS idx_returns_preparer ON returns(assigned_preparer);
