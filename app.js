/* =====================================================
   CODECRAFT ACADEMY – MAIN APPLICATION LOGIC
   ===================================================== */

'use strict';

/* ── Course Data ──────────────────────────────────── */
const COURSES = [
  {
    id: 'js-mastery',
    title: 'JavaScript Mastery',
    tag: '⭐ Most Popular',
    emoji: '🟨',
    desc: 'From DOM fundamentals to async/await, closures, and modern ES2024 features. Build 5 real-world projects.',
    duration: '40 hrs',
    lectures: '120 lectures',
    level: 'Beginner → Pro',
    price: 1500,
    bg: 'linear-gradient(135deg, #2d2000, #1a1400)',
    featured: true,
    certificate: true,
  },
  {
    id: 'react-pro',
    title: 'React Pro',
    tag: 'Frontend',
    emoji: '⚛️',
    desc: 'Master React 18, hooks, Context API, Redux Toolkit, and deploy production-ready apps.',
    duration: '35 hrs',
    lectures: '95 lectures',
    level: 'Intermediate',
    price: 1500,
    bg: 'linear-gradient(135deg, #001a2d, #000d1a)',
    featured: false,
    certificate: true,
  },
  {
    id: 'node-backend',
    title: 'Node.js Backend',
    tag: 'Backend',
    emoji: '🟢',
    desc: 'Build scalable REST APIs with Node.js, Express, MongoDB, JWT auth and deployment strategies.',
    duration: '38 hrs',
    lectures: '105 lectures',
    level: 'Intermediate',
    price: 1500,
    bg: 'linear-gradient(135deg, #001a00, #000d00)',
    featured: false,
    certificate: true,
  },
  {
    id: 'fullstack',
    title: 'Full Stack Bundle',
    tag: '🔥 Best Value',
    emoji: '🚀',
    desc: 'Complete package: JS + React + Node + Database. Become a full-stack developer in 3 months.',
    duration: '80 hrs',
    lectures: '200 lectures',
    level: 'All Levels',
    price: 1500,
    bg: 'linear-gradient(135deg, #1a001a, #0d000d)',
    featured: false,
    certificate: true,
  },
];

/* ── State ────────────────────────────────────────── */
let enrollments = [];
let transactions = [];

