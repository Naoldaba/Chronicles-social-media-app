import jwt from 'jsonwebtoken';

const auth = async (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if (!header) return res.status(401).json({ msg: "No token provided" });

        const token = header.split(" ")[1];
        if (!token) return res.status(401).json({ msg: "No token provided" });

        // App-signed tokens are short; a raw Google credential is a long JWT.
        const isAppToken = token.length < 500;
        if (isAppToken) {
            const payload = jwt.verify(token, process.env.SECRET_KEY);
            req.userId = payload?.id;
        } else {
            // Legacy fallback for older clients that stored a raw Google credential.
            const payload = jwt.decode(token);
            req.userId = payload?.sub;
        }

        if (!req.userId) return res.status(401).json({ msg: "Authentication failed" });
        next();
    } catch (error) {
        res.status(401).json({ msg: "Authentication failed" });
    }
};

export default auth;
