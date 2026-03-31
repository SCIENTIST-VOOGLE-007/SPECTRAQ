from app.utils.config import settings


def normalize_skin_code(code: str) -> str:
    """
    Enforces the requested mapping:
    - akiec -> vasc
    """
    return "vasc" if code == "akiec" else code


def skin_code_to_name(code: str) -> str:
    mapping = {
        "akiec": "Actinic keratoses / intraepithelial carcinoma",
        "bcc": "Basal cell carcinoma",
        "bkl": "Benign keratosis-like lesions",
        "df": "Dermatofibroma",
        "mel": "Melanoma",
        "nv": "Melanocytic nevi",
        "vasc": "Vascular lesions",
    }
    return mapping.get(code, code)


def skin_code_to_risk_group(code: str) -> str:
    # Kept for future use; currently we just normalize then use the code itself.
    return normalize_skin_code(code)

