import { Router } from "express";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import crypto from "crypto"
import {rateLimit} from "express-rate-limit"
import User from "../models/User.js";


const router = Router()
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });


const hash = (token) =>
    crypto.createHash("sha256").update(token).digest("hex")
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });



const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth"
};

function createToken(userId) {
    const accessToken = jwt.sign({ id: userId },
        process.env.ACCESS_SECRET, { expiresIn: "15m" })
    const refreshToken = jwt.sign(
        { id: userId },
        process.env.REFRESH_SECRET,
        { expiresIn: "7d" }
    );
    return { accessToken, refreshToken }
}



function sendSesssion(res, user, accessToken, refreshToken) {
    res.cookie("refreshToken", refreshToken, {
        ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000
    })
    res.json({ accessToken, user: publicUser(user) })
}

async function startSession(res, user) {
    const { accessToken, refreshToken } = createToken(user._id)
    await User.updateOne({ _id: user._id }, {
        refreshTokenHash: hash(refreshToken)
    })
    sendSesssion(res, user, accessToken, refreshToken)

}

router.post("/register", limiter, async (req, res) => {
    const { name, email, password } = req.body || {};
    if ([name, email, password].some((v) => typeof v !== "string" || !v.trim())) {
        return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 8) {
        return res.status(400).json({ message: "Password need atleast 8 character" });
    }
    const user = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: await bcrypt.hash(password, 12),
    });
    await startSession(res, user);
});


router.post("/login", limiter, async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required" });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Wrong email or pass" });
    }
    if (user.isBlocked) {
        return res.status(403).json({ message: "Your account has been blocked by an administrator" });
    }
    await startSession(res, user);
});


router.post("/refresh", async (req, res) => {
    const token = req.cookies.refreshToken;
    if (!token) {
        return res.status(401).json({ message: "No refresh token" });
    }
    try {
        const payload = jwt.verify(token, process.env.REFRESH_SECRET);
        const user = await User.findOne({ _id: payload.id, refreshTokenHash: hash(token) });
        if (!user || user.isBlocked) {
            res.clearCookie("refreshToken", cookieOptions);
            return res.status(401).json({ message: "Invalid or blocked session" });
        }
        await startSession(res, user);
    } catch {
        res.clearCookie("refreshToken", cookieOptions);
        return res.status(401).json({ message: "Expired or invalid refresh token" });
    }
});


router.post("/logout", async (req, res) => {
    const token = req.cookies.refreshToken;
    if (token) {
        await User.updateOne({ refreshTokenHash: hash(token) }, { $unset: { refreshTokenHash: 1 } });
    }
    res.clearCookie("refreshToken", cookieOptions);
    res.json({ message: "Logged out" });
});

export default router;