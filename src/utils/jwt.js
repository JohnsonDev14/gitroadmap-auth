import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET não foi configurada.");
}

export function generateToken(userId) {
    return jwt.sign(
        {},
        JWT_SECRET,
        {
            subject: String(userId),
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
}

export function verifyToken(token) {
    return jwt.verify(token, JWT_SECRET);
}