// renderer/api.js
const API_BASE = "https://api.alquran.cloud/v1";

export async function getSurahs() {
  try {
    const res = await fetch(`${API_BASE}/surah`);
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.error('getSurahs error', err);
    return [];
  }
}

export async function getSurahDetails(number) {
  try {
    // English (Asad) translation endpoint includes ayah translation field
    const res = await fetch(`${API_BASE}/surah/${number}/en.asad`);
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.error('getSurahDetails error', err);
    return null;
  }
}
