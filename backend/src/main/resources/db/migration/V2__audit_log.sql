-- V2__audit_log.sql
CREATE TABLE audit_log (
    id           BIGSERIAL    PRIMARY KEY,
    entity_name  VARCHAR(100) NOT NULL,
    entity_id    BIGINT,
    action       VARCHAR(20)  NOT NULL,
    performed_by VARCHAR(100),
    old_value    TEXT,
    new_value    TEXT,
    ip_address   VARCHAR(45),
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_entity     ON audit_log(entity_name, entity_id);
CREATE INDEX idx_audit_created_at ON audit_log(created_at);
