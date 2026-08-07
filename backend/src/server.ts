import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import transactionRoutes from './routes/transaction.routes';
import savingsRoutes from './routes/savings.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/savings', savingsRoutes);

app.get('/', (_req, res) => {
  res.send('Hisobda backend ishlamoqda...');
});

app.listen(PORT, () => {
  console.log(`Hisobda backend ${PORT}-portda ishga tushdi`);
});
