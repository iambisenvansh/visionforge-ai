# VisionForge AI 🎬

VisionForge AI is an AI-powered text-to-video generation platform built using React and FastAPI.

Users can enter a text prompt and generate a short AI video using the Wan 2.2 text-to-video model through Hugging Face Inference Providers.

## Features

- Text-to-video generation
- AI-powered prompt processing
- Video preview
- Video download
- Recent generation history
- Stores latest 5 generations
- Style presets
  - Cinematic
  - Realistic
  - Anime
  - 3D
- Aspect ratio selection
  - 16:9
  - 9:16
  - 1:1
- Loading indicator
- Error handling
- Responsive React interface

## Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite
- Hugging Face Inference API
- Wan 2.2 Text-to-Video

## Architecture

User Prompt
↓
React Frontend
↓
FastAPI REST API
↓
Hugging Face Inference Provider
↓
Wan 2.2 Text-to-Video Model
↓
Generated MP4
↓
FastAPI Static File Server
↓
SQLite History
↓
React Video Preview

## Project Structure

ai-video-generator/
├── backend/
│   ├── generated_videos/
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── sample_outputs/
│   └── sample_ai_generation.mp4
│
├── .gitignore
└── README.md

## Backend Setup

Navigate to the backend:

    cd backend

Create a virtual environment:

    python -m venv venv

Activate it on Windows:

    venv\Scripts\activate

Install dependencies:

    pip install -r requirements.txt

Create a `.env` file:

    HF_TOKEN=your_huggingface_token

Start FastAPI:

    uvicorn main:app --reload

Backend runs at:

    http://127.0.0.1:8000

API documentation is available at:

    http://127.0.0.1:8000/docs

## Frontend Setup

Navigate to the frontend:

    cd frontend

Install dependencies:

    npm install

Start the development server:

    npm run dev

Frontend runs at:

    http://localhost:5173

## API Endpoints

### POST /api/generate

Generates an AI video from a text prompt.

Example request:

    {
      "prompt": "A futuristic sports car driving through a neon city",
      "style": "cinematic",
      "aspect_ratio": "16:9"
    }

### GET /api/history

Returns the latest 5 video generations.

### GET /videos/{filename}

Serves generated video files.

## AI Model

The application uses the Wan 2.2 text-to-video model through Hugging Face Inference Providers.

Live video generation requires a valid Hugging Face token and available inference-provider credits.

A sample video generated through the integrated AI pipeline is included in `sample_outputs/`.

## Error Handling

The application handles:

- Empty prompts
- AI API failures
- Missing API credentials
- Inference-provider errors
- Loading states during video generation

## Security

API credentials are stored in environment variables and are excluded from Git using `.gitignore`.

Never commit your `.env` file or Hugging Face access token.

## Future Improvements

- Authentication
- Prompt enhancement using an LLM
- Negative prompts
- More video models
- Cloud storage
- Background generation jobs
- Deployment