from typing import Optional


def generate_explanation(
    prediction: str,
    confidence: float,
    risk_level: Optional[str] = None,
    model_type: str = "classical",
    quantum_confidence: Optional[float] = None,
    agreement_score: Optional[float] = None,
) -> str:
    """
    Human-readable explanation string combining prediction, confidence,
    risk band, and (optionally) quantum metrics / agreement.
    """
    base = f"The {model_type} model predicts **{prediction}** with confidence {confidence:.2f}."
    if risk_level:
        base += f" This corresponds to a **{risk_level}** clinical risk band."

    if model_type == "quantum" and quantum_confidence is not None:
        base += f" Quantum confidence from measurement variance is {quantum_confidence:.2f}."

    if agreement_score is not None:
        base += f" Quantum–classical agreement score for this case is {agreement_score:.2f}."

    base += " Use this as decision-support only; definitive diagnosis requires dermatological and histopathological review."
    return base
