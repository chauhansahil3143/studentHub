// StudentHub Mock Database Layer using LocalStorage

const DB_KEYS = {
  STUDENTS: 'studenthub_students',
  EVENTS: 'studenthub_events',
  REGISTRATIONS: 'studenthub_registrations',
  FEEDBACK: 'studenthub_feedback',
  LOGS: 'studenthub_logs',
  NOTICES: 'studenthub_notices'
};

// Initial Default Data
const DEFAULT_STUDENTS = [
  {
    id: 's_1001',
    name: 'John Doe',
    email: 'john.doe@student.edu',
    username: 'student1',
    password: 'student123', // Simulating simple stored credentials
    rollNumber: 'CS-2023-042',
    department: 'Computer Science',
    year: '3rd Year',
    contactNumber: '9876543210'
  },
  {
    id: 's_1002',
    name: 'Jane Smith',
    email: 'jane.smith@student.edu',
    username: 'student2',
    password: 'student123',
    rollNumber: 'EE-2024-019',
    department: 'Electrical Engineering',
    year: '2nd Year',
    contactNumber: '9876543211'
  }
];

const DEFAULT_EVENTS = [
  {
    id: 'ev_201',
    title: 'National Coding Hackathon 2026',
    date: '2026-09-15',
    time: '09:00',
    venue: 'Main Seminar Hall',
    category: 'Technical',
    description: 'A 24-hour coding challenge where students develop innovative solutions for real-world problems. Exciting cash prizes for the winners!',
    maxSeats: 50,
    registeredCount: 1
  },
  {
    id: 'ev_202',
    title: 'Inter-College Cultural Fest "Wave"',
    date: '2026-10-20',
    time: '18:00',
    venue: 'Open Air Theatre',
    category: 'Cultural',
    description: 'An evening of music, dance, and drama performances showcasing talented artists from colleges across the region.',
    maxSeats: 300,
    registeredCount: 1
  },
  {
    id: 'ev_203',
    title: 'Annual Sports Athletics Meet',
    date: '2026-11-05',
    time: '08:00',
    venue: 'College Sports Ground',
    category: 'Sports',
    description: 'Track and field events, football matches, and basketball tournament finals. Registration is free for all students.',
    maxSeats: 150,
    registeredCount: 0
  },
  {
    id: 'ev_204',
    title: 'Resume & Interview Prep Seminar',
    date: '2026-08-10',
    time: '11:00',
    venue: 'Placement Cell Hall B',
    category: 'Academic',
    description: 'A career counselling seminar hosted by industry leaders. Learn how to craft high-impact resumes and crack technical interviews.',
    maxSeats: 60,
    registeredCount: 2
  }
];

const DEFAULT_REGISTRATIONS = [
  { studentId: 's_1001', eventId: 'ev_201', timestamp: '2026-07-15T10:30:00Z' },
  { studentId: 's_1001', eventId: 'ev_204', timestamp: '2026-07-16T11:00:00Z' },
  { studentId: 's_1002', eventId: 'ev_202', timestamp: '2026-07-17T14:15:00Z' },
  { studentId: 's_1002', eventId: 'ev_204', timestamp: '2026-07-17T15:20:00Z' }
];

const DEFAULT_NOTICES = [
  {
    id: 'not_01',
    title: 'Fall Semester Registration Open',
    content: 'All students are requested to complete their registrations and clear outstanding fee dues for the upcoming Fall Semester by July 30, 2026.',
    date: '2026-07-15'
  },
  {
    id: 'not_02',
    title: 'Mid-Term Examination Dates Released',
    content: 'The mid-semester evaluation examinations will begin on August 24, 2026. The department-wise timetables have been updated on the notice boards.',
    date: '2026-07-18'
  },
  {
    id: 'not_03',
    title: 'Hostel Fee Submission Deadline Extended',
    content: 'The hostel fee payment deadline is extended up to July 25, 2026. Students can pay online or through bank drafts at the administrative block.',
    date: '2026-07-19'
  }
];

