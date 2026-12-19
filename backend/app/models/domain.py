import os
import time
import uuid
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import DateTime, ForeignKey, Index, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def generate_uuid7() -> uuid.UUID:
    """RFC 9562 compliant time-ordered UUIDv7."""
    unix_ts_ms = int(time.time_ns() // 1_000_000) & 0xFFFFFFFFFFFF
    rand_bytes = os.urandom(10)
    rand_a = int.from_bytes(rand_bytes[:2], "big") & 0x0FFF
    rand_b = int.from_bytes(rand_bytes[2:], "big") & 0x3FFFFFFFFFFFFFFF

    uuid_int = (
        (unix_ts_ms << 80)
        | (0x7 << 76)
        | (rand_a << 64)
        | (0x2 << 62)
        | rand_b
    )
    return uuid.UUID(int=uuid_int)


class Citizen(Base):
    __tablename__ = "citizens"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=generate_uuid7
    )
    national_id: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(160), nullable=False)
    phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    facility_code: Mapped[str] = mapped_column(String(48), nullable=False, index=True)
    fhir_patient_ref: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    metadata_json: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    encounters: Mapped[list["ClinicalEncounter"]] = relationship(
        back_populates="citizen", cascade="all, delete-orphan"
    )
    vital_events: Mapped[list["VitalEvent"]] = relationship(
        back_populates="citizen", cascade="all, delete-orphan"
    )


class ClinicalEncounter(Base):
    __tablename__ = "clinical_encounters"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=generate_uuid7
    )
    citizen_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("citizens.id", ondelete="CASCADE"), nullable=False, index=True
    )
    encounter_type: Mapped[str] = mapped_column(String(48), nullable=False)
    specialty: Mapped[str] = mapped_column(String(80), nullable=False)
    practitioner_name: Mapped[str] = mapped_column(String(140), nullable=False)
    facility_name: Mapped[str] = mapped_column(String(140), nullable=False)
    summary_text: Mapped[str] = mapped_column(Text, nullable=False)
    r2_document_key: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    fhir_payload: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    citizen: Mapped["Citizen"] = relationship(back_populates="encounters")

    __table_args__ = (
        Index("ix_encounters_citizen_occurred", "citizen_id", "occurred_at"),
    )


class VitalEvent(Base):
    __tablename__ = "vital_events"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=generate_uuid7
    )
    idempotency_key: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), unique=True, nullable=False, index=True
    )
    citizen_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("citizens.id", ondelete="CASCADE"), nullable=False, index=True
    )
    event_type: Mapped[str] = mapped_column(String(48), nullable=False, index=True)
    facility_code: Mapped[str] = mapped_column(String(48), nullable=False)
    recorded_by: Mapped[str] = mapped_column(String(120), nullable=False)
    payload: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    synced_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    citizen: Mapped["Citizen"] = relationship(back_populates="vital_events")
