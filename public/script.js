/* ==========================================================================
   Apex Student Management Portal - Core JS Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // 1. Application State
  // ==========================================================================
  let state = {
    students: [],
    activeView: 'dashboard',
    activeStudentForMarks: null,
    editingStudentId: null,
    deleteCandidateId: null,
    sortField: 'name',
    sortAscending: true,
    filters: {
      class: 'all',
      performance: 'all',
      attendance: 'all',
      search: ''
    }
  };

  // API base endpoint
  const API_BASE = '/api/students';

  // ==========================================================================
  // 2. DOM Cache Registry
  // ==========================================================================
  const UI = {
    // Navigation
    navItems: document.querySelectorAll('.menu-item'),
    views: document.querySelectorAll('.view-section'),
    pageTitle: document.getElementById('pageTitle'),
    currentDate: document.getElementById('currentDate'),
    globalSearch: document.getElementById('globalSearchInput'),
    
    // Sidebar Mobile Toggle
    appSidebar: document.getElementById('appSidebar'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileCloseBtn: document.getElementById('mobileCloseBtn'),
    
    // Theme Toggle
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    toggleText: document.querySelector('.toggle-text'),

    // Modals & Backdrops
    backdrop: document.getElementById('modalBackdrop'),
    studentModal: document.getElementById('studentFormModal'),
    deleteModal: document.getElementById('deleteConfirmModal'),
    
    // Student Form Entries
    studentForm: document.getElementById('studentEntryForm'),
    modalTitleText: document.getElementById('modalTitleText'),
    studentIdField: document.getElementById('student-id-field'),
    studentName: document.getElementById('student-name'),
    studentEmail: document.getElementById('student-email'),
    studentRoll: document.getElementById('student-roll'),
    studentClass: document.getElementById('student-class'),
    studentAttendance: document.getElementById('student-attendance'),
    studentStatus: document.getElementById('student-status'),
    
    // Expander Marks form
    expanderTriggerBtn: document.getElementById('expanderTriggerBtn'),
    expanderContent: document.getElementById('expanderContent'),
    marksExpander: document.querySelector('.marks-expander'),
    
    entryMath: document.getElementById('entry-math'),
    entryPhysics: document.getElementById('entry-physics'),
    entryChemistry: document.getElementById('entry-chemistry'),
    entryEnglish: document.getElementById('entry-english'),
    entryCS: document.getElementById('entry-cs'),
    
    // Dynamic Buttons
    quickAddStudentBtn: document.getElementById('quickAddStudentBtn'),
    btnCancelForm: document.getElementById('btnCancelForm'),
    modalCloseBtnIcon: document.getElementById('modalCloseBtn'),
    deleteCancelBtn: document.getElementById('deleteCancelBtn'),
    deleteConfirmBtn: document.getElementById('deleteConfirmBtn'),
    deleteStudentName: document.getElementById('deleteStudentName'),

    // Dashboard widgets
    statTotalStudents: document.getElementById('stat-total-students'),
    statAvgAttendance: document.getElementById('stat-avg-attendance'),
    statAvgMarks: document.getElementById('stat-avg-marks'),
    statTopStudent: document.getElementById('stat-top-student'),
    statTopGPA: document.getElementById('stat-top-gpa'),
    subjectGraphContainer: document.getElementById('subjectGraphContainer'),
    warningListContainer: document.getElementById('warningListContainer'),
    
    // Directory Panel
    filterClass: document.getElementById('filter-class'),
    filterPerformance: document.getElementById('filter-performance'),
    filterAttendance: document.getElementById('filter-attendance'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    studentsTableBody: document.getElementById('studentsTableBody'),
    studentsEmptyState: document.getElementById('studentsEmptyState'),
    studentsTable: document.getElementById('studentsTable'),
    tableHeaders: document.querySelectorAll('.students-table th.sortable'),

    // Attendance Registry
    attendanceTableBody: document.getElementById('attendanceTableBody'),
    todayPresentCount: document.getElementById('todayPresentCount'),

    // Marks Editor
    marksSearchInput: document.getElementById('marksSearchInput'),
    marksStudentPicker: document.getElementById('marksStudentPicker'),
    scoresEditorPanel: document.getElementById('scoresEditorPanel'),
    editorPlaceholder: document.getElementById('editorPlaceholder'),
    editorMainContent: document.getElementById('editorMainContent'),
    editorAvatar: document.getElementById('editorAvatar'),
    editorName: document.getElementById('editorName'),
    editorMeta: document.getElementById('editorMeta'),
    editorGradeBadge: document.getElementById('editorGradeBadge'),
    
    // Marks sliders
    sliderMath: document.getElementById('slider-math'),
    sliderPhysics: document.getElementById('slider-physics'),
    sliderChemistry: document.getElementById('slider-chemistry'),
    sliderCS: document.getElementById('slider-computerScience'),
    sliderEnglish: document.getElementById('slider-english'),
    valMath: document.getElementById('val-math'),
    valPhysics: document.getElementById('val-physics'),
    valChemistry: document.getElementById('val-chemistry'),
    valCS: document.getElementById('val-computerScience'),
    valEnglish: document.getElementById('val-english'),
    resetScoresBtn: document.getElementById('resetScoresBtn'),
    saveScoresBtn: document.getElementById('saveScoresBtn'),

    // Toasts
    toast: document.getElementById('notificationToast'),
    toastText: document.getElementById('notificationText')
  };

  // Set Current Date in Header
  const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  UI.currentDate.textContent = new Date().toLocaleDateString('en-US', dateOptions);

  // ==========================================================================
  // 3. Theme Controller
  // ==========================================================================
  function initTheme() {
    const savedTheme = localStorage.getItem('apex-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeUI(savedTheme);
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('apex-theme', newTheme);
    updateThemeUI(newTheme);
    showToast(`Switched to ${newTheme.toUpperCase()} mode.`);
  }

  function updateThemeUI(theme) {
    if (theme === 'dark') {
      UI.toggleText.textContent = 'Dark Mode';
    } else {
      UI.toggleText.textContent = 'Light Mode';
    }
  }

  UI.themeToggleBtn.addEventListener('click', toggleTheme);

  // ==========================================================================
  // 4. Toast Notifications
  // ==========================================================================
  let toastTimer = null;
  function showToast(message, isSuccess = true) {
    UI.toastText.textContent = message;
    const indicator = UI.toast.querySelector('.toast-indicator');
    
    if (isSuccess) {
      indicator.style.backgroundColor = 'var(--status-success)';
    } else {
      indicator.style.backgroundColor = 'var(--status-danger)';
    }

    UI.toast.classList.add('show');
    
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      UI.toast.classList.remove('show');
    }, 3000);
  }

  // ==========================================================================
  // 5. Sidebar Navigation (Single Page Experience)
  // ==========================================================================
  function switchView(targetView) {
    state.activeView = targetView;
    
    // Update Menu Items
    UI.navItems.forEach(item => {
      const match = item.getAttribute('data-target') === targetView;
      item.classList.toggle('active', match);
    });

    // Update Sections
    UI.views.forEach(section => {
      const match = section.id === `${targetView}-section`;
      section.classList.toggle('active', match);
    });

    // Update Title Banner
    const titles = {
      dashboard: 'Admin Dashboard Overview',
      students: 'Students Directory',
      attendance: 'Attendance Registry Panel',
      marks: 'Academic Grades & Performance'
    };
    UI.pageTitle.textContent = titles[targetView] || 'Apex Management Portal';

    // Collapse Sidebar on mobile if open
    UI.appSidebar.classList.remove('mobile-open');

    // Section specific setup
    if (targetView === 'dashboard') {
      renderDashboard();
    } else if (targetView === 'students') {
      renderStudentsTable();
    } else if (targetView === 'attendance') {
      renderAttendanceRegistry();
    } else if (targetView === 'marks') {
      renderMarksPortal();
    }
  }

  UI.navItems.forEach(item => {
    item.addEventListener('click', () => {
      const target = item.getAttribute('data-target');
      switchView(target);
    });
  });

  // Mobile Sidebars trigger
  UI.mobileMenuBtn.addEventListener('click', () => {
    UI.appSidebar.classList.add('mobile-open');
  });

  UI.mobileCloseBtn.addEventListener('click', () => {
    UI.appSidebar.classList.remove('mobile-open');
  });

  // ==========================================================================
  // 6. Data Fetching API wrappers
  // ==========================================================================
  async function loadData() {
    try {
      const response = await fetch(API_BASE);
      if (!response.ok) throw new Error('API server returned an error.');
      state.students = await response.json();
      
      // Update renders based on what is active
      if (state.activeView === 'dashboard') renderDashboard();
      else if (state.activeView === 'students') renderStudentsTable();
      else if (state.activeView === 'attendance') renderAttendanceRegistry();
      else if (state.activeView === 'marks') renderMarksPortal();

    } catch (error) {
      console.error('Error fetching students:', error);
      showToast('Could not sync data from server. Working offline.', false);
    }
  }

  // Initial Load
  initTheme();
  loadData();

  // ==========================================================================
  // 7. Modals / Form Dialog Handlers
  // ==========================================================================
  function openModal(modalName) {
    UI.backdrop.style.display = 'flex';
    if (modalName === 'student') {
      UI.studentModal.style.display = 'block';
      UI.deleteModal.style.display = 'none';
    } else if (modalName === 'delete') {
      UI.studentModal.style.display = 'none';
      UI.deleteModal.style.display = 'block';
    }
  }

  function closeModal() {
    UI.backdrop.style.display = 'none';
    UI.studentModal.style.display = 'none';
    UI.deleteModal.style.display = 'none';
    
    // Reset Student Form
    UI.studentForm.reset();
    UI.studentIdField.value = '';
    state.editingStudentId = null;
    state.deleteCandidateId = null;
    
    // Collapse Optional Marks
    UI.marksExpander.classList.remove('open');
  }

  // Trigger Close
  UI.btnCancelForm.addEventListener('click', closeModal);
  UI.modalCloseBtnIcon.addEventListener('click', closeModal);
  UI.deleteCancelBtn.addEventListener('click', closeModal);
  
  // Close on Backdrop click
  UI.backdrop.addEventListener('click', (e) => {
    if (e.target === UI.backdrop) closeModal();
  });

  // Expand Optional Form Section
  UI.expanderTriggerBtn.addEventListener('click', () => {
    UI.marksExpander.classList.toggle('open');
  });

  // Open Quick Add Student Modal
  UI.quickAddStudentBtn.addEventListener('click', () => {
    UI.modalTitleText.textContent = "Enroll New Student";
    UI.studentIdField.value = '';
    UI.studentForm.reset();
    UI.studentAttendance.value = '100';
    UI.studentStatus.value = 'Active';
    state.editingStudentId = null;
    openModal('student');
  });

  // Handle Form Submission (Add / Edit)
  UI.studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = UI.studentIdField.value;
    const payload = {
      name: UI.studentName.value.trim(),
      email: UI.studentEmail.value.trim(),
      rollNumber: UI.studentRoll.value.trim().toUpperCase(),
      class: UI.studentClass.value,
      attendance: parseFloat(UI.studentAttendance.value) || 0,
      status: UI.studentStatus.value,
      marks: {
        math: parseInt(UI.entryMath.value) || 0,
        physics: parseInt(UI.entryPhysics.value) || 0,
        chemistry: parseInt(UI.entryChemistry.value) || 0,
        english: parseInt(UI.entryEnglish.value) || 0,
        computerScience: parseInt(UI.entryCS.value) || 0
      }
    };

    try {
      let response;
      if (id) {
        // Edit flow
        response = await fetch(`${API_BASE}/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // Create flow
        response = await fetch(API_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Operation failed.');
      }

      showToast(id ? `Record for ${payload.name} modified successfully.` : `Enrolled ${payload.name} successfully.`);
      closeModal();
      await loadData();
      
    } catch (error) {
      console.error('Form execution error:', error);
      showToast(error.message, false);
    }
  });

  // Edit Action Triggered from Table Rows
  window.editStudent = (id) => {
    const student = state.students.find(s => s.id === id);
    if (!student) return;

    UI.modalTitleText.textContent = `Modify Student: ${student.name}`;
    UI.studentIdField.value = student.id;
    UI.studentName.value = student.name;
    UI.studentEmail.value = student.email;
    UI.studentRoll.value = student.rollNumber;
    UI.studentClass.value = student.class;
    UI.studentAttendance.value = student.attendance;
    UI.studentStatus.value = student.status;

    // Load Marks values
    UI.entryMath.value = student.marks?.math || 0;
    UI.entryPhysics.value = student.marks?.physics || 0;
    UI.entryChemistry.value = student.marks?.chemistry || 0;
    UI.entryEnglish.value = student.marks?.english || 0;
    UI.entryCS.value = student.marks?.computerScience || 0;

    state.editingStudentId = id;
    openModal('student');
  };

  // Delete Action Triggered from Table Rows
  window.deleteStudent = (id) => {
    const student = state.students.find(s => s.id === id);
    if (!student) return;

    UI.deleteStudentName.textContent = student.name;
    state.deleteCandidateId = id;
    openModal('delete');
  };

  // Confirm Deletion Flow
  UI.deleteConfirmBtn.addEventListener('click', async () => {
    if (!state.deleteCandidateId) return;
    const id = state.deleteCandidateId;
    const student = state.students.find(s => s.id === id);
    
    try {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete student.');

      showToast(`Student record for ${student ? student.name : 'Unknown'} has been deleted.`);
      closeModal();
      
      // If we deleted the student active in the marks panel, clear it
      if (state.activeStudentForMarks && state.activeStudentForMarks.id === id) {
        state.activeStudentForMarks = null;
      }
      
      await loadData();
    } catch (error) {
      console.error(error);
      showToast('Could not complete deletion request.', false);
    }
  });

  // ==========================================================================
  // 8. View Renderers
  // ==========================================================================
  
  // ==========================================================================
  // 8. View Renderers & Structured Marks Math Engine
  // ==========================================================================
  
  // CORE FORMULA: Calculate subject score out of 100 based on components and attendance percentage
  function calculateSubjectScore(subjectMarks, attendancePercent) {
    if (!subjectMarks || typeof subjectMarks !== 'object') {
      return Number(subjectMarks) || 0;
    }
    
    // Attendance Weight (5 Marks max)
    let attendanceWeight = 0;
    if (attendancePercent >= 95) attendanceWeight = 5;
    else if (attendancePercent >= 90) attendanceWeight = 4;
    else if (attendancePercent >= 85) attendanceWeight = 3;
    else if (attendancePercent >= 80) attendanceWeight = 2;
    else if (attendancePercent >= 75) attendanceWeight = 1;

    // CA Weight (25 Marks max, taking best 2 of 3 CA tests)
    const ca1 = Number(subjectMarks.ca1) || 0;
    const ca2 = Number(subjectMarks.ca2) || 0;
    const ca3 = Number(subjectMarks.ca3) || 0;
    
    const caScores = [ca1, ca2, ca3].sort((a, b) => b - a);
    const bestTwoSum = caScores[0] + caScores[1];
    const caWeight = (bestTwoSum / 60) * 25; // max score of best 2 is 30+30 = 60

    // Mid Sem Weight (25 Marks max, linear scale from raw out of 30)
    const midSem = Number(subjectMarks.midSem) || 0;
    const midWeight = (midSem / 30) * 25;

    // End Sem Weight (45 Marks max, linear scale from raw out of 60)
    const endSem = Number(subjectMarks.endSem) || 0;
    const endWeight = (endSem / 60) * 45;

    return attendanceWeight + caWeight + midWeight + endWeight;
  }

  // HELPER: Retrieve computed subject score for a student
  function getSubjectScore(student, subjectName) {
    const subjectMarks = student.marks?.[subjectName];
    return calculateSubjectScore(subjectMarks, student.attendance);
  }

  // HELPER: Calculate average marks for a student record across 5 subjects
  function calculateStudentAverage(student) {
    const subjects = ['math', 'physics', 'chemistry', 'computerScience', 'english'];
    let sum = 0;
    subjects.forEach(sub => {
      sum += getSubjectScore(student, sub);
    });
    return sum / subjects.length;
  }

  // HELPER: Calculate total marks for a student record (out of 500)
  function calculateStudentTotal(student) {
    const subjects = ['math', 'physics', 'chemistry', 'computerScience', 'english'];
    let sum = 0;
    subjects.forEach(sub => {
      sum += getSubjectScore(student, sub);
    });
    return Math.round(sum);
  }

  // HELPER: Convert overall score into letter grade
  function getLetterGrade(avg) {
    if (avg >= 90) return 'A+';
    if (avg >= 80) return 'A';
    if (avg >= 70) return 'B';
    if (avg >= 50) return 'C';
    return 'F';
  }

  // HELPER: Format Initials
  function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  // DYNAMIC ACCOMPANIMENT: Get current active state marks from sliders
  function getSubjectMarksFromSliders(subjectName) {
    return {
      midSem: parseInt(document.getElementById(`slider-${subjectName}-mid`).value) || 0,
      ca1: parseInt(document.getElementById(`slider-${subjectName}-ca1`).value) || 0,
      ca2: parseInt(document.getElementById(`slider-${subjectName}-ca2`).value) || 0,
      ca3: parseInt(document.getElementById(`slider-${subjectName}-ca3`).value) || 0,
      endSem: parseInt(document.getElementById(`slider-${subjectName}-end`).value) || 0
    };
  }

  // DYNAMIC ACCOMPANIMENT: Update single subject's UI and return calculated score
  function updateSubjectUILive(subjectName, attendancePercent) {
    const marks = getSubjectMarksFromSliders(subjectName);
    
    let attendanceWeight = 0;
    if (attendancePercent >= 95) attendanceWeight = 5;
    else if (attendancePercent >= 90) attendanceWeight = 4;
    else if (attendancePercent >= 85) attendanceWeight = 3;
    else if (attendancePercent >= 80) attendanceWeight = 2;
    else if (attendancePercent >= 75) attendanceWeight = 1;
    
    const caScores = [marks.ca1, marks.ca2, marks.ca3].sort((a, b) => b - a);
    const bestTwoSum = caScores[0] + caScores[1];
    const caWeight = (bestTwoSum / 60) * 25;
    
    const midWeight = (marks.midSem / 30) * 25;
    const endWeight = (marks.endSem / 60) * 45;
    
    const totalScore = attendanceWeight + caWeight + midWeight + endWeight;
    const grade = getLetterGrade(totalScore);
    
    // Update labels and values
    document.getElementById(`val-${subjectName}-mid`).textContent = marks.midSem;
    document.getElementById(`val-${subjectName}-ca1`).textContent = marks.ca1;
    document.getElementById(`val-${subjectName}-ca2`).textContent = marks.ca2;
    document.getElementById(`val-${subjectName}-ca3`).textContent = marks.ca3;
    document.getElementById(`val-${subjectName}-end`).textContent = marks.endSem;
    
    // Summary subtitle
    document.getElementById(`summary-${subjectName}`).textContent = `Mid: ${marks.midSem} | CA (Best 2): ${bestTwoSum} | End: ${marks.endSem}`;
    
    // Badge
    const badge = document.getElementById(`badge-${subjectName}`);
    badge.textContent = `${Math.round(totalScore)} / 100 (${grade})`;
    
    badge.className = 'subject-badge';
    if (grade === 'F') badge.classList.add('grade-f');
    else if (grade === 'C') badge.classList.add('grade-c');
    
    // Weight indicators
    document.getElementById(`weight-${subjectName}-mid`).textContent = `Weight: ${midWeight.toFixed(1)} / 25`;
    document.getElementById(`weight-${subjectName}-ca`).textContent = `CA (Best 2) Weight: ${caWeight.toFixed(1)} / 25`;
    document.getElementById(`weight-${subjectName}-end`).textContent = `Weight: ${endWeight.toFixed(1)} / 45`;
    
    // Breakdown box
    document.getElementById(`breakdown-${subjectName}-attendance`).textContent = `${attendanceWeight} / 5`;
    document.getElementById(`breakdown-${subjectName}-ca`).textContent = `${caWeight.toFixed(1)} / 25`;
    document.getElementById(`breakdown-${subjectName}-mid`).textContent = `${midWeight.toFixed(1)} / 25`;
    document.getElementById(`breakdown-${subjectName}-end`).textContent = `${endWeight.toFixed(1)} / 45`;

    return totalScore;
  }

  // DYNAMIC ACCOMPANIMENT: Update the entire editor panel with live recalculations
  function updateGlobalEditorMetricsLive(student) {
    const subjects = ['math', 'physics', 'chemistry', 'computerScience', 'english'];
    let totalSum = 0;
    subjects.forEach(sub => {
      totalSum += updateSubjectUILive(sub, student.attendance);
    });
    
    const avgScore = totalSum / subjects.length;
    const letter = getLetterGrade(avgScore);
    
    UI.editorGradeBadge.textContent = letter;
    UI.editorGradeBadge.className = 'grade-badge-large';
    if (letter === 'F') UI.editorGradeBadge.classList.add('grade-f');
    else if (letter === 'C') UI.editorGradeBadge.classList.add('grade-c');
    
    const totalPoints = Math.round(totalSum);
    UI.editorMeta.textContent = `${student.class} • Roll No: ${student.rollNumber} • Total: ${totalPoints}/500 (${avgScore.toFixed(1)}%)`;
  }

  // DYNAMIC ACCOMPANIMENT: Bind values and real-time live preview update hooks
  function initSubjectSliders(subjectName, subjectMarks, student) {
    const midSlider = document.getElementById(`slider-${subjectName}-mid`);
    const ca1Slider = document.getElementById(`slider-${subjectName}-ca1`);
    const ca2Slider = document.getElementById(`slider-${subjectName}-ca2`);
    const ca3Slider = document.getElementById(`slider-${subjectName}-ca3`);
    const endSlider = document.getElementById(`slider-${subjectName}-end`);

    midSlider.value = subjectMarks?.midSem || 0;
    ca1Slider.value = subjectMarks?.ca1 || 0;
    ca2Slider.value = subjectMarks?.ca2 || 0;
    ca3Slider.value = subjectMarks?.ca3 || 0;
    endSlider.value = subjectMarks?.endSem || 0;

    const onSliderInput = () => {
      updateGlobalEditorMetricsLive(student);
    };
    
    midSlider.oninput = onSliderInput;
    ca1Slider.oninput = onSliderInput;
    ca2Slider.oninput = onSliderInput;
    ca3Slider.oninput = onSliderInput;
    endSlider.oninput = onSliderInput;
  }

  // ACCORDION CONTROL: Open and close card headers
  window.toggleSubjectAccordion = (subjectName) => {
    const subjects = ['math', 'physics', 'chemistry', 'computerScience', 'english'];
    subjects.forEach(sub => {
      const card = document.getElementById(`card-${sub}`);
      const body = document.getElementById(`body-${sub}`);
      if (sub === subjectName) {
        const isActive = card.classList.contains('active');
        card.classList.toggle('active', !isActive);
        body.style.display = isActive ? 'none' : 'block';
      } else {
        card.classList.remove('active');
        body.style.display = 'none';
      }
    });
  };

  // RENDER: Dashboard Panel Widgets
  function renderDashboard() {
    const count = state.students.length;
    UI.statTotalStudents.textContent = count;

    if (count === 0) {
      UI.statAvgAttendance.textContent = '0%';
      UI.statAvgMarks.textContent = '0%';
      UI.statTopStudent.textContent = 'None';
      UI.statTopGPA.textContent = '0% Avg';
      UI.subjectGraphContainer.innerHTML = `<div class="empty-state"><p>Enrolled records empty. Add student profiles to initialize dashboard widgets.</p></div>`;
      UI.warningListContainer.innerHTML = `<div class="empty-state"><p>No critical warnings detected.</p></div>`;
      return;
    }

    // Average Attendance
    const totalAttendance = state.students.reduce((sum, s) => sum + s.attendance, 0);
    const avgAttendance = (totalAttendance / count).toFixed(1);
    UI.statAvgAttendance.textContent = `${avgAttendance}%`;

    // Average Marks
    const studentAverages = state.students.map(s => calculateStudentAverage(s));
    const cumulativeAvg = (studentAverages.reduce((sum, val) => sum + val, 0) / count).toFixed(1);
    UI.statAvgMarks.textContent = `${cumulativeAvg}%`;

    // Top Student Finder
    let topStudentIndex = 0;
    let maxAvg = -1;
    studentAverages.forEach((avg, idx) => {
      if (avg > maxAvg) {
        maxAvg = avg;
        topStudentIndex = idx;
      }
    });
    
    const topStudent = state.students[topStudentIndex];
    UI.statTopStudent.textContent = topStudent.name;
    UI.statTopGPA.textContent = `${maxAvg.toFixed(1)}% Avg (${getLetterGrade(maxAvg)})`;

    // Subject Performance Graph Computations
    const subjects = ['math', 'physics', 'chemistry', 'computerScience', 'english'];
    const subjectLabels = {
      math: 'Mathematics',
      physics: 'Physics',
      chemistry: 'Chemistry',
      computerScience: 'Computer Science',
      english: 'English Literature'
    };

    let subjectSums = { math: 0, physics: 0, chemistry: 0, computerScience: 0, english: 0 };
    state.students.forEach(s => {
      subjects.forEach(sub => {
        subjectSums[sub] += getSubjectScore(s, sub);
      });
    });

    let graphHTML = '';
    subjects.forEach(sub => {
      const avgScore = Math.round(subjectSums[sub] / count);
      graphHTML += `
        <div class="subject-bar-row">
          <div class="subject-row-info">
            <span class="subject-name">${subjectLabels[sub]}</span>
            <span class="subject-percent">${avgScore}%</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${avgScore}%"></div>
          </div>
        </div>
      `;
    });
    UI.subjectGraphContainer.innerHTML = graphHTML;

    // Critical Alerts Warning List (Attendance < 75%)
    const atRiskStudents = state.students.filter(s => s.attendance < 75);
    
    if (atRiskStudents.length === 0) {
      UI.warningListContainer.innerHTML = `
        <div class="empty-state" style="padding: 20px 10px;">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--status-success)" stroke-width="1.5" style="width: 32px; height:32px; margin-bottom:8px;">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <p style="font-size:0.8rem;">All profiles fulfill attendance benchmarks.</p>
        </div>
      `;
    } else {
      let warningsHTML = '';
      atRiskStudents.slice(0, 4).forEach(s => {
        warningsHTML += `
          <div class="warning-item">
            <div class="warning-student-details">
              <span class="warning-name">${s.name}</span>
              <span class="warning-class">${s.class} • ${s.rollNumber}</span>
            </div>
            <span class="warning-badge">${s.attendance.toFixed(1)}%</span>
          </div>
        `;
      });
      UI.warningListContainer.innerHTML = warningsHTML;
    }
  }

  // RENDER: Students Directory Table View
  function renderStudentsTable() {
    let filtered = [...state.students];

    // Class filters
    if (state.filters.class !== 'all') {
      filtered = filtered.filter(s => s.class === state.filters.class);
    }

    // Performance tiers filters
    if (state.filters.performance !== 'all') {
      filtered = filtered.filter(s => {
        const avg = calculateStudentAverage(s);
        if (state.filters.performance === 'top') return avg >= 90;
        if (state.filters.performance === 'passing') return avg >= 50 && avg < 90;
        if (state.filters.performance === 'at-risk') return avg < 50;
        return true;
      });
    }

    // Attendance alerts filters
    if (state.filters.attendance !== 'all') {
      filtered = filtered.filter(s => {
        if (state.filters.attendance === 'excellent') return s.attendance >= 90;
        if (state.filters.attendance === 'good') return s.attendance >= 75 && s.attendance < 90;
        if (state.filters.attendance === 'warning') return s.attendance < 75;
        return true;
      });
    }

    // Search query matching (Roll, Name, Email)
    if (state.filters.search) {
      const q = state.filters.search.toLowerCase();
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(q) || 
        s.rollNumber.toLowerCase().includes(q) || 
        s.email.toLowerCase().includes(q)
      );
    }

    // Apply Sorting
    filtered.sort((a, b) => {
      let valA, valB;

      if (state.sortField === 'averageMarks') {
        valA = calculateStudentAverage(a);
        valB = calculateStudentAverage(b);
      } else {
        valA = a[state.sortField];
        valB = b[state.sortField];
      }

      if (typeof valA === 'string') {
        return state.sortAscending 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return state.sortAscending 
          ? valA - valB 
          : valB - valA;
      }
    });

    // Populate Body
    if (filtered.length === 0) {
      UI.studentsTableBody.innerHTML = '';
      UI.studentsTable.style.display = 'none';
      UI.studentsEmptyState.style.display = 'flex';
      return;
    }

    UI.studentsTable.style.display = 'table';
    UI.studentsEmptyState.style.display = 'none';

    let tableHTML = '';
    filtered.forEach(s => {
      const initials = getInitials(s.name);
      const avgMark = calculateStudentAverage(s);
      
      // Attendance color markers
      let healthClass = '';
      if (s.attendance >= 90) healthClass = '';
      else if (s.attendance >= 75) healthClass = 'warning';
      else healthClass = 'danger';

      tableHTML += `
        <tr>
          <td>
            <div class="table-profile-cell">
              <div class="profile-avatar">${initials}</div>
              <div>
                <div class="profile-name">${s.name}</div>
                <div class="profile-email">${s.email}</div>
              </div>
            </div>
          </td>
          <td><code>${s.rollNumber}</code></td>
          <td>${s.class}</td>
          <td>
            <div class="health-track-wrapper">
              <span class="health-percent">${s.attendance.toFixed(1)}%</span>
              <div class="health-bar-track">
                <div class="health-bar-fill ${healthClass}" style="width: ${s.attendance}%"></div>
              </div>
            </div>
          </td>
          <td><strong>${avgMark.toFixed(1)}%</strong> <span style="font-size:0.8rem; color:var(--text-muted);">(${calculateStudentTotal(s)}/500, ${getLetterGrade(avgMark)})</span></td>
          <td>
            <span class="status-pill ${s.status.toLowerCase()}">${s.status}</span>
          </td>
          <td>
            <div class="table-actions">
              <button class="table-action-btn edit-btn" onclick="editStudent('${s.id}')" aria-label="Edit student record">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button class="table-action-btn delete-btn" onclick="deleteStudent('${s.id}')" aria-label="Delete student record">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    });

    UI.studentsTableBody.innerHTML = tableHTML;
  }

  // TABLE FILTERS / SORT CONTROLS LISTENERS
  UI.filterClass.addEventListener('change', (e) => {
    state.filters.class = e.target.value;
    renderStudentsTable();
  });
  
  UI.filterPerformance.addEventListener('change', (e) => {
    state.filters.performance = e.target.value;
    renderStudentsTable();
  });
  
  UI.filterAttendance.addEventListener('change', (e) => {
    state.filters.attendance = e.target.value;
    renderStudentsTable();
  });

  UI.resetFiltersBtn.addEventListener('click', () => {
    UI.filterClass.value = 'all';
    UI.filterPerformance.value = 'all';
    UI.filterAttendance.value = 'all';
    state.filters.class = 'all';
    state.filters.performance = 'all';
    state.filters.attendance = 'all';
    state.filters.search = '';
    UI.globalSearch.value = '';
    renderStudentsTable();
    showToast('Directory filter constraints cleared.');
  });

  UI.globalSearch.addEventListener('input', (e) => {
    const query = e.target.value;
    state.filters.search = query;
    if (UI.marksSearchInput) {
      UI.marksSearchInput.value = query;
    }
    
    if (state.activeView === 'students') {
      renderStudentsTable();
    } else if (state.activeView === 'marks') {
      renderPickerList(query);
    } else if (state.activeView === 'attendance') {
      renderAttendanceRegistry();
    }
  });

  // Table Column Headers Sort logic
  UI.tableHeaders.forEach(th => {
    th.addEventListener('click', () => {
      const field = th.getAttribute('data-sort');
      if (state.sortField === field) {
        state.sortAscending = !state.sortAscending;
      } else {
        state.sortField = field;
        state.sortAscending = true;
      }

      // Update Sort Visual Arrows
      UI.tableHeaders.forEach(header => {
        const iconSpan = header.querySelector('.sort-icon');
        if (header === th) {
          iconSpan.textContent = state.sortAscending ? '↑' : '↓';
          header.style.color = 'var(--text-main)';
        } else {
          iconSpan.textContent = '⇅';
          header.style.color = 'var(--text-muted)';
        }
      });

      renderStudentsTable();
    });
  });

  // RENDER: Daily Attendance Ledger List
  function renderAttendanceRegistry() {
    let listHTML = '';
    let presentCount = 0;

    if (state.students.length === 0) {
      UI.attendanceTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center p-20 text-muted">
            No enrolled students to register. Use the Quick Add student utility to enroll.
          </td>
        </tr>
      `;
      UI.todayPresentCount.textContent = '0';
      return;
    }

    let filtered = [...state.students];
    if (state.filters.search) {
      const q = state.filters.search.toLowerCase();
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(q) || 
        s.rollNumber.toLowerCase().includes(q)
      );
    }

    const totalPresent = state.students.filter(s => s.presentToday !== false).length;

    if (filtered.length === 0) {
      UI.attendanceTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center p-20 text-muted">
            No student records matched your search query.
          </td>
        </tr>
      `;
      UI.todayPresentCount.textContent = `${totalPresent} / ${state.students.length}`;
      return;
    }

    filtered.forEach((s, idx) => {
      const initials = getInitials(s.name);
      
      // Determine if currently present today based on the persistent presentToday property.
      const isChecked = s.presentToday !== false;
      if (isChecked) presentCount++;

      // Attendance level health badge
      let alertClass = '';
      if (s.attendance >= 90) alertClass = 'status-pill active';
      else if (s.attendance >= 75) alertClass = 'status-pill graduated';
      else alertClass = 'status-pill suspended';

      let attendanceBadgeLabel = s.attendance >= 90 ? 'Excellent' : s.attendance >= 75 ? 'Good' : 'Critical';

      listHTML += `
        <tr>
          <td>
            <div class="table-profile-cell">
              <div class="profile-avatar">${initials}</div>
              <div>
                <div class="profile-name">${s.name}</div>
                <div class="profile-email">${s.rollNumber}</div>
              </div>
            </div>
          </td>
          <td>${s.class}</td>
          <td><strong>${s.attendance.toFixed(1)}%</strong></td>
          <td>
            <span class="${alertClass}">${attendanceBadgeLabel}</span>
          </td>
          <td>
            <div class="attendance-toggle-switch">
              <span class="toggle-label-text present-label">Present</span>
              <label class="switch-control" aria-label="Toggle attendance for ${s.name}">
                <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleStudentPresence('${s.id}', this.checked)">
                <span class="switch-slider"></span>
              </label>
              <span class="toggle-label-text absent-label">Absent</span>
            </div>
          </td>
        </tr>
      `;
    });

    UI.attendanceTableBody.innerHTML = listHTML;
    UI.todayPresentCount.textContent = `${presentCount} / ${state.students.length}`;
  }

  // ATTENDANCE DYNAMIC SWIPE TRIGGER
  window.toggleStudentPresence = async (id, isPresent) => {
    const student = state.students.find(s => s.id === id);
    if (!student) return;

    // Simulate real calculations: 
    // If present, add small increments of 1.2% to cumulative attendance. 
    // If absent, subtract 2.5% from cumulative attendance. Cap at 0-100.
    let newAttendance = student.attendance;
    if (isPresent) {
      newAttendance = Math.min(100, student.attendance + 1.2);
    } else {
      newAttendance = Math.max(0, student.attendance - 2.5);
    }

    try {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          attendance: newAttendance,
          presentToday: isPresent
        })
      });

      if (!response.ok) throw new Error('API Sync Failed.');
      
      const updated = await response.json();
      
      // Update local cache
      const index = state.students.findIndex(s => s.id === id);
      if (index !== -1) state.students[index] = updated;

      // Reactively render totals and toast warning if attendance falls
      renderAttendanceRegistry();
      
      if (newAttendance < 75 && student.attendance >= 75) {
        showToast(`Warning: ${student.name}'s attendance has fallen to Critical level!`, false);
      } else {
        showToast(`Attendance updated for ${student.name}.`);
      }

    } catch (err) {
      console.error(err);
      showToast('Offline sync failure during registry check.', false);
    }
  };

  // RENDER: Grades / Marks Portal View
  function renderMarksPortal() {
    renderPickerList();
    UI.marksSearchInput.value = '';
    
    if (state.activeStudentForMarks) {
      loadStudentIntoEditor(state.activeStudentForMarks.id);
    } else {
      UI.editorPlaceholder.style.display = 'flex';
      UI.editorMainContent.style.display = 'none';
    }
  }

  // RENDER: Helper Picker Lists
  function renderPickerList(query = '') {
    let pickerHTML = '';
    let filteredList = [...state.students];

    if (query) {
      const q = query.toLowerCase();
      filteredList = filteredList.filter(s => s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q));
    }

    if (filteredList.length === 0) {
      UI.marksStudentPicker.innerHTML = `<li class="text-center p-15 text-muted" style="font-size:0.8rem;">No students matched query</li>`;
      return;
    }

    filteredList.forEach(s => {
      const activeClass = state.activeStudentForMarks && state.activeStudentForMarks.id === s.id ? 'active' : '';
      const avgMark = calculateStudentAverage(s);
      
      pickerHTML += `
        <li class="picker-item ${activeClass}" onclick="loadStudentIntoEditor('${s.id}')">
          <div class="avatar-circle" style="width:30px; height:30px; font-size:0.75rem;">${getInitials(s.name)}</div>
          <div class="picker-info">
            <span class="picker-name">${s.name}</span>
            <span class="picker-meta">${s.class} • ${calculateStudentTotal(s)}/500 (${avgMark.toFixed(0)}%)</span>
          </div>
        </li>
      `;
    });
    UI.marksStudentPicker.innerHTML = pickerHTML;
  }

  // Load selected Student into detail editor
  window.loadStudentIntoEditor = (id) => {
    const student = state.students.find(s => s.id === id);
    if (!student) return;

    state.activeStudentForMarks = student;
    
    // UI Swap
    UI.editorPlaceholder.style.display = 'none';
    UI.editorMainContent.style.display = 'flex';

    // Rerender active class indicator on picking list
    const items = UI.marksStudentPicker.querySelectorAll('.picker-item');
    const filteredList = state.students.filter(s => {
      const q = UI.marksSearchInput.value.toLowerCase();
      return s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q);
    });
    
    items.forEach((item, idx) => {
      const targetStudent = filteredList[idx];
      item.classList.toggle('active', targetStudent && targetStudent.id === id);
    });

    // Populate static fields
    UI.editorAvatar.textContent = getInitials(student.name);
    UI.editorName.textContent = student.name;

    // Populate sliders and tags
    const marks = student.marks || {};
    initSubjectSliders('math', marks.math, student);
    initSubjectSliders('physics', marks.physics, student);
    initSubjectSliders('chemistry', marks.chemistry, student);
    initSubjectSliders('computerScience', marks.computerScience, student);
    initSubjectSliders('english', marks.english, student);

    // Initial update to populate all numbers and live breakdown boxes
    updateGlobalEditorMetricsLive(student);
  };

  // Custom Grades Search
  UI.marksSearchInput.addEventListener('input', (e) => {
    const query = e.target.value;
    state.filters.search = query;
    if (UI.globalSearch) {
      UI.globalSearch.value = query;
    }
    renderPickerList(query);
  });

  // Revert Scores to Saved
  UI.resetScoresBtn.addEventListener('click', () => {
    if (!state.activeStudentForMarks) return;
    loadStudentIntoEditor(state.activeStudentForMarks.id);
    showToast('Reverted modifications back to original parameters.');
  });

  // Save modified scores
  UI.saveScoresBtn.addEventListener('click', async () => {
    if (!state.activeStudentForMarks) return;
    const student = state.activeStudentForMarks;

    const payload = {
      marks: {
        math: getSubjectMarksFromSliders('math'),
        physics: getSubjectMarksFromSliders('physics'),
        chemistry: getSubjectMarksFromSliders('chemistry'),
        computerScience: getSubjectMarksFromSliders('computerScience'),
        english: getSubjectMarksFromSliders('english')
      }
    };

    try {
      const response = await fetch(`${API_BASE}/${student.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('API failed to store marks.');

      const updated = await response.json();
      
      // Update local state cache
      const index = state.students.findIndex(s => s.id === student.id);
      if (index !== -1) state.students[index] = updated;
      state.activeStudentForMarks = updated;

      // Live calculate and update metrics
      const newAvg = calculateStudentAverage(updated);
      UI.editorMeta.textContent = `${updated.class} • Roll No: ${updated.rollNumber} • Total: ${calculateStudentTotal(updated)}/500 (${newAvg.toFixed(1)}%)`;
      UI.editorGradeBadge.textContent = getLetterGrade(newAvg);
      
      UI.editorGradeBadge.className = 'grade-badge-large';
      const letter = getLetterGrade(newAvg);
      if (letter === 'F') UI.editorGradeBadge.classList.add('grade-f');
      else if (letter === 'C') UI.editorGradeBadge.classList.add('grade-c');

      renderPickerList(UI.marksSearchInput.value);
      showToast(`Saved grades for ${student.name}. Average is now ${newAvg.toFixed(1)}% (${letter}).`);

    } catch (err) {
      console.error(err);
      showToast('Could not save modifications to database server.', false);
    }
  });

});
