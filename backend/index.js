import express from 'express';
import dotenv from 'dotenv';
import { DBconnection } from './Lib/DB.js';
import UserRouter from './Route/UserRoute.js';
import cookieParser from 'cookie-parser';
import path from 'path';
import cors from 'cors'
import postrouter from './Route/PostRoute.js';
import SectorRoute from './Route/SectorRoute.js';
import chatRoute from './Route/chatRoute.js'
import TicketRouter from './Route/TicketRoute.js';
import AuditRouter from './Route/AuditRoute.js';
import MSRIRouter from './Route/MSRIroute.js';
import { startAuditRotationScheduler } from './Utils/auditRotation.js';

dotenv.config();
const PORT = process.env.PORT || 5000;

const app = express();

// 1. CRITICAL: This allows your server to read JSON bodies from Postman
app.use(express.json()); // express accept incoming data and convert to js object and make confortable to manipulate store backe in request
app.use(cookieParser())
app.use(cors({
    origin:'http://localhost:5173',
    methods:['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials:true
})) 
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/baseApi', (req, res) => {
    res.send('hello from base api');
});

app.use('/baseApi/UserRouter', UserRouter);
app.use('/baseApi/PostRouter', postrouter);
app.use('/baseApi/SectorRouter', SectorRoute);
app.use('/baseApi/ChatRouter', chatRoute);
app.use('/baseApi/TicketRouter', TicketRouter);
app.use('/api/tickets', TicketRouter);
app.use('/baseApi/AuditRouter', AuditRouter);
app.use('/api/audit', AuditRouter);
app.use('/baseApi/MSRIRouter', MSRIRouter);
app.use('/api/msri', MSRIRouter);


// 2. Error-handling middleware MUST be (err, req, res, next)
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    console.log('error...!!!', err)
console.log('error...!!', message)
console.log('error...!', statusCode)
    return res.status(statusCode).json({
        success: false,
        statusCode,
        message
    });

  
});



// 3. Connect to DB, then start server
DBconnection()
    .then(() => {
        startAuditRotationScheduler();
        app.listen(PORT, () => console.log(`The server is running on port ${PORT}`));
    })
    .catch((error) => {
        console.log('Database connection failed:', error.message);
    });

// js oject can.t be sent by through internet and can.t be run out of browther the run only in browther frontend 
    //nodejs is runtime inviroment it is engine that make make js object to run in server 
// Express is a framework (a library of pre-written tools) built on top of Node.js.
//It takes the raw power of Node.js and wraps it in easy-to-use shortcuts. It makes building a server clean, fast, and simple.

// The Car Analogy 🚗
// Node.js is the engine and the chassis. It has raw power and can make things move, but it has no steering wheel, no seats, and no dashboard—driving it directly is extremely difficult.

// Express is the car body, steering wheel, and dashboard built around that engine. It makes the car actually comfortable and easy to drive.

// Node.js is the kitchen itself (the stove, electricity, and room to work).

// Express organizes the incoming data so you don't have to do it from scratch. and Express acts like an assistant who catches the incoming package, unpacks it, neatens it up, and puts it nicely onto a tray right in front of you.

// You (the chef) are the one actually chopping, mixing, and manipulating the ingredients.



// express make avery thing confortable for runing in nodejs while the nodejs run the confortable thing made confortable by express, to to be manupulated by code  manipulation is done code write 

// To summarize your exact point: core point

// Node.js is the heavy engine that runs the code and keeps the server alive.

// Express is the layer that takes all the messy, accepting incoming data complicated network stuff and makes it comfortable and easy to work with (like automatically catching data, parsing the JSON string, and putting it neatly into req.body).

// You take that comfortable data and write the code to manipulate it, check databases, and build your application logic.