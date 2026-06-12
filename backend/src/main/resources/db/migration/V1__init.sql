-- V1__init.sql — Tool-86 Health Score Calculator
-- Author: Java Developer 2

CREATE TABLE users (
    id         BIGSERIAL    PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    email      VARCHAR(100) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(20)  NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE health_records (
    id                       BIGSERIAL    PRIMARY KEY,
    title                    VARCHAR(255) NOT NULL,
    age                      INTEGER      NOT NULL CHECK (age >= 0 AND age <= 150),
    bmi                      DECIMAL(5,2),
    blood_pressure_systolic  INTEGER,
    blood_pressure_diastolic INTEGER,
    cholesterol              INTEGER,
    blood_sugar              DECIMAL(6,2),
    exercise_hours_per_week  DECIMAL(4,1),
    sleep_hours_per_day      DECIMAL(3,1),
    smoking                  BOOLEAN      NOT NULL DEFAULT FALSE,
    alcohol_units_per_week   INTEGER,
    stress_level             INTEGER      CHECK (stress_level >= 1 AND stress_level <= 10),
    health_score             DECIMAL(5,2),
    status                   VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    ai_description           TEXT,
    ai_recommendations       TEXT,
    ai_report                TEXT,
    is_fallback              BOOLEAN      DEFAULT FALSE,
    user_id                  BIGINT       REFERENCES users(id),
    created_at               TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at               TIMESTAMP    NOT NULL DEFAULT NOW(),
    deleted_at               TIMESTAMP
);

CREATE INDEX idx_hr_user_id    ON health_records(user_id);
CREATE INDEX idx_hr_status     ON health_records(status);
CREATE INDEX idx_hr_created_at ON health_records(created_at);
CREATE INDEX idx_hr_score      ON health_records(health_score);
CREATE INDEX idx_hr_deleted_at ON health_records(deleted_at);

-- Default admin user — password: Admin@123
INSERT INTO users (username, email, password, role)
VALUES ('admin', 'admin@tool86.com',
'$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewH7mG2H2QeVUj2G', 'ADMIN');