const DEFAULT_LOGS = [
  { timestamp: '2026-07-15T09:00:00Z', username: 'admin', role: 'Admin', action: 'System DB Initialized' },
  { timestamp: '2026-07-15T10:30:00Z', username: 'student1', role: 'Student', action: 'Registered for National Coding Hackathon 2026' },
  { timestamp: '2026-07-16T11:00:00Z', username: 'student1', role: 'Student', action: 'Registered for Resume & Interview Prep Seminar' },
  { timestamp: '2026-07-17T14:15:00Z', username: 'student2', role: 'Student', action: 'Registered for Inter-College Cultural Fest "Wave"' }
];

// Helper database reader/writer
const getStorageItem = (key, defaultValue) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  return JSON.parse(data);
};

const setStorageItem = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Database Initialization
const initDB = () => {
  getStorageItem(DB_KEYS.STUDENTS, DEFAULT_STUDENTS);
  getStorageItem(DB_KEYS.EVENTS, DEFAULT_EVENTS);
  getStorageItem(DB_KEYS.REGISTRATIONS, DEFAULT_REGISTRATIONS);
  getStorageItem(DB_KEYS.NOTICES, DEFAULT_NOTICES);
  getStorageItem(DB_KEYS.LOGS, DEFAULT_LOGS);
  getStorageItem(DB_KEYS.FEEDBACK, []);
};

initDB();

