import React, { useState, useEffect } from "react";
import axios from "axios";
import CourseForm from "./components/CourseForm";
import ResultCard from "./components/ResultCard";
import SemesterCard from "./components/SemesterCard";
import History from "./components/History";
import "./styles/App.css";

const API_URL = "http://localhost:5000/api/calculator";

const App = () => {
  const [activeTab, setActiveTab] = useState("gpa");
  const [studentName, setStudentName] = useState("");
  const [semesters, setSemesters] = useState([{ id: 1, name: "Semester 1", courses: [{ id: 1, name: "", credits: "", grade: "" }] }]);
  const [currentCourses, setCurrentCourses] = useState([{ id: 1, name: "", credits: "", grade: "" }]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [gradePoints, setGradePoints] = useState({});
  const [darkMode, setDarkMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => { fetchGradePoints(); loadHistory(); }, []);
  useEffect(() => { document.body.className = darkMode ? "dark" : "light"; }, [darkMode]);

  const fetchGradePoints = async () => {
    try { const res = await axios.get(API_URL + "/grades"); setGradePoints(res.data.data); }
    catch (err) { console.error(err); }
  };

  const loadHistory = () => {
    const saved = localStorage.getItem("cgpa_history");
    if (saved) setHistory(JSON.parse(saved));
  };

  const saveToHistory = (data, type) => {
    const newEntry = { id: Date.now(), type, ...data, savedAt: new Date().toLocaleString() };
    const updated = [newEntry, ...history].slice(0, 20);
    setHistory(updated);
    localStorage.setItem("cgpa_history", JSON.stringify(updated));
  };

  const calculateGPA = async () => {
    setError(""); setLoading(true);
    try {
      const valid = currentCourses.filter((c) => c.name && c.credits && c.grade);
      if (valid.length === 0) { setError("Please fill in at least one complete course"); setLoading(false); return; }
      const res = await axios.post(API_URL + "/gpa", { courses: valid, semesterName: "Current Semester" });
      setResult({ ...res.data.data, type: "gpa" });
      saveToHistory({ gpa: res.data.data.gpa, courses: valid, label: "GPA Calculation" }, "gpa");
    } catch (err) { setError(err.response?.data?.message || "Calculation failed"); }
    setLoading(false);
  };

  const calculateCGPA = async () => {
    setError(""); setLoading(true);
    try {
      const valid = semesters.map((s) => ({ ...s, courses: s.courses.filter((c) => c.name && c.credits && c.grade) })).filter((s) => s.courses.length > 0);
      if (valid.length === 0) { setError("Please fill in at least one complete semester"); setLoading(false); return; }
      const res = await axios.post(API_URL + "/cgpa", { semesters: valid });
      setResult({ ...res.data.data, type: "cgpa" });
      saveToHistory({ cgpa: res.data.data.cgpa, semesters: valid, label: "CGPA Calculation" }, "cgpa");
    } catch (err) { setError(err.response?.data?.message || "Calculation failed"); }
    setLoading(false);
  };

  const saveSession = async () => {
    try {
      const valid = semesters.map((s) => ({ ...s, courses: s.courses.filter((c) => c.name && c.credits && c.grade) }));
      const res = await axios.post(API_URL + "/session/save", { semesters: valid, studentName });
      alert("Session saved! ID: " + res.data.sessionId);
    } catch (err) { setError("Failed to save session"); }
  };

  const addSemester = () => {
    const newId = Math.max(...semesters.map((s) => s.id)) + 1;
    setSemesters([...semesters, { id: newId, name: "Semester " + newId, courses: [{ id: 1, name: "", credits: "", grade: "" }] }]);
  };

  const removeSemester = (id) => {
    if (semesters.length === 1) return;
    setSemesters(semesters.filter((s) => s.id !== id));
  };

  const updateSemester = (id, updated) => {
    setSemesters(semesters.map((s) => (s.id === id ? updated : s)));
  };

  const resetAll = () => {
    setResult(null); setError("");
    setCurrentCourses([{ id: 1, name: "", credits: "", grade: "" }]);
    setSemesters([{ id: 1, name: "Semester 1", courses: [{ id: 1, name: "", credits: "", grade: "" }] }]);
    setStudentName("");
  };

  const getGPAColor = (g) => {
    if (g >= 3.5) return "#10b981";
    if (g >= 3.0) return "#3b82f6";
    if (g >= 2.5) return "#f59e0b";
    if (g >= 2.0) return "#f97316";
    return "#ef4444";
  };

  const gradeRows = [
    {grade:"A+",points:4.0,pct:"97-100%",cls:"Exceptional"},
    {grade:"A",points:4.0,pct:"93-96%",cls:"Excellent"},
    {grade:"A-",points:3.7,pct:"90-92%",cls:"Excellent"},
    {grade:"B+",points:3.3,pct:"87-89%",cls:"Very Good"},
    {grade:"B",points:3.0,pct:"83-86%",cls:"Good"},
    {grade:"B-",points:2.7,pct:"80-82%",cls:"Good"},
    {grade:"C+",points:2.3,pct:"77-79%",cls:"Average"},
    {grade:"C",points:2.0,pct:"73-76%",cls:"Average"},
    {grade:"C-",points:1.7,pct:"70-72%",cls:"Below Average"},
    {grade:"D+",points:1.3,pct:"67-69%",cls:"Poor"},
    {grade:"D",points:1.0,pct:"60-66%",cls:"Poor"},
    {grade:"F",points:0.0,pct:"Below 60%",cls:"Failing"}
  ];

  const honorRows = [
    {label:"Summa Cum Laude",range:"3.70-4.00",icon:"🥇",color:"#f59e0b"},
    {label:"Magna Cum Laude",range:"3.50-3.69",icon:"🥈",color:"#6b7280"},
    {label:"Cum Laude",range:"3.00-3.49",icon:"🥉",color:"#92400e"},
    {label:"Good Standing",range:"2.50-2.99",icon:"✅",color:"#10b981"},
    {label:"Satisfactory",range:"2.00-2.49",icon:"📚",color:"#3b82f6"},
    {label:"Academic Probation",range:"Below 2.00",icon:"⚠️",color:"#ef4444"}
  ];

  return (
    <div className={"app " + (darkMode ? "dark-mode" : "")}>
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon"><i className="fas fa-graduation-cap"></i></div>
            <div><h1>CGPA Calculator</h1><p>Academic Grade Point Average Calculator</p></div>
          </div>
          <div className="header-actions">
            <button className="btn-icon" onClick={() => setShowHistory(!showHistory)}><i className="fas fa-history"></i></button>
            <button className="btn-icon" onClick={() => setDarkMode(!darkMode)}><i className={"fas fa-" + (darkMode ? "sun" : "moon")}></i></button>
          </div>
        </div>
      </header>
      <main className="main">
        <div className="student-info-card">
          <div className="info-icon"><i className="fas fa-user-graduate"></i></div>
          <input type="text" placeholder="Enter your name (optional)" value={studentName} onChange={(e) => setStudentName(e.target.value)} className="student-input" />
        </div>
        <div className="tab-navigation">
          <button className={"tab-btn " + (activeTab==="gpa"?"active":"")} onClick={() => { setActiveTab("gpa"); setResult(null); setError(""); }}>
            <i className="fas fa-calculator"></i><span>GPA Calculator</span><small>Single Semester</small>
          </button>
          <button className={"tab-btn " + (activeTab==="cgpa"?"active":"")} onClick={() => { setActiveTab("cgpa"); setResult(null); setError(""); }}>
            <i className="fas fa-chart-line"></i><span>CGPA Calculator</span><small>Multiple Semesters</small>
          </button>
          <button className={"tab-btn " + (activeTab==="grades"?"active":"")} onClick={() => setActiveTab("grades")}>
            <i className="fas fa-table"></i><span>Grade Scale</span><small>Reference Table</small>
          </button>
        </div>
        {activeTab==="gpa" && (
          <div className="tab-content">
            <div className="section-header"><h2><i className="fas fa-book"></i> Course Details</h2><p>Enter your courses, credit hours, and grades</p></div>
            <CourseForm courses={currentCourses} setCourses={setCurrentCourses} gradePoints={gradePoints} />
            {error && <div className="error-message"><i className="fas fa-exclamation-circle"></i> {error}</div>}
            <div className="action-buttons">
              <button className="btn-primary" onClick={calculateGPA} disabled={loading}>{loading ? "Calculating..." : "Calculate GPA"}</button>
              <button className="btn-secondary" onClick={resetAll}>Reset</button>
            </div>
            {result && result.type==="gpa" && <ResultCard result={result} getGPAColor={getGPAColor} />}
          </div>
        )}
        {activeTab==="cgpa" && (
          <div className="tab-content">
            <div className="section-header"><h2><i className="fas fa-layer-group"></i> All Semesters</h2><p>Add all your semesters to calculate cumulative GPA</p></div>
            {semesters.map((s,i) => <SemesterCard key={s.id} semester={s} index={i} onUpdate={updateSemester} onRemove={removeSemester} canRemove={semesters.length>1} gradePoints={gradePoints} />)}
            <button className="btn-add-semester" onClick={addSemester}><i className="fas fa-plus-circle"></i> Add Semester</button>
            {error && <div className="error-message"><i className="fas fa-exclamation-circle"></i> {error}</div>}
            <div className="action-buttons">
              <button className="btn-primary" onClick={calculateCGPA} disabled={loading}>{loading ? "Calculating..." : "Calculate CGPA"}</button>
              <button className="btn-save" onClick={saveSession}>Save Session</button>
              <button className="btn-secondary" onClick={resetAll}>Reset</button>
            </div>
            {result && result.type==="cgpa" && <ResultCard result={result} getGPAColor={getGPAColor} />}
          </div>
        )}
        {activeTab==="grades" && (
          <div className="tab-content">
            <div className="section-header"><h2><i className="fas fa-table"></i> Grade Point Scale</h2><p>Standard 4.0 GPA scale reference</p></div>
            <div className="grade-table-container">
              <table className="grade-table">
                <thead><tr><th>Grade</th><th>Points</th><th>Percentage</th><th>Classification</th></tr></thead>
                <tbody>
                  {gradeRows.map((r) => (
                    <tr key={r.grade}>
                      <td><span className="grade-badge">{r.grade}</span></td>
                      <td><strong>{r.points.toFixed(1)}</strong></td>
                      <td>{r.pct}</td>
                      <td><span className={"classification-badge "+r.cls.toLowerCase().replace(" ","-")}>{r.cls}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="honors-section">
              <h3>Academic Honors</h3>
              <div className="honors-grid">
                {honorRows.map((h) => (
                  <div key={h.label} className="honor-card" style={{borderLeft:"4px solid "+h.color}}>
                    <span className="honor-icon">{h.icon}</span>
                    <div><strong>{h.label}</strong><p>GPA: {h.range}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {showHistory && <History history={history} setHistory={setHistory} onClose={() => setShowHistory(false)} />}
      </main>
      <footer className="footer"><p>CGPA Calculator &copy; {new Date().getFullYear()} | Built with React and Node.js</p></footer>
    </div>
  );
};

export default App;