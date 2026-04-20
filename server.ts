import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { 
  calculateAromaticity, 
  calculateChargeAtPH, 
  calculateHydrophobicity, 
  calculateInstabilityIndex, 
  calculateIsoelectricPoint, 
  calculateMolecularWeight, 
  validateSequence 
} from './src/services/antibodyService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

    // API Routes
  app.post('/api/score', async (req, res) => {
    const { sequence, mode } = req.body;

    if (!sequence || !validateSequence(sequence)) {
      return res.status(400).json({ error: 'Invalid amino acid sequence' });
    }

    const seq = sequence.toUpperCase();
    
    // Base properties (always calculated)
    const properties = {
      molecularWeight: calculateMolecularWeight(seq),
      isoelectricPoint: calculateIsoelectricPoint(seq),
      instabilityIndex: calculateInstabilityIndex(seq),
      hydrophobicity: calculateHydrophobicity(seq),
      charge: calculateChargeAtPH(seq, 7.4),
      aromaticity: calculateAromaticity(seq)
    };

    // Calculation of scores for Light mode (always returned as fallback)
    const scores = {
      toxicity: Math.min(1, Math.max(0, (properties.charge * 0.1) + (properties.hydrophobicity * 0.5))),
      allergenicity: Math.min(1, Math.max(0, (seq.match(/[ED]/g)?.length || 0) * 0.05)),
      immunogenicity: Math.min(1, Math.max(0, (calculateChargeAtPH(seq, 7.0) + properties.aromaticity) / 2)),
      stability: properties.instabilityIndex < 40 ? 1.0 : 0.0,
      epitopeType: properties.hydrophobicity < 0 ? 'B-cell candidate' : 'Low potential'
    };

    // Mock MLFlow tracking log
    console.log(`[Backend Sync] Run: Score_${mode}_${seq.slice(0, 8)}`);

    res.json({
      status: 'success',
      mode,
      sequence,
      results: { properties, scores }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
