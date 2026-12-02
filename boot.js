                                                                
                    
                                                  
                             
                                              
                                         
                                                                          
                                           
                                                       
(function () {
  'use strict';
                                                                                         
  var BASE = new URL('./', document.currentScript ? document.currentScript.src : location.href).href;
  var meta = document.querySelector('meta[name="app-id"]');
  var APP_ID = (meta && meta.content) || '';
  var REPAIR_KEY = APP_ID + ':repaired-at';
  var WAIT_MS = window.__bootWaitMs || 8000;              
  var failed = false;

                                                  
  function isMyRegistration(reg) { return reg.scope === BASE; }
                                                      
                                                           
  function isMyCache(name) {
    return (APP_ID !== '' && name.indexOf(APP_ID + '-') === 0) || name.slice(-BASE.length) === BASE;
  }

  function repair() {
    var jobs = [];
    if ('serviceWorker' in navigator) {
      jobs.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
        return Promise.all(regs.filter(isMyRegistration).map(function (r) { return r.unregister(); }));
      }));
    }
    if (window.caches) {
      jobs.push(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(isMyCache).map(function (k) { return caches.delete(k); }));
      }));
    }
    return Promise.all(jobs).catch(function () {}).then(function () { location.reload(); });
  }

  function showBox() {
    var box = document.getElementById('boot-error');
    if (!box) return;
    box.hidden = false;
    document.getElementById('boot-repair').onclick = function () {
      box.textContent = 'なおしています…';
      repair();
    };
  }

  function onStartFailed() {
    if (failed || window.__appStarted) return;
    failed = true;
    var last = 0;
    try { last = Number(sessionStorage.getItem(REPAIR_KEY)) || 0; } catch {                   }
    if (Date.now() - last > 2 * 60 * 1000) {
      try { sessionStorage.setItem(REPAIR_KEY, String(Date.now())); } catch {          }
      repair();
    } else {
      showBox();
    }
  }

                  
  window.addEventListener('error', function () {
    if (!window.__appStarted) setTimeout(onStartFailed, 300);
  });
                               
  window.addEventListener('load', function () { setTimeout(onStartFailed, WAIT_MS); });
})();
