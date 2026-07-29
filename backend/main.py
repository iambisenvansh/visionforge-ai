import os
import uuid
import shutil

from dotenv import load_dotenv
from huggingface_hub import InferenceClient

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from pydantic import BaseModel
from typing import Optional

from database import SessionLocal, VideoGeneration


# --------------------------------------------------
# ENVIRONMENT
# --------------------------------------------------

load_dotenv()

HF_TOKEN = os.getenv("HF_TOKEN")

DEMO_MODE = os.getenv(
    "DEMO_MODE",
    "false"
).lower() == "true"


# --------------------------------------------------
# FASTAPI APP
# --------------------------------------------------

app = FastAPI(
    title="AI Video Generator API",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# VIDEO DIRECTORY
# --------------------------------------------------

VIDEO_DIR = "generated_videos"

os.makedirs(VIDEO_DIR, exist_ok=True)

app.mount(
    "/videos",
    StaticFiles(directory=VIDEO_DIR),
    name="videos"
)


# --------------------------------------------------
# HUGGING FACE
# --------------------------------------------------

client = InferenceClient(
    provider="fal-ai",
    api_key=HF_TOKEN
)


# --------------------------------------------------
# REQUEST MODEL
# --------------------------------------------------

class VideoRequest(BaseModel):
    prompt: str
    style: Optional[str] = "cinematic"
    aspect_ratio: Optional[str] = "16:9"


# --------------------------------------------------
# HOME
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "AI Video Generator API is running",
        "demo_mode": DEMO_MODE
    }


# --------------------------------------------------
# GENERATE VIDEO
# --------------------------------------------------

@app.post("/api/generate")
def generate_video(request: VideoRequest):

    if not request.prompt.strip():

        raise HTTPException(
            status_code=400,
            detail="Please enter a video description."
        )


    try:

        filename = f"{uuid.uuid4()}.mp4"

        filepath = os.path.join(
            VIDEO_DIR,
            filename
        )


        # ------------------------------------------
        # DEMO MODE
        # ------------------------------------------

        if DEMO_MODE:

            print("DEMO MODE ACTIVE")

            demo_video = os.path.join(
                VIDEO_DIR,
                "test_video.mp4"
            )

            if not os.path.exists(demo_video):

                raise HTTPException(
                    status_code=500,
                    detail="Demo video not found."
                )

            shutil.copyfile(
                demo_video,
                filepath
            )

            generation_mode = "demo"


        # ------------------------------------------
        # REAL AI MODE
        # ------------------------------------------

        else:

            if not HF_TOKEN:

                raise HTTPException(
                    status_code=500,
                    detail="HF_TOKEN is not configured."
                )

            print("REAL AI GENERATION")
            print("Prompt:", request.prompt)

            enhanced_prompt = (
                f"{request.prompt}. "
                f"{request.style} style, "
                f"cinematic lighting, "
                f"high quality, detailed."
            )

            video = client.text_to_video(
                prompt=enhanced_prompt,
                model="Wan-AI/Wan2.2-TI2V-5B"
            )

            with open(filepath, "wb") as f:
                f.write(video)

            generation_mode = "ai"


        # ------------------------------------------
        # VIDEO URL
        # ------------------------------------------

        video_url = (
            f"http://127.0.0.1:8000/videos/{filename}"
        )


        # ------------------------------------------
        # SQLITE
        # ------------------------------------------

        db = SessionLocal()

        try:

            generation = VideoGeneration(
                prompt=request.prompt,
                video_url=video_url,
                style=request.style,
                aspect_ratio=request.aspect_ratio
            )

            db.add(generation)
            db.commit()
            db.refresh(generation)

        finally:

            db.close()


        # ------------------------------------------
        # RESPONSE
        # ------------------------------------------

        return {
            "success": True,
            "status": "completed",
            "mode": generation_mode,
            "prompt": request.prompt,
            "style": request.style,
            "aspect_ratio": request.aspect_ratio,
            "video_url": video_url
        }


    except HTTPException:
        raise

    except Exception as e:

        print("VIDEO GENERATION ERROR:")
        print(str(e))

        raise HTTPException(
            status_code=500,
            detail=f"Video generation failed: {str(e)}"
        )


# --------------------------------------------------
# HISTORY
# --------------------------------------------------

@app.get("/api/history")
def get_history():

    db = SessionLocal()

    try:

        videos = (
            db.query(VideoGeneration)
            .order_by(VideoGeneration.created_at.desc())
            .limit(5)
            .all()
        )

        return [
            {
                "id": video.id,
                "prompt": video.prompt,
                "video_url": video.video_url,
                "style": video.style,
                "aspect_ratio": video.aspect_ratio,
                "created_at": video.created_at
            }

            for video in videos
        ]

    finally:

        db.close()