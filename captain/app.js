import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import captainRoutes from './routes/captain.routes.js';
const app = express();
import cookieParser from 'cookie-parser';
import connectDb from './db/db.js';
import { connect } from './service/rabbit.js';// RabbitMQ serice se connection establish karega

connect();
connectDb();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));// url encoded is used to parse the data from the url
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('User Service is running');
});

app.use('/', captainRoutes);

export default app;