// DB API Methods
const DB = {
  // Students CRUD
  getStudents: () => getStorageItem(DB_KEYS.STUDENTS, []),
  saveStudent: (student) => {
    const students = DB.getStudents();
    student.id = 's_' + Date.now();
    students.push(student);
    setStorageItem(DB_KEYS.STUDENTS, students);
    DB.logActivity(student.username, 'Student', 'Registered new student account');
    return student;
  },
  updateStudent: (updatedStudent) => {
    const students = DB.getStudents();
    const index = students.findIndex(s => s.id === updatedStudent.id);
    if (index !== -1) {
      students[index] = { ...students[index], ...updatedStudent };
      setStorageItem(DB_KEYS.STUDENTS, students);
      DB.logActivity(updatedStudent.username, 'Student', 'Updated profile information');
      return true;
    }
    return false;
  },
  deleteStudent: (id) => {
    const students = DB.getStudents();
    const student = students.find(s => s.id === id);
    if (!student) return false;
    const filtered = students.filter(s => s.id !== id);
    setStorageItem(DB_KEYS.STUDENTS, filtered);
    
    // Clean up student registrations too
    const registrations = DB.getRegistrations();
    const cleanedRegs = registrations.filter(r => r.studentId !== id);
    setStorageItem(DB_KEYS.REGISTRATIONS, cleanedRegs);
    
    // Recalculate seat registrations
    DB.recalculateEventCounts();
    
    DB.logActivity('admin', 'Admin', `Deleted student record: ${student.name} (${student.username})`);
    return true;
  },

  // Events CRUD
  getEvents: () => getStorageItem(DB_KEYS.EVENTS, []),
  saveEvent: (event) => {
    const events = DB.getEvents();
    event.id = 'ev_' + Date.now();
    event.registeredCount = 0;
    events.push(event);
    setStorageItem(DB_KEYS.EVENTS, events);
    DB.logActivity('admin', 'Admin', `Created new event: ${event.title}`);
    return event;
  },
  updateEvent: (updatedEvent) => {
    const events = DB.getEvents();
    const index = events.findIndex(e => e.id === updatedEvent.id);
    if (index !== -1) {
      // Retain registerCount
      events[index] = { ...events[index], ...updatedEvent };
      setStorageItem(DB_KEYS.EVENTS, events);
      DB.logActivity('admin', 'Admin', `Updated event details: ${updatedEvent.title}`);
      return true;
    }
    return false;
  },
  deleteEvent: (id) => {
    const events = DB.getEvents();
    const event = events.find(e => e.id === id);
    if (!event) return false;
    const filtered = events.filter(e => e.id !== id);
    setStorageItem(DB_KEYS.EVENTS, filtered);
    
    // Clean up event registrations
    const registrations = DB.getRegistrations();
    const cleanedRegs = registrations.filter(r => r.eventId !== id);
    setStorageItem(DB_KEYS.REGISTRATIONS, cleanedRegs);
    
    DB.logActivity('admin', 'Admin', `Deleted event: ${event.title}`);
    return true;
  },

  // Event Registrations
  getRegistrations: () => getStorageItem(DB_KEYS.REGISTRATIONS, []),
  registerForEvent: (studentId, eventId) => {
    const registrations = DB.getRegistrations();
    const events = DB.getEvents();
    const students = DB.getStudents();
    
    const eventIndex = events.findIndex(e => e.id === eventId);
    const student = students.find(s => s.id === studentId);
    
    if (eventIndex === -1 || !student) return { success: false, message: 'Invalid Student or Event ID' };
    const event = events[eventIndex];
    
    // Check if already registered
    const exists = registrations.some(r => r.studentId === studentId && r.eventId === eventId);
    if (exists) return { success: false, message: 'You have already registered for this event!' };
    
    // Check if seats are full
    if (event.registeredCount >= event.maxSeats) {
      return { success: false, message: 'Registration full! No seats left.' };
    }
    
    // Add registration
    registrations.push({
      studentId,
      eventId,
      timestamp: new Date().toISOString()
    });
    setStorageItem(DB_KEYS.REGISTRATIONS, registrations);
    
    // Increment seat count
    event.registeredCount += 1;
    setStorageItem(DB_KEYS.EVENTS, events);
    
    DB.logActivity(student.username, 'Student', `Registered for event: ${event.title}`);
    return { success: true, message: 'Registered successfully!' };
  },
  cancelRegistration: (studentId, eventId) => {
    const registrations = DB.getRegistrations();
    const events = DB.getEvents();
    const students = DB.getStudents();
    
    const student = students.find(s => s.id === studentId);
    const eventIndex = events.findIndex(e => e.id === eventId);
    
    if (eventIndex === -1 || !student) return { success: false, message: 'Invalid Student or Event ID' };
    const event = events[eventIndex];
    
    const index = registrations.findIndex(r => r.studentId === studentId && r.eventId === eventId);
    if (index === -1) return { success: false, message: 'Registration not found' };
    
    registrations.splice(index, 1);
    setStorageItem(DB_KEYS.REGISTRATIONS, registrations);
    
    // Decrement seat count
    event.registeredCount = Math.max(0, event.registeredCount - 1);
    setStorageItem(DB_KEYS.EVENTS, events);
    
    DB.logActivity(student.username, 'Student', `Cancelled registration for event: ${event.title}`);
    return { success: true, message: 'Registration cancelled.' };
  },
  recalculateEventCounts: () => {
    const events = DB.getEvents();
    const registrations = DB.getRegistrations();
    events.forEach(e => {
      e.registeredCount = registrations.filter(r => r.eventId === e.id).length;
    });
    setStorageItem(DB_KEYS.EVENTS, events);
  },

  // Notices CRUD (Optional, Admin can view/add if needed - home page displays notices)
  getNotices: () => getStorageItem(DB_KEYS.NOTICES, []),
  
  // Feedback
  getFeedback: () => getStorageItem(DB_KEYS.FEEDBACK, []),
  saveFeedback: (feedbackItem) => {
    const feedback = DB.getFeedback();
    feedbackItem.id = 'fb_' + Date.now();
    feedbackItem.timestamp = new Date().toISOString();
    feedback.push(feedbackItem);
    setStorageItem(DB_KEYS.FEEDBACK, feedback);
    DB.logActivity(feedbackItem.studentName, 'Student', 'Submitted feedback');
    return feedbackItem;
  },

  // Activity Logger
  getLogs: () => getStorageItem(DB_KEYS.LOGS, []),
  logActivity: (username, role, action) => {
    const logs = DB.getLogs();
    logs.unshift({
      timestamp: new Date().toISOString(),
      username,
      role,
      action
    });
    // Cap at 100 logs
    if (logs.length > 100) logs.pop();
    setStorageItem(DB_KEYS.LOGS, logs);
  }
};

// Make DB accessible globally
window.DB = DB;
