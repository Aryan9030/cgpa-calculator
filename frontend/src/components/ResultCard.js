import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
const getGPV = (grade) => ({ "A+":4.0,"A":4.0,"A-":3.7,"B+":3.3,"B":3.0,"B-":2.7,"C+":2.3,"C":2.0,"C-":1.7,"D+":1.3,"D":1.0,"F":0.0 })[grade] || 0;
const ResultCard = ({ result, getGPAColor }) => {
  const mainValue = result.type === "gpa" ? result.gpa : result.cgpa;
  const percentage = ((mainValue / 4.0) * 100).toFixed(1);
  const color = getGPAColor(mainValue);
  const barData = result.type === "cgpa" && result.semesters ? result.semesters.map((sem) => ({ name: sem.name, GPA: sem.gpa })) : [];
  const getCS = (label) => { const s = { "Summa Cum Laude":{bg:"#fef3c7",color:"#92400e",border:"#f59e0b"}, "Magna Cum Laude":{bg:"#f3f4f6",color:"#374151",border:"#9ca3af"}, "Cum Laude":{bg:"#fef3c7",color:"#78350f",border:"#d97706"}, "Good Standing":{bg:"#d1fae5",color:"#065f46",border:"#10b981"}, "Satisfactory":{bg:"#dbeafe",color:"#1e40af",border:"#3b82f6"}, "Academic Probation":{bg:"#fee2e2",color:"#991b1b",border:"#ef4444"} }; return s[label] || {bg:"#f3f4f6",color:"#374151",border:"#9ca3af"}; };
  const cs = getCS(result.classification?.label);
  return (
    <div className="result-card">
      <div className="result-header"><h2><i className="fas fa-trophy"></i> Your Results</h2><button className="btn-print" onClick={() => window.print()}><i className="fas fa-print"></i> Print</button></div>
      <div className="result-main">
        <div className="gpa-display"><div className="gpa-circle" style={{borderColor:color}}><div className="gpa-value" style={{color}}>{mainValue.toFixed(2)}</div><div className="gpa-label">{result.type==="gpa"?"GPA":"CGPA"}</div><div className="gpa-max">out of 4.00</div></div></div>
        <div className="result-stats">
          <div className="stat-item"><div className="stat-icon" style={{background:color+"20"}}><i className="fas fa-percent" style={{color}}></i></div><div><p>Percentage</p><strong>{percentage}%</strong></div></div>
          <div className="stat-item"><div className="stat-icon" style={{background:"#3b82f620"}}><i className="fas fa-book" style={{color:"#3b82f6"}}></i></div><div><p>Total Credits</p><strong>{result.totalCredits}</strong></div></div>
          {result.type==="cgpa" && <div className="stat-item"><div className="stat-icon" style={{background:"#8b5cf620"}}><i className="fas fa-layer-group" style={{color:"#8b5cf6"}}></i></div><div><p>Semesters</p><strong>{result.semesters?.length||0}</strong></div></div>}
          <div className="stat-item"><div className="stat-icon" style={{background:"#f59e0b20"}}><i className="fas fa-star" style={{color:"#f59e0b"}}></i></div><div><p>Quality Points</p><strong>{result.type==="gpa"?(mainValue*result.totalCredits).toFixed(2):result.totalPoints?.toFixed(2)}</strong></div></div>
        </div>
      </div>
      {result.classification && <div className="classification-result" style={{background:cs.bg,color:cs.color,border:"2px solid "+cs.border}}><i className="fas fa-award"></i><div><strong>{result.classification.label}</strong><p>Academic Standing</p></div></div>}
      <div className="progress-section"><div className="progress-label"><span>GPA Progress</span><span style={{color}}>{mainValue.toFixed(2)} / 4.00</span></div><div className="progress-bar-bg"><div className="progress-bar-fill" style={{width:((mainValue/4.0)*100)+"%",background:color}}></div></div></div>
      {result.type==="gpa" && result.courses && <div className="courses-result"><h3><i className="fas fa-list"></i> Course Breakdown</h3><table className="result-table"><thead><tr><th>#</th><th>Course</th><th>Credits</th><th>Grade</th><th>Quality Points</th></tr></thead><tbody>{result.courses.map((course,index) => <tr key={index}><td>{index+1}</td><td>{course.name}</td><td>{course.credits}</td><td><span className="grade-tag">{course.grade}</span></td><td>{(parseFloat(course.credits)*getGPV(course.grade)).toFixed(2)}</td></tr>)}</tbody></table></div>}
      {result.type==="cgpa" && barData.length>0 && <div className="chart-section"><h3><i className="fas fa-chart-bar"></i> Semester Performance</h3><div className="semester-breakdown">{result.semesters?.map((sem,index) => <div key={index} className="sem-result-item"><div className="sem-result-header"><span className="sem-name">{sem.name}</span><span className="sem-gpa" style={{color:getGPAColor(sem.gpa)}}>{sem.gpa?.toFixed(2)}</span></div><div className="progress-bar-bg"><div className="progress-bar-fill" style={{width:((sem.gpa/4.0)*100)+"%",background:getGPAColor(sem.gpa)}}></div></div><div className="sem-credits">Credits: {sem.totalCredits} | Courses: {sem.courses?.length||0}</div></div>)}</div><ResponsiveContainer width="100%" height={250}><BarChart data={barData}><CartesianGrid strokeDasharray="3 3" opacity={0.3}/><XAxis dataKey="name" tick={{fontSize:12}}/><YAxis domain={[0,4]} tick={{fontSize:12}}/><Tooltip/><Legend/><Bar dataKey="GPA" fill="#6366f1" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div>}
      <div className="tips-section"><h3><i className="fas fa-lightbulb"></i> Academic Tips</h3><div className="tips-grid">{mainValue<4.0&&<div className="tip-item"><i className="fas fa-arrow-up" style={{color:"#10b981"}}></i><p>You need <strong>{(4.0-mainValue).toFixed(2)} more points</strong> to reach a perfect 4.0</p></div>}{mainValue<3.5&&<div className="tip-item"><i className="fas fa-medal" style={{color:"#f59e0b"}}></i><p>Achieve <strong>3.50 GPA</strong> to qualify for Magna Cum Laude</p></div>}{mainValue>=2.0&&mainValue<3.0&&<div className="tip-item"><i className="fas fa-book" style={{color:"#3b82f6"}}></i><p>Focus on improving grades for <strong>good academic standing</strong></p></div>}{mainValue<2.0&&<div className="tip-item warning"><i className="fas fa-exclamation-triangle" style={{color:"#ef4444"}}></i><p>GPA below <strong>2.0</strong>. Seek academic advising immediately</p></div>}</div></div>
    </div>
  );
};
export default ResultCard;
