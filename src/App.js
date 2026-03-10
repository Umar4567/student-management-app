import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import './App.css';

// API Service - Add this at the top of App.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = {
  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Students API methods
  async getStudents(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/students?${queryString}`);
  },

  async getStudent(id) {
    return this.request(`/students/${id}`);
  },

  async createStudent(data) {
    return this.request('/students', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateStudent(id, data) {
    return this.request(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteStudent(id) {
    return this.request(`/students/${id}`, {
      method: 'DELETE',
    });
  },

  async getStats() {
    return this.request('/students/stats/overview');
  },

  async bulkCreate(students) {
    return this.request('/students/bulk', {
      method: 'POST',
      body: JSON.stringify(students),
    });
  },

  async bulkDelete(ids) {
    return this.request('/students/bulk', {
      method: 'DELETE',
      body: JSON.stringify(ids),
    });
  }
};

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
  const [stats, setStats] = useState({
    total: 0,
    averageAge: 0,
    computerScience: 0,
    engineering: 0,
    activeStudents: 0,
    averageGrade: '0.00'
  });

  // Load data from backend
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Try to load from backend, fallback to mock data if backend not available
      try {
        const [studentsData, statsData] = await Promise.all([
          api.getStudents({ limit: 100 }),
          api.getStats(),
        ]);
        
        setStudents(studentsData.data || []);
        setFilteredStudents(studentsData.data || []);
        
        // Update stats from backend
        if (statsData) {
          setStats({
            total: statsData.total || 0,
            averageAge: statsData.averageAge || 0,
            computerScience: statsData.courseDistribution?.find(c => c.course === 'Computer Science')?.count || 0,
            engineering: statsData.courseDistribution?.find(c => c.course === 'Engineering')?.count || 0,
            activeStudents: statsData.activeStudents || 0,
            averageGrade: calculateAverageGrade(studentsData.data || [])
          });
        }
      } catch (error) {
        console.log('Backend not available, using mock data');
        // Fallback to mock data if backend is not available
        const mockData = [
          { 
            id: '1', 
            name: 'Emma Watson', 
            email: 'emma.watson@university.edu', 
            age: 22, 
            course: 'Computer Science', 
            grade: 'A+', 
            enrollmentDate: '2023-09-01',
            phone: '+1 234-567-8901',
            address: '123 College Ave, Boston, MA',
            status: 'active'
          },
          { 
            id: '2', 
            name: 'James Rodriguez', 
            email: 'james.r@university.edu', 
            age: 24, 
            course: 'Engineering', 
            grade: 'B+', 
            enrollmentDate: '2023-09-01',
            phone: '+1 234-567-8902',
            address: '456 University St, Boston, MA',
            status: 'active'
          },
          { 
            id: '3', 
            name: 'Sophia Chen', 
            email: 'sophia.chen@university.edu', 
            age: 23, 
            course: 'Mathematics', 
            grade: 'A-', 
            enrollmentDate: '2023-09-01',
            phone: '+1 234-567-8903',
            address: '789 Campus Rd, Boston, MA',
            status: 'active'
          },
          { 
            id: '4', 
            name: 'Michael Brown', 
            email: 'michael.b@university.edu', 
            age: 21, 
            course: 'Physics', 
            grade: 'B', 
            enrollmentDate: '2024-01-15',
            phone: '+1 234-567-8904',
            address: '321 Science Blvd, Boston, MA',
            status: 'inactive'
          },
          { 
            id: '5', 
            name: 'Lisa Anderson', 
            email: 'lisa.a@university.edu', 
            age: 22, 
            course: 'Computer Science', 
            grade: 'A', 
            enrollmentDate: '2023-09-01',
            phone: '+1 234-567-8905',
            address: '555 Tech Park, Boston, MA',
            status: 'active'
          }
        ];
        setStudents(mockData);
        setFilteredStudents(mockData);
        
        // Calculate stats from mock data
        setStats({
          total: mockData.length,
          averageAge: Math.round(mockData.reduce((acc, s) => acc + s.age, 0) / mockData.length),
          computerScience: mockData.filter(s => s.course === 'Computer Science').length,
          engineering: mockData.filter(s => s.course === 'Engineering').length,
          activeStudents: mockData.filter(s => s.status === 'active').length,
          averageGrade: calculateAverageGrade(mockData)
        });
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Failed to load data:', error);
      showNotification('Failed to load data', 'error');
      setLoading(false);
    }
  };

  // Filter and sort students
  useEffect(() => {
    let filtered = [...students];
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.course?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.grade?.toLowerCase().includes(searchTerm.toLowerCase())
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

  const calculateAverageGrade = (studentsList) => {
    const gradeMap = { 'A+': 4.3, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0 };
    const total = studentsList.reduce((acc, s) => acc + (gradeMap[s.grade] || 0), 0);
    return (total / (studentsList.length || 1)).toFixed(2);
  };

  const validateStudent = (data) => {
    const errors = {};
    
    if (!data.name?.trim()) {
      errors.name = 'Name is required';
    } else if (data.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email?.trim()) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(data.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!data.age) {
      errors.age = 'Age is required';
    } else if (isNaN(data.age) || data.age < 16 || data.age > 100) {
      errors.age = 'Age must be between 16 and 100';
    }
    
    if (data.phone && !/^[\d\s\-+()]{10,}$/.test(data.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }
    
    return errors;
  };

  const handleAddStudent = async (studentData) => {
    const errors = validateStudent(studentData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    try {
      setLoading(true);
      
      // Try to save to backend
      try {
        const newStudent = await api.createStudent({
          ...studentData,
          age: parseInt(studentData.age),
          enrollmentDate: new Date().toISOString().split('T')[0],
          status: 'active'
        });
        
        await loadData(); // Reload to get updated list
        setShowForm(false);
        setFormErrors({});
        showNotification('🎉 Student added successfully!', 'success');
      } catch (error) {
        // Fallback to local state if backend fails
        const newStudent = {
          ...studentData,
          id: Date.now().toString(),
          age: parseInt(studentData.age),
          enrollmentDate: new Date().toISOString().split('T')[0],
          status: 'active'
        };
        setStudents([...students, newStudent]);
        setShowForm(false);
        setFormErrors({});
        showNotification('🎉 Student added successfully! (Local)', 'success');
        setLoading(false);
      }
    } catch (error) {
      showNotification(error.message || 'Failed to add student', 'error');
      setLoading(false);
    }
  };

  const handleUpdateStudent = async (updatedData) => {
    const errors = validateStudent(updatedData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    try {
      setLoading(true);
      
      // Try to update in backend
      try {
        await api.updateStudent(updatedData.id, {
          ...updatedData,
          age: parseInt(updatedData.age)
        });
        
        await loadData();
        setEditingStudent(null);
        setShowForm(false);
        setFormErrors({});
        showNotification('✏️ Student updated successfully!', 'info');
      } catch (error) {
        // Fallback to local state
        const updatedStudents = students.map(student => 
          student.id === updatedData.id ? { ...updatedData, age: parseInt(updatedData.age) } : student
        );
        setStudents(updatedStudents);
        setEditingStudent(null);
        setShowForm(false);
        setFormErrors({});
        showNotification('✏️ Student updated successfully! (Local)', 'info');
        setLoading(false);
      }
    } catch (error) {
      showNotification(error.message || 'Failed to update student', 'error');
      setLoading(false);
    }
  };

  const handleDeleteClick = (student) => {
    setStudentToDelete(student);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      
      // Try to delete from backend
      try {
        await api.deleteStudent(studentToDelete.id);
        await loadData();
        setShowDeleteModal(false);
        setStudentToDelete(null);
        showNotification('🗑️ Student deleted successfully!', 'error');
      } catch (error) {
        // Fallback to local state
        setStudents(students.filter(s => s.id !== studentToDelete.id));
        setShowDeleteModal(false);
        setStudentToDelete(null);
        showNotification('🗑️ Student deleted successfully! (Local)', 'error');
        setLoading(false);
      }
    } catch (error) {
      showNotification(error.message || 'Failed to delete student', 'error');
      setLoading(false);
    }
  };

  const handleExport = () => {
    const exportData = filteredStudents.map(({ ...rest }) => rest);
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    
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
            <p className="subtitle">📚 Full-Stack Application with NestJS Backend</p>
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
              <span className="stat-trend positive">in database</span>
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
              <span className="stat-trend">{Math.round((stats.computerScience/stats.total)*100) || 0}% of total</span>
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
              <span className="stat-trend">{Math.round((stats.activeStudents/stats.total)*100) || 0}% active</span>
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
            <p className="loading-subtext">Connecting to backend server</p>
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
                            {student.name?.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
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
                        <span className={`grade-badge grade-${student.grade?.replace('+', 'plus').replace('-', 'minus')}`}>
                          {student.grade}
                        </span>
                      </td>
                      <td>
                        <div className="date-info">
                          <span className="date">
                            {student.enrollmentDate ? new Date(student.enrollmentDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric', 
                              year: 'numeric' 
                            }) : 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-${student.status || 'active'}`}>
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
                            onClick={() => alert(`Student Details:\n\nName: ${student.name}\nEmail: ${student.email}\nPhone: ${student.phone || 'N/A'}\nAddress: ${student.address || 'N/A'}`)}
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