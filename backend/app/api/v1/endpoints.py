import base64
import hashlib
import hmac
import json
import os
import uuid
from datetime import datetime, timezone
from functools import lru_cache
from typing import Optional

import boto3
from botocore.config import Config
from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import desc, func, select, text
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.domain import Citizen, ClinicalEncounter, VitalEvent, generate_uuid7

router = APIRouter()

# Deterministic synthetic UUIDs for isolated demo seeding only
DEMO_CITIZEN_ID = uuid.UUID("01950000-0000-7000-8000-00000000d001")
DEMO_ENCOUNTER_1_ID = uuid.UUID("01950000-0000-7000-8000-00000000e001")
DEMO_ENCOUNTER_2_ID = uuid.UUID("01950000-0000-7000-8000-00000000e002")
DEMO_ENCOUNTER_3_ID = uuid.UUID("01950000-0000-7000-8000-00000000e003")
DEMO_VITAL_1_KEY = uuid.UUID("01950000-0000-7000-8000-000000000001")


class TimelineEncounterDTO(BaseModel):
    id: uuid.UUID
    encounter_type: str
    specialty: str
    practitioner_name: str
    facility_name: str
    summary: str
    occurred_at: datetime
    document_url: Optional[str] = None


class CitizenTimelineResponseDTO(BaseModel):
    page: int
    page_size: int
    total: int
    items: list[TimelineEncounterDTO]


class DemoSeedResponseDTO(BaseModel):
    status: str
    citizen_id: uuid.UUID
    encounters_inserted: int
    vital_events_inserted: int


class VitalEventIngestItemDTO(BaseModel):
    idempotency_key: uuid.UUID
    citizen_id: uuid.UUID
    event_type: str = Field(..., min_length=2, max_length=48)
    facility_code: str = Field(..., min_length=2, max_length=48)
    recorded_by: str = Field(..., min_length=2, max_length=120)
    payload: dict = Field(default_factory=dict)
    recorded_at: datetime


class VitalEventBatchRequestDTO(BaseModel):
    events: list[VitalEventIngestItemDTO] = Field(..., min_length=1, max_length=200)


class VitalEventBatchResponseDTO(BaseModel):
    received: int
    inserted: int
    duplicates_ignored: int


def _is_demo_enabled() -> bool:
    return os.getenv("SIREV_DEMO_MODE", "false").lower() == "true"


def _require_demo_enabled() -> None:
    if not _is_demo_enabled():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Demo endpoints disabled",
        )


def _verify_demo_seed_auth(x_demo_token: Optional[str]) -> None:
    expected = os.getenv("DEMO_AUTH_TOKEN", "").strip()
    if not expected or not x_demo_token or not hmac.compare_digest(x_demo_token, expected):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized demo seed request",
        )


def _verify_sync_auth(authorization: Optional[str]) -> None:
    expected = os.getenv("SYNC_AUTH_TOKEN", "").strip()
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )
    token = authorization.removeprefix("Bearer ").strip()
    if not expected or not hmac.compare_digest(token, expected):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized clinical sync source",
        )


def _verify_citizen_jwt(authorization: Optional[str]) -> uuid.UUID:
    """Verify HS256 JWT sub claim for production citizen identity without arbitrary selection."""
    secret = os.getenv("CITIZEN_JWT_SECRET", "").strip()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Identity verification service not configured",
        )
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )

    token = authorization.removeprefix("Bearer ").strip()
    parts = token.split(".")
    if len(parts) != 3:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    signing_input = f"{parts[0]}.{parts[1]}".encode("utf-8")
    expected_sig = base64.urlsafe_b64encode(
        hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
    ).rstrip(b"=").decode("utf-8")

    if not hmac.compare_digest(parts[2], expected_sig):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid signature")

    try:
        padded = parts[1] + "=" * (-len(parts[1]) % 4)
        claims = json.loads(base64.urlsafe_b64decode(padded))
        exp = claims.get("exp")
        if exp is not None and datetime.now(timezone.utc).timestamp() > float(exp):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
        return uuid.UUID(str(claims["sub"]))
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid citizen identity claims",
        ) from exc


@lru_cache(maxsize=1)
def _get_r2_client():
    endpoint_url = os.getenv("R2_ENDPOINT_URL")
    access_key = os.getenv("R2_ACCESS_KEY_ID")
    secret_key = os.getenv("R2_SECRET_ACCESS_KEY")
    if not (endpoint_url and access_key and secret_key):
        return None
    return boto3.client(
        "s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        config=Config(signature_version="s3v4"),
        region_name="auto",
    )


