import React, { useState, useEffect } from 'react';
import '../styles/StudentForm.css';

const StudentForm = ({ student, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    course: 'Computer Science',
    grade: 'A'
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name,
        email: student.email,
        age: student.age,
        course: student.course,
        grade: student.grade
      });
    }
  }, [student]);

  const validateField = (name, value) => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Name is required';
        if (value.trim().length < 3) return 'Name must be at least 3 characters';
        return '';
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) return 'Email is required';
        if (!emailRegex.test(value)) return 'Please enter a valid email';
        return '';
      case 'age':
        if (!value) return 'Age is required';
        if (isNaN(value) || value < 1 || value > 120) return 'Age must be between 1-120';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Real-time validation
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      if (key !== 'course' && key !== 'grade') {
        const error = validateField(key, formData[key]);
        if (error) newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length === 0) {
      onSubmit({
        ...formData,
        age: parseInt(formData.age)
      });
    } else {
      setErrors(newErrors);
      setTouched({
        name: true,
        email: true,
        age: true
      });
    }
  };

  const courses = ['Computer Science', 'Engineering', 'Mathematics', 'Physics', 'Chemistry', 'Biology'];
  const grades = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C'];

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>{student ? 'Edit Student' : 'Add New Student'}</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter student's full name"
                className={touched.name && errors.name ? 'error' : ''}
              />
              {touched.name && errors.name && 
                <span className="error-message">{errors.name}</span>
              }
            </div>

            <div className="form-group full-width">
              <label>Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="student@university.edu"
                className={touched.email && errors.email ? 'error' : ''}
              />
              {touched.email && errors.email && 
                <span className="error-message">{errors.email}</span>
              }
            </div>

            <div className="form-group">
              <label>Age *</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="18-30"
                min="1"
                max="120"
                className={touched.age && errors.age ? 'error' : ''}
              />
              {touched.age && errors.age && 
                <span className="error-message">{errors.age}</span>
              }
            </div>

            <div className="form-group">
              <label>Course</label>
              <select name="course" value={formData.course} onChange={handleChange}>
                {courses.map(course => (
                  <option key={course} value={course}>{course}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Grade</label>
              <select name="grade" value={formData.grade} onChange={handleChange}>
                {grades.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              {student ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentForm;