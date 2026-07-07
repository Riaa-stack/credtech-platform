"""
CreditSetu — Settings
----------------------
Single source of truth for config, loaded from environment / .env.
Falls back to SQLite so the app can run with zero infra for a quick demo;
docker-compose.yml points DATABASE_URL at the real Postgres service.
"""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "CreditSetu API"
    ENV: str = "development"

    DATABASE_URL: str = "sqlite:///./creditsetu.db"

    JWT_SECRET_KEY: str = "dev-only-secret-change-me"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    OFFICER_TOKEN_EXPIRE_MINUTES: int = 480
    ADMIN_TOKEN_EXPIRE_MINUTES: int = 240

    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173,http://localhost:8081,http://localhost:4173"

    GEMINI_API_KEY: str = ""
    CONSENT_RETENTION_DAYS: int = 365

    # Path to the credtech_production_datasets_complete/output/ directory
    DATASETS_PATH: str = r"d:\BANK_CREDIT_SYSTEM\datasets"

    # Set to False in production — when True, OTP is returned in API response for local testing
    EXPOSE_DEV_OTP: bool = True

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
