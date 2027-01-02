import { useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:8000";



const EXAMPLES = [
  "Find my Coursera discount email",
  "When did I register for Overleaf?",
  "Show me job opening emails"
];



export default function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [sourcesList, setSourcesList] = useState([]);
  const [timelineItems, setTimelineItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [activeTab, setActiveTab] = useState("Ask");
  const [selectedSource, setSelectedSource] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
const [pdfError, setPdfError] = useState("");
const loadSources = async () => {
  try {
    const response = await fetch("http://localhost:8000/sources");

    if (!response.ok) {
      throw new Error("Failed to load sources");
    }

    const data = await response.json();
    setSourcesList(data);
  } catch (error) {
    console.error("Sources API error:", error);
  }
};
const loadTimeline = async () => {
  try {
    const response = await fetch("http://localhost:8000/timeline");

    if (!response.ok) {
      throw new Error("Failed to load timeline");
    }

    const data = await response.json();
    setTimelineItems(data.items || []);
  } catch (error) {
    console.error("Timeline API error:", error);
  }
};
  const handlePdfSelection = (event) => {
  const files = Array.from(event.target.files || []);

  const pdfFiles = files.filter((file) =>
  file.type === "application/pdf" ||
  file.name.toLowerCase().endsWith(".pdf")
);

if (pdfFiles.length !== files.length) {
  setPdfError("Only PDF files are allowed.");
} else {
  setPdfError("");
}

setUploadedFiles((previous) => {
  const newFiles = pdfFiles.filter(
    (file) => !previous.some((existing) => existing.name === file.name)
  );

  return [...previous, ...newFiles];
});

  event.target.value = "";
};
const askMemora = async (text) => {
  if (loading) return;

  if (!text.trim()) {
    setAnswer("Please enter a question first.");
    setSources([]);
    setSearched(true);
    return;
  }

  setQuestion(text);
  setLoading(true);
  setAnswer("");
  setSources([]);
  setSearched(false);
  setSelectedSource(null);

  try {
    const response = await fetch(
      `http://localhost:8000/ask?q=${encodeURIComponent(text)}&top_k=4`
    );

    if (!response.ok) {
      throw new Error("Unable to get an answer from the backend.");
    }

    const result = await response.json();

    setAnswer(result.answer);
    setSources(
      (result.sources || []).map((item, index) => ({
        id: index + 1,
        type: item.source_type,
        subject: item.email_subject,
        sender: item.email_sender,
        date: item.email_date,
        snippet: item.chunk_text,
        link: item.source_link,
      }))
    );

    setSearched(true);
  } catch (error) {
    setAnswer(error.message || "Something went wrong.");
    setSources([]);
    setSearched(true);
  } finally {
    setLoading(false);
  }
};

  const handleSubmit = (e) => {
    e.preventDefault();
    askMemora(question);
  };

  const openCitation = (source) => {
    setActiveTab("Ask");
    setSelectedSource(source.id);
  };
const [months, setMonths] = useState([]);
  return (
    <div className="app">
      <header className="hero">
        <h1 className="logo">
          <span className="logo-dot">🧠</span> Memora AI
        </h1>
        <p className="tagline">All your data. One intelligent memory.</p>
      </header>

      <nav className="sources">
        {["Ask", "Connected Sources", "Timeline"].map(tab => (
          <button
            key={tab}
            className={`source ${activeTab === tab ? "active" : ""}`}
            onClick={() => {
  setActiveTab(tab);
  if (tab === "Connected Sources") {
    loadSources();
  }
}}
            type="button"
          >
            {tab}
          </button>
        ))}
      </nav>

      {activeTab === "Ask" && (
        <>
          <form onSubmit={handleSubmit} className="search-bar">
            <input
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Ask anything about your memories..."
            />
            <button type="submit" disabled={loading}>
              {loading ? "Thinking..." : "Ask"}
            </button>
          </form>

          <div className="suggestions">
            {EXAMPLES.map(example => (
              <button
                key={example}
                type="button"
                className="chip"
                onClick={() => askMemora(example)}
              >
                {example}
              </button>
            ))}
          </div>
          <div className="pdf-upload">
  <label htmlFor="pdf-upload">
    📄 Upload PDF
  </label>

  <input
    id="pdf-upload"
    type="file"
    accept=".pdf,application/pdf"
    multiple
    onChange={handlePdfSelection}
  />
  {pdfError && <p className="error">{pdfError}</p>}

  {uploadedFiles.length > 0 && (
    <div>
      <h4>Selected PDF files</h4>
     {uploadedFiles.map((file, index) => (
  <div key={`${file.name}-${index}`}>
    📄 {file.name}
    <button
      type="button"
      onClick={() =>
        setUploadedFiles((previous) =>
          previous.filter((_, i) => i !== index)
        )
      }
    >
      Remove
    </button>
  </div>
))}
    </div>
  )}
</div>

          {loading && <div className="empty">Searching your memories...</div>}

          {searched && (
            <section>
              <h3 className="results-header">Memora's answer</h3>
              <div className="result-card">
                <p className="snippet">{answer}</p>

                {sources.length > 0 && (
                  <div className="suggestions">
                    {sources.map((source, index) => (
                      <button
                        key={source.id}
                        type="button"
                        className="chip"
                        onClick={() => openCitation(source)}
                      >
                        [{index + 1}] {source.subject}
                      </button>
                    ))}
                  </div>
                )}
              </div>

             {question.trim() !== "" && (
  <h3 className="results-header">Supporting sources</h3>
)}

             {question.trim() !== "" && sources.length === 0 ? (
                <div className="empty">No matching sources found.</div>
              ) : (
                sources.map(source => (
                  <article
                    key={source.id}
                    className="result-card"
                    style={{
                      border: selectedSource === source.id
                        ? "2px solid var(--lavender-deep)"
                        : undefined
                    }}
                  >
                    <div className="card-top">
                      <span className="badge">{source.type}</span>
                    </div>
                    <h3>{source.subject}</h3>
                    <p className="meta">
                      {source.sender} · {source.date}
                    </p>
                    <p className="snippet">{source.snippet}</p>
                    <a href={source.link}>Open original</a>
                  </article>
                ))
              )}
            </section>
          )}
        </>
      )}

      {activeTab === "Connected Sources" && (
        <section>
          <h2 className="results-header">Your connected sources</h2>
         {sourcesList.map((source, index) => (
  <article className="result-card" key={source.type || index}>
    <div className="card-top">
      <h3>{source.label}</h3>
      <span className="badge">Connected</span>
    </div>
    <p className="meta">{source.count} memories</p>
  </article>
))}
        </section>
      )}

      {activeTab === "Timeline" && (
        <section>
          <h2 className="results-header">Your memory timeline</h2>
         {timelineItems.map((item) => (
  <article className="result-card" key={item.id}>
    <div className="card-top">
      <span className="badge">{item.source_type}</span>
    </div>

    <h3>{item.title || "Untitled"}</h3>

    <p className="meta">
      {item.date_ts
        ? new Date(item.date_ts).toLocaleDateString()
        : "Date unavailable"}
    </p>

    <p className="snippet">{item.preview}</p>

    {item.source_link && (
      <a href={item.source_link} target="_blank" rel="noreferrer">
        Open original
      </a>
    )}
  </article>
))}
        </section>
      )}
    </div>
  );
}