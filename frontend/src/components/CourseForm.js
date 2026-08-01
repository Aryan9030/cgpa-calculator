import React from "react";
const GRADES = ["A+","A","A-","B+","B","B-","C+","C","C-","D+","D","F"];
const CREDIT_OPTIONS = [1,2,3,4,5,6];
const CourseForm = ({ courses, setCourses, gradePoints }) => {
  const addCourse = () => { const newId = Math.max(...courses.map((c) => c.id)) + 1; setCourses([...courses, { id: newId, name: "", credits: "", grade: "" }]); };
  const removeCourse = (id) => { if (courses.length === 1) return; setCourses(courses.filter((c) => c.id !== id)); };
  const updateCourse = (id, field, value) => { setCourses(courses.map((c) => (c.id === id ? { ...c, [field]: value } : c))); };
  const getGradePoint = (grade) => gradePoints[grade] !== undefined ? "(" + gradePoints[grade].toFixed(1) + " pts)" : "";
  const getGradeColor = (grade) => { const gp = gradePoints[grade]; if (gp === undefined) return ""; if (gp >= 3.7) return "#10b981"; if (gp >= 3.0) return "#3b82f6"; if (gp >= 2.0) return "#f59e0b"; if (gp >= 1.0) return "#f97316"; return "#ef4444"; };
  return (
    <div className="course-form">
      <div className="course-header"><span>#</span><span>Course Name</span><span>Credit Hours</span><span>Grade</span><span>Points</span><span></span></div>
      {courses.map((course, index) => (
        <div key={course.id} className="course-row">
          <div className="course-number">{index + 1}</div>
          <input type="text" placeholder="e.g., Mathematics" value={course.name} onChange={(e) => updateCourse(course.id, "name", e.target.value)} className="input-field course-name" />
          <select value={course.credits} onChange={(e) => updateCourse(course.id, "credits", e.target.value)} className="input-field">
            <option value="">Credits</option>
            {CREDIT_OPTIONS.map((c) => <option key={c} value={c}>{c} {c === 1 ? "Credit" : "Credits"}</option>)}
          </select>
          <select value={course.grade} onChange={(e) => updateCourse(course.id, "grade", e.target.value)} className="input-field" style={{color: getGradeColor(course.grade)}}>
            <option value="">Grade</option>
            {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <div className="grade-points-display" style={{color: getGradeColor(course.grade)}}>{course.grade ? getGradePoint(course.grade) : "--"}</div>
          <button className="btn-remove" onClick={() => removeCourse(course.id)} disabled={courses.length === 1}><i className="fas fa-times"></i></button>
        </div>
      ))}
      <button className="btn-add-course" onClick={addCourse}><i className="fas fa-plus"></i> Add Course</button>
    </div>
  );
};
export default CourseForm;
