/* ── MediConnect Pro – script.js ── */
/* Shared utility functions used across pages.
   The main app logic lives inside index.html */

// ── Date helpers ──
function today() {
  return new Date().toISOString().split('T')[0];
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

function formatTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ── Storage helpers ──
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage save failed:', e);
  }
}

function loadFromStorage(key) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    console.warn('Storage load failed:', e);
    return null;
  }
}

// ── Print prescription ──
function printRx(btn) {
  const card = btn.closest('.rx-card');
  if (!card) return;
  // Save HTML to localStorage for page2 to pick up
  localStorage.setItem('printRx', card.outerHTML);
  window.open('page2.html', '_blank');
}

// ── Text-to-Speech ──
function speak(btn, b64) {
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    btn.textContent = '🔊 Listen';
    return;
  }
  const text = decodeURIComponent(escape(atob(b64)));
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'en-IN';
  utt.rate = 0.95;
  utt.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const pref = voices.find(v => v.lang.startsWith('en')) || voices[0];
  if (pref) utt.voice = pref;
  btn.textContent = '⏹ Stop';
  utt.onend = () => { btn.textContent = '🔊 Listen'; };
  window.speechSynthesis.speak(utt);
}

// ── Export chat as text file ──
function exportChat(messages, patientName) {
  const text = messages.map(m => {
    const role = m.role === 'assistant' ? 'Dr. Mehta' : 'Patient';
    return `[${role}]: ${m.content}`;
  }).join('\n\n');

  const blob = new Blob([
    `MediConnect Pro – Consultation Export\n`,
    `Date: ${new Date().toLocaleString()}\n`,
    `Patient: ${patientName || '—'}\n\n`,
    text
  ], { type: 'text/plain' });

  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `consultation-${today()}.txt`;
  a.click();
}

// ── Age calculator ──
function calcAge(dob) {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob)) / (365.25 * 24 * 3600 * 1000));
}

// ── Debounce ──
function debounce(fn, delay) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}