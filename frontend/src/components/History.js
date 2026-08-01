import React from "react";
const History = ({ history, setHistory, onClose }) => {
  const clearHistory = () => { setHistory([]); localStorage.removeItem("cgpa_history"); };
  return (
    <div className="history-panel">
      <div className="history-header">
        <h3><i className="fas fa-history"></i> Calculation History</h3>
        <div className="history-actions">
          {history.length > 0 && <button className="btn-danger-sm" onClick={clearHistory}><i className="fas fa-trash"></i> Clear All</button>}
          <button className="btn-icon" onClick={onClose}><i className="fas fa-times"></i></button>
        </div>
      </div>
      <div className="history-list">
        {history.length === 0 ? (
          <div className="empty-history"><i className="fas fa-inbox"></i><p>No calculation history yet</p></div>
        ) : (
          history.map((entry) => (
            <div key={entry.id} className="history-item">
              <div className="history-item-left">
                <div className="history-type-badge">{entry.type === "gpa" ? "GPA" : "CGPA"}</div>
                <div><strong>{entry.label}</strong><p>{entry.savedAt}</p></div>
              </div>
              <div className="history-value">{entry.gpa || entry.cgpa}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default History;
