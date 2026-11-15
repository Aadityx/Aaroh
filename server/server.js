const express = require('express');
const cors = require('cors');
require('dotenv').config();
console.log('Mongo URI loaded:', !!process.env.MONGO_URI);
const connectDB = require('./config/db.js');
const postRoutes = require("./routes/postRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/posts", postRoutes);
app.use("/api/ai", aiRoutes);

app.get('/', (req, res) => {
    res.send('Aaroh Backend is Running!');
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Aaroh server running on port ${PORT}`);
    });
};

startServer();