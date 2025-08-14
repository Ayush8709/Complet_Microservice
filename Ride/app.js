import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import rideRoutes from './routes/ride.routes.js';
const app = express();
import cookieParser from 'cookie-parser';
import connectDb from './db/db.js';
import { connect } from './service/rabbit.js';

connect();
connectDb();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));// url encoded is used to parse the data from the url
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('Ride Service is running');
});

app.use('/', rideRoutes);

export default app;