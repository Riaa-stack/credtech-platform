import uuid
import datetime as dt

from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class ChatMessage(Base):
    """Grounded chatbot turn — explain-the-score / recommend-next-steps,
    per spec Section 'AI chatbot (cross-check + help, don't reject)'."""

    __tablename__ = "chat_messages"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    application_id = Column(String, ForeignKey("loan_applications.id"), nullable=True)

    role = Column(String, nullable=False)  # user | assistant
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=dt.datetime.utcnow)

    user = relationship("User", back_populates="chat_messages")
    application = relationship("LoanApplication", back_populates="chat_messages")
