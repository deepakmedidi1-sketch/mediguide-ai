import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import router from './routes.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Enable CORS for all requests (configured to allow frontend access)
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// API Endpoints Router
app.use('/api', router);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Start listening
app.listen(port, () => {
  console.log(`[MediGuide AI Server] Running on http://localhost:${port}`);
});
