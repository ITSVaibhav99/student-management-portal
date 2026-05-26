const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Path to data storage
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'students.json');

// Ensure data folder and file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed data if file doesn't exist or is empty
// Initial seed data if file doesn't exist or is empty
const defaultSeedData = [
  {
    id: "STU001",
    name: "Alex Morgan",
    email: "alex.morgan@academy.edu",
    rollNumber: "R12A01",
    class: "Class 12A",
    attendance: 90,
    presentToday: false,
    marks: {
      math: { midSem: 24, ca1: 28, ca2: 26, ca3: 18, endSem: 52 },
      physics: { midSem: 22, ca1: 24, ca2: 20, ca3: 25, endSem: 48 },
      chemistry: { midSem: 26, ca1: 27, ca2: 26, ca3: 22, endSem: 54 },
      english: { midSem: 20, ca1: 22, ca2: 25, ca3: 18, endSem: 42 },
      computerScience: { midSem: 28, ca1: 29, ca2: 28, ca3: 30, endSem: 56 }
    },
    status: "Active"
  },
  {
    id: "STU002",
    name: "Sarah Connor",
    email: "sarah.connor@academy.edu",
    rollNumber: "R11B04",
    class: "Class 11B",
    attendance: 98,
    presentToday: true,
    marks: {
      math: { midSem: 18, ca1: 20, ca2: 22, ca3: 19, endSem: 40 },
      physics: { midSem: 20, ca1: 23, ca2: 21, ca3: 24, endSem: 44 },
      chemistry: { midSem: 19, ca1: 22, ca2: 20, ca3: 21, endSem: 42 },
      english: { midSem: 25, ca1: 26, ca2: 27, ca3: 24, endSem: 50 },
      computerScience: { midSem: 22, ca1: 24, ca2: 23, ca3: 20, endSem: 46 }
    },
    status: "Active"
  },
  {
    id: "STU003",
    name: "James Carter",
    email: "james.carter@academy.edu",
    rollNumber: "R10A15",
    class: "Class 10A",
    attendance: 64.2,
    presentToday: false,
    marks: {
      math: { midSem: 10, ca1: 12, ca2: 14, ca3: 8, endSem: 24 },
      physics: { midSem: 12, ca1: 15, ca2: 13, ca3: 10, endSem: 28 },
      chemistry: { midSem: 11, ca1: 13, ca2: 12, ca3: 9, endSem: 26 },
      english: { midSem: 14, ca1: 16, ca2: 15, ca3: 12, endSem: 30 },
      computerScience: { midSem: 12, ca1: 14, ca2: 13, ca3: 11, endSem: 27 }
    },
    status: "Active"
  },
  {
    id: "STU004",
    name: "Emily Watson",
    email: "emily.watson@academy.edu",
    rollNumber: "R12C09",
    class: "Class 12C",
    attendance: 96.8,
    presentToday: true,
    marks: {
      math: { midSem: 28, ca1: 29, ca2: 27, ca3: 28, endSem: 56 },
      physics: { midSem: 29, ca1: 30, ca2: 28, ca3: 29, endSem: 58 },
      chemistry: { midSem: 27, ca1: 28, ca2: 29, ca3: 26, endSem: 55 },
      english: { midSem: 26, ca1: 27, ca2: 28, ca3: 25, endSem: 54 },
      computerScience: { midSem: 29, ca1: 30, ca2: 29, ca3: 28, endSem: 57 }
    },
    status: "Active"
  }
];

// Helper to normalize subject marks to structured nested form
const normalizeSubjectMarks = (subMarks) => {
  if (subMarks && typeof subMarks === 'object') {
    return {
      midSem: Number(subMarks.midSem) || 0,
      ca1: Number(subMarks.ca1) || 0,
      ca2: Number(subMarks.ca2) || 0,
      ca3: Number(subMarks.ca3) || 0,
      endSem: Number(subMarks.endSem) || 0
    };
  }
  const val = Number(subMarks) || 0;
  return {
    midSem: Math.round(val * 0.3),
    ca1: Math.round(val * 0.3),
    ca2: Math.round(val * 0.3),
    ca3: Math.round(val * 0.3),
    endSem: Math.round(val * 0.6)
  };
};

// Helper to read students
const getStudents = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultSeedData, null, 2));
      return defaultSeedData;
    }
    const rawData = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(rawData || '[]');
  } catch (error) {
    console.error('Error reading students data file:', error);
    return [];
  }
};

// Helper to write students
const saveStudents = (students) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing students data file:', error);
    return false;
  }
};

// Static files routing
app.use(express.static(path.join(__dirname, 'public')));

// API Routes

// GET: All students
app.get('/api/students', (req, res) => {
  const students = getStudents();
  res.json(students);
});

