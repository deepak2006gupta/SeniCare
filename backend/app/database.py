import json
import sqlite3
from pathlib import Path

from app.models import AssessmentResponse

DB_PATH = Path(__file__).resolve().parent.parent / "eldercare.db"


def initialize_database() -> None:
    with sqlite3.connect(DB_PATH) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS assessments (
                assessment_id TEXT PRIMARY KEY,
                elder_id INTEGER NOT NULL,
                priority TEXT NOT NULL,
                created_at TEXT NOT NULL,
                payload TEXT NOT NULL
            )
            """
        )


def save_assessment(assessment: AssessmentResponse) -> None:
    with sqlite3.connect(DB_PATH) as connection:
        connection.execute(
            """
            INSERT INTO assessments
                (assessment_id, elder_id, priority, created_at, payload)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                assessment.assessmentId,
                assessment.elderId,
                assessment.decision.priority.value,
                assessment.createdAt.isoformat(),
                assessment.model_dump_json(),
            ),
        )


def get_assessments(elder_id: int, limit: int = 20) -> list[dict]:
    with sqlite3.connect(DB_PATH) as connection:
        rows = connection.execute(
            """
            SELECT payload FROM assessments
            WHERE elder_id = ?
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (elder_id, limit),
        ).fetchall()
    return [json.loads(row[0]) for row in rows]
