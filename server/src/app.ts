import express from 'express';
import cors from 'cors';
import reviewRoutes from './routes/reviewRoute';
import { errorHandler } from './middlewares/errorHandler';
const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/reviews', reviewRoutes);
app.use(errorHandler);

export default app;
