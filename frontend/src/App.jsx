import { useEffect, useState } from "react";
import {
  Sparkles,
  Download,
  Video,
  Clock3,
  WandSparkles,
} from "lucide-react";

import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  // --------------------------------------------------
  // STATES
  // --------------------------------------------------

  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("cinematic");
  const [aspectRatio, setAspectRatio] = useState("16:9");

  // Start with empty preview for final application
  const [videoUrl, setVideoUrl] = useState("");

  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  // --------------------------------------------------
  // FETCH HISTORY
  // --------------------------------------------------

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/api/history`);

      if (!response.ok) {
        throw new Error("Failed to load history.");
      }

      const data = await response.json();

      setHistory(data);
    } catch (err) {
      console.error("History error:", err);
    }
  };


  // --------------------------------------------------
  // LOAD HISTORY WHEN PAGE OPENS
  // --------------------------------------------------

  useEffect(() => {
    fetchHistory();
  }, []);


  // --------------------------------------------------
  // GENERATE VIDEO
  // --------------------------------------------------

  const generateVideo = async () => {
    // Empty prompt validation
    if (!prompt.trim()) {
      setError("Please enter a video description.");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const response = await fetch(`${API_URL}/api/generate`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          prompt: prompt,
          style: style,
          aspect_ratio: aspectRatio,
        }),
      });


      const data = await response.json();


      // API error
      if (!response.ok) {
        throw new Error(
          data.detail || "Video generation failed."
        );
      }

      const [generationMode, setGenerationMode] = useState("");

      // Show generated video
      setVideoUrl(data.video_url);

      setGenerationMode(data.mode);


      // Refresh history after successful generation
      await fetchHistory();


      // Optional: clear prompt after generation
      // setPrompt("");

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };


  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="app">

      {/* ================= NAVBAR ================= */}

      <nav className="navbar">

        <div className="brand">

          <div className="brandIcon">
            <Video size={22} />
          </div>

          <span>VisionForge AI</span>

        </div>


        <div className="status">

          <span className="statusDot"></span>

          AI Engine Online

        </div>

      </nav>


      {/* ================= MAIN ================= */}

      <main className="container">


        {/* ================= HERO ================= */}

        <section className="hero">

          <div className="badge">

            <Sparkles size={15} />

            AI VIDEO GENERATOR

          </div>


          <h1>

            Turn your ideas into

            <span> AI videos.</span>

          </h1>


          <p>
            Describe your imagination and let AI transform
            your words into a short cinematic video.
          </p>

        </section>


        {/* ================= WORKSPACE ================= */}

        <div className="workspace">


          {/* ================= GENERATOR ================= */}

          <section className="generatorCard">

            <div className="sectionTitle">

              <WandSparkles size={20} />

              <div>

                <h2>Create Video</h2>

                <p>
                  Describe what you want the AI to create.
                </p>

              </div>

            </div>


            {/* PROMPT */}

            <label>Video Prompt</label>

            <textarea
              placeholder="Example: A luxury perfume bottle rotating on black marble with dramatic golden lighting..."
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);

                if (error) {
                  setError("");
                }
              }}
              maxLength={500}
              disabled={loading}
            />


            <div className="counter">
              {prompt.length}/500
            </div>


            {/* ================= OPTIONS ================= */}

            <div className="options">


              {/* STYLE */}

              <div>

                <label>Style</label>

                <select
                  value={style}
                  disabled={loading}
                  onChange={(e) =>
                    setStyle(e.target.value)
                  }
                >

                  <option value="cinematic">
                    Cinematic
                  </option>

                  <option value="realistic">
                    Realistic
                  </option>

                  <option value="anime">
                    Anime
                  </option>

                  <option value="3D">
                    3D
                  </option>

                </select>

              </div>


              {/* ASPECT RATIO */}

              <div>

                <label>Aspect Ratio</label>

                <select
                  value={aspectRatio}
                  disabled={loading}
                  onChange={(e) =>
                    setAspectRatio(e.target.value)
                  }
                >

                  <option value="16:9">
                    16:9 Landscape
                  </option>

                  <option value="9:16">
                    9:16 Portrait
                  </option>

                  <option value="1:1">
                    1:1 Square
                  </option>

                </select>

              </div>

            </div>


            {/* ================= ERROR ================= */}

            {error && (

              <div className="errorMessage">
                {error}
              </div>

            )}


            {/* ================= GENERATE BUTTON ================= */}

            <button
              className="generateButton"
              onClick={generateVideo}
              disabled={loading}
            >

              {loading ? (

                <>

                  <span className="spinner"></span>

                  Generating your video...

                </>

              ) : (

                <>

                  <Sparkles size={19} />

                  Generate Video

                </>

              )}

            </button>


            {/* GENERATING MESSAGE */}

            {loading && (

              <p className="generationNote">
                AI video generation may take a few minutes.
                Please keep this page open.
              </p>

            )}

          </section>


          {/* ================= PREVIEW ================= */}

          <section className="previewCard">

            <div className="previewHeader">

              <div>

                <h2>Preview</h2>

                <p>
                  Your generated video will appear here.
                </p>

              </div>


              {videoUrl && (

                <span className="completed">
                  ● Ready
                </span>

              )}

            </div>


            {/* VIDEO */}

            <div className="videoContainer">

              {videoUrl ? (

                <video
                  key={videoUrl}
                  src={videoUrl}
                  controls
                />

              ) : (

                <div className="emptyPreview">

                  <Video size={55} />

                  <h3>
                    No video generated yet
                  </h3>

                  <p>
                    Enter a prompt and generate your first
                    AI video.
                  </p>

                </div>

              )}

            </div>


            {/* DOWNLOAD */}

            {videoUrl && (

              <a
                href={videoUrl}
                className="downloadButton"
                download
              >

                <Download size={18} />

                Download Video

              </a>

            )}

          </section>

        </div>


        {/* ================= HISTORY ================= */}

        <section className="historySection">

          <div className="historyHeading">

            <Clock3 size={21} />

            <div>

              <h2>Recent Generations</h2>

              <p>
                Your latest AI creations
              </p>

            </div>

          </div>


          {/* NO HISTORY */}

          {history.length === 0 ? (

            <div className="emptyHistory">

              No generations yet. Create your first AI video!

            </div>

          ) : (

            /* ================= HISTORY GRID ================= */

            <div className="historyGrid">

              {history.map((item) => (

                <div
                  className="historyCard"
                  key={item.id}
                  onClick={() =>
                    setVideoUrl(item.video_url)
                  }
                >

                  {/* VIDEO THUMBNAIL */}

                  <video
                    src={item.video_url}
                    muted
                    preload="metadata"
                  />


                  {/* VIDEO INFORMATION */}

                  <div className="historyInfo">

                    <p
                      className="historyPrompt"
                      title={item.prompt}
                    >

                      {item.prompt}

                    </p>


                    <div className="historyMeta">

                      <span>
                        {item.style}
                      </span>

                      <span>
                        {item.aspect_ratio}
                      </span>

                    </div>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>


      {/* ================= FOOTER ================= */}

      <footer>
        Built with React, FastAPI & AI
      </footer>

    </div>
  );
}

export default App;