import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";

import cloudinary from "./cloudinaryConfig.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }
});

// Képfeltöltés
app.post("/api/upload", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ msg: "Nincs feltöltött kép!" });

        const result = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                { folder: "techbazar" },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            ).end(req.file.buffer);
        });
        res.json({url: result.secure_url,public_id: result.public_id});

    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "A feltöltés sikertelen!" });
    }
});


//törlés
// Kép törlése
app.post("/api/delete-image", async (req, res) => {
    try {
        const { public_id } = req.body;
        if (!public_id)  return res.status(400).json({ msg: "Hiányzó public_id!" });
        const result = await cloudinary.uploader.destroy(public_id);
        if (result.result === "ok") return res.json({ msg: "A kép sikeresen törölve!" });
        if (result.result === "not found") return res.status(404).json({ msg: "A kép nem található!" });
        return res.status(400).json({ msg: "A kép törlése nem sikerült!" });
    } catch (error) {
        console.error("Cloudinary törlési hiba:", error);
        res.status(500).json({ msg: "Szerverhiba a képtörlés során!" });
    }
});

const port=process.env.PORT || 5000

app.listen(port,()=>console.log(`listening on port ${port}...`))