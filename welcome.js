// renderer/welcome.js
const audio = document.getElementById('bg-audio');
audio.volume = 0.45;
audio.play().catch(()=>{ /* will play on user click if blocked */ });

document.getElementById('start').addEventListener('click', () => {
  audio.play().catch(()=>{});
  window.location.href = 'index.html';
});
