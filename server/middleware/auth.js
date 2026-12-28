import jwt from "jsonwebtoken"
import User from "../models/User.js"

export async function protect(req, res, next) {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
    if (!token) {
        return res.status(401).json({ message: "Not Logged in" });
    }
    let payload;
    try {
        payload = jwt.verify(token, process.env.ACCESS_SECRET);
    } catch {
        return res.status(401).json({ message: "Token expired or invalid" });
    }
    req.user = await User.findById(payload.id);
    if (!req.user) {
        return res.status(401).json({ message: "User not found" });
    }
    if (req.user.isBlocked) {
        return res.status(403).json({ message: "Your account has been blocked" });
    }
    next();
}



export function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admins only" });
  next();
}