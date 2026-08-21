import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { apiRouter } from './routes/api.js';

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// API Routes
app.use('/api', apiRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'Do Vakil Backend',
    timestamp: new Date().toISOString(),
    pricingConfig: config.pricing
  });
});

const PORT = config.port;
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`⚖️  Do Vakil Multi-Agent Server running on port ${PORT}`);
  console.log(`📡 SSE Stream: http://localhost:${PORT}/api/negotiate/:callId/stream`);
  console.log(`📊 Costs Log:  http://localhost:${PORT}/api/costs`);
  console.log(`=================================================`);
});
