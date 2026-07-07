from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.auth.deps import get_current_user
from app.schemas.category import CategorySelectRequest, CategorySelectResponse, CATEGORY_MAP

router = APIRouter(prefix="/category", tags=["category"])


@router.post("/select", response_model=CategorySelectResponse)
def select_category(
    body: CategorySelectRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Post-signup fork point. Maps the UI card the user tapped onto the
    dataset's real category_config + document_level, so every downstream
    verification/scoring call has real fields to key off (spec Section 1)."""
    category_config, document_level = CATEGORY_MAP[body.category]

    # Salaried users cut across categories (spec note) — nudge them toward
    # new_to_credit / full docs if they're early-career, otherwise keep
    # whatever category they picked as the closer lived-experience fit.
    if body.employment_status and body.employment_status.lower() == "salaried":
        document_level = "full" if document_level != "near_zero" else document_level

    current_user.category = body.category.value
    current_user.category_config = category_config
    current_user.document_level = document_level
    db.commit()

    return CategorySelectResponse(
        category=body.category,
        category_config=category_config,
        document_level=document_level,
        verification_path=document_level,
    )
