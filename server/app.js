import express from 'express';
import cors from 'cors';
import postRoutes from './routes/posts.js';
import userRoutes from './routes/users.js';
import notificationRoutes from './routes/notifications.js';

// Builds and returns a configured Express app with no side effects
// (no DB connection, no listening) so it can be imported by tests.
export const createApp = () => {
    const app = express();

    // Comma-separated allowlist via env (CLIENT_ORIGINS), plus sensible defaults for local dev.
    const allowedOrigins = [
        'https://chronicles-pi.vercel.app',
        'http://localhost:3000',
        ...(process.env.CLIENT_ORIGINS ? process.env.CLIENT_ORIGINS.split(',').map((o) => o.trim()) : []),
    ];

    const corsOptions = {
        origin: (origin, callback) => {
            // allow REST tools / server-to-server (no origin) and any allowlisted origin
            if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
            // Disallowed origin: omit CORS headers (browser blocks it) instead of
            // throwing, which would surface as a noisy 500 for every blocked request.
            return callback(null, false);
        },
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    };

    app.use(cors(corsOptions));
    app.use(express.json({ limit: '30mb', extended: true }));
    app.use(express.urlencoded({ limit: '30mb', extended: true }));

    app.use('/posts', postRoutes);
    app.use('/user', userRoutes);
    app.use('/notifications', notificationRoutes);
    app.get('/', (req, res) => { res.send('welcome'); });

    return app;
};

export default createApp;
