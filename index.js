// renderer/index.js
import { getSurahs } from "./api.js";

const surahList = document.getElementById("surah-list");
const search = document.getElementById("search");

async function loadSurahs() {
  const surahs = await getSurahs();
  renderSurahs(surahs);

  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    const filtered = surahs.filter(s => s.englishName.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
    renderSurahs(filtered);
  });
}

function renderSurahs(list) {
  surahList.innerHTML = "";
  if (!list || list.length === 0) {
    surahList.innerHTML = "<p>No Surahs found.</p>";
    return;
  }

  list.forEach(surah => {
    const card = document.createElement('div');
    card.className = 'surah-card';
    card.innerHTML = `
      <h2>${surah.number}. ${surah.englishName}</h2>
      <p><strong>${surah.englishNameTranslation}</strong></p>
      <p>${surah.numberOfAyahs} Ayahs • ${surah.revelationType}</p>
    `;
    card.addEventListener('click', () => {
      localStorage.setItem('selectedSurah', surah.number);
      window.location.href = 'surah.html';
    });
    surahList.appendChild(card);
  });
}

loadSurahs();
