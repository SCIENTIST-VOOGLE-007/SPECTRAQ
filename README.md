# SPECTRAQ: Hybrid Quantum-Classical Skin Cancer Detection

SPECTRAQ is a research-grade hybrid intelligence platform for skin lesion analysis using:
- Classical deep learning (MobileNetV2 + metadata fusion)
- Quantum ML (variational quantum circuits with robust optimization)
- Analytical intelligence (risk scoring, explainability, comparison, history)

## Project Structure

- `backend/`: FastAPI APIs, data pipeline, training and inference modules
- `frontend/`: React UI with glassmorphism dashboards and analytics

## Quick Start

### Backend

1. Create virtual environment and install dependencies:
   - `cd backend`
   - `pip install -r requirements.txt`
2. Run API:
   - `uvicorn app.main:app --reload --port 8000`

### Frontend

1. Install dependencies:
   - `cd frontend`
   - `npm install`
2. Start UI:
   - `npm run dev`

## Dataset Setup

Put HAM10000 data under:
- `backend/dataset/HAM10000_images_part_1`
- `backend/dataset/HAM10000_images_part_2`
- `backend/dataset/HAM10000_metadata.csv`

Then use dataset APIs to trigger cleaning and summary workflows.

## Output Format

```json
{
  "prediction": "",
  "confidence": "",
  "risk_level": "",
  "explanation": "",
  "heatmap_url": "",
  "quantum_confidence": "",
  "agreement_score": ""
}
```

## Notes

- Training and inference share the same preprocessing pipeline.
- Quantum modules include feature maps, data re-uploading, residual layers, dropout, and optimization extensions (QNG, parameter-shift, adaptive ansatz, ZNE).
