(() => {
 const player = document.querySelector('.diaryPlayer');
 const list = Array.from(document.querySelectorAll('.memory'));
 const video = player.querySelector('video');
 const image = player.querySelector('img');
 const error = player.querySelector('.filmError');
 const modes = player.querySelectorAll('.format button');
 const [prev, next] = player.querySelectorAll('.cinemaNav button');
 const caption = player.querySelector('.cinemaNav span');
 const count = player.querySelector('.cinemaNav small');
 let current = 0, photo = false;

 function show(index, asPhoto) {
  current = (index + list.length) % list.length;
  photo = asPhoto;
  const item = list[current];
  const poster = item.querySelector('img');
  const label = item.querySelector('span').textContent;
  caption.textContent = label;
  count.textContent = (current + 1) + ' / ' + list.length;
  player.querySelectorAll('a').forEach(link => link.href = item.href);
  modes[0].setAttribute('aria-pressed', !photo);
  modes[1].setAttribute('aria-pressed', photo);
  image.alt = poster.alt;
  image.src = poster.src;
  image.hidden = !photo;
  video.hidden = photo;
  video.pause();
  error.hidden = true;
  if (photo) return;

  video.setAttribute('aria-label', label);
  if (video.getAttribute('src') !== item.dataset.clip) {
   video.poster = poster.src;
   video.src = item.dataset.clip;
  }
  // Start only after an explicit viewer action. Native controls remain available.
  video.play().catch(() => {
   if (video.error && !photo && player.open) error.hidden = false;
  });
 }

 list.forEach((item, index) => item.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !player.showModal) return;
  event.preventDefault();
  player.showModal();
  show(index, false);
 }));
 video.addEventListener('error', () => {
  if (video.hasAttribute('src') && !photo) error.hidden = false;
 });
 modes.forEach((mode, i) => mode.onclick = () => {
  if (photo !== Boolean(i)) show(current, Boolean(i));
 });
 prev.onclick = () => show(current - 1, photo);
 next.onclick = () => show(current + 1, photo);
 player.querySelector('.dismiss').onclick = () => player.close();
 player.addEventListener('click', e => {
  if (e.target !== player) return;
  const b = player.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) player.close();
 });
 player.addEventListener('keydown', e => {
  if (e.target === video || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'ArrowLeft') prev.click();
  if (e.key === 'ArrowRight') next.click();
 });
 player.addEventListener('close', () => {
  if (player.open) return;
  video.pause();
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.load();
 });
 document.addEventListener('visibilitychange', () => {
  if (document.hidden) video.pause();
 });
 window.addEventListener('pagehide', () => {
  if (player.open) player.close();
 });
})();