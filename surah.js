// renderer/surah.js
import { getSurahDetails } from "./api.js";

const titleEl = document.getElementById("surah-title");
const ayahListEl = document.getElementById("ayah-list");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const notesEl = document.getElementById("notes");
const completedEl = document.getElementById("completed");
const saveBtn = document.getElementById("save");
const backBtn = document.getElementById("back");
const viewBtn = document.getElementById("viewReflections");
const dashboardBtn = document.getElementById("dashboard");

const surahNum = localStorage.getItem("selectedSurah");
let currentSurah = null;
let currentAudio = null;

function clampCompleted(value, total) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(total, Math.floor(value)));
}

function showExceededAlert(total) {
  alert(`This surah has only ${total} ayah(s). Ayahs completed has been set to ${total}. 🎉`);
}

async function loadSurah() {
  if (!surahNum) {
    alert('No surah selected.');
    window.location.href = 'index.html';
    return;
  }

  const surah = await getSurahDetails(surahNum);
  if (!surah) {
    ayahListEl.innerHTML = '<p>Failed to load surah.</p>';
    return;
  }
  currentSurah = surah;

  titleEl.textContent = `${surah.englishName} (${surah.numberOfAyahs} Ayahs)`;

  ayahListEl.innerHTML = '';
  surah.ayahs.forEach(a => {
    const audioUrl = (a.audioSecondary && a.audioSecondary.length) ? a.audioSecondary[0] : (a.audio || null);

    const card = document.createElement('div');
    card.className = 'ayah-card';
    card.innerHTML = `
      <p class="ayah-text"><strong>${a.numberInSurah}.</strong> ${a.text}</p>
      <p class="ayah-translation">${a.translation || '-'}</p>
      ${audioUrl ? `<button class="audio-btn" data-audio="${audioUrl}">▶ Play</button>` : ''}
    `;
    ayahListEl.appendChild(card);
  });

  document.querySelectorAll('.audio-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const url = btn.dataset.audio;
      if (!url) return alert('Audio not available for this ayah.');
      if (currentAudio) {
        currentAudio.pause();
        try { currentAudio.currentTime = 0; } catch(e) {}
      }
      currentAudio = new Audio(url);
      currentAudio.volume = 0.85;
      currentAudio.play().catch(err => console.error('Audio play failed:', err));
    });
  });

  loadJournalToForm();
  updateProgressUI();
}

function loadJournalToForm() {
  const data = JSON.parse(localStorage.getItem('journals') || '{}');
  const entry = data[surahNum] || { notes: '', completed: 0 };
  if (currentSurah) {
    entry.completed = clampCompleted(Number(entry.completed || 0), currentSurah.numberOfAyahs);
  }
  notesEl.value = entry.notes || '';
  completedEl.value = entry.completed || 0;
}

function updateProgressUI() {
  if (!currentSurah) return;
  const data = JSON.parse(localStorage.getItem('journals') || '{}');
  const saved = data[surahNum] || {};
  const completed = clampCompleted(Number(saved.completed ?? completedEl.value ?? 0), currentSurah.numberOfAyahs);
  const total = currentSurah.numberOfAyahs || 1;
  const percent = Math.min(100, Math.round((completed / total) * 100));

  progressFill.style.width = percent + '%';
  progressText.textContent = `${percent}% completed`;
}

completedEl.addEventListener('input', () => {
  if (!currentSurah) return;
  const total = currentSurah.numberOfAyahs;
  let val = Number(completedEl.value || 0);
  if (val > total) {
    completedEl.value = total;
    showExceededAlert(total);
  } else if (val < 0) {
    completedEl.value = 0;
  } else {
    completedEl.value = Math.floor(val);
  }
  const percentLive = Math.min(100, Math.round((Number(completedEl.value) / total) * 100));
  progressFill.style.width = percentLive + '%';
  progressText.textContent = `${percentLive}% completed`;
});

saveBtn.addEventListener('click', () => {
  if (!currentSurah) return;
  const total = currentSurah.numberOfAyahs;
  let completed = clampCompleted(Number(completedEl.value || 0), total);
  if (completed > total) {
    completed = total;
    completedEl.value = total;
    showExceededAlert(total);
  }
  if (completed < 0) completed = 0;

  const notes = notesEl.value.trim();

  const data = JSON.parse(localStorage.getItem('journals') || '{}');
  data[surahNum] = { notes, completed, updatedAt: new Date().toISOString() };
  localStorage.setItem('journals', JSON.stringify(data));

  updateProgressUI();
  alert('Reflection saved.');
});

backBtn?.addEventListener('click', () => window.location.href = 'index.html');
viewBtn?.addEventListener('click', () => window.location.href = 'dashboard.html');
dashboardBtn?.addEventListener('click', () => window.location.href = 'dashboard.html');

loadSurah();
