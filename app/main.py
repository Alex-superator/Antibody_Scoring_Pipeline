import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from .pipeline import AntibodyPipeline

# FastAPI App metadata
app = FastAPI(
    title="Antibody Scoring SOTA Pipeline",
    description="API for evaluating antibody properties: toxicity, allergenicity, immunogenicity, and stability.",
    version="1.0.0"
)

# Request Schema
class AntibodyRequest(BaseModel):
    sequence: str = Field(..., example="EVQLVESGGGLVQPGGSLRLSCAASGFTFT", description="Amino acid sequence")
    mode: str = Field("light", example="light", description="Mode: light (fast) or full (SOTA ML)")

# Response Schema
class ScoringResponse(BaseModel):
    status: str
    mode: str
    results: dict

@app.get("/")
async def root():
    return {"message": "Antibody Scoring API is running. Go to /docs for UI."}

@app.post("/score", response_model=ScoringResponse)
async def score_antibody(request: AntibodyRequest):
    """
    Endpoint to run the full scoring pipeline for a sequence.
    """
    if request.mode not in ["light", "full"]:
        raise HTTPException(status_code=400, detail="Mode must be 'light' or 'full'")

    try:
        pipeline = AntibodyPipeline(mode=request.mode)
        results = pipeline.run(request.sequence)
        
        return {
            "status": "success",
            "mode": request.mode,
            "results": results
        }
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 7860)))
