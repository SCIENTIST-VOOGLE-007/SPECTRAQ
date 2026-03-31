def risk_level_from_prediction(prediction_code: str, confidence: float) -> str:
    """
    Returns a 5-step risk level (for the UI dial):
    - Very Low
    - Low
    - Medium
    - High
    - Very High
    """
    # Your spec requests akiec -> vasc; callers should pass normalized codes.
    high_risk_labels = {"mel", "bcc", "vasc"}

    c = float(confidence)
    if prediction_code in high_risk_labels:
        if c >= 0.85:
            return "Very High"
        if c >= 0.65:
            return "High"
        if c >= 0.45:
            return "Medium"
        if c >= 0.25:
            return "Low"
        return "Very Low"

    # For other classes, confidence drives risk mostly.
    if c >= 0.75:
        return "High"
    if c >= 0.55:
        return "Medium"
    if c >= 0.35:
        return "Low"
    return "Very Low"
