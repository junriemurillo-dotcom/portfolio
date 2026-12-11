/* Certificate viewer
   Opens a SoloLearn certificate in a pop-up on the same page
   instead of a new tab, with "View on SoloLearn" and
   "Download PDF" buttons.
*/
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('cert-modal');
  if (!modal) return;

  const cards = [...document.querySelectorAll('.badge-card')];
  const title = document.getElementById('cert-modal-title');
  const img = document.getElementById('cert-modal-img');
  const meta = document.getElementById('cert-modal-meta');
  const sololearn = document.getElementById('cert-sololearn');
  const download = document.getElementById('cert-download');
  const closeBtn = document.getElementById('cert-close');
  let current = 0;

  // Build the Prev / counter / Next bar and put it under the certificate image
  const nav = document.createElement('div');
  nav.className = 'cert-nav';
  nav.innerHTML = `
    <button type="button" class="btn btn-small" id="cert-prev" aria-label="Previous certificate">◀ Prev</button>
    <span class="cert-count" id="cert-count" aria-live="polite"></span>
    <button type="button" class="btn btn-small" id="cert-next" aria-label="Next certificate">Next ▶</button>`;
  img.insertAdjacentElement('afterend', nav);
  const count = nav.querySelector('#cert-count');

  // Show the certificate at position i (wraps around: after the last comes the first)
  const show = (i) => {
    current = (i + cards.length) % cards.length;
    const cert = cards[current].dataset;
    title.textContent = cert.title;
    img.src = cert.img;
    img.alt = `SoloLearn certificate: ${cert.title}, awarded to Junrie Murillo`;
    meta.textContent = `SoloLearn · Issued ${cert.date} · Certificate ID: ${cert.id}`;
    sololearn.href = `https://www.sololearn.com/certificates/${cert.id}`;
    download.href = cert.pdf;
    count.textContent = `${current + 1} / ${cards.length}`;
  };

  const openCert = (i) => {
    show(i);
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');      // fallback for very old browsers
  };

  const closeCert = () => {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  };

  // Open the clicked certificate
  document.querySelectorAll('[data-open-cert]').forEach(button => {
    button.addEventListener('click', () => openCert(cards.indexOf(button.closest('.badge-card'))));
  });

  nav.querySelector('#cert-prev').addEventListener('click', () => show(current - 1));
  nav.querySelector('#cert-next').addEventListener('click', () => show(current + 1));
  closeBtn.addEventListener('click', closeCert);

  // Clicking the dark background (outside the box) closes the viewer
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCert();
  });

  // ← → keys flip certificates while the viewer is open (Esc closes it automatically)
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); show(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });
});