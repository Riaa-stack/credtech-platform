from pydantic import BaseModel
from enum import Enum


class UICategory(str, Enum):
    """The cards on the category-selection screen. Extended to match the
    actual frontend (credpath-loan-manager), which ships 9 cards — more
    granular than the original 5-card spec draft. All 9 still resolve to
    the dataset's real 5 category_config values (verified against
    credit_scoring_dataset.csv: msme_shopkeeper, freelancer_gig,
    rural_informal_borrower, self_employed, new_to_credit — those are the
    only five that exist in the data)."""
    student = "student"
    street_vendor = "street-vendor"
    gig_worker = "gig-worker"
    employee = "employee"
    self_employed = "self-employed"
    msme = "msme"
    farmer = "farmer"
    freelancer = "freelancer"
    women_entrepreneur = "women-entrepreneur"


# UI slug (matches frontend's categories.tsx `slug` field exactly) ->
# (dataset category_config, typical document_level)
CATEGORY_MAP = {
    UICategory.student: ("new_to_credit", "partial"),
    UICategory.employee: ("new_to_credit", "full"),
    UICategory.street_vendor: ("rural_informal_borrower", "near_zero"),
    UICategory.farmer: ("rural_informal_borrower", "near_zero"),
    UICategory.gig_worker: ("freelancer_gig", "partial"),
    UICategory.freelancer: ("freelancer_gig", "partial"),
    UICategory.self_employed: ("self_employed", "partial"),
    UICategory.women_entrepreneur: ("self_employed", "partial"),
    UICategory.msme: ("msme_shopkeeper", "full"),
}


class CategorySelectRequest(BaseModel):
    category: UICategory
    # Optional: salaried users cut across categories per the spec note;
    # capture employment_status separately rather than forcing a 6th card.
    employment_status: str | None = None


class CategorySelectResponse(BaseModel):
    category: UICategory
    category_config: str
    document_level: str
    verification_path: str  # "full" | "partial" | "near_zero" (human label for the next screen)
