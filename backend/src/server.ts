import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { router } from './routes/index.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin }));
app.use(express.json({ limit: '2mb' }));
app.use('/api', router);

app.listen(port, () => {
  console.log(`HohoMate API listening on http://localhost:${port}`);
});
