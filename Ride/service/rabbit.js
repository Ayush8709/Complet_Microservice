// ye code ko sare serices me likhe
import amqp from 'amqplib';
import dotenv from 'dotenv';

dotenv.config();

// RabbitMQ ka URL environment variable se uthate hain
const rabbitUrl = process.env.RABIT_RUL;  // Environment variable se URL ko uthaya gaya hai
// console.log("this is url", rabbitUrl);

let channel, connection;

// RabbitMQ se connection banane ka function
async function connect() {
    try {
        // RabbitMQ se connection establish karna
        console.log("ye hai sello" , rabbitUrl);
        connection = await amqp.connect(rabbitUrl);
        // Channel create karna jisme hum messages ko send aur receive karenge
        channel = await connection.createChannel();
        console.log('Connected to RabbitMQ successfully');
    } catch (error) {
        // Agar connection fail hota hai, toh error ko console par print karenge
        console.error('Error connecting to RabbitMQ:', error.message);
    }
}

// Queue se message lene (subscribe) karne ka function
async function subscribeToQueue(queueName, callback) {
    try {
        // Agar channel available nahi hai, toh naya connection establish karna
        if (!channel) {
            await connect();
        }

        // Queue ko assert karna (agar queue exist nahi karti toh woh ban jayegi)
        await channel.assertQueue(queueName, { durable: true });  // durable:true matlab queue persist rahegi server restart ke baad bhi
        console.log(`Subscribed to queue: ${queueName}`);

        // Queue se message consume karna (message receive karna)
        await channel.consume(queueName, (message) => {
            if (message) {
                // Message ko callback function ko bhejna (processing ke liye)
                callback(message.content.toString());
                // Message ko acknowledge karna, taaki RabbitMQ samjhe ki message successfully process ho gaya
                channel.ack(message);
            }
        });
    } catch (error) {
        // Agar subscription ke dauraan koi error hota hai, toh usko console par print karenge
        console.error('Error subscribing to queue:', );
    }
}

// Queue me message bhejne ka function
async function publishToQueue(queueName, data) {
    try {
        // Agar channel available nahi hai, toh naya connection establish karna
        if (!channel) {
            await connect();
        }

        // Queue ko assert karna (agar queue exist nahi karti toh woh ban jayegi)
        await channel.assertQueue(queueName, { durable: true });  // durable:true matlab queue persist rahegi server restart ke baad bhi

        // Data ko queue me send karna (message ko JSON format me bhejna)
        await channel.sendToQueue(queueName, Buffer.from(JSON.stringify(data)));
        console.log(`Message sent to queue: ${queueName}`);
    } catch (error) {
        // Agar message send karte waqt koi error hota hai, toh usko console par print karenge
        console.error('Error publishing to queue:', );
    }
}

// Functions ko export karte hain taaki dusre files me use kar sakein
export { connect, subscribeToQueue, publishToQueue };
