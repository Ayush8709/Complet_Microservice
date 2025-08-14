import express from 'express';
import expressProxy from 'express-http-proxy'; // Express HTTP Proxy se microservices ke beech connection banate hain

const app = express();

app.use(express.json());

// Gateway routes ko microservices ke saath link karna (Proxy setup)

// User Service ke liye proxy setup
// Jab bhi /user se request aayegi, Gateway us request ko http://localhost:3001 pe forward karega
app.use('/user', expressProxy('http://localhost:3001'));

// Captain Service ke liye proxy setup
// /captain se start hone wali requests ko http://localhost:3002 pe forward karega
app.use('/captain', expressProxy('http://localhost:3002'));

// Ride Service ke liye proxy setup
// /ride se start hone wali requests ko http://localhost:3003 pe forward karega
app.use('/ride', expressProxy('http://localhost:3003'));

/*
Usage Instructions (Postman ya koi bhi API client me):

1. Gateway apke microservices ke beech ek central point ka kaam karta hai, jisme sab requests port 3000 pe aati hain.
2. Agar aap User Service ka koi route call karna chahte hain, jaise login ya register:
   - URL: http://localhost:3000/user/register
   - Gateway is request ko automatically User Service (http://localhost:3001/user/register) pe forward karega.
3. Isi tarah Captain Service ke liye:
   - URL: http://localhost:3000/captain/profile
   - Request Captain Service (http://localhost:3002/captain/profile) pe jayegi.
4. Ride Service ke liye:
   - URL: http://localhost:3000/ride/newRide
   - Request Ride Service (http://localhost:3003/ride/newRide) pe jayegi.

Summary:
- http://localhost:3000/user/*     => User Service (localhost:3001)
- http://localhost:3000/captain/*  => Captain Service (localhost:3002)
- http://localhost:3000/ride/*     => Ride Service (localhost:3003)

Is tarah aap easily Gateway ke ek hi port se saare microservices ko access kar sakte hain.
*/

app.listen(3000, () => {
    console.log('Gateway is running on port 3000');
});
