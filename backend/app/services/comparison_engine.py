import numpy as np
from typing import Dict, Any, List


def _safe_log(x, eps=1e-10):
    return np.log(np.clip(x, eps, 1.0))


def shannon_entropy(probs) -> float:
    p = np.array(probs, dtype=float)
    return float(-np.sum(p * _safe_log(p)))


def kl_divergence(p, q) -> float:
    p = np.array(p, dtype=float)
    q = np.array(q, dtype=float)
    return float(np.sum(p * (_safe_log(p) - _safe_log(q))))


def js_divergence(p, q) -> float:
    p = np.array(p, dtype=float)
    q = np.array(q, dtype=float)
    m = 0.5 * (p + q)
    return float(0.5 * kl_divergence(p, m) + 0.5 * kl_divergence(q, m))


def bhattacharyya_coefficient(p, q) -> float:
    p = np.array(p, dtype=float)
    q = np.array(q, dtype=float)
    return float(np.sum(np.sqrt(np.clip(p * q, 0, None))))


def top_k_overlap(p, q, k=3) -> float:
    top_p = set(np.argsort(p)[-k:])
    top_q = set(np.argsort(q)[-k:])
    return len(top_p & top_q) / k


def agreement_score(classical_probs, quantum_probs) -> float:
    c = np.array(classical_probs, dtype=float)
    q = np.array(quantum_probs, dtype=float)
    hard = 1.0 if np.argmax(c) == np.argmax(q) else 0.0
    soft = max(0.0, 1.0 - float(np.mean(np.abs(c - q))))
    return float(0.5 * hard + 0.5 * soft)


def full_comparison_metrics(
    classical_probs,
    quantum_probs,
    classical_conf: float,
    quantum_conf: float,
    class_names: List[str],
) -> Dict[str, Any]:
    c = np.array(classical_probs, dtype=float)
    q = np.array(quantum_probs, dtype=float)

    c_idx = int(np.argmax(c))
    q_idx = int(np.argmax(q))
    same_prediction = bool(c_idx == q_idx)

    agree = agreement_score(c, q)
    jsd   = js_divergence(c, q)
    bc    = bhattacharyya_coefficient(c, q)
    topk  = top_k_overlap(c, q, k=3)
    h_c   = shannon_entropy(c)
    h_q   = shannon_entropy(q)
    kl_cq = kl_divergence(c, q)
    kl_qc = kl_divergence(q, c)
    conf_gap = abs(classical_conf - quantum_conf)

    n = max(len(c), 2)
    c_score = classical_conf * (1.0 - h_c / np.log(n)) * (0.5 + 0.5 * agree)
    q_score = quantum_conf  * (1.0 - h_q / np.log(n)) * (0.5 + 0.5 * agree)

    c_name = class_names[c_idx] if c_idx < len(class_names) else str(c_idx)
    q_name = class_names[q_idx] if q_idx < len(class_names) else str(q_idx)

    if same_prediction:
        if agree >= 0.75:
            verdict = "strong_agreement"
            verdict_text = (
                f"Both models agree on {c_name}. "
                f"High agreement ({agree*100:.0f}%) increases diagnostic confidence. "
                "Classical CNN is faster for deployment; quantum adds uncertainty quantification."
            )
            recommended = "both"
        else:
            verdict = "weak_agreement"
            verdict_text = (
                f"Both predict {c_name} but with moderate agreement ({agree*100:.0f}%). "
                "Clinical review recommended."
            )
            recommended = "classical" if c_score >= q_score else "quantum"
    else:
        if c_score >= q_score:
            verdict = "classical_preferred"
            verdict_text = (
                f"Models disagree: Classical predicts {c_name}, Quantum predicts {q_name}. "
                f"Classical ML scores higher (conf {classical_conf*100:.1f}%, entropy {h_c:.3f}). "
                "MobileNetV2 is well-validated on HAM10000 dermoscopy data."
            )
            recommended = "classical"
        else:
            verdict = "quantum_preferred"
            verdict_text = (
                f"Models disagree: Classical predicts {c_name}, Quantum predicts {q_name}. "
                f"Quantum ML scores higher (conf {quantum_conf*100:.1f}%, entropy {h_q:.3f}). "
                "Quantum measurement variance indicates higher certainty in this case."
            )
            recommended = "quantum"

    return {
        "agreement_score":          round(agree,    4),
        "js_divergence":            round(jsd,      4),
        "bhattacharyya_coeff":      round(bc,       4),
        "top3_overlap":             round(topk,     4),
        "kl_classical_to_quantum":  round(kl_cq,   4),
        "kl_quantum_to_classical":  round(kl_qc,   4),
        "entropy_classical":        round(h_c,      4),
        "entropy_quantum":          round(h_q,      4),
        "confidence_gap":           round(conf_gap, 4),
        "same_prediction":          same_prediction,
        "verdict":                  verdict,
        "verdict_text":             verdict_text,
        "recommended_model":        recommended,
        "classical_score":          round(c_score,  4),
        "quantum_score":            round(q_score,  4),
    }
