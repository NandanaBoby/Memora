import { useState } from "react";
import "./App.css";

const MOCK_DATA = [
  {
    id: 1,
    type: "Email",
    subject: "Coursera discount offer",
    sender: "Coursera",
    date: "December 20, 2026",
    snippet: "We are offering you a special discount on your Coursera subscription. Enrol now and save on selected courses.",
    month: "December 2026",
    link: "#"
  },
  {
    id: 2,
    type: "Email",
    subject: "Overleaf account registration",
    sender: "Overleaf",
    date: "December 15, 2026",
    snippet: "Welcome to Overleaf! Your account has been successfully registered. Start creating your documents.",
    month: "December 2026",
    link: "#"
  },
  {
    id: 3,
    type: "Drive",
    subject: "Project presentation notes",
    sender: "Google Drive",
    date: "November 28, 2026",
    snippet: "Notes and materials related to the project presentation and development tasks.",
    month: "November 2026",
    link: "#"
  },
  {
    id: 4,
    type: "Email",
    subject: "Job openings notification",
    sender: "LinkedIn",
    date: "November 12, 2026",
    snippet: "New job opportunities matching your interests are available. Review the latest openings.",
    month: "November 2026",
    link: "#"
  }
];

const SOURCES = [
  { name: "Gmail", count: 24, status: "Connected" },
  { name: "Google Drive", count: 12, status: "Connected" },
  { name: "Calendar", count: 0, status: "Coming soon" },
  { name: "Notion", count: 0, status: "Coming soon" },
  { name: "WhatsApp", count: 0, status: "Coming soon" }
];

const EXAMPLES = [
  "Find my Coursera discount email",
  "When did I register for Overleaf?",
  "Show me job opening emails"
];

function generateAnswer(question) {
  const q = question.toLowerCase();

  if (q.includes("coursera") || q.includes("discount")) {
    return {
      answer: "I found an email from Coursera about a special discount offer. It mentions savings on selected courses and encourages you to enrol.",
      ids: [1]
    };
  }

  if (q.includes("overleaf")) {
    return {
      answer: "I found your Overleaf account registration email. It confirms that your account was successfully registered on December 15, 2026.",
      ids: [2]
    };
  }

  if (q.includes("job") || q.includes("opening")) {
    return {
      answer: "I found a job openings notification from LinkedIn. It contains information about new opportunities matching your interests.",
      ids: [4]
    };
  }

  if (q.includes("project") || q.includes("presentation")) {
    return {
      answer: "I found project presentation notes saved in Google Drive, dated November 28, 2026.",
      ids: [3]
    };
  }

  return {
    answer: "I searched the sample memories but couldn't find a specific match. Try asking about Coursera, Overleaf, job openings or project presentation notes.",
    ids: []
  };
}

export default function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [activeTab, setActiveTab] = useState("Ask");
  const [selectedSource, setSelectedSource] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
const [pdfError, setPdfError] = useState("");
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
const askMemora = (text) => {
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

    setTimeout(() => {
      const result = generateAnswer(text);
      setAnswer(result.answer);
      setSources(MOCK_DATA.filter(item => result.ids.includes(item.id)));
      setSearched(true);
      setLoading(false);
    }, 700);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    askMemora(question);
  };

  const openCitation = (source) => {
    setActiveTab("Ask");
    setSelectedSource(source.id);
  };

  const months = [...new Set(MOCK_DATA.map(item => item.month))];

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
            onClick={() => setActiveTab(tab)}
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
          {SOURCES.map(source => (
            <article className="result-card" key={source.name}>
              <div className="card-top">
                <h3>{source.name}</h3>
                <span className="badge">{source.status}</span>
              </div>
              <p className="meta">{source.count} sample memories</p>
            </article>
          ))}
        </section>
      )}

      {activeTab === "Timeline" && (
        <section>
          <h2 className="results-header">Your memory timeline</h2>
          {months.map(month => (
            <div key={month}>
              <h3>{month}</h3>
              {MOCK_DATA.filter(item => item.month === month).map(item => (
                <article className="result-card" key={item.id}>
                  <div className="card-top">
                    <span className="badge">{item.type}</span>
                  </div>
                  <h3>{item.subject}</h3>
                  <p className="meta">{item.sender} · {item.date}</p>
                  <p className="snippet">{item.snippet}</p>
                </article>
              ))}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}