// renderer/dashboard.js
import { getSurahs } from "./api.js";

const cardsEl = document.getElementById('cards');
const recentEl = document.getElementById('recent');

async function loadDashboard() {
  const allSurahs = await getSurahs();
  const journals = JSON.parse(localStorage.getItem('journals') || '{}');

  // Stats
  const savedKeys = Object.keys(journals);
  const totalReflections = savedKeys.length;
  let totalCompletedAyahs = 0;
  let totalAyahs = 0;

  savedKeys.forEach(k => {
    const entry = journals[k];
    const s = allSurahs.find(x => String(x.number) === String(k));
    const t = s ? s.numberOfAyahs : 0;
    totalAyahs += t;
    totalCompletedAyahs += Math.min(entry.completed || 0, t);
  });

  const avgPercent = totalAyahs ? Math.round((totalCompletedAyahs / totalAyahs) * 100) : 0;

  // Cards
  cardsEl.innerHTML = `
    <div class="card">
      <h3>Total Surahs Reflected</h3>
      <p style="font-size:20px;font-weight:700">${Object.keys(journals).length}</p>
    </div>
    <div class="card">
      <h3>Total Reflections Saved</h3>
      <p style="font-size:20px;font-weight:700">${totalReflections}</p>
    </div>
    <div class="card">
      <h3>Average Completion</h3>
      <p style="font-size:20px;font-weight:700">${avgPercent}%</p>
    </div>
    <div class="card">
      <h3>Quote</h3>
      <p style="font-size:14px;">“Take small, consistent steps — even one ayah a day builds a life of light.”</p>
    </div>
  `;

  // Recent reflections (latest 3 by updatedAt)
  const recent = Object.entries(journals)
    .map(([k,v]) => ({ surah: k, entry: v }))
    .sort((a,b) => new Date(b.entry.updatedAt || 0) - new Date(a.entry.updatedAt || 0))
    .slice(0,3);

  recentEl.innerHTML = '';
  if (recent.length === 0) {
    recentEl.innerHTML = '<p>No reflections yet.</p>';
  } else {
    recent.forEach(r => {
      const s = allSurahs.find(x => String(x.number) === String(r.surah));
      const total = s ? s.numberOfAyahs : '?';
      const shortNote = (r.entry.notes || '').slice(0,140) + ((r.entry.notes || '').length > 140 ? '…' : '');
      const percent = total === '?' ? 0 : Math.round((r.entry.completed/total)*100);
      const card = document.createElement('div');
      card.className = 'reflection-card';
      card.innerHTML = `
        <h3>Surah ${r.surah} • ${s ? s.englishName : ''}</h3>
        <p><strong>Ayahs Completed:</strong> ${r.entry.completed} / ${total} (${percent}%)</p>
        <p><strong>Reflection:</strong> ${shortNote || '(no notes)'}</p>
        <div class="reflection-actions">
          <button class="nav-btn edit" data-surah="${r.surah}">Edit</button>
          <button class="nav-btn delete" data-surah="${r.surah}">Delete</button>
        </div>
      `;
      recentEl.appendChild(card);
    });
    // listeners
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
        loadDashboard();
      });
    });
  }
}

loadDashboard();
