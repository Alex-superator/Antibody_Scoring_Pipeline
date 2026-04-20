/**
 * Antibody Scoring Service
 * Handles protein sequence analysis and scoring logic
 */

export interface ScoringResults {
  sequence: string;
  mode: 'light' | 'full';
  properties: {
    molecularWeight: number;
    isoelectricPoint: number;
    instabilityIndex: number;
    hydrophobicity: number;
    charge: number;
    aromaticity: number;
  };
  scores: {
    toxicity: number;
    allergenicity: number;
    immunogenicity: number;
    stability: number;
    epitopeType?: string;
  };
}

// Basic Amino Acid Data
const AA_MW: Record<string, number> = {
  'A': 89.09, 'R': 174.20, 'N': 132.12, 'D': 133.10, 'C': 121.16,
  'E': 147.13, 'Q': 146.15, 'G': 75.07, 'H': 155.16, 'I': 131.18,
  'L': 131.18, 'K': 146.19, 'M': 149.21, 'F': 165.19, 'P': 115.13,
  'S': 105.09, 'T': 119.12, 'W': 204.23, 'Y': 181.19, 'V': 117.15
};

const AA_PKRA: Record<string, number> = {
  'D': 3.65, 'E': 4.25, 'H': 6.00, 'C': 8.18, 'Y': 10.07, 'K': 10.53, 'R': 12.48
};

const AA_HYDROPHOBICITY: Record<string, number> = {
  'A': 1.8, 'R': -4.5, 'N': -3.5, 'D': -3.5, 'C': 2.5,
  'Q': -3.5, 'E': -3.5, 'G': -0.4, 'H': -3.2, 'I': 4.5,
  'L': 3.8, 'K': -3.9, 'M': 1.9, 'F': 2.8, 'P': -1.6,
  'S': -0.8, 'T': -0.7, 'W': -0.9, 'Y': -1.3, 'V': 4.2
};

export function validateSequence(seq: string): boolean {
  return /^[ACDEFGHIKLMNPQRSTVWY]+$/i.test(seq);
}

export function calculateMolecularWeight(seq: string): number {
  let mw = 18.02; // Water molecule added to the chain
  for (const char of seq.toUpperCase()) {
    mw += (AA_MW[char] || 0) - 18.02;
  }
  return mw;
}

export function calculateIsoelectricPoint(seq: string): number {
  // Simplified pI calculation
  let low = 0, high = 14;
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2;
    let charge = 1.0; // N-terminus
    charge -= 1.0 / (1 + Math.pow(10, 2.3 - mid)); // C-terminus
    for (const char of seq.toUpperCase()) {
      if (AA_PKRA[char]) {
        if (['D', 'E', 'C', 'Y'].includes(char)) {
          charge -= 1.0 / (1 + Math.pow(10, AA_PKRA[char] - mid));
        } else {
          charge += 1.0 / (1 + Math.pow(10, mid - AA_PKRA[char]));
        }
      }
    }
    if (charge > 0) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export function calculateHydrophobicity(seq: string): number {
  let total = 0;
  for (const char of seq.toUpperCase()) {
    total += AA_HYDROPHOBICITY[char] || 0;
  }
  return total / seq.length;
}

export function calculateInstabilityIndex(seq: string): number {
  // Simplified implementation of the Guruprasad algorithm
  // This usually requires a 20x20 matrix, but we'll use a simplified heuristic for demo purposes
  let score = 0;
  for (let i = 0; i < seq.length - 1; i++) {
    const dipeptide = seq.substring(i, i + 2).toUpperCase();
    // In a real implementation, we'd look up the weight for the dipeptide
    // For now, we'll randomize or use a simplified rule
    score += (dipeptide.includes('P') || dipeptide.includes('G')) ? 20 : 40;
  }
  return (score * 10) / seq.length;
}

export function calculateChargeAtPH(seq: string, ph: number): number {
  let charge = 1.0 / (1 + Math.pow(10, ph - 9.67)); // N-terminus
  charge -= 1.0 / (1 + Math.pow(10, 2.34 - ph)); // C-terminus
  for (const char of seq.toUpperCase()) {
    if (['D', 'E', 'C', 'Y'].includes(char)) {
      charge -= 1.0 / (1 + Math.pow(10, AA_PKRA[char]! - ph));
    } else if (['K', 'R', 'H'].includes(char)) {
      charge += 1.0 / (1 + Math.pow(10, ph - AA_PKRA[char]!));
    }
  }
  return charge;
}

export function calculateAromaticity(seq: string): number {
  const aromatic = (seq.match(/[FYW]/gi) || []).length;
  return aromatic / seq.length;
}
