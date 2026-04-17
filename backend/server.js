const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./db');
const path = require('path');

// Load env vars from parent directory (since nextjs root has .env.local)
dotenv.config({ path: path.join(__dirname, '../.env.local') });

connectDB();

const app = express();

// Since Next.js rewrites to the backend, CORS is technically bypassed for the frontend
// but good to have if we hit it directly
app.use(cors({
  origin: ['http://localhost:3000', 'http://192.168.29.107:3000'],
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/resources', require('./routes/resource.routes'));
app.use('/api/analytics', require('./routes/analytics.routes'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
