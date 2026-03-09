import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import './App.css';

function App() {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [formErrors, setFormErrors] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

  // Load initial data with loading simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      const initialData = [
        { 
          id: 1, 
          name: 'Emma Watson', 
          email: 'emma.watson@university.edu', 
          age: 22, 
          course: 'Computer Science', 
          grade: 'A+', 
          enrollmentDate: '2023-09-01',
          phone: '+1 234-567-8901',
          address: '123 College Ave, Boston, MA',
          avatar: 'EW',
          status: 'active'
        },
        { 
          id: 2, 
          name: 'James Rodriguez', 
          email: 'james.r@university.edu', 
          age: 24, 
          course: 'Engineering', 
          grade: 'B+', 
          enrollmentDate: '2023-09-01',
          phone: '+1 234-567-8902',
          address: '456 University St, Boston, MA',
          avatar: 'JR',
          status: 'active'
        },
        { 
          id: 3, 
          name: 'Sophia Chen', 
          email: 'sophia.chen@university.edu', 
          age: 23, 
          course: 'Mathematics', 
          grade: 'A-', 
          enrollmentDate: '2023-09-01',
          phone: '+1 234-567-8903',
          address: '789 Campus Rd, Boston, MA',
          avatar: 'SC',
          status: 'active'
        },
        { 
          id: 4, 
          name: 'Michael Brown', 
          email: 'michael.b@university.edu', 
          age: 21, 
          course: 'Physics', 
          grade: 'B', 
          enrollmentDate: '2024-01-15',
          phone: '+1 234-567-8904',
          address: '321 Science Blvd, Boston, MA',
          avatar: 'MB',
          status: 'inactive'
        },
        { 
          id: 5, 
          name: 'Lisa Anderson', 
          email: 'lisa.a@university.edu', 
          age: 22, 
          course: 'Computer Science', 
          grade: 'A', 
          enrollmentDate: '2023-09-01',
          phone: '+1 234-567-8905',
          address: '555 Tech Park, Boston, MA',
          avatar: 'LA',
          status: 'active'
        },
        { 
          id: 6, 
          name: 'David Kim', 
          email: 'david.kim@university.edu', 
          age: 25, 
          course: 'Engineering', 
          grade: 'A-', 
          enrollmentDate: '2023-09-01',
          phone: '+1 234-567-8906',
          address: '777 Innovation Dr, Boston, MA',
          avatar: 'DK',
          status: 'active'
        },
        { 
          id: 7, 
          name: 'Maria Garcia', 
          email: 'maria.g@university.edu', 
          age: 23, 
          course: 'Computer Science', 
          grade: 'B+', 
          enrollmentDate: '2024-01-15',
          phone: '+1 234-567-8907',
          address: '999 Data St, Boston, MA',
          avatar: 'MG',
          status: 'active'
        }
      ];
      setStudents(initialData);
      setFilteredStudents(initialData);
      setLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Filter and sort students
  useEffect(() => {
    let filtered = [...students];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.grade.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
    
    setFilteredStudents(filtered);
    setCurrentPage(1);
  }, [searchTerm, students, sortConfig]);

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  const validateStudent = (data) => {
    const errors = {};
    
    // Name validation
    if (!data.name.trim()) {
      errors.name = 'Name is required';
    } else if (data.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters';
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email.trim()) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(data.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Age validation
    if (!data.age) {
      errors.age = 'Age is required';
    } else if (isNaN(data.age) || data.age < 16 || data.age > 100) {
      errors.age = 'Age must be between 16 and 100';
    }
    
    // Phone validation (optional but format check)
    if (data.phone && !/^[\d\s\-+()]{10,}$/.test(data.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }
    
    return errors;
  };

  const handleAddStudent = (studentData) => {
    const errors = validateStudent(studentData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    setLoading(true);
    setTimeout(() => {
      const newStudent = {
        ...studentData,
        id: Date.now(),
        enrollmentDate: new Date().toISOString().split('T')[0],
        avatar: studentData.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
        status: 'active'
      };
      setStudents([...students, newStudent]);
      setShowForm(false);
      setFormErrors({});
      setLoading(false);
      showNotification('🎉 Student added successfully!', 'success');
    }, 1000);
  };

  const handleUpdateStudent = (updatedData) => {
    const errors = validateStudent(updatedData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    setLoading(true);
    setTimeout(() => {
      const updatedStudents = students.map(student => 
        student.id === updatedData.id ? { ...updatedData, avatar: student.avatar } : student
      );
      setStudents(updatedStudents);
      setEditingStudent(null);
      setShowForm(false);
      setFormErrors({});
      setLoading(false);
      showNotification('✏️ Student updated successfully!', 'info');
    }, 1000);
  };

  const handleDeleteClick = (student) => {
    setStudentToDelete(student);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    setLoading(true);
    setTimeout(() => {
      setStudents(students.filter(s => s.id !== studentToDelete.id));
      setShowDeleteModal(false);
      setStudentToDelete(null);
      setLoading(false);
      showNotification('🗑️ Student deleted successfully!', 'error');
    }, 800);
  };

  const handleExport = () => {
    const exportData = filteredStudents.map(({ avatar, ...rest }) => rest);
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    
    // Auto-size columns
    const colWidths = [];
    const headers = Object.keys(exportData[0] || {});
    headers.forEach(header => {
      colWidths.push({ wch: Math.max(header.length, 15) });
    });
    ws['!cols'] = colWidths;
    
    XLSX.writeFile(wb, `students_${new Date().toISOString().split('T')[0]}.xlsx`);
    showNotification('📥 Excel file downloaded!', 'success');
  };

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return '↕️';
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  };

  // Calculate stats
  const stats = {
    total: students.length,
    averageAge: Math.round(students.reduce((acc, s) => acc + s.age, 0) / students.length) || 0,
    computerScience: students.filter(s => s.course === 'Computer Science').length,
    engineering: students.filter(s => s.course === 'Engineering').length,
    activeStudents: students.filter(s => s.status === 'active').length,
    averageGrade: calculateAverageGrade(students)
  };

  function calculateAverageGrade(students) {
    const gradeMap = { 'A+': 4.3, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0 };
    const total = students.reduce((acc, s) => acc + (gradeMap[s.grade] || 0), 0);
    return (total / students.length).toFixed(2) || '0.00';
  }

  // Student Form Component
  const StudentForm = ({ student, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
      name: student?.name || '',
      email: student?.email || '',
      age: student?.age || '',
      phone: student?.phone || '',
      address: student?.address || '',
      course: student?.course || 'Computer Science',
      grade: student?.grade || 'A'
    });

    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData({ ...formData, [name]: value });
      // Clear error for this field
      if (formErrors[name]) {
        setFormErrors({ ...formErrors, [name]: null });
      }
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <div className="modal-overlay">
        <div className="modal">
          <div className="modal-header">
            <h2>{student ? '✏️ Edit Student' : '➕ Add New Student'}</h2>
            <button className="close-btn" onClick={onCancel}>×</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Full Name <span className="required">*</span></label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter student's full name"
                  className={formErrors.name ? 'error' : ''}
                />
                {formErrors.name && <span className="error-text">{formErrors.name}</span>}
              </div>

              <div className="form-group full-width">
                <label>Email Address <span className="required">*</span></label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@university.edu"
                  className={formErrors.email ? 'error' : ''}
                />
                {formErrors.email && <span className="error-text">{formErrors.email}</span>}
              </div>

              <div className="form-group">
                <label>Age <span className="required">*</span></label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="18-30"
                  min="16"
                  max="100"
                  className={formErrors.age ? 'error' : ''}
                />
                {formErrors.age && <span className="error-text">{formErrors.age}</span>}
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 234-567-8900"
                  className={formErrors.phone ? 'error' : ''}
                />
                {formErrors.phone && <span className="error-text">{formErrors.phone}</span>}
              </div>

              <div className="form-group">
                <label>Course</label>
                <select name="course" value={formData.course} onChange={handleChange}>
                  <option value="Computer Science">💻 Computer Science</option>
                  <option value="Engineering">🔧 Engineering</option>
                  <option value="Mathematics">📐 Mathematics</option>
                  <option value="Physics">⚛️ Physics</option>
                  <option value="Chemistry">🧪 Chemistry</option>
                  <option value="Biology">🧬 Biology</option>
                </select>
              </div>

              <div className="form-group">
                <label>Grade</label>
                <select name="grade" value={formData.grade} onChange={handleChange}>
                  <option value="A+">A+ (Excellent)</option>
                  <option value="A">A (Outstanding)</option>
                  <option value="A-">A- (Very Good)</option>
                  <option value="B+">B+ (Good)</option>
                  <option value="B">B (Satisfactory)</option>
                  <option value="B-">B- (Average)</option>
                  <option value="C+">C+ (Below Average)</option>
                  <option value="C">C (Needs Improvement)</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter student's address"
                  rows="3"
                />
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

  // Delete Confirmation Modal
  const DeleteModal = () => (
    <div className="modal-overlay">
      <div className="modal delete-modal">
        <div className="delete-icon">⚠️</div>
        <h3>Delete Student Record</h3>
        <p>Are you sure you want to delete <strong>{studentToDelete?.name}</strong>?</p>
        <div className="student-details">
          <p>📧 {studentToDelete?.email}</p>
          <p>📚 {studentToDelete?.course}</p>
        </div>
        <p className="warning-text">This action cannot be undone!</p>
        <div className="modal-actions">
          <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>Cancel</button>
          <button className="delete-btn" onClick={confirmDelete}>Delete Permanently</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app">
      {/* Background Animation */}
      <div className="bg-animation">
        <div className="circle circle-1"></div>
        <div className="circle circle-2"></div>
        <div className="circle circle-3"></div>
      </div>

      {/* Notification */}
      {notification.show && (
        <div className={`notification notification-${notification.type}`}>
          <span className="notification-icon">
            {notification.type === 'success' && '✅'}
            {notification.type === 'info' && 'ℹ️'}
            {notification.type === 'error' && '❌'}
          </span>
          <span className="notification-message">{notification.message}</span>
          <div className="notification-progress"></div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && <DeleteModal />}

      <div className="container">
        {/* Header */}
        <header className="header">
          <div className="header-content">
            <h1>
              <span className="gradient-text">Student Management System</span>
            </h1>
            <p className="subtitle">📚 Efficiently manage your student records with our premium dashboard</p>
          </div>
          <div className="header-decoration">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
          </div>
        </header>

        {/* Stats Dashboard */}
        <div className="dashboard">
          <div className="stat-card" style={{ '--delay': '0s' }}>
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <span className="stat-label">Total Students</span>
              <span className="stat-value">{stats.total}</span>
              <span className="stat-trend positive">+12% this month</span>
            </div>
          </div>
          <div className="stat-card" style={{ '--delay': '0.1s' }}>
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <span className="stat-label">Average Age</span>
              <span className="stat-value">{stats.averageAge}</span>
              <span className="stat-trend">years</span>
            </div>
          </div>
          <div className="stat-card" style={{ '--delay': '0.2s' }}>
            <div className="stat-icon">💻</div>
            <div className="stat-content">
              <span className="stat-label">CS Students</span>
              <span className="stat-value">{stats.computerScience}</span>
              <span className="stat-trend">{Math.round(stats.computerScience/stats.total*100)}% of total</span>
            </div>
          </div>
          <div className="stat-card" style={{ '--delay': '0.3s' }}>
            <div className="stat-icon">⭐</div>
            <div className="stat-content">
              <span className="stat-label">Average GPA</span>
              <span className="stat-value">{stats.averageGrade}</span>
              <span className="stat-trend positive">/ 4.3</span>
            </div>
          </div>
          <div className="stat-card" style={{ '--delay': '0.4s' }}>
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <span className="stat-label">Active Students</span>
              <span className="stat-value">{stats.activeStudents}</span>
              <span className="stat-trend">{Math.round(stats.activeStudents/stats.total*100)}% active</span>
            </div>
          </div>
          <div className="stat-card" style={{ '--delay': '0.5s' }}>
            <div className="stat-icon">🔧</div>
            <div className="stat-content">
              <span className="stat-label">Engineering</span>
              <span className="stat-value">{stats.engineering}</span>
              <span className="stat-trend">students</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="controls">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search students by name, email, course, or grade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>×</button>
            )}
          </div>
          <div className="action-buttons">
            <button className="btn-primary" onClick={() => {
              setEditingStudent(null);
              setFormErrors({});
              setShowForm(true);
            }}>
              <span className="btn-icon">➕</span>
              Add Student
            </button>
            <button className="btn-secondary" onClick={handleExport}>
              <span className="btn-icon">📥</span>
              Export Excel
            </button>
          </div>
        </div>

        {/* Results Info */}
        {!loading && (
          <div className="results-info">
            <p>Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredStudents.length)} of {filteredStudents.length} students</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="loading-container">
            <div className="spinner">
              <div className="double-bounce1"></div>
              <div className="double-bounce2"></div>
            </div>
            <p className="loading-text">Loading student data...</p>
            <p className="loading-subtext">Please wait while we fetch the records</p>
          </div>
        )}

        {/* Student Form Modal */}
        {showForm && (
          <StudentForm
            student={editingStudent}
            onSubmit={editingStudent ? handleUpdateStudent : handleAddStudent}
            onCancel={() => {
              setShowForm(false);
              setFormErrors({});
            }}
          />
        )}

        {/* Students Table */}
        {!loading && (
          <div className="table-container">
            <table className="student-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')}>
                    Student {getSortIcon('name')}
                  </th>
                  <th onClick={() => handleSort('email')}>
                    Email {getSortIcon('email')}
                  </th>
                  <th onClick={() => handleSort('age')}>
                    Age {getSortIcon('age')}
                  </th>
                  <th onClick={() => handleSort('course')}>
                    Course {getSortIcon('course')}
                  </th>
                  <th onClick={() => handleSort('grade')}>
                    Grade {getSortIcon('grade')}
                  </th>
                  <th>Enrollment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.length > 0 ? (
                  currentItems.map((student, index) => (
                    <tr key={student.id} style={{ animationDelay: `${index * 0.05}s` }}>
                      <td>
                        <div className="student-info">
                          <div className="student-avatar">
                            {student.avatar}
                          </div>
                          <div className="student-details">
                            <span className="student-name">{student.name}</span>
                            <span className="student-phone">{student.phone}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="email-info">
                          <span>{student.email}</span>
                        </div>
                      </td>
                      <td>
                        <span className="age-badge">{student.age} yrs</span>
                      </td>
                      <td>
                        <span className="course-badge">{student.course}</span>
                      </td>
                      <td>
                        <span className={`grade-badge grade-${student.grade.replace('+', 'plus').replace('-', 'minus')}`}>
                          {student.grade}
                        </span>
                      </td>
                      <td>
                        <div className="date-info">
                          <span className="date">{new Date(student.enrollmentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-${student.status}`}>
                          {student.status === 'active' ? '🟢 Active' : '⚪ Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="action-cell">
                          <button 
                            className="edit-btn"
                            onClick={() => {
                              setEditingStudent(student);
                              setFormErrors({});
                              setShowForm(true);
                            }}
                            title="Edit student"
                          >
                            ✏️
                          </button>
                          <button 
                            className="delete-btn"
                            onClick={() => handleDeleteClick(student)}
                            title="Delete student"
                          >
                            🗑️
                          </button>
                          <button 
                            className="view-btn"
                            onClick={() => alert(`Student Details:\n\nName: ${student.name}\nEmail: ${student.email}\nPhone: ${student.phone}\nAddress: ${student.address}`)}
                            title="View details"
                          >
                            👁️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="no-data">
                      <div className="no-data-content">
                        <span className="no-data-icon">📚</span>
                        <h3>No Students Found</h3>
                        <p>No students match your search criteria</p>
                        <button className="btn-primary" onClick={() => setSearchTerm('')}>
                          Clear Search
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {filteredStudents.length > 0 && (
              <div className="pagination">
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>
                <div className="page-numbers">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      className={`page-number ${currentPage === i + 1 ? 'active' : ''}`}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;