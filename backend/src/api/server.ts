import cors from 'cors';
import express from 'express';
import { errorMiddleware } from './errors.js';
import { conciergeMiddleware } from './middleware/concierge.js';
import { apiRouter } from './routes/index.js';
import '../db/index.js';
import { runSeed } from '../seed/seed.js';

const seeded = runSeed();
if (!seeded.skipped) {
  console.log('Seed automático aplicado — cliente demo 5512345678');
}

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(conciergeMiddleware);
app.use('/api', apiRouter);
app.use(errorMiddleware);

app.listen(port, () => {
  console.log(`API Premium Laundry en http://localhost:${port}/api`);
});
