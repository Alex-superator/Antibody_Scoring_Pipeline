import mlflow
from .utils import (
    get_standard_properties,
    predict_toxicity,
    predict_allergenicity,
    predict_immunogenicity,
    predict_stability,
    validate_sequence
)
from mlflow_utils.tracker import MLFlowTracker

class AntibodyPipeline:
    def __init__(self, mode="light"):
        """
        mode: "light" - Uses fast statistical methods (Biopython + Descriptors)
        mode: "full" - Uses SOTA models (Deep Learning/ESM-2 embeddings)
        """
        self.mode = mode
        self.tracker = MLFlowTracker()

    def run(self, sequence: str):
        # 1. Validation
        sequence = sequence.upper().strip()
        if not validate_sequence(sequence):
            raise ValueError("Invalid amino acid sequence. Only standard 20 AAs allowed.")

        print(f"--- Starting {self.mode} pipeline for sequence: {sequence[:10]}... ---")

        # 2. Standard Physicochemical Properties
        results = get_standard_properties(sequence)

        # 3. SOTA Properties based on mode
        results["toxicity_score"] = predict_toxicity(sequence, mode=self.mode)
        results["allergenicity_score"] = predict_allergenicity(sequence, mode=self.mode)
        
        immuno = predict_immunogenicity(sequence, mode=self.mode)
        results.update(immuno)
        
        results["stability_score"] = predict_stability(sequence, mode=self.mode)

        # 4. MLFlow Tracking
        self.tracker.log_scoring_results(sequence, self.mode, results)

        return results
