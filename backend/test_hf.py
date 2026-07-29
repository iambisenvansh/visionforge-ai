import os
from dotenv import load_dotenv
from huggingface_hub import InferenceClient

load_dotenv()

token = os.getenv("HF_TOKEN")

if not token:
    raise ValueError("HF_TOKEN not found in .env")

print("HF token loaded successfully")
print("Starting video generation...")

client = InferenceClient(
    provider="fal-ai",
    api_key=token
)

try:
    video = client.text_to_video(
        prompt="A cinematic red sports car driving on a road at sunset",
        model="Wan-AI/Wan2.2-TI2V-5B"
    )

    with open("test_video.mp4", "wb") as f:
        f.write(video)

    print("SUCCESS!")
    print("Video saved as test_video.mp4")

except Exception as e:
    print("ERROR:")
    print(e)