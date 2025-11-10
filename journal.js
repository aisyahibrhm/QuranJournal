// renderer/journal.js
import { getSurahs } from "./api.js";

const reflectionsDiv = document.getElementById("reflections");

async function loadReflections() {
  const surahs = await getSurahs();
  const data = JSON.parse(localStorage.getItem("journals") || '{}');
  reflectionsDiv.innerHTML = '';

  if (Object.keys(data).length === 0) {
    reflectionsDiv.innerHTML = '<p>No reflections saved yet.</p>';
    return;
  }

  Object.entries(data)
    .sort((a,b) => new Date(b[1].updatedAt || 0) - new Date(a[1].updatedAt || 0))
    .forEach(([surahNum, entry]) => {
      const surahObj = surahs.find(s => String(s.number) === String(surahNum));
      const total = surahObj ? surahObj.numberOfAyahs : '?';
      const card = document.createElement('div');
      card.className = 'reflection-card';
      card.innerHTML = `
        <h3>Surah ${surahNum} • ${surahObj ? surahObj.englishName : ''}</h3>
        <p><strong>Ayahs Completed:</strong> ${entry.completed} / ${total}</p>
        <p><strong>Reflection:</strong> ${entry.notes || '(no notes)'}</p>
        <p><small>Saved: ${entry.updatedAt ? new Date(entry.updatedAt).toLocaleString() : '—'}</small></p>
        <div class="reflection-actions">
          <button class="nav-btn edit" data-surah="${surahNum}">Edit</button>
          <button class="nav-btn delete" data-surah="${surahNum}">Delete</button>
        </div>
      `;
      reflectionsDiv.appendChild(card);
    });

  document.querySelectorAll('.edit').forEach(btn => {
    btn.addEventListener('click', () => {
      localStorage.setItem('selectedSurah', btn.dataset.surah);
      window.location.href = 'surah.html';
    });
  });
  document.querySelectorAll('.delete').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this reflection?')) return;
      const data = JSON.parse(localStorage.getItem('journals') || '{}');
      delete data[btn.dataset.surah];
      localStorage.setItem('journals', JSON.stringify(data));
      loadReflections();
    });
  });
}

loadReflections();
