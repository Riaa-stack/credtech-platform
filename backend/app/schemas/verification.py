from typing import Optional, Any
from pydantic import BaseModel
from enum import Enum


class VerificationMethod(str, Enum):
    aadhaar = "aadhaar"
    pan = "pan"
    digilocker = "digilocker"
    voter_id = "voter_id"
    driving_license = "driving_license"
    face_verification = "face_verification"
    liveness_detection = "liveness_detection"
    geo_location = "geo_location"
    biometric_auth = "biometric_auth"
    community_attestation = "community_attestation"


# Confidence points contributed on a PASS, by method — calibrated so a
# Tier-1 (full-document) path can reach ~95+ and a Tier-3 (near-zero,
# alternative-signal) path tops out lower, reflecting genuinely lower
# certainty rather than pretending it's equivalent (spec: "a clear boundary
# ... so lenders aren't misled about certainty").
METHOD_CONFIDENCE_WEIGHTS = {
    VerificationMethod.aadhaar: 35,
    VerificationMethod.pan: 25,
    VerificationMethod.digilocker: 20,
    VerificationMethod.voter_id: 20,
    VerificationMethod.driving_license: 20,
    VerificationMethod.face_verification: 15,
    VerificationMethod.liveness_detection: 15,
    VerificationMethod.geo_location: 10,
    VerificationMethod.biometric_auth: 15,
    VerificationMethod.community_attestation: 8,  # explicitly lower-confidence, per spec
}

ALTERNATIVE_PATH_METHODS = {
    VerificationMethod.face_verification,
    VerificationMethod.liveness_detection,
    VerificationMethod.geo_location,
    VerificationMethod.biometric_auth,
    VerificationMethod.community_attestation,
}


class VerificationSubmitRequest(BaseModel):
    application_id: str
    method: VerificationMethod
    payload: Optional[dict[str, Any]] = None
    # e.g. {"aadhaar_number": "..."} or {"gesture_result": "pass", "liveness_score": 0.94}
    # This is a mocked verification layer (no real UIDAI/DigiLocker network
    # calls in this environment) — see README for where real integrations plug in.


class VerificationRecordOut(BaseModel):
    id: str
    method: VerificationMethod
    tier: str
    status: str
    confidence_contribution: float
    is_alternative_path: bool

    class Config:
        from_attributes = True


class VerificationSummary(BaseModel):
    application_id: str
    document_level: str
    verification_confidence_score: float  # 0-100 running meter
    records: list[VerificationRecordOut]
    is_alternative_path_used: bool
    ready_for_scoring: bool
