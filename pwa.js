(function () {
  'use strict';
  var installButton = document.getElementById('install-app-btn');
  var deferredPrompt = null;

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./service-worker.js').catch(function (error) {
        console.error('Service Worker registration failed:', error);
      });
    });
  }
  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }
  if (!installButton) return;
  if (isStandalone()) installButton.hidden = true;

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    installButton.hidden = false;
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    installButton.hidden = true;
  });
  installButton.addEventListener('click', async function () {
    if (isStandalone()) { installButton.hidden = true; return; }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      var choice = await deferredPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') installButton.hidden = true;
      deferredPrompt = null;
      return;
    }
    var ua = navigator.userAgent || '';
    var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS) {
      window.alert('ホーム画面に追加してアプリのように使えます。\n\n1. Safariの共有ボタンをタップ\n2.「ホーム画面に追加」を選択\n3. 右上の「追加」をタップ');
    } else if (!window.isSecureContext) {
      window.alert('インストール機能を使うには、HTTPSで公開されたページを開いてください。');
    } else {
      window.alert('このブラウザでは、まだインストールの準備ができていません。\nページを一度再読み込みしてから、ブラウザのメニューに「アプリをインストール」または「ホーム画面に追加」が表示されるかご確認ください。');
    }
  });
})();
