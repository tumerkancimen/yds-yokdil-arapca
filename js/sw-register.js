if ('serviceWorker' in navigator) {
  var isCap = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (isCap) {
    // Yerel APK dosyaları zaten diskten sunulur; Service Worker APK güncellemelerini eski önbellekte kilitlemesin.
    window.addEventListener('load', function () {
      var hadCtrl = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        return Promise.all(regs.map(function (r) { return r.unregister(); }));
      }).then(function () {
        if (window.caches && caches.keys) {
          return caches.keys().then(function (ks) {
            return Promise.all(ks.map(function (k) { return caches.delete(k); }));
          });
        }
      }).then(function () {
        if (hadCtrl && !sessionStorage.getItem('yds-sw-cleaned')) {
          try { sessionStorage.setItem('yds-sw-cleaned', '1'); } catch (e) {}
          location.reload();
        }
      }).catch(function () {});
    });
  } else {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
}
