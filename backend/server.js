require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = Number(process.env.PORT || 5000);
const API_KEY = process.env.ELEVENLABS_API_KEY;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "http://127.0.0.1:5500,http://localhost:5500,http://127.0.0.1:5501,http://localhost:5501")
  .split(",").map(value => value.trim()).filter(Boolean);

if (!API_KEY) {
  console.error("ELEVENLABS_API_KEY is missing. Add it to backend/.env.");
  process.exit(1);
}

app.disable("x-powered-by");
app.use(cors({
  origin(origin, callback) {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error("This website origin is not allowed by the API server."));
  }
}));
app.use(express.json({ limit: "20kb" }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a minute and try again." }
});
app.use("/api/", apiLimiter);

app.get("/", (req, res) => res.json({service:"Elevate Labs AI Voice API", status:"online"}));

app.get("/api/voices", async (req, res) => {
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: {"xi-api-key": API_KEY}
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({error: data.detail?.message || "Unable to load ElevenLabs voices."});
    }
    res.set("Cache-Control", "private, max-age=60");
    return res.json(data.voices || []);
  } catch (error) {
    console.error("Voice list error:", error.message);
    return res.status(502).json({error:"Could not reach the voice provider. Please try again."});
  }
});

app.post("/api/generate", async (req, res) => {
  try {
    const {text, voiceId, voiceSettings} = req.body || {};
    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({error:"Please provide text to generate."});
    }
    if (text.length > 1000) return res.status(400).json({error:"Text must be 1,000 characters or fewer."});
    if (typeof voiceId !== "string" || !/^[a-zA-Z0-9_-]{5,100}$/.test(voiceId)) {
      return res.status(400).json({error:"Please select a valid voice."});
    }

    const clamp = (value, fallback) => Number.isFinite(Number(value)) ? Math.min(1, Math.max(0, Number(value))) : fallback;
    const settings = {
      stability: clamp(voiceSettings?.stability, 0.5),
      similarity_boost: clamp(voiceSettings?.similarity_boost, 0.75),
      style: clamp(voiceSettings?.style, 0),
      use_speaker_boost: voiceSettings?.use_speaker_boost !== false
    };

    const providerResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
      {
        method:"POST",
        headers:{"xi-api-key":API_KEY,"Content-Type":"application/json","Accept":"audio/mpeg"},
        body:JSON.stringify({text:text.trim(),model_id:"eleven_multilingual_v2",voice_settings:settings})
      }
    );

    if (!providerResponse.ok) {
      const problem = await providerResponse.json().catch(() => ({}));
      const message = problem.detail?.message || problem.detail?.status || "Speech generation failed at the voice provider.";
      console.error("ElevenLabs generation response:", providerResponse.status, message);
      return res.status(providerResponse.status).json({error:message});
    }

    const audioBuffer = Buffer.from(await providerResponse.arrayBuffer());
    if (!audioBuffer.length) return res.status(502).json({error:"The voice provider returned an empty audio file."});
    res.set({
      "Content-Type":"audio/mpeg",
      "Content-Length":String(audioBuffer.length),
      "Content-Disposition":'attachment; filename="elevate-labs-voice.mp3"',
      "Cache-Control":"no-store"
    });
    return res.send(audioBuffer);
  } catch (error) {
    console.error("Generation route error:", error.message);
    return res.status(500).json({error:"The server could not generate audio. Please try again."});
  }
});

app.use((error, req, res, next) => {
  if (error.message?.includes("origin is not allowed")) return res.status(403).json({error:error.message});
  console.error("Unhandled server error:", error.message);
  res.status(500).json({error:"Unexpected server error."});
});

app.listen(PORT, () => console.log(`Elevate Labs backend running on http://localhost:${PORT}`));
