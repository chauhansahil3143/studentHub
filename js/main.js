// StudentHub Common Page Initialization and Navigation Script

document.addEventListener('DOMContentLoaded', () => {
  // Inject Header and Footer
  injectHeader();
  injectFooter();
  
  // Highlight Active Link in Nav
  highlightActiveLink();
  
  // Render User Bar if logged in
  renderUserBar();
});

// Template Injectors
function injectHeader() {
  const headerPlaceholder = document.getElementById('header-placeholder');
  if (!headerPlaceholder) return;
  
  const currentUser = window.Auth ? window.Auth.getCurrentUser() : null;
  
  let navLinks = '';
  
  if (!currentUser) {
    // Guest Navigation
    navLinks = `
      <a href="index.html" data-page="index">Home</a>
      <a href="about.html" data-page="about">About</a>
      <a href="contact.html" data-page="contact">Contact</a>
      <a href="faq.html" data-page="faq">FAQ</a>
      <a href="events.html" data-page="events">Events</a>
      <a href="register.html" data-page="register">Register</a>
      <a href="login.html" data-page="login">Login</a>
    `;
  } else if (currentUser.role === 'Student') {
    // Student Navigation
    navLinks = `
      <a href="index.html" data-page="index">Home</a>
      <a href="about.html" data-page="about">About</a>
      <a href="contact.html" data-page="contact">Contact</a>
      <a href="faq.html" data-page="faq">FAQ</a>
      <a href="events.html" data-page="events">Events</a>
      <a href="student-dashboard.html" data-page="student-dashboard">Dashboard</a>
      <a href="profile.html" data-page="profile">Profile</a>
      <a href="feedback.html" data-page="feedback">Feedback</a>
      <a href="#" id="logout-btn">Logout</a>
    `;
  } else if (currentUser.role === 'Admin') {
    // Admin Navigation
    navLinks = `
      <a href="index.html" data-page="index">Home</a>
      <a href="admin-dashboard.html" data-page="admin-dashboard">Admin Dashboard</a>
      <a href="manage-students.html" data-page="manage-students">Manage Students</a>
      <a href="manage-events.html" data-page="manage-events">Manage Events</a>
      <a href="#" id="logout-btn">Logout</a>
    `;
  }
  
  headerPlaceholder.innerHTML = `
    <div class="header-container">
      <a href="index.html" class="logo-link">
        <span class="logo-text">StudentHub</span>
        <div class="logo-subtext">Campus Information Portal</div>
      </a>
      <nav>
        ${navLinks}
      </nav>
      <div id="user-bar-container"></div>
    </div>
  `;
  
  // Attach logout handler
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.Auth) {
        window.Auth.logout();
      }
    });
  }
}

function injectFooter() {
  const footerPlaceholder = document.getElementById('footer-placeholder');
  if (!footerPlaceholder) return;
  
  const currentYear = new Date().getFullYear();
  footerPlaceholder.innerHTML = `
    <div class="footer-container">
      <p>&copy; ${currentYear} StudentHub Portal. Built for Academic and Campus Management.</p>
      <p style="font-size: 0.75rem; margin-top: 5px; color: #666;">
        <a href="about.html">About Portal</a> | 
        <a href="contact.html">Contact Support</a> | 
        <a href="faq.html">FAQ</a>
      </p>
    </div>
  `;
}

function renderUserBar() {
  const container = document.getElementById('user-bar-container');
  if (!container) return;
  
  const currentUser = window.Auth ? window.Auth.getCurrentUser() : null;
  if (!currentUser) return;
  
  let userDetails = '';
  if (currentUser.role === 'Student') {
    userDetails = `Logged in as: <strong>${currentUser.name}</strong> (${currentUser.rollNumber}) | Department: <strong>${currentUser.department}</strong>`;
  } else {
    userDetails = `Logged in as: <strong>${currentUser.name}</strong> | Role: <strong>Administrator</strong>`;
  }
  
  container.innerHTML = `
    <div class="user-bar">
      <span>${userDetails}</span>
      <span style="font-weight: bold; background: #1a1a1a; color: #fff; padding: 1px 6px; font-size: 0.75rem;">
        ${currentUser.role.toUpperCase()}
      </span>
    </div>
  `;
}

function highlightActiveLink() {
  const pathname = window.location.pathname;
  const page = pathname.substring(pathname.lastIndexOf('/') + 1) || 'index.html';
  
  const navLinks = document.querySelectorAll('nav a');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (page === href) {
      link.classList.add('active');
    }
  });
}

// Global Notification System
function showNotification(message, type = 'info') {
  // Try to find or create a notification container in the main wrapper
  let container = document.getElementById('notification-container');
  if (!container) {
    const mainSection = document.querySelector('.container') || document.body;
    container = document.createElement('div');
    container.id = 'notification-container';
    
    // Insert after header if possible
    const header = document.getElementById('header-placeholder');
    if (header && header.nextSibling) {
      mainSection.insertBefore(container, header.nextSibling);
    } else {
      mainSection.insertBefore(container, mainSection.firstChild);
    }
  }
  
  // Clear any existing notifications
  container.innerHTML = '';
  
  const banner = document.createElement('div');
  banner.className = `notification-banner ${type}`;
  banner.innerHTML = `
    <span>${message}</span>
    <button class="notification-close" onclick="this.parentElement.remove()">[&times;]</button>
  `;
  
  container.appendChild(banner);
  
  // Auto dismiss after 6 seconds
  setTimeout(() => {
    if (banner && banner.parentElement) {
      banner.remove();
    }
  }, 6000);
}

// Export notification to window
window.showNotification = showNotification;