/* ── Helpers ──────────────────────────────────────── */
function generateTxnId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'TXN-';
  for (let i = 0; i < 16; i++) {
    if (i === 4 || i === 8 || i === 12) id += '-';
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

function getCourseById(id) {
  return COURSES.find(c => c.id === id) || null;
}

/* ── Render Courses ───────────────────────────────── */
function renderCourses() {
  const grid = document.getElementById('coursesGrid');
  grid.innerHTML = '';

  COURSES.forEach((course, i) => {
    const isEnrolled = enrollments.some(e => e.courseId === course.id);
    const card = document.createElement('div');
    card.className = `course-card reveal${course.featured ? ' js-featured' : ''}`;
    card.style.animationDelay = `${i * 0.1}s`;

    card.innerHTML = `
      <div class="course-banner" style="background:${course.bg};">
        ${course.featured ? '<div class="featured-ribbon">⭐ Featured</div>' : ''}
        <span style="z-index:1;position:relative;">${course.emoji}</span>
      </div>
      <div class="course-body">
        <div class="course-tag">${course.tag}</div>
        <h3 class="course-title">${course.title}</h3>
        <p class="course-desc">${course.desc}</p>
        <div class="course-meta">
          <span>🕐 ${course.duration}</span>
          <span>📖 ${course.lectures}</span>
          <span>🎯 ${course.level}</span>
          ${course.certificate ? '<span>🏆 Certificate</span>' : ''}
        </div>
      </div>
      <div class="course-footer">
        <div class="course-price">₹${course.price.toLocaleString('en-IN')}<small>/ lifetime</small></div>
        ${isEnrolled
          ? '<span class="status-paid">✓ Enrolled</span>'
          : `<button class="btn-primary enroll-btn" onclick="preSelectCourse('${course.id}')">Enroll Now</button>`
        }
      </div>
    `;
    grid.appendChild(card);
  });
  observeReveal();
}

/* ── Render Enrollments ───────────────────────────── */
function renderEnrollments() {
  const container = document.getElementById('enrolledContainer');
  const empty = document.getElementById('emptyEnrolled');

  if (enrollments.length === 0) {
    container.innerHTML = '';
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'empty-state';
    emptyDiv.id = 'emptyEnrolled';
    emptyDiv.innerHTML = `
      <div class="empty-icon">📚</div>
      <h3>No Enrollments Yet</h3>
      <p>Register for a course to get started on your learning journey</p>
      <button class="btn-primary" onclick="openModal('registerModal')">Enroll Now</button>
    `;
    container.appendChild(emptyDiv);
    return;
  }

  container.innerHTML = '<div class="enrolled-grid" id="enrolledGrid"></div>';
  const grid = document.getElementById('enrolledGrid');

  enrollments.forEach((enrollment, i) => {
    const course = getCourseById(enrollment.courseId);
    if (!course) return;

    const card = document.createElement('div');
    card.className = 'enrolled-card reveal';
    card.style.animationDelay = `${i * 0.1}s`;

    card.innerHTML = `
      <div class="enrolled-header">
        <div class="enrolled-icon" style="background:${course.bg};">${course.emoji}</div>
        <div>
          <div class="enrolled-title">${course.title}</div>
          <div class="enrolled-subtitle">${enrollment.studentName}</div>
        </div>
      </div>
      <div class="enrolled-body">
        <div class="enrolled-info">
          <div class="info-item">
            <div class="info-label">Enrollment Date</div>
            <div class="info-value">${formatDate(enrollment.date)}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Course Level</div>
            <div class="info-value">${course.level}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Transaction ID</div>
            <div class="info-value" style="font-family:var(--font-mono);font-size:0.75rem;color:#06b6d4;word-break:break-all;">${enrollment.txnId}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Amount Paid</div>
            <div class="info-value" style="color:#10b981;">₹${course.price.toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>
      <div class="enrolled-footer">
        <span class="status-paid">✅ Fees Paid</span>
        <span style="font-size:0.8rem;color:var(--text-muted);">${course.duration} · ${course.lectures}</span>
      </div>
    `;
    grid.appendChild(card);
  });
  observeReveal();
}

/* ── Render Transactions ──────────────────────────── */
function renderTransactions() {
  const wrapper = document.getElementById('transactionTableWrapper');

  if (transactions.length === 0) {
    wrapper.innerHTML = `
      <div class="empty-state" id="emptyTransactions">
        <div class="empty-icon">💳</div>
        <h3>No Transactions</h3>
        <p>Complete a course purchase to see your transaction history</p>
      </div>
    `;
    return;
  }

  wrapper.innerHTML = `
    <table class="txn-table" id="txnTable">
      <thead>
        <tr>
          <th>#</th>
          <th>Transaction ID</th>
          <th>Student Name</th>
          <th>Course</th>
          <th>Amount</th>
          <th>Method</th>
          <th>Status</th>
          <th>Date & Time</th>
        </tr>
      </thead>
      <tbody id="txnTableBody"></tbody>
    </table>
  `;

  const tbody = document.getElementById('txnTableBody');

  transactions.forEach((txn, i) => {
    const course = getCourseById(txn.courseId);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="color:var(--text-muted);font-size:0.82rem;">${i + 1}</td>
      <td><span class="txn-id-cell">${txn.txnId}</span></td>
      <td style="font-weight:600;">${txn.studentName}</td>
      <td>${course ? course.title : txn.courseId}</td>
      <td style="font-weight:700;color:var(--primary);">₹${txn.amount.toLocaleString('en-IN')}</td>
      <td style="text-transform:capitalize;">${txn.method}</td>
      <td><span class="status-pill ${txn.status}">${txn.status === 'paid' ? '✅ ' : '⏳ '}${txn.status.toUpperCase()}</span></td>
      <td style="font-size:0.82rem;">${formatDate(txn.date)}</td>
    `;
    tbody.appendChild(tr);
  });
}

/* ── Modal Controls ───────────────────────────────── */
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.showModal ? modal.showModal() : (modal.open = true);
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.close ? modal.close() : (modal.open = false);
    document.body.style.overflow = '';
  }
}

function scrollTo(selector) {
  const el = document.querySelector(selector);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ── Pre-select Course in Form ────────────────────── */
function preSelectCourse(courseId) {
  const select = document.getElementById('course');
  if (select) select.value = courseId;
  openModal('registerModal');
}

/* ── Payment Method Toggle ────────────────────────── */
function initPaymentMethods() {
  const methods = document.querySelectorAll('.method-card');
  methods.forEach(card => {
    card.addEventListener('click', () => {
      methods.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });
}

/* ── Form Validation ──────────────────────────────── */
function validateForm() {
  let isValid = true;

  const fields = [
    { id: 'fullName', errorId: 'fullNameError', msg: 'Please enter your full name.' },
    { id: 'email',    errorId: 'emailError',    msg: 'Please enter a valid email address.' },
    { id: 'phone',    errorId: 'phoneError',    msg: 'Please enter your phone number.' },
    { id: 'course',   errorId: 'courseError',   msg: 'Please select a course.' },
  ];

  fields.forEach(({ id, errorId, msg }) => {
    const el = document.getElementById(id);
    const err = document.getElementById(errorId);
    if (!el.value.trim()) {
      err.textContent = msg;
      el.style.borderColor = 'var(--danger)';
      isValid = false;
    } else {
      err.textContent = '';
      el.style.borderColor = '';
    }
  });

  // Email format
  const email = document.getElementById('email');
  const emailErr = document.getElementById('emailError');
  if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    emailErr.textContent = 'Please enter a valid email address.';
    email.style.borderColor = 'var(--danger)';
    isValid = false;
  }

  // Terms
  const terms = document.getElementById('agreeTerms');
  const termsErr = document.getElementById('termsError');
  if (!terms.checked) {
    termsErr.textContent = 'You must agree to the terms & conditions.';
    isValid = false;
  } else {
    termsErr.textContent = '';
  }

  return isValid;
}

/* ── Handle Registration ──────────────────────────── */
async function handleRegistration(event) {
  event.preventDefault();

  if (!validateForm()) return;

  const submitBtn = document.getElementById('submitBtn');
  const submitText = document.getElementById('submitText');
  const spinner = document.getElementById('submitSpinner');

  // Loading state
  submitBtn.disabled = true;
  submitText.textContent = 'Processing Payment…';
  spinner.classList.remove('hidden');

  // Simulate payment processing
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Collect form data
  const form = document.getElementById('registerForm');
  const formData = new FormData(form);

  const studentName = formData.get('fullName').trim();
  const email = formData.get('email').trim();
  const phone = formData.get('phone').trim();
  const courseId = formData.get('course');
  const address = formData.get('address') || '';
  const payMethod = formData.get('payMethod') || 'upi';

  const course = getCourseById(courseId);
  const txnId = generateTxnId();
  const now = new Date().toISOString();

  // Create enrollment
  const enrollment = {
    id: `ENR-${Date.now()}`,
    txnId,
    courseId,
    studentName,
    email,
    phone,
    address,
    date: now,
    status: 'active',
  };

  // Create transaction
  const transaction = {
    txnId,
    courseId,
    studentName,
    email,
    amount: course.price,
    method: payMethod,
    status: 'paid',
    date: now,
  };

  enrollments.push(enrollment);
  transactions.push(transaction);

  // Reset spinner
  submitBtn.disabled = false;
  submitText.textContent = 'Pay ₹1500 & Enroll';
  spinner.classList.add('hidden');
  form.reset();
  document.querySelectorAll('.method-card').forEach((c, i) => {
    c.classList.toggle('active', i === 0);
  });

  closeModal('registerModal');

  // Populate success modal
  document.getElementById('successTxnId').textContent = txnId;
  document.getElementById('successCourse').textContent = course.title;
  document.getElementById('successDate').textContent = formatDate(now);

  // Re-render data
  renderCourses();
  renderEnrollments();
  renderTransactions();

  openModal('successModal');
}

/* ── Navbar Scroll Effect ─────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });
}

/* ── Mobile Menu ──────────────────────────────────── */
function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  menu.classList.toggle('open');
}

/* ── Scroll Reveal Observer ───────────────────────── */
function observeReveal() {
  const reveals = document.querySelectorAll('.reveal:not(.visible)');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => observer.observe(el));
}

/* ── Keyboard Accessibility for Modals ───────────── */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal('registerModal');
    closeModal('successModal');
  }
});

/* ── Smooth Anchor Scroll ─────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ── Load Demo Data ───────────────────────────────── */
function loadDemoData() {
  // Pre-populate with the JavaScript course as already enrolled & fees paid
  const txnId = 'TXN-DEMO-JS1500-PAID';
  const now = new Date('2025-06-13T09:00:00').toISOString();

  enrollments.push({
    id: 'ENR-DEMO-001',
    txnId,
    courseId: 'js-mastery',
    studentName: 'Vedant Ingle',
    email: 'vedant@example.com',
    phone: '+91 98765 43210',
    address: 'Pune, Maharashtra',
    date: now,
    status: 'active',
  });

  transactions.push({
    txnId,
    courseId: 'js-mastery',
    studentName: 'Vedant Ingle',
    email: 'vedant@example.com',
    amount: 1500,
    method: 'upi',
    status: 'paid',
    date: now,
  });
}

/* ── Init ─────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  loadDemoData();
  renderCourses();
  renderEnrollments();
  renderTransactions();
  initNavbar();
  initPaymentMethods();
  observeReveal();

  // Animate hero on load
  document.querySelectorAll('.animate-in').forEach(el => {
    el.style.animationPlayState = 'running';
  });
});
