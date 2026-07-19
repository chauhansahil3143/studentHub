// StudentHub Authentication and Route Security Layer

const SESSION_KEY = 'studenthub_session_user';

const Auth = {
  // Retrieve current active user session
  getCurrentUser: () => {
    const userJson = localStorage.getItem(SESSION_KEY);
    return userJson ? JSON.parse(userJson) : null;
  },

  // Log in student or admin
  login: (username, password) => {
    username = username.trim();
    password = password.trim();

    // Check if Administrator
    if (username.toLowerCase() === 'admin') {
      if (password === 'admin123') {
        const adminUser = {
          id: 'admin',
          name: 'Administrator',
          username: 'admin',
          role: 'Admin',
          email: 'admin@studenthub.edu'
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(adminUser));
        // DB might be loaded dynamically, make sure it is ready
        if (window.DB && window.DB.logActivity) {
          window.DB.logActivity('admin', 'Admin', 'Logged into the administrator panel');
        }
        return { success: true, user: adminUser };
      } else {
        return { success: false, message: 'Invalid Admin password!' };
      }
    }

    // Check Students database
    if (window.DB && window.DB.getStudents) {
      const students = window.DB.getStudents();
      const student = students.find(s => 
        (s.username.toLowerCase() === username.toLowerCase() || s.email.toLowerCase() === username.toLowerCase())
      );

      if (student) {
        if (student.password === password) {
          const studentUser = {
            id: student.id,
            name: student.name,
            username: student.username,
            role: 'Student',
            email: student.email,
            rollNumber: student.rollNumber,
            department: student.department,
            year: student.year
          };
          localStorage.setItem(SESSION_KEY, JSON.stringify(studentUser));
          window.DB.logActivity(student.username, 'Student', 'Logged into the student portal');
          return { success: true, user: studentUser };
        } else {
          return { success: false, message: 'Invalid password!' };
        }
      }
    }

    return { success: false, message: 'User account not found!' };
  },

  // Clear current active session
  logout: () => {
    const currentUser = Auth.getCurrentUser();
    if (currentUser) {
      if (window.DB && window.DB.logActivity) {
        window.DB.logActivity(currentUser.username, currentUser.role, 'Logged out of the system');
      }
    }
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
  },

  // Route security checks
  requireAuth: (allowedRoles = []) => {
    const user = Auth.getCurrentUser();
    
    // If not logged in, redirect to login
    if (!user) {
      alert('Access Denied. Please log in first.');
      window.location.href = 'login.html';
      return false;
    }
    
    // Check if role is allowed
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      alert('Access Denied. You do not have permissions to view this page.');
      window.location.href = user.role === 'Student' ? 'student-dashboard.html' : 'index.html';
      return false;
    }
    
    return user;
  }
};

window.Auth = Auth;
