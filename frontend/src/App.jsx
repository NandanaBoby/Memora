import { useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8000";

const SOURCES = [
  { name: "Gmail", active: true },
  { name: "Drive" },
  { name: "Calendar" },
  { name: "Notion" },
  { name: "WhatsApp" },
];

const EXAMPLES = ["coursera discount", "overleaf signup", "job openings"];

// Marketing emails are full of invisible tracking characters; strip them for display
const clean = (text) =>
  text.replace(/[\u200B-\u200F\u00AD\u034F\uFEFF]/g, "").replace(/\s+/g, " ").trim();

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const runSearch = async (q) => {
    if (!q.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/search?q=${encodeURIComponent(q)}&top_k=5`);
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      setResults(await res.json());
      setSearched(true);
    } catch (err) {
      setError("Couldn't reach the backend. Is uvicorn running?");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  const handleChip = (text) => {
    setQuery(text);
    runSearch(text);
  };

  return (
    <div className="app">
      <header className="hero">
        <h1 className="logo">
          <span className="logo-dot">🧠</span> Memora AI
        </h1>
        <p className="tagline">All your data. One intelligent memory.</p>
      </header>

      <div className="sources">
        {SOURCES.map((s) => (
          <span key={s.name} className={`source ${s.active ? "active" : ""}`}>
            {s.name}
            {!s.active && " · soon"}
          </span>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="search-bar">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask anything about your emails..."
        />
        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      <div className="suggestions">
        {EXAMPLES.map((ex) => (
          <button key={ex} className="chip" onClick={() => handleChip(ex)}>
            {ex}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      {searched && !error && results.length === 0 && (
        <div className="empty">No matching memories found. Try rephrasing your question.</div>
      )}

      {results.length > 0 && (
        <p className="results-header">Top {results.length} matching memories</p>
      )}

      {results.map((r, i) => (
        <div key={r.chunk_id} className="result-card">
          <div className="card-top">
            <span className="rank">{i + 1}</span>
            <span className="badge">Email</span>
          </div>
          <h3>{r.email_subject}</h3>
          <p className="meta">
            {r.email_sender} · {r.email_date}
          </p>
          <p className="snippet">{clean(r.chunk_text).slice(0, 280)}...</p>
        </div>
      ))}
    </div>
  );
}