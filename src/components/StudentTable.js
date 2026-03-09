import React from 'react';
import '../styles/StudentTable.css';

const StudentTable = ({ students, onEdit, onDelete }) => {
  return (
    <div className="table-container">
      <table className="student-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Course</th>
            <th>Grade</th>
            <th>Enrollment Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.length > 0 ? (
            students.map((student, index) => (
              <tr key={student.id} style={{ animationDelay: `${index * 0.1}s` }}>
                <td>
                  <div className="student-info">
                    <div className="student-avatar">
                      {student.name.charAt(0)}
                    </div>
                    <span>{student.name}</span>
                  </div>
                </td>
                <td>{student.email}</td>
                <td>{student.age}</td>
                <td>
                  <span className="course-badge">{student.course}</span>
                </td>
                <td>
                  <span className={`grade-badge grade-${student.grade.replace('+', 'plus').replace('-', 'minus')}`}>
                    {student.grade}
                  </span>
                </td>
                <td>{new Date(student.enrollmentDate).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button className="edit-btn" onClick={() => onEdit(student)}>
                      ✏️ Edit
                    </button>
                    <button className="delete-btn" onClick={() => onDelete(student.id)}>
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="no-data">
                <div className="no-data-content">
                  <span className="no-data-icon">📚</span>
                  <p>No students found</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StudentTable;