def _presign_r2_url(object_key: Optional[str], expires_in: int = 300) -> Optional[str]:
    if not object_key:
        return None
    if object_key.startswith("/demo-docs/"):
        return object_key
    client = _get_r2_client()
    bucket = os.getenv("R2_BUCKET_NAME", "sirev-clinical-docs")
    if client is None:
        return None
    return client.generate_presigned_url(
        "get_object",
        Params={"Bucket": bucket, "Key": object_key},
        ExpiresIn=expires_in,
    )


@router.get("/health", tags=["system"])
async def healthcheck(db: AsyncSession = Depends(get_db)):
    try:
        await db.execute(text("SELECT 1"))
        return {"status": "ok", "database": "connected"}
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="database_unavailable",
        ) from exc


@router.post(
    "/api/v1/demo/seed",
    response_model=DemoSeedResponseDTO,
    status_code=status.HTTP_200_OK,
    tags=["demo"],
)
async def seed_demo_data(
    x_demo_token: Optional[str] = Header(default=None, alias="X-Demo-Token"),
    db: AsyncSession = Depends(get_db),
):
    _require_demo_enabled()
    _verify_demo_seed_auth(x_demo_token)

    async with db.begin():
        citizen_stmt = (
            pg_insert(Citizen)
            .values(
                id=DEMO_CITIZEN_ID,
                national_id="DEMO-004829183LA042",
                full_name="Utente Demonstração SIREV",
                phone="+244 900 000 000",
                facility_code="HCL-DEMO-01",
                metadata_json={"synthetic": True, "region": "Luanda"},
            )
            .on_conflict_do_nothing(index_elements=["id"])
        )
        await db.execute(citizen_stmt)

        encounters_data = [
            {
                "id": DEMO_ENCOUNTER_1_ID,
                "citizen_id": DEMO_CITIZEN_ID,
                "encounter_type": "CONSULTA",
                "specialty": "Medicina Geral e Familiar",
                "practitioner_name": "Dr. Manuel Vicente (Sintético)",
                "facility_name": "Hospital Central de Luanda (Demo)",
                "summary_text": "Consulta de rotina e renovação terapêutica sintética.",
                "r2_document_key": "/demo-docs/receita-sintetica.pdf",
                "fhir_payload": {"resourceType": "Encounter", "synthetic": True},
                "occurred_at": datetime(2026, 4, 24, 9, 30, tzinfo=timezone.utc),
            },
            {
                "id": DEMO_ENCOUNTER_2_ID,
                "citizen_id": DEMO_CITIZEN_ID,
                "encounter_type": "LABORATORIO",
                "specialty": "Análises Clínicas",
                "practitioner_name": "Dra. Luísa Frestas (Sintético)",
                "facility_name": "Laboratório Central Luanda (Demo)",
                "summary_text": "Hemograma completo e glicemia em jejum dentro dos parâmetros de referência.",
                "r2_document_key": "/demo-docs/exame-sintetico.pdf",
                "fhir_payload": {"resourceType": "DiagnosticReport", "synthetic": True},
                "occurred_at": datetime(2026, 3, 15, 11, 15, tzinfo=timezone.utc),
            },
            {
                "id": DEMO_ENCOUNTER_3_ID,
                "citizen_id": DEMO_CITIZEN_ID,
                "encounter_type": "VACINACAO",
                "specialty": "Imunização",
                "practitioner_name": "Enf. Carlos Alberto (Sintético)",
                "facility_name": "Centro de Saúde Maianga (Demo)",
                "summary_text": "Reforço vacinal registado no boletim digital.",
                "r2_document_key": None,
                "fhir_payload": {"resourceType": "Immunization", "synthetic": True},
                "occurred_at": datetime(2026, 2, 10, 14, 0, tzinfo=timezone.utc),
            },
        ]

        enc_stmt = (
            pg_insert(ClinicalEncounter)
            .values(encounters_data)
            .on_conflict_do_nothing(index_elements=["id"])
            .returning(ClinicalEncounter.id)
        )
        inserted_enc = (await db.execute(enc_stmt)).scalars().all()

        vital_stmt = (
            pg_insert(VitalEvent)
            .values(
                id=generate_uuid7(),
                idempotency_key=DEMO_VITAL_1_KEY,
                citizen_id=DEMO_CITIZEN_ID,
                event_type="BIRTH_NOTIFICATION_DEMO",
                facility_code="HCL-DEMO-01",
                recorded_by="Sistema Demo SIREV",
                payload={"synthetic": True, "province": "Luanda"},
                recorded_at=datetime(2026, 1, 20, 10, 0, tzinfo=timezone.utc),
            )
            .on_conflict_do_nothing(index_elements=["idempotency_key"])
            .returning(VitalEvent.id)
        )
        inserted_vitals = (await db.execute(vital_stmt)).scalars().all()

    return DemoSeedResponseDTO(
        status="seeded",
        citizen_id=DEMO_CITIZEN_ID,
        encounters_inserted=len(inserted_enc),
        vital_events_inserted=len(inserted_vitals),
    )


