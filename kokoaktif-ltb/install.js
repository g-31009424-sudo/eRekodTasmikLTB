'use strict';

const install = document.getElementById('install');
const status = document.getElementById('status');
const appleHelp = document.getElementById('apple-help');
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const nativeInstallAvailable = typeof navigator.install === 'function';
const appleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (/Mac/i.test(navigator.platform) && navigator.maxTouchPoints > 1);
let installPrompt = null;

function announce(message) {
  status.textContent = message;
  status.hidden = false;
}

if (standalone && navigator.onLine) {
  window.location.replace(document.getElementById('open-app').href);
} else if (!standalone) {
  appleHelp.hidden = !appleMobile;
  install.hidden = appleMobile || (!nativeInstallAvailable && !('onbeforeinstallprompt' in window));
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  install.hidden = false;
  install.disabled = false;
  install.dataset.ready = 'true';
  status.hidden = true;
});

window.addEventListener('appinstalled', () => {
  installPrompt = null;
  install.hidden = true;
  announce('KokoAktif LTB telah dipasang. Buka melalui ikon aplikasi.');
});

install.addEventListener('click', async () => {
  if (!installPrompt && !nativeInstallAvailable) {
    announce('Dialog pemasangan belum tersedia. Muat semula halaman ini dalam Chrome atau Edge dan cuba lagi.');
    return;
  }
  const prompt = installPrompt;
  installPrompt = null;
  install.disabled = true;
  delete install.dataset.ready;
  try {
    if (prompt) await prompt.prompt();
    else await navigator.install();
    if (!prompt || (await prompt.userChoice).outcome === 'accepted') {
      install.hidden = true;
      announce('Pemasangan dipilih dalam pelayar. Ikon tersedia apabila pemasangan selesai.');
    } else {
      announce('Pemasangan dibatalkan. Cikgu masih boleh buka KokoAktif LTB di sini.');
    }
  } catch (error) {
    announce(error.name === 'AbortError'
      ? 'Pemasangan dibatalkan. Cikgu masih boleh buka KokoAktif LTB di sini.'
      : 'Dialog pemasangan tidak dapat dibuka. Muat semula halaman ini dan cuba lagi.');
  } finally {
    install.disabled = false;
  }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(() => {});
}
