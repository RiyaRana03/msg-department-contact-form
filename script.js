
const COMMON_FIELDS = {
  top: [
    { name: 'name', label: 'Full name', type: 'text', required: true,
      pattern: /^[A-Za-z][A-Za-z .'-]{1,}$/, patternMsg: 'Enter a valid name (letters only).' },
    { name: 'email', label: 'Email', type: 'email', required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, patternMsg: 'Enter a valid email address.' }
  ],
  bottom: [
    { name: 'message', label: 'Message', type: 'textarea', required: true, full: true,
      pattern: /^[\s\S]{10,}$/, patternMsg: 'Message must be at least 10 characters.' }
  ]
};

const DEPARTMENTS = {
  sales: {
    label: 'Sales',
    sub: 'Plans & pricing',
    icon: 'fa-chart-line',
    reply: 'within 4 working hours',
    fields: [
      { name: 'company', label: 'Company name', type: 'text', required: true,
        pattern: /^.{2,}$/, patternMsg: 'Enter your company name.' },
      { name: 'teamSize', label: 'Team size', type: 'select', required: true,
        options: ['1-10', '11-50', '51-200', '200+'] },
      { name: 'budget', label: 'Budget range', type: 'select', required: true, full: true,
        options: ['Under $1,000', '$1,000 - $5,000', '$5,000 - $20,000', '$20,000+'] }
    ]
  },
  support: {
    label: 'Support',
    sub: 'Help with orders',
    icon: 'fa-headset',
    reply: 'within 1 hour',
    fields: [
      { name: 'ticketId', label: 'Order / Ticket ID', type: 'text', required: true,
        pattern: /^[A-Za-z0-9-]{5,15}$/, patternMsg: 'Use 5-15 letters, numbers or hyphens.' },
      { name: 'priority', label: 'Priority', type: 'select', required: true,
        options: ['Low', 'Medium', 'High', 'Urgent'] },
      { name: 'screenshot', label: 'Screenshot (optional)', type: 'file', required: false, full: true,
        accept: ['image/png', 'image/jpeg'], acceptText: 'PNG or JPG', maxMB: 5 }
    ]
  },
  careers: {
    label: 'Careers',
    sub: 'Join our team',
    icon: 'fa-briefcase',
    reply: 'within 3 working days',
    fields: [
      { name: 'role', label: 'Role', type: 'select', required: true,
        options: ['Frontend Developer', 'Backend Developer', 'UI/UX Designer', 'Marketing Executive', 'Other'] },
      { name: 'linkedin', label: 'LinkedIn URL', type: 'url', required: true,
        pattern: /^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/.+/i,
        patternMsg: 'Enter a valid LinkedIn link (https://linkedin.com/in/...).' },
      { name: 'resume', label: 'Resume (PDF)', type: 'file', required: true, full: true,
        accept: ['application/pdf'], acceptText: 'PDF', maxMB: 2 }
    ]
  }
};


const OFFICE_HOURS = [
  null,            // Sun
  [540, 1080],     // Mon 9:00 - 18:00
  [540, 1080],     // Tue
  [540, 1080],     // Wed
  [540, 1080],     // Thu
  [540, 1080],     // Fri
  [600, 840]       // Sat 10:00 - 14:00
];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIMEZONE = 'Asia/Kolkata';


const form = document.getElementById('contactForm');
const picker = document.getElementById('picker');
const commonTop = document.getElementById('commonTop');
const commonBottom = document.getElementById('commonBottom');
const deptFields = document.getElementById('deptFields');
const submitBtn = document.getElementById('submitBtn');
const successBox = document.getElementById('success');

let currentDept = 'sales';


function createField(cfg) {
  const wrap = document.createElement('div');
  wrap.className = 'field' + (cfg.full ? ' field--full' : '');
  wrap.dataset.name = cfg.name;

  const label = document.createElement('label');
  label.htmlFor = 'f-' + cfg.name;
  label.textContent = cfg.label;
  if (cfg.required) {
    const star = document.createElement('span');
    star.className = 'req';
    star.textContent = '*';
    label.appendChild(star);
  }

  let input;
  if (cfg.type === 'textarea') {
    input = document.createElement('textarea');
    input.rows = 4;
  } else if (cfg.type === 'select') {
    input = document.createElement('select');
    const first = new Option('Select...', '');
    input.add(first);
    cfg.options.forEach(function (o) { input.add(new Option(o, o)); });
  } else {
    input = document.createElement('input');
    input.type = cfg.type;
    if (cfg.type === 'file') input.accept = cfg.accept.join(',');
  }
  input.id = 'f-' + cfg.name;
  input.name = cfg.name;

  const err = document.createElement('span');
  err.className = 'error';
  err.id = 'e-' + cfg.name;
  input.setAttribute('aria-describedby', err.id);

  wrap.append(label, input);
  if (cfg.type === 'file') {
    const hint = document.createElement('span');
    hint.className = 'hint';
    hint.textContent = cfg.acceptText + ', max ' + cfg.maxMB + ' MB';
    wrap.appendChild(hint);
  }
  wrap.appendChild(err);

  const clear = function () { showError(wrap, ''); };
  input.addEventListener('input', clear);
  input.addEventListener('change', clear);

  return wrap;
}

function renderCommon() {
  COMMON_FIELDS.top.forEach(function (f) { commonTop.appendChild(createField(f)); });
  COMMON_FIELDS.bottom.forEach(function (f) { commonBottom.appendChild(createField(f)); });
}

function renderDeptFields() {
  deptFields.innerHTML = '';
  DEPARTMENTS[currentDept].fields.forEach(function (f) {
    deptFields.appendChild(createField(f));
  });
}

function renderPicker() {
  picker.innerHTML = '';
  Object.keys(DEPARTMENTS).forEach(function (key) {
    const d = DEPARTMENTS[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dept' + (key === currentDept ? ' is-active' : '');
    btn.dataset.dept = key;
    btn.setAttribute('aria-pressed', key === currentDept);
    btn.innerHTML = '<i class="fa-solid ' + d.icon + '"></i><span>' + d.label + '</span><small>' + d.sub + '</small>';
    picker.appendChild(btn);
  });
}

picker.addEventListener('click', function (e) {
  const btn = e.target.closest('.dept');
  if (!btn || btn.dataset.dept === currentDept) return;
  currentDept = btn.dataset.dept;
  renderPicker();
  renderDeptFields();
});


function showError(wrap, msg) {
  wrap.classList.toggle('has-error', Boolean(msg));
  wrap.querySelector('.error').textContent = msg;
}

function validateField(cfg, input) {
  if (cfg.type === 'file') {
    const file = input.files[0];
    if (!file) return cfg.required ? 'Please choose a file.' : '';
    if (cfg.accept.indexOf(file.type) === -1) return 'Only ' + cfg.acceptText + ' files are allowed.';
    if (file.size > cfg.maxMB * 1024 * 1024) return 'File is too big (max ' + cfg.maxMB + ' MB).';
    return '';
  }
  const value = input.value.trim();
  if (!value) return cfg.required ? 'This field is required.' : '';
  if (cfg.pattern && !cfg.pattern.test(value)) return cfg.patternMsg;
  return '';
}

function validateList(list) {
  let firstBad = null;
  list.forEach(function (cfg) {
    const wrap = form.querySelector('.field[data-name="' + cfg.name + '"]');
    if (!wrap) return; // not on screen = not validated
    const input = wrap.querySelector('input, select, textarea');
    const msg = validateField(cfg, input);
    showError(wrap, msg);
    if (msg && !firstBad) firstBad = input;
  });
  return firstBad;
}

form.addEventListener('submit', function (e) {
  e.preventDefault();

  const active = DEPARTMENTS[currentDept];
  const all = COMMON_FIELDS.top.concat(active.fields, COMMON_FIELDS.bottom);
  const firstBad = validateList(all);
  if (firstBad) { firstBad.focus(); return; }


  const data = new FormData(form);
  data.append('department', currentDept);


  submitBtn.disabled = true;
  submitBtn.querySelector('.btn__text').textContent = 'Sending...';

  setTimeout(function () {
    document.getElementById('successTitle').textContent =
      'Thanks, ' + data.get('name').split(' ')[0] + '!';
    document.getElementById('successText').textContent =
      'Your message to ' + active.label + ' is received. Expect a reply ' + active.reply + '.';
    form.hidden = true;
    successBox.hidden = false;
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn__text').textContent = 'Send message';
  }, 700);
});

document.getElementById('againBtn').addEventListener('click', function () {
  form.reset();
  document.querySelectorAll('.field.has-error').forEach(function (w) { showError(w, ''); });
  successBox.hidden = true;
  form.hidden = false;
});


function getIndiaNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
  }).formatToParts(new Date());
  const get = function (t) { return parts.find(function (p) { return p.type === t; }).value; };
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
  return { day: day, mins: mins };
}

