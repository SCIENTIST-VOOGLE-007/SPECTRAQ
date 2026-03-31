from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "SPECTRAQ API"
    secret_key: str = "spectraq-dev-secret"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 12
    mongo_uri: str = "mongodb://localhost:27017"
    mongo_db: str = "spectraq"
    base_dir: Path = Path(__file__).resolve().parents[2]
    dataset_dir: Path = base_dir / "dataset"
    processed_dir: Path = dataset_dir / "processed"
    trained_model_dir: Path = base_dir / "trained_models"
    class_names: tuple[str, ...] = ("akiec", "bcc", "bkl", "df", "mel", "nv", "vasc")
    # If you are offline, keep this `False` to avoid downloading torchvision weights at startup.
    mobilenet_pretrained: bool = False

    class Config:
        env_file = ".env"


settings = Settings()
