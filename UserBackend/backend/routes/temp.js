import express from "express";
import ai from "./config/gemini.js";
const router = express.Router();
router.get("/test", (req, res) =>{
    res.send("AI Routes Working Successfully");
});
router.post("/summarize",async (req, res) =>{
    try {
        const { task } = req.body;
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `Summarize this task in 2 sentences: ${task}`
        });
        res.json({
            summary: response.text
        });
    }catch (error){
        console.error("GEMINI ERROR:", error);
        res.status(500).json({
            message: "AI summarization failed",
            error: error.message
        });
    }
});
export default router;
