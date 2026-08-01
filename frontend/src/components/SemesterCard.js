import React, { useState } from "react";
import CourseForm from "./CourseForm";
const SemesterCard = ({ semester, index, onUpdate, onRemove, canRemove, gradePoints }) => {
  const [collapsed, setCollapsed] = useState(false);
  const handleNameChange = (e) => onUpdate(semester.id, { ...semester, name: e.target.value });
  const handleCoursesChange = (courses) => onUpdate(semester.id, { ...semester, courses });
  const calculatePreviewGPA = () => {
    const validCourses = semester.courses.filter((c) => c.credits && c.grade && gradePoints[c.grade] !== undefined);
    if (validCourses.length === 0) return null;
    let totalPoints = 0, totalCredits = 0;
    validCourses.forEach((c) => { totalPoints += parseFloat(c.credits) * gradePoints[c.grade]; totalCredits += parseFloat(c.credits); });
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : null;
  };
  const previewGPA = calculatePreviewGPA();
  return (
    <div className="semester-card">
      <div className="semester-header">
        <div className="semester-left">
          <div className="semester-number"><i className="fas fa-layer-group"></i> {index + 1}</div>
          <input type="text" value={semester.name} onChange={handleNameChange} className="semester-name-input" />
          {previewGPA && <span className="preview-gpa">GPA: {previewGPA}</span>}
        </div>
        <div className="semester-actions">
          <button className="btn-icon-sm" onClick={() => setCollapsed(!collapsed)}><i className={"fas fa-chevron-" + (collapsed ? "down" : "up")}></i></button>
          {canRemove && <button className="btn-icon-sm danger" onClick={() => onRemove(semester.id)}><i className="fas fa-trash"></i></button>}
        </div>
      </div>
      {!collapsed && <div className="semester-content"><CourseForm courses={semester.courses} setCourses={handleCoursesChange} gradePoints={gradePoints} /></div>}
    </div>
  );
};
export default SemesterCard;
