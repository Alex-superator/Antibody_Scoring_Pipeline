import numpy as np
from Bio.SeqUtils import ProtParam
import torch
import re
# For SOTA Full mode, ESM-2 (Protein Transformer) is recommended
# from transformers import AutoTokenizer, EsmModel

def validate_sequence(seq):
    return bool(re.match(r'^[ACDEFGHIKLMNPQRSTVWY]+$', seq))

def predict_toxicity(seq, mode="light"):
    if mode == "light":
        # Heuristic: charge and hydrophobicity correlation (ToxinPred-like)
        analysis = ProtParam.ProteinAnalysis(seq)
        charge = analysis.charge_at_pH(7.4)
        hydrophobicity = analysis.gravy()
        score = (charge * 0.1) + (hydrophobicity * 0.5)
        return float(np.clip(score, 0, 1))
    else:
        # Placeholder for Deep Learning inference (e.g., ESM-2 + Classifier head)
        return 0.12

def predict_allergenicity(seq, mode="light"):
    if mode == "light":
        # Check frequency of acidic AAs associated with allergens (AllerTOP v2 spirit)
        analysis = ProtParam.ProteinAnalysis(seq)
        composition = analysis.get_amino_acids_percent()
        score = composition.get('E', 0) + composition.get('D', 0)
        return float(np.clip(score * 5, 0, 1))
    else:
        return 0.05

def predict_immunogenicity(seq, mode="light"):
    """B-cell / T-cell epitope scoring"""
    analysis = ProtParam.ProteinAnalysis(seq)
    # Surface accessibility (Emini) proxy via Hopp-Woods scale
    hydrophilicity = analysis.protein_scale(ProtParam.ParamScales.hp['Hopp-Woods'], 7)
    score = np.mean(hydrophilicity)
    
    res = {
        "immunogenicity_score": float(np.clip((score + 5) / 10, 0, 1)),
        "epitope_type": "B-cell epitope candidate" if score > 0 else "Low immunogenicity"
    }
    return res

def predict_stability(seq, mode="light"):
    analysis = ProtParam.ProteinAnalysis(seq)
    idx = analysis.instability_index()
    if mode == "light":
        return 1.0 if idx < 40 else 0.0
    else:
        # Sigmoid around the 40 threshold
        return float(1 / (1 + np.exp((idx - 40) / 10)))

def get_standard_properties(seq):
    """Calculation of standard physicochemical properties"""
    analysis = ProtParam.ProteinAnalysis(seq)
    return {
        "molecular_weight": analysis.molecular_weight(),
        "isoelectric_point": analysis.isoelectric_point(),
        "aromaticity": analysis.aromaticity(),
        "instability_index": analysis.instability_index(),
        "gravy_hydrophobicity": analysis.gravy(),
        "charge_at_7.4": analysis.charge_at_pH(7.4)
    }
