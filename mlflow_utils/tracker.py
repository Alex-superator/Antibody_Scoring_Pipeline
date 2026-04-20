import mlflow
import os

class MLFlowTracker:
    def __init__(self, experiment_name="Antibody_Scoring_System"):
        self.experiment_name = experiment_name
        # Set tracking URI (local mlruns directory)
        mlflow.set_tracking_uri("file:./mlruns")
        mlflow.set_experiment(self.experiment_name)

    def log_scoring_results(self, sequence: str, mode: str, results: dict):
        """Logs params, metrics, and the sequence text"""
        with mlflow.start_run(run_name=f"Score_{mode}_{sequence[:8]}"):
            # Log params
            mlflow.log_param("sequence_length", len(sequence))
            mlflow.log_param("mode", mode)
            mlflow.log_text(sequence, "sequence.txt")

            # Separate metrics (floats) and tags (strings)
            metrics = {k: v for k, v in results.items() if isinstance(v, (int, float))}
            tags = {k: str(v) for k, v in results.items() if not isinstance(v, (int, float))}

            mlflow.log_metrics(metrics)
            mlflow.set_tags(tags)
            
            print(f"✅ Results successfully logged to MLFlow (Experiment: {self.experiment_name})")
