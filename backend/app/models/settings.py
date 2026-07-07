import uuid
import datetime as dt

from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class UserSettings(Base):
    __tablename__ = "user_settings"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)

    theme = Column(String, default="system")       # system | light | dark
    language = Column(String, default="en")        # en | hi
    notifications_enabled = Column(Boolean, default=True)
    lender_data_sharing_enabled = Column(Boolean, default=True)  # "Privacy" toggle
    updated_at = Column(DateTime, default=dt.datetime.utcnow, onupdate=dt.datetime.utcnow)
