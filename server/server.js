import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import appointmentRoutes from './routes/appointments.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/appointments', appointmentRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});