@router.get(
    "/api/v1/demo/timeline",
    response_model=CitizenTimelineResponseDTO,
    tags=["demo"],
)
async def get_demo_timeline(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=15, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    _require_demo_enabled()
    offset = (page - 1) * page_size

    try:
        total_stmt = select(func.count()).select_from(ClinicalEncounter).where(
            ClinicalEncounter.citizen_id == DEMO_CITIZEN_ID
        )
        total = (await db.execute(total_stmt)).scalar_one()

        rows_stmt = (
            select(ClinicalEncounter)
            .where(ClinicalEncounter.citizen_id == DEMO_CITIZEN_ID)
            .order_by(desc(ClinicalEncounter.occurred_at))
            .offset(offset)
            .limit(page_size)
        )
        encounters = (await db.execute(rows_stmt)).scalars().all()
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Demo schema not initialized or database unavailable",
        ) from exc

    items = [
        TimelineEncounterDTO(
            id=enc.id,
            encounter_type=enc.encounter_type,
            specialty=enc.specialty,
            practitioner_name=enc.practitioner_name,
            facility_name=enc.facility_name,
            summary=enc.summary_text,
            occurred_at=enc.occurred_at,
            document_url=_presign_r2_url(enc.r2_document_key, expires_in=300),
        )
        for enc in encounters
    ]

    return CitizenTimelineResponseDTO(
        page=page,
        page_size=page_size,
        total=total,
        items=items,
    )


@router.get(
    "/api/v1/citizen/me/timeline",
    response_model=CitizenTimelineResponseDTO,
    tags=["citizen"],
)
async def get_citizen_timeline(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=15, ge=1, le=50),
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
    db: AsyncSession = Depends(get_db),
):
    citizen_uuid = _verify_citizen_jwt(authorization)
    offset = (page - 1) * page_size

    total_stmt = select(func.count()).select_from(ClinicalEncounter).where(
        ClinicalEncounter.citizen_id == citizen_uuid
    )
    total = (await db.execute(total_stmt)).scalar_one()

    rows_stmt = (
        select(ClinicalEncounter)
        .where(ClinicalEncounter.citizen_id == citizen_uuid)
        .order_by(desc(ClinicalEncounter.occurred_at))
        .offset(offset)
        .limit(page_size)
    )
    encounters = (await db.execute(rows_stmt)).scalars().all()

    items = [
        TimelineEncounterDTO(
            id=enc.id,
            encounter_type=enc.encounter_type,
            specialty=enc.specialty,
            practitioner_name=enc.practitioner_name,
            facility_name=enc.facility_name,
            summary=enc.summary_text,
            occurred_at=enc.occurred_at,
            document_url=_presign_r2_url(enc.r2_document_key, expires_in=300),
        )
        for enc in encounters
    ]

    return CitizenTimelineResponseDTO(
        page=page,
        page_size=page_size,
        total=total,
        items=items,
    )


@router.post(
    "/api/v1/sync/vital-events",
    response_model=VitalEventBatchResponseDTO,
    status_code=status.HTTP_200_OK,
    tags=["sync"],
)
async def sync_vital_events(
    body: VitalEventBatchRequestDTO,
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
    db: AsyncSession = Depends(get_db),
):
    _verify_sync_auth(authorization)

    records = [
        {
            "id": generate_uuid7(),
            "idempotency_key": ev.idempotency_key,
            "citizen_id": ev.citizen_id,
            "event_type": ev.event_type,
            "facility_code": ev.facility_code,
            "recorded_by": ev.recorded_by,
            "payload": ev.payload,
            "recorded_at": ev.recorded_at,
        }
        for ev in body.events
    ]

    async with db.begin():
        stmt = (
            pg_insert(VitalEvent)
            .values(records)
            .on_conflict_do_nothing(index_elements=["idempotency_key"])
            .returning(VitalEvent.id)
        )
        result = await db.execute(stmt)
        inserted_ids = result.scalars().all()

    inserted_count = len(inserted_ids)
    received_count = len(records)

    return VitalEventBatchResponseDTO(
        received=received_count,
        inserted=inserted_count,
        duplicates_ignored=received_count - inserted_count,
    )
