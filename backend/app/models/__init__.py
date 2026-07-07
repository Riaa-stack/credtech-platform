from app.models.user import User, Officer, Branch  # noqa
from app.models.application import LoanApplication  # noqa
from app.models.verification import VerificationRecord  # noqa
from app.models.scoring import ScoringResult, RecommendationLog  # noqa
from app.models.consent import ConsentRecord, PrivacyRequest  # noqa
from app.models.officer_decision import OfficerDecision  # noqa
from app.models.chat import ChatMessage  # noqa
from app.models.admin import Admin  # noqa
from app.models.catalog import LoanProduct, PartnerBank, AIModelRegistry  # noqa
from app.models.audit import AuditLog  # noqa
from app.models.notification import Notification  # noqa
from app.models.request_log import RequestLog  # noqa
from app.models.scheme import Scheme  # noqa
from app.models.document import VaultDocument  # noqa
from app.models.settings import UserSettings  # noqa
