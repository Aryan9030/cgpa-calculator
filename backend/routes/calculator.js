const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const gradePoints = { "A+": 4.0, "A": 4.0, "A-": 3.7, "B+": 3.3, "B": 3.0, "B-": 2.7, "C+": 2.3, "C": 2.0, "C-": 1.7, "D+": 1.3, "D": 1.0, "F": 0.0 };
const calculateGPA = (courses) => {
  if (!courses || courses.length === 0) return 0;
  let totalPoints = 0, totalCredits = 0;
  courses.forEach((course) => {
    const credits = parseFloat(course.credits);
    const gradePoint = gradePoints[course.grade] !== undefined ? gradePoints[course.grade] : parseFloat(course.grade);
    if (!isNaN(credits) && !isNaN(gradePoint)) { totalPoints += credits * gradePoint; totalCredits += credits; }
  });
  return totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0;
};
const calculateCGPA = (semesters) => {
  let totalPoints = 0, totalCredits = 0;
  semesters.forEach((semester) => {
    semester.courses.forEach((course) => {
      const credits = parseFloat(course.credits);
      const gradePoint = gradePoints[course.grade] !== undefined ? gradePoints[course.grade] : parseFloat(course.grade);
      if (!isNaN(credits) && !isNaN(gradePoint)) { totalPoints += credits * gradePoint; totalCredits += credits; }
    });
  });
  return { cgpa: totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0, totalCredits, totalPoints: parseFloat(totalPoints.toFixed(2)) };
};
const getClassification = (cgpa) => {
  if (cgpa >= 3.7) return { label: "Summa Cum Laude", color: "gold" };
  if (cgpa >= 3.5) return { label: "Magna Cum Laude", color: "silver" };
  if (cgpa >= 3.0) return { label: "Cum Laude", color: "bronze" };
  if (cgpa >= 2.5) return { label: "Good Standing", color: "green" };
  if (cgpa >= 2.0) return { label: "Satisfactory", color: "blue" };
  return { label: "Academic Probation", color: "red" };
};
router.post("/gpa", (req, res) => {
  try {
    const { courses, semesterName } = req.body;
    if (!courses || !Array.isArray(courses) || courses.length === 0) return res.status(400).json({ success: false, message: "Please provide at least one course" });
    for (const course of courses) { if (!course.name || !course.credits || !course.grade) return res.status(400).json({ success: false, message: "Each course must have name, credits, and grade" }); }
    const gpa = calculateGPA(courses);
    const classification = getClassification(gpa);
    const totalCredits = courses.reduce((sum, c) => sum + parseFloat(c.credits), 0);
    res.json({ success: true, data: { semesterName: semesterName || "Current Semester", gpa, totalCredits, courses, classification, timestamp: new Date().toISOString() } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.post("/cgpa", (req, res) => {
  try {
    const { semesters } = req.body;
    if (!semesters || !Array.isArray(semesters) || semesters.length === 0) return res.status(400).json({ success: false, message: "Please provide at least one semester" });
    const semesterResults = semesters.map((semester) => ({ ...semester, gpa: calculateGPA(semester.courses), totalCredits: semester.courses.reduce((sum, c) => sum + parseFloat(c.credits), 0) }));
    const { cgpa, totalCredits, totalPoints } = calculateCGPA(semesters);
    const classification = getClassification(cgpa);
    res.json({ success: true, data: { cgpa, totalCredits, totalPoints, classification, semesters: semesterResults, timestamp: new Date().toISOString() } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.post("/session/save", (req, res) => {
  try {
    const { semesters, studentName } = req.body;
    const sessionId = uuidv4();
    const { cgpa, totalCredits } = calculateCGPA(semesters);
    req.storage.sessions[sessionId] = { id: sessionId, studentName: studentName || "Student", semesters, cgpa, totalCredits, createdAt: new Date().toISOString() };
    res.json({ success: true, message: "Session saved successfully", sessionId });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.get("/session/:id", (req, res) => {
  try {
    const session = req.storage.sessions[req.params.id];
    if (!session) return res.status(404).json({ success: false, message: "Session not found" });
    res.json({ success: true, data: session });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});
router.get("/grades", (req, res) => { res.json({ success: true, data: gradePoints }); });
module.exports = router;
