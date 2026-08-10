// .env eng birinchi yuklanishi kerak — route modullari yuklanish paytida
// process.env dan JWT_SECRET / BOT_SECRET o'qiydi.
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import botRoutes from './routes/bot.routes';
import userRoutes from './routes/user.routes';
import transactionRoutes from './routes/transaction.routes';
import savingsRoutes from './routes/savings.routes';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/bot', botRoutes);
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/savings', savingsRoutes);

app.get('/', (_req, res) => {
  res.send('Hisobda backend ishlamoqda...');
});

app.listen(PORT, () => {
  console.log(`Hisobda backend ${PORT}-portda ishga tushdi`);
});
