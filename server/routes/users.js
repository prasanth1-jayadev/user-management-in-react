import { Router } from "express";
import User from "../models/User.js"
import {protect , adminOnly} from "../middleware/auth.js"

const router = Router()
router.use(protect)

router.get("/me",(req,res)=>res.json(req.user));
router.put("/me", async (req, res) => {
    const { name } = req.body || {};
    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Name is required" });
    }
    req.user.name = name.trim();
    await req.user.save();
    res.json(req.user);
});


router.get('/',adminOnly,async (req,res)=>{
   res.json(await User.find().sort("-createdAt"))
})


router.patch("/:id/role",adminOnly,async (req,res)=>{
    if(req.params.id === req.user.id){
        return res.status(400).json({message:"You cannot change the role"})
    }
    const { role } = req.body || {};
    if (!["user", "admin"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
    }
    const user = await User.findByIdAndUpdate(req.params.id,{role},{returnDocument:"after"});
    if(!user) return res.status(404).json({message:"User not found"})
        res.json(user)
})


router.patch("/:id/block", adminOnly, async (req, res) => {
    if (req.params.id === req.user.id) {
        return res.status(400).json({ message: "You cannot block yourself" });
    }
    const { isBlocked } = req.body || {};
    if (typeof isBlocked !== "boolean") {
        return res.status(400).json({ message: "isBlocked must be a boolean" });
    }
    const update = isBlocked
        ? { isBlocked: true, $unset: { refreshTokenHash: 1 } }
        : { isBlocked: false };
    const user = await User.findByIdAndUpdate(req.params.id, update, { returnDocument: "after" });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
});




router.delete("/:id",adminOnly ,async(req,res)=>{
    if(req.params.id == req.user.id){
        return res.status(400).json({message:"you cannot delete yourself"})
    }
    const user = await User.findByIdAndDelete(req.params.id)
    if(!user) return res.status(404).json({message:"User not found"})
        res.json({message:"User delete"})
})


export default router;