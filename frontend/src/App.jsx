import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Editor from "@monaco-editor/react";
import {
  Bug,
  LayoutDashboard,
  Code2,
  ChartNoAxesCombined,
  Trophy,
  UserRound,
  LogOut,
  Play,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Flame,
  ShieldCheck,
  Lightbulb,
  Terminal,
  RefreshCw,
  Plus,
  LockKeyhole,
  Menu,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import api from "./api.js";
const iconSize = 16;
function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bughunt_user"));
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);
  useEffect(() => {
    if (localStorage.getItem("bughunt_token"))
      api
        .get("/auth/me")
        .then((r) => setUser(r.data.user))
        .catch(() => {
          localStorage.removeItem("bughunt_token");
          localStorage.removeItem("bughunt_user");
          setUser(null);
        })
        .finally(() => setAuthLoading(false));
    else setAuthLoading(false);
  }, []);
  const logout = () => {
    localStorage.removeItem("bughunt_token");
    localStorage.removeItem("bughunt_user");
    setUser(null);
  };
  const onLogin = (data) => {
    localStorage.setItem("bughunt_token", data.token);
    localStorage.setItem("bughunt_user", JSON.stringify(data.user));
    setUser(data.user);
  };
  if (authLoading)
    return (
      <div className="authwrap">
        <div className="muted">Loading BugHunt…</div>
      </div>
    );
  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage onLogin={onLogin} />
          )
        }
      />
      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage onLogin={onLogin} register />
          )
        }
      />
      <Route
        path="*"
        element={
          user ? (
            <Shell user={user} logout={logout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}
function AuthPage({ onLogin, register = false }) {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await api.post(
        `/auth/${register ? "register" : "login"}`,
        form,
      );
      onLogin(r.data);
      nav("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not connect to BugHunt API. Start the backend and try again.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="authwrap">
      <form className="authcard" onSubmit={submit}>
        <div className="brand" style={{ marginLeft: 0 }}>
          <span className="brandmark">
            <Bug size={20} />
          </span>
          BugHunt<span className="pill">BETA</span>
        </div>
        <div className="eyebrow">DEBUG SMARTER</div>
        <h1 className="h1" style={{ fontSize: 27 }}>
          {register ? "Create your account" : "Welcome back"}
        </h1>
        <p className="muted small">
          {register
            ? "Build your debugging instincts, one bug at a time."
            : "Your next debugging win starts here."}
        </p>
        {error && (
          <div className="notice" style={{ margin: "16px 0" }}>
            {error}
          </div>
        )}
        {register && (
          <Field label="Full name">
            <input
              className="input"
              name="name"
              value={form.name}
              onChange={change}
              placeholder="Your name"
              required
              maxLength={80}
            />
          </Field>
        )}
        <Field label="Email">
          <input
            className="input"
            type="email"
            name="email"
            value={form.email}
            onChange={change}
            placeholder="you@example.com"
            required
          />
        </Field>
        <Field label="Password">
          <input
            className="input"
            type="password"
            name="password"
            value={form.password}
            onChange={change}
            placeholder="At least 8 characters"
            minLength={8}
            required
          />
        </Field>
        <button
          className="btn primary"
          disabled={busy}
          style={{ width: "100%", marginTop: 5 }}
        >
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}{" "}
          <ArrowRight size={15} />
        </button>
        <p
          className="muted small"
          style={{ textAlign: "center", marginTop: 20 }}
        >
          {register ? "Already have an account? " : "New to BugHunt? "}
          <a
            style={{ color: "#c4b5fd" }}
            href={register ? "/login" : "/register"}
          >
            {register ? "Sign in" : "Create an account"}
          </a>
        </p>
        <p className="footer">
          By continuing, you agree to use the platform responsibly.
        </p>
      </form>
    </div>
  );
}
function Field({ label, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}
const navItems = [
  ["/dashboard", "Overview", LayoutDashboard],
  ["/challenges", "Challenges", Code2],
  ["/analytics", "Analytics", ChartNoAxesCombined],
  ["/leaderboard", "Leaderboard", Trophy],
  ["/profile", "My Profile", UserRound],
];
function Shell({ user, logout }) {
  const location = useLocation();
  const title =
    navItems.find((n) => n[0] === location.pathname)?.[1] ||
    (location.pathname === "/challenge" ? "Challenge" : "Admin");
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brandmark">
            <Bug size={20} />
          </span>
          BugHunt
        </div>
        <div className="navlabel">WORKSPACE</div>
        <nav>
          {navItems.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                "navlink" + (isActive ? " active" : "")
              }
            >
              <Icon size={iconSize} />
              {label}
            </NavLink>
          ))}
          {user.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                "navlink" + (isActive ? " active" : "")
              }
            >
              <ShieldCheck size={iconSize} />
              Admin tools
            </NavLink>
          )}
        </nav>
        <div className="sidebarbottom">
          <div className="row" style={{ marginBottom: 9 }}>
            <span className="brandmark" style={{ width: 29, height: 29 }}>
              <Code2 size={15} />
            </span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800 }}>
                Daily practice
              </div>
              <div className="muted" style={{ fontSize: 10 }}>
                Small wins add up.
              </div>
            </div>
          </div>
          <div style={{ height: 4, borderRadius: 8, background: "#2b3042" }}>
            <div
              style={{
                width: "38%",
                height: 4,
                borderRadius: 8,
                background: "#a78bfa",
              }}
            />
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">YOUR DEBUGGING WORKSPACE</div>
            <h1 className="h1">{title}</h1>
            <div className="muted small">
              Find the bug. Fix the logic. Level up.
            </div>
          </div>
          <div className="row">
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, fontWeight: 750 }}>{user.name}</div>
              <div className="muted" style={{ fontSize: 10 }}>
                {user.role === "admin" ? "Administrator" : "Student"}
              </div>
            </div>
            <button className="btn ghost" onClick={logout} title="Sign out">
              <LogOut size={15} />
            </button>
          </div>
        </header>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard user={user} />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/challenge" element={<Challenge />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile" element={<Profile user={user} />} />
          <Route
            path="/admin"
            element={
              user.role === "admin" ? <Admin /> : <Navigate to="/dashboard" />
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        <div className="footer">
          BugHunt · Debugging Intelligence Platform · Learn by fixing real
          mistakes
        </div>
      </main>
    </div>
  );
}
function Dashboard({ user }) {
  const [data, setData] = useState(null),
    [questions, setQuestions] = useState([]),
    [error, setError] = useState("");
  const nav = useNavigate();
  useEffect(() => {
    Promise.all([api.get("/analytics"), api.get("/questions")])
      .then(([a, q]) => {
        setData(a.data);
        setQuestions(q.data.questions.slice(0, 4));
      })
      .catch((e) =>
        setError(
          e.response?.data?.message ||
            "Could not load dashboard. Check backend and database.",
        ),
      );
  }, []);
  const stats = data?.stats || {};
  return (
    <>
      <div className="row space" style={{ marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 17, margin: "0 0 5px" }}>
            Hey {user.name.split(" ")[0]}, ready to debug?
          </h2>
          <div className="muted small">
            A little practice today makes you a better developer tomorrow.
          </div>
        </div>
        <button className="btn primary" onClick={() => nav("/challenge")}>
          <Play size={14} /> Start challenge
        </button>
      </div>
      {error && (
        <div className="notice" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}
      <div className="grid stats">
        {[
          [
            Activity,
            "Challenges completed",
            stats.completed ?? "—",
            "Keep your streak going",
          ],
          [
            CheckCircle2,
            "Accuracy",
            stats.accuracy == null ? "—" : `${stats.accuracy}%`,
            "Correct submissions",
          ],
          [
            Flame,
            "Average score",
            stats.averageScore == null ? "—" : `${stats.averageScore}%`,
            "Across your attempts",
          ],
          [
            Code2,
            "Challenge library",
            stats.totalChallenges ?? "—",
            "Available to explore",
          ],
        ].map(([Icon, label, value, foot]) => (
          <div className="panel" key={label}>
            <div className="row space">
              <span className="statlabel">{label}</span>
              <Icon size={17} color="#a78bfa" />
            </div>
            <div className="statvalue">{value}</div>
            <div className="statfoot">{foot}</div>
          </div>
        ))}
      </div>
      <div className="grid challenge-grid">
        <div className="panel">
          <div className="row space">
            <div>
              <div className="eyebrow">PICK UP A SKILL</div>
              <h2 style={{ fontSize: 17, margin: "7px 0" }}>
                Your next debugging mission
              </h2>
            </div>
            <Terminal size={21} color="#a78bfa" />
          </div>
          <p className="muted small" style={{ lineHeight: 1.7 }}>
            Investigate buggy code, understand the failure, and submit a fix.
            Test cases tell you how your solution behaves.
          </p>
          <div className="row" style={{ marginTop: 20 }}>
            <span className="pill">4 languages</span>
            <span className="pill">3 difficulty levels</span>
          </div>
          <button
            className="btn primary"
            style={{ marginTop: 20 }}
            onClick={() => nav("/challenge")}
          >
            Start a random challenge <ArrowRight size={14} />
          </button>
        </div>
        <div className="panel">
          <div className="row space">
            <h2 style={{ fontSize: 17, margin: 0 }}>Weak areas</h2>
            <Lightbulb size={18} color="#fbbf24" />
          </div>
          {(data?.byBugType || []).slice(0, 4).map((t) => (
            <div key={t.name} style={{ marginTop: 18 }}>
              <div className="row space">
                <span style={{ fontSize: 12 }}>{t.name}</span>
                <span className="muted small">{t.accuracy}% accuracy</span>
              </div>
              <div
                style={{
                  height: 6,
                  background: "#252c40",
                  borderRadius: 9,
                  marginTop: 8,
                }}
              >
                <div
                  style={{
                    height: 6,
                    width: `${t.accuracy}%`,
                    background: t.accuracy < 60 ? "#fb923c" : "#8b5cf6",
                    borderRadius: 9,
                  }}
                />
              </div>
            </div>
          ))}
          {!data?.byBugType?.length && (
            <div className="empty">
              Your performance insights will appear after your first submission.
            </div>
          )}
        </div>
      </div>
      <div className="sectionhead">
        <h2>Explore challenges</h2>
        <button className="btn ghost" onClick={() => nav("/challenges")}>
          View all <ArrowRight size={14} />
        </button>
      </div>
      <div className="grid challenge-grid">
        {questions.map((q) => (
          <div className="panel challenge-card" key={q._id}>
            <div className="pills">
              <span
                className={
                  "pill " +
                  (q.difficulty === "Easy"
                    ? "green"
                    : q.difficulty === "Hard"
                      ? "orange"
                      : "")
                }
              >
                {q.difficulty}
              </span>
              <span className="pill">{q.language}</span>
              <span className="pill">{q.bugType}</span>
            </div>
            <h3 style={{ margin: 0, fontSize: 15 }}>{q.title}</h3>
            <p className="muted small" style={{ lineHeight: 1.6, margin: 0 }}>
              {q.description}
            </p>
            <button
              className="btn ghost"
              style={{ alignSelf: "flex-start", marginTop: "auto" }}
              onClick={() => nav("/challenge")}
            >
              Try challenge <ArrowRight size={13} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
function Challenges() {
  const [questions, setQuestions] = useState([]),
    [filters, setFilters] = useState({
      language: "",
      difficulty: "",
      bugType: "",
    }),
    [error, setError] = useState("");
  const nav = useNavigate();
  const load = useCallback(
    () =>
      api
        .get("/questions", {
          params: Object.fromEntries(
            Object.entries(filters).filter(([k, v]) => v),
          ),
        })
        .then((r) => {
          setQuestions(r.data.questions);
          setError("");
        })
        .catch((e) =>
          setError(e.response?.data?.message || "Could not load challenges."),
        ),
    [filters],
  );
  useEffect(() => {
    load();
  }, [load]);
  return (
    <>
      <div className="panel" style={{ marginBottom: 18 }}>
        <div className="row space">
          <div>
            <h2 style={{ margin: "0 0 5px", fontSize: 16 }}>
              Challenge library
            </h2>
            <p className="muted small" style={{ margin: 0 }}>
              Choose a topic or jump into a random challenge.
            </p>
          </div>
          <button className="btn primary" onClick={() => nav("/challenge")}>
            <Play size={14} /> Start challenge
          </button>
        </div>
        <div
          className="grid"
          style={{
            gridTemplateColumns: "repeat(3,minmax(0,1fr))",
            marginTop: 18,
          }}
        >
          <select
            className="input"
            value={filters.language}
            onChange={(e) =>
              setFilters({ ...filters, language: e.target.value })
            }
          >
            <option value="">All languages</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>
          <select
            className="input"
            value={filters.difficulty}
            onChange={(e) =>
              setFilters({ ...filters, difficulty: e.target.value })
            }
          >
            <option value="">All difficulty</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
          <select
            className="input"
            value={filters.bugType}
            onChange={(e) =>
              setFilters({ ...filters, bugType: e.target.value })
            }
          >
            <option value="">All bug types</option>
            {[
              "Syntax",
              "Logical",
              "Runtime",
              "API",
              "Data Handling",
              "Edge Case",
              "Async",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      </div>
      {error && <div className="notice">{error}</div>}
      <div className="grid challenge-grid">
        {questions.map((q) => (
          <div className="panel challenge-card" key={q._id}>
            <div className="pills">
              <span
                className={
                  "pill " +
                  (q.difficulty === "Easy"
                    ? "green"
                    : q.difficulty === "Hard"
                      ? "orange"
                      : "")
                }
              >
                {q.difficulty}
              </span>
              <span className="pill">{q.language}</span>
              <span className="pill">{q.bugType}</span>
            </div>
            <h3 style={{ margin: 0, fontSize: 16 }}>{q.title}</h3>
            <p className="muted small" style={{ lineHeight: 1.65, margin: 0 }}>
              {q.description}
            </p>
            <div className="row space" style={{ marginTop: "auto" }}>
              <span className="muted small">
                {q.testCases?.length || 0} test cases
              </span>
              <button className="btn ghost" onClick={() => nav("/challenge")}>
                Open <ArrowRight size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
      {!questions.length && !error && (
        <div className="panel empty">No challenges match these filters.</div>
      )}
    </>
  );
}
function Challenge() {
  const [attempt, setAttempt] = useState(null),
    [question, setQuestion] = useState(null),
    [code, setCode] = useState(""),
    [result, setResult] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [hint, setHint] = useState(0),
    [showExpected, setShowExpected] = useState(false);
  const nav = useNavigate();
  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    setResult(null);
    setHint(0);
    setShowExpected(false);
    try {
      let r;
      try {
        r = await api.get("/attempts/current");
      } catch {
        r = await api.post("/attempts/start");
      }
      setAttempt(r.data.attempt);
      setQuestion(r.data.question);
      setCode(r.data.question.buggyCode || "");
    } catch (e) {
      setError(e.response?.data?.message || "Could not start challenge.");
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (!attempt?._id) return;
    const onVisibility = () => {
      if (document.hidden)
        api.post(`/attempts/${attempt._id}/suspicious-event`).catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [attempt?._id]);
  const submit = async () => {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const r = await api.post("/submissions", {
        attemptId: attempt._id,
        code,
      });
      setResult(r.data);
    } catch (e) {
      setError(e.response?.data?.message || "Submission failed.");
    } finally {
      setBusy(false);
    }
  };
  if (busy && !question)
    return <div className="panel empty">Loading challenge…</div>;
  if (error && !question)
    return (
      <div className="panel">
        <div className="notice">{error}</div>
        <button
          className="btn primary"
          style={{ marginTop: 15 }}
          onClick={load}
        >
          <RefreshCw size={14} /> Try again
        </button>
        <button
          className="btn ghost"
          style={{ marginLeft: 8 }}
          onClick={() => nav("/challenges")}
        >
          Browse challenges
        </button>
      </div>
    );
  if (!question) return null;
  return (
    <>
      <div className="row space" style={{ marginBottom: 16 }}>
        <div>
          <div className="pills">
            <span
              className={
                "pill " +
                (question.difficulty === "Easy"
                  ? "green"
                  : question.difficulty === "Hard"
                    ? "orange"
                    : "")
              }
            >
              {question.difficulty}
            </span>
            <span className="pill">{question.language}</span>
            <span className="pill">{question.bugType} bug</span>
          </div>
          <h2 style={{ fontSize: 23, margin: "12px 0 6px" }}>
            {question.title}
          </h2>
          <p className="muted small" style={{ margin: 0 }}>
            {question.description}
          </p>
        </div>
        <button className="btn ghost" onClick={load}>
          <RefreshCw size={14} /> New challenge
        </button>
      </div>
      <div
        className="grid"
        style={{
          gridTemplateColumns: "minmax(0,1fr) minmax(0,1.1fr)",
          alignItems: "start",
        }}
      >
        <div className="panel">
          <div className="row space">
            <h3 style={{ fontSize: 14, margin: 0 }}>Problem details</h3>
            <Terminal size={17} color="#a78bfa" />
          </div>
          {question.errorMessage && (
            <div className="notice" style={{ marginTop: 15 }}>
              <strong>Error / observed output</strong>
              <div style={{ marginTop: 5 }}>{question.errorMessage}</div>
            </div>
          )}
          <h4 style={{ fontSize: 12, marginTop: 20 }}>Expected behavior</h4>
          <p className="muted small" style={{ lineHeight: 1.7 }}>
            {question.expectedBehavior}
          </p>
          <h4 style={{ fontSize: 12 }}>Test cases</h4>
          {question.testCases?.map((tc, i) => (
            <div className="hint" key={i} style={{ marginTop: 8 }}>
              <div className="row space">
                <strong>Test {i + 1}</strong>
                <span className="muted">Expected</span>
              </div>
              <div className="row space" style={{ marginTop: 7 }}>
                <code>{tc.input || "(no input)"}</code>
                <code>{tc.expectedOutput}</code>
              </div>
            </div>
          ))}
          {question.hints?.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <button
                className="btn ghost"
                onClick={() =>
                  setHint(Math.min(hint + 1, question.hints.length))
                }
              >
                <Lightbulb size={14} /> Reveal hint ({hint}/
                {question.hints.length})
              </button>
              {hint > 0 && (
                <div className="hint" style={{ marginTop: 9 }}>
                  {question.hints.slice(0, hint).map((h, i) => (
                    <p key={i} style={{ margin: "4px 0" }}>
                      {i + 1}. {h}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="panel">
          <div className="row space" style={{ marginBottom: 12 }}>
            <h3 style={{ fontSize: 14, margin: 0 }}>Fix the code</h3>
            <span className="muted small">{question.language}</span>
          </div>
          <div className="editorwrap">
            <Editor
              height="390px"
              language={question.language === "cpp" ? "cpp" : question.language}
              theme={appTheme==='light'?'light':'vs-dark'}
              value={code}
              onChange={(v) => setCode(v || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                wordWrap: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12 },
                lineNumbers: "on",
              }}
            />
          </div>
          <div className="row space" style={{ marginTop: 14 }}>
            <span className="muted small">
              <LockKeyhole
                size={12}
                style={{ display: "inline", verticalAlign: "middle" }}
              />{" "}
              Evaluated in sandbox
            </span>
            <button
              className="btn primary"
              disabled={busy || !code.trim()}
              onClick={submit}
            >
              {busy ? "Evaluating…" : "Submit fix"} <ArrowRight size={14} />
            </button>
          </div>
          {error && (
            <div className="notice" style={{ marginTop: 14 }}>
              {error}
            </div>
          )}
          {result && (
            <div
              className={
                "notice " + (result.status === "Correct" ? "success" : "")
              }
              style={{ marginTop: 15 }}
            >
              <div className="row space">
                <strong>{result.status}</strong>
                <strong>
                  {result.passed}/{result.total} tests · {result.score}/100
                </strong>
              </div>
              <div style={{ marginTop: 7 }}>{result.explanation}</div>
              {result.results?.map((r, i) => (
                <div key={i} className="hint" style={{ marginTop: 8 }}>
                  <div className="row space">
                    <span>Test {i + 1}</span>
                    <span style={{ color: r.passed ? "#6ee7b7" : "#fdba74" }}>
                      {r.passed ? "PASS" : r.status}
                    </span>
                  </div>
                  {!r.passed && (
                    <div
                      className="muted"
                      style={{ marginTop: 6, fontSize: 11 }}
                    >
                      Expected: {r.expected}
                      <br />
                      Actual:{" "}
                      {r.actual || r.stderr || r.compileOutput || "No output"}
                    </div>
                  )}
                </div>
              ))}
              {result.status === "Correct" && (
                <button
                  className="btn primary"
                  style={{ marginTop: 12 }}
                  onClick={load}
                >
                  Next challenge <ArrowRight size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="footer">
        Note: focus-change warnings are only a deterrent; they cannot prevent
        use of another device.
      </div>
    </>
  );
}
function Analytics() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/analytics")
      .then((r) => setData(r.data))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load analytics."),
      );
  }, []);
  if (error) return <div className="notice">{error}</div>;
  if (!data)
    return <div className="panel empty">Loading performance data…</div>;
  const d = data.byBugType || [];
  return (
    <>
      <div className="grid stats">
        {[
          ["Attempts", data.stats.attempts],
          ["Accuracy", `${data.stats.accuracy}%`],
          ["Average score", `${data.stats.averageScore}%`],
          ["Completed", data.stats.completed],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            <div className="statlabel">{k}</div>
            <div className="statvalue">{v}</div>
          </div>
        ))}
      </div>
      <div className="grid challenge-grid">
        <div className="panel">
          <h2 style={{ fontSize: 16, marginTop: 0 }}>Accuracy by bug type</h2>
          <div className="chartbox">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={d}
                margin={{ top: 15, right: 5, left: -20, bottom: 5 }}
              >
                <CartesianGrid stroke="#252c40" strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#111827",
                    border: "1px solid #30384d",
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="accuracy" fill="#8b5cf6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <h2 style={{ fontSize: 16, marginTop: 0 }}>Category breakdown</h2>
          {d.map((t) => (
            <div
              key={t.name}
              style={{ padding: "12px 0", borderBottom: "1px solid #252c40" }}
            >
              <div className="row space">
                <strong style={{ fontSize: 12 }}>{t.name}</strong>
                <span className="muted small">
                  {t.accuracy}% · {t.attempts} attempts
                </span>
              </div>
              <div
                style={{
                  height: 5,
                  background: "#252c40",
                  borderRadius: 8,
                  marginTop: 8,
                }}
              >
                <div
                  style={{
                    height: 5,
                    width: `${t.accuracy}%`,
                    background: t.accuracy < 60 ? "#fb923c" : "#8b5cf6",
                    borderRadius: 8,
                  }}
                />
              </div>
            </div>
          ))}
          {!d.length && (
            <div className="empty">
              Submit your first challenge to see insights.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
function Leaderboard() {
  const [rows, setRows] = useState([]),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/leaderboard")
      .then((r) => setRows(r.data.leaderboard))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load leaderboard."),
      );
  }, []);
  return (
    <div className="panel">
      <div className="row space">
        <div>
          <h2 style={{ fontSize: 17, margin: "0 0 5px" }}>Top debuggers</h2>
          <p className="muted small" style={{ margin: 0 }}>
            Ranked by solved challenges, then total score.
          </p>
        </div>
        <Trophy color="#fbbf24" />
      </div>
      {error && (
        <div className="notice" style={{ marginTop: 15 }}>
          {error}
        </div>
      )}
      <div className="tablewrap">
        <table className="table" style={{ marginTop: 18 }}>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Developer</th>
              <th>Challenges solved</th>
              <th>Submissions</th>
              <th>Total score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r._id}>
                <td>{i === 0 ? "🏆" : `#${i + 1}`}</td>
                <td style={{ fontWeight: 750 }}>{r.name}</td>
                <td>{r.solved}</td>
                <td>{r.attempts}</td>
                <td>{r.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && !error && (
        <div className="empty">
          No rankings yet. Be the first to solve a challenge.
        </div>
      )}
    </div>
  );
}
function Profile({ user }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    api
      .get("/analytics")
      .then((r) => setData(r.data))
      .catch(() => {});
  }, []);
  return (
    <div className="grid challenge-grid">
      <div className="panel">
        <div
          className="brandmark"
          style={{ width: 54, height: 54, borderRadius: 17, marginBottom: 20 }}
        >
          <UserRound size={25} />
        </div>
        <h2 style={{ fontSize: 21, margin: "0 0 6px" }}>{user.name}</h2>
        <p className="muted small">{user.email}</p>
        <span className="pill">{user.role}</span>
        <div className="hint" style={{ marginTop: 22 }}>
          Member since{" "}
          {user.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "your first session"}
        </div>
      </div>
      <div className="panel">
        <h3 style={{ marginTop: 0, fontSize: 16 }}>Your progress</h3>
        {[
          ["Total attempts", data?.stats.attempts ?? "—"],
          ["Accuracy", data ? `${data.stats.accuracy}%` : "—"],
          ["Average score", data ? `${data.stats.averageScore}%` : "—"],
          ["Completed challenges", data?.stats.completed ?? "—"],
        ].map(([k, v]) => (
          <div
            className="row space"
            key={k}
            style={{ padding: "14px 0", borderBottom: "1px solid #252c40" }}
          >
            <span className="muted small">{k}</span>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
function Admin() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    language: "javascript",
    difficulty: "Easy",
    bugType: "Logical",
    buggyCode: "",
    errorMessage: "",
    expectedBehavior: "",
    testCases: '[{"input":"","expectedOutput":""}]',
    explanation: "",
    solution: "",
    hints: "[]",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const body = {
        ...form,
        testCases: JSON.parse(form.testCases),
        hints: JSON.parse(form.hints),
      };
      await api.post("/questions", body);
      setMessage("Challenge created successfully.");
      setForm({
        ...form,
        title: "",
        description: "",
        buggyCode: "",
        solution: "",
        explanation: "",
      });
    } catch (e) {
      setError(
        e.response?.data?.message ||
          "Check that test cases and hints contain valid JSON.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="panel">
      <div className="row">
        <ShieldCheck color="#a78bfa" />
        <div>
          <h2 style={{ fontSize: 17, margin: "0 0 4px" }}>
            Question bank management
          </h2>
          <p className="muted small" style={{ margin: 0 }}>
            Create curated challenges for students.
          </p>
        </div>
      </div>
      {message && (
        <div className="notice success" style={{ marginTop: 15 }}>
          {message}
        </div>
      )}
      {error && (
        <div className="notice" style={{ marginTop: 15 }}>
          {error}
        </div>
      )}
      <form onSubmit={submit} style={{ marginTop: 22 }}>
        <Field label="Challenge title">
          <input
            className="input"
            name="title"
            value={form.title}
            onChange={change}
            required
          />
        </Field>
        <Field label="Description">
          <textarea
            className="input"
            name="description"
            value={form.description}
            onChange={change}
            required
            rows={3}
          />
        </Field>
        <div
          className="grid"
          style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}
        >
          <Field label="Language">
            <select
              className="input"
              name="language"
              value={form.language}
              onChange={change}
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </Field>
          <Field label="Difficulty">
            <select
              className="input"
              name="difficulty"
              value={form.difficulty}
              onChange={change}
            >
              {["Easy", "Medium", "Hard"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label="Bug type">
            <select
              className="input"
              name="bugType"
              value={form.bugType}
              onChange={change}
            >
              {[
                "Syntax",
                "Logical",
                "Runtime",
                "API",
                "Data Handling",
                "Edge Case",
                "Async",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Buggy code">
          <textarea
            className="input"
            name="buggyCode"
            value={form.buggyCode}
            onChange={change}
            rows={7}
            required
            style={{ fontFamily: "monospace" }}
          />
        </Field>
        <Field label="Error message (optional)">
          <input
            className="input"
            name="errorMessage"
            value={form.errorMessage}
            onChange={change}
          />
        </Field>
        <Field label="Expected behavior">
          <textarea
            className="input"
            name="expectedBehavior"
            value={form.expectedBehavior}
            onChange={change}
            rows={2}
            required
          />
        </Field>
        <Field label="Test cases (JSON array)">
          <textarea
            className="input"
            name="testCases"
            value={form.testCases}
            onChange={change}
            rows={4}
            required
            style={{ fontFamily: "monospace" }}
          />
        </Field>
        <Field label="Explanation shown after submission">
          <textarea
            className="input"
            name="explanation"
            value={form.explanation}
            onChange={change}
            rows={2}
          />
        </Field>
        <Field label="Correct solution (kept private)">
          <textarea
            className="input"
            name="solution"
            value={form.solution}
            onChange={change}
            rows={5}
            required
            style={{ fontFamily: "monospace" }}
          />
        </Field>
        <Field label="Hints (JSON array)">
          <textarea
            className="input"
            name="hints"
            value={form.hints}
            onChange={change}
            rows={2}
          />
        </Field>
        <button className="btn primary" disabled={busy}>
          {busy ? "Saving…" : "Save challenge"} <Plus size={14} />
        </button>
      </form>
      <div className="footer">
        AI question generation is not enabled in this starter. The core app runs
        independently of an LLM.
      </div>
    </div>
  );
}
export default App;