// GET: Single student
app.get('/api/students/:id', (req, res) => {
  const students = getStudents();
  const student = students.find(s => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({ message: "Student not found." });
  }
  res.json(student);
});

// POST: Add new student
app.post('/api/students', (req, res) => {
  const { name, email, rollNumber, class: studentClass, attendance, marks, status, presentToday } = req.body;
  
  // Basic validation
  if (!name || !email || !rollNumber || !studentClass) {
    return res.status(400).json({ message: "Missing required fields (name, email, rollNumber, class)." });
  }

  const students = getStudents();

  // Check unique roll number
  const exists = students.some(s => s.rollNumber.toLowerCase() === rollNumber.toLowerCase());
  if (exists) {
    return res.status(400).json({ message: "A student with this Roll Number already exists." });
  }

  // Create new student structure
  const newStudent = {
    id: `STU${String(Date.now()).slice(-6)}`,
    name,
    email,
    rollNumber,
    class: studentClass,
    attendance: Number(attendance) || 0,
    presentToday: presentToday !== undefined ? Boolean(presentToday) : true,
    marks: {
      math: normalizeSubjectMarks(marks?.math),
      physics: normalizeSubjectMarks(marks?.physics),
      chemistry: normalizeSubjectMarks(marks?.chemistry),
      english: normalizeSubjectMarks(marks?.english),
      computerScience: normalizeSubjectMarks(marks?.computerScience)
    },
    status: status || "Active"
  };

  students.push(newStudent);
  if (saveStudents(students)) {
    res.status(201).json(newStudent);
  } else {
    res.status(500).json({ message: "Failed to save student record." });
  }
});

// PUT: Update student
app.put('/api/students/:id', (req, res) => {
  const students = getStudents();
  const studentIndex = students.findIndex(s => s.id === req.params.id);

  if (studentIndex === -1) {
    return res.status(404).json({ message: "Student not found." });
  }

  const { name, email, rollNumber, class: studentClass, attendance, marks, status, presentToday } = req.body;

  // Validate roll number uniqueness if changing
  if (rollNumber && rollNumber.toLowerCase() !== students[studentIndex].rollNumber.toLowerCase()) {
    const exists = students.some(s => s.rollNumber.toLowerCase() === rollNumber.toLowerCase());
    if (exists) {
      return res.status(400).json({ message: "A student with this Roll Number already exists." });
    }
  }

  // Merge updates
  const updatedStudent = {
    ...students[studentIndex],
    name: name !== undefined ? name : students[studentIndex].name,
    email: email !== undefined ? email : students[studentIndex].email,
    rollNumber: rollNumber !== undefined ? rollNumber : students[studentIndex].rollNumber,
    class: studentClass !== undefined ? studentClass : students[studentIndex].class,
    attendance: attendance !== undefined ? Number(attendance) : students[studentIndex].attendance,
    presentToday: presentToday !== undefined ? Boolean(presentToday) : students[studentIndex].presentToday,
    status: status !== undefined ? status : students[studentIndex].status,
    marks: marks !== undefined ? {
      math: marks.math !== undefined ? normalizeSubjectMarks(marks.math) : students[studentIndex].marks.math,
      physics: marks.physics !== undefined ? normalizeSubjectMarks(marks.physics) : students[studentIndex].marks.physics,
      chemistry: marks.chemistry !== undefined ? normalizeSubjectMarks(marks.chemistry) : students[studentIndex].marks.chemistry,
      english: marks.english !== undefined ? normalizeSubjectMarks(marks.english) : students[studentIndex].marks.english,
      computerScience: marks.computerScience !== undefined ? normalizeSubjectMarks(marks.computerScience) : students[studentIndex].marks.computerScience
    } : students[studentIndex].marks
  };

  students[studentIndex] = updatedStudent;
  if (saveStudents(students)) {
    res.json(updatedStudent);
  } else {
    res.status(500).json({ message: "Failed to save student record updates." });
  }
});

// DELETE: Remove student
app.delete('/api/students/:id', (req, res) => {
  const students = getStudents();
  const initialLength = students.length;
  const filteredStudents = students.filter(s => s.id !== req.params.id);

  if (filteredStudents.length === initialLength) {
    return res.status(404).json({ message: "Student not found." });
  }

  if (saveStudents(filteredStudents)) {
    res.json({ message: "Student successfully removed from directory.", id: req.params.id });
  } else {
    res.status(500).json({ message: "Failed to write database after deletion." });
  }
});

// Catch-all route to serve the Single Page HTML frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Start the server
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 STUDENT PORTAL SERVER IS ONLINE AT:`);
  console.log(`👉 http://localhost:${PORT}`);
  console.log(`=================================================`);
});