function fmtTime(m) {
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  return ((h + 11) % 12 + 1) + ':' + mm + ' ' + (h >= 12 ? 'PM' : 'AM');
}

function renderHours(today) {
  const list = document.getElementById('hoursList');
  list.innerHTML = '';
  OFFICE_HOURS.forEach(function (h, i) {
    const li = document.createElement('li');
    if (i === today) li.className = 'today';
    const name = document.createElement('span');
    name.textContent = DAY_NAMES[i];
    const time = document.createElement('span');
    time.textContent = h ? fmtTime(h[0]) + ' - ' + fmtTime(h[1]) : 'Closed';
    if (!h) time.className = 'off';
    li.append(name, time);
    list.appendChild(li);
  });
}

function updateStatus() {
  const now = getIndiaNow();
  const hours = OFFICE_HOURS[now.day];
  const badge = document.getElementById('badge');
  const note = document.getElementById('statusNote');
  const isOpen = hours && now.mins >= hours[0] && now.mins < hours[1];

  badge.textContent = isOpen ? 'Office open now' : 'Office closed';
  badge.className = 'badge ' + (isOpen ? 'badge--open' : 'badge--closed');

  if (isOpen) {
    note.textContent = 'Open until ' + fmtTime(hours[1]) + ' today.';
  } else {
    for (let i = 0; i < 8; i++) {
      const d = (now.day + i) % 7;
      const h = OFFICE_HOURS[d];
      if (h && (i > 0 || now.mins < h[0])) {
        const when = i === 0 ? 'today' : (i === 1 ? 'tomorrow' : DAY_NAMES[d]);
        note.textContent = 'Opens ' + when + ' at ' + fmtTime(h[0]) + '.';
        break;
      }
    }
  }
  renderHours(now.day);
}


renderPicker();
renderCommon();
renderDeptFields();
updateStatus();
setInterval(updateStatus, 60000); 