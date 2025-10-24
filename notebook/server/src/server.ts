import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pipeline, env } from "@xenova/transformers";

dotenv.config();

//We could use the Hugginface or Open AI visio Api as well.
// if (process.env.HF_TOKEN) {
//   env.HF_ACCESS_TOKEN = process.env.HF_TOKEN;
//   console.log("HF Token loaded:", !!process.env.HF_TOKEN);
// }

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/", (_req: Request, res: Response) => {
  res.send("Server is running ✅");
});

let captionerPromise: any;
let clipPromise: any;

function getCaptioner() {
  if (!captionerPromise) {
    captionerPromise = pipeline(
      "image-to-text",
      "Xenova/vit-gpt2-image-captioning"
    );
  }
  return captionerPromise;
}

function getClip() {
  if (!clipPromise) {
    clipPromise = pipeline(
      "zero-shot-image-classification",
      "Xenova/clip-vit-base-patch16"
    );
  }
  return clipPromise;
}

const FEATURE_LABELS = [
  "modern kitchen",
  "kitchen island",
  "sofa",
  "fireplace",
  "bed",
  "wardrobe",
  "bath",
  "shower",
  "toilet",
  "garden",
  "balcony",
  "garage",
  "terrace",
  "patio",
  "door",
  "stairs",
  "open plan layout",
];

let listingCounter = 1;
const processedImages = new Set<string>();

function guessRoomType(caption: string) {
  const text = caption.toLowerCase();
  const rules: Record<string, string[]> = {
    exterior: ["garden", "garage", "balcony", "patio", "terrace", "outdoor"],
    kitchen: ["kitchen", "oven", "cabinet", "counter", "island"],
    bathroom: ["bath", "toilet", "shower", "sink"],
    bedroom: ["bed", "wardrobe", "pillow"],
    living_room: ["sofa", "tv", "fireplace", "chair", "table"],
  };
  for (const [type, words] of Object.entries(rules)) {
    if (words.some((w) => text.includes(w))) return type;
  }
  return "unknown";
}

app.post("/api/analyze", async (req: Request, res: Response) => {
  try {
    const { imageUrl } = req.body;
    if (!imageUrl || !imageUrl.startsWith("http")) {
      return res.status(400).json({ error: "invalid_image_url" });
    }

    const captioner = await getCaptioner();
    const captionResult = await captioner(imageUrl);
    const caption =
      Array.isArray(captionResult) && captionResult[0]?.generated_text
        ? captionResult[0].generated_text
        : "No caption";

    const clip = await getClip();
    const results = await clip(imageUrl, FEATURE_LABELS, { multi_label: true });

    const features = results
      .filter((r: any) => r.score >= 0.05)
      .slice(0, 5)
      .map((r: any) => r.label.toLowerCase().replaceAll(" ", "_"));

    const confidence = results[0]?.score || 0.5;
    const room_type = guessRoomType(caption);

    return res.json({
      listing_id: listingCounter++,
      room_type,
      features: features.length ? features : ["generic_room"],
      confidence: Number(confidence.toFixed(2)),
      caption,
      imageUrl,
    });
  } catch (err) {
    console.error("Analysis failed:", err);
    res.status(500).json({ error: "analysis_failed", detail: String(err) });
  }
});

app.post("/api/reset", (_req, res) => {
  processedImages.clear();
  listingCounter = 1;
  res.json({ ok: true });
});

export default app;

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () =>
    console.log(`🚀 Server running on http://localhost:${PORT}`)
  );
}
