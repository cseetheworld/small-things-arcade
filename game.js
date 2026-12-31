/* Small Things Arcade — all game logic. Image paths are
   relative (./assets/...) so the folder works as-is on
   GitHub Pages, including under a /<repo>/ subpath. */
/* Small Things Arcade shell: level select, unlocks, best score/time.
   Progress is kept in localStorage where the browser allows it, with a
   graceful in-memory fallback so the arcade always works. */
window.Arcade = (function(){
  "use strict";
  var KEY = "small-things-arcade-v1";
  var store = {unlocked:[1], completed:[], best:{18:0}, bestTime21:null,
               bestMoves22:null, bestTime22:null, best49:0, best31:0, best2:0, best5:0, best30:0,
               bestMoves1:null, bestTime1:null, best9:0, best11:0, bestTime11:null, best16:0, best28:0, best37:0, best38:0, best3:0, best32:0, best43:0, best25:0};
  try{
    var raw = window.localStorage.getItem(KEY);
    if (raw){
      var parsed = JSON.parse(raw);
      if (parsed && parsed.unlocked && parsed.unlocked.length){
        store.unlocked = parsed.unlocked;
        store.completed = parsed.completed || [];
        store.best = parsed.best || {18:0};
        if (typeof store.best[18] !== "number") store.best[18] = 0;
        store.bestTime21 = (typeof parsed.bestTime21 === "number") ? parsed.bestTime21 : null;
        store.bestMoves22 = (typeof parsed.bestMoves22 === "number") ? parsed.bestMoves22 : null;
        store.bestTime22 = (typeof parsed.bestTime22 === "number") ? parsed.bestTime22 : null;
        store.best49 = (typeof parsed.best49 === "number") ? parsed.best49 : 0;
        store.best31 = (typeof parsed.best31 === "number") ? parsed.best31 : 0;
        store.best2 = (typeof parsed.best2 === "number") ? parsed.best2 : 0;
        /* The driving level was briefly Chapter 48; its best score
           now belongs to Chapter 5. Keep the higher value if a
           save somehow carries both. */
        store.best5 = Math.max(
          (typeof parsed.best5 === "number") ? parsed.best5 : 0,
          (typeof parsed.best48 === "number") ? parsed.best48 : 0);
        store.best30 = (typeof parsed.best30 === "number") ? parsed.best30 : 0;
        store.bestMoves1 = (typeof parsed.bestMoves1 === "number") ? parsed.bestMoves1 : null;
        store.bestTime1 = (typeof parsed.bestTime1 === "number") ? parsed.bestTime1 : null;
        store.best9 = (typeof parsed.best9 === "number") ? parsed.best9 : 0;
        store.best11 = (typeof parsed.best11 === "number") ? parsed.best11 : 0;
        store.bestTime11 = (typeof parsed.bestTime11 === "number") ? parsed.bestTime11 : null;
        store.best16 = (typeof parsed.best16 === "number") ? parsed.best16 : 0;
        store.best28 = (typeof parsed.best28 === "number") ? parsed.best28 : 0;
        store.best37 = (typeof parsed.best37 === "number") ? parsed.best37 : 0;
        store.best38 = (typeof parsed.best38 === "number") ? parsed.best38 : 0;
        store.best3 = (typeof parsed.best3 === "number") ? parsed.best3 : 0;
        store.best32 = (typeof parsed.best32 === "number") ? parsed.best32 : 0;
        store.best43 = (typeof parsed.best43 === "number") ? parsed.best43 : 0;
        store.best25 = (typeof parsed.best25 === "number") ? parsed.best25 : 0;
      }
    }
  }catch(e){ /* storage unavailable: play on in memory */ }
  /* The menu lists the twenty chapters numerically — 1, 2, 3, 5
     on page one, 9, 11, 16, 18 on page two, 21, 22, 25, 28 on
     page three, 30, 31, 32, 37 on page four and 38, 43, 46, 49
     on page five — and the unlock chain follows exactly that
     order: finishing a level opens the next card in the menu,
     so every "Complete Level X to unlock" note names the card
     before it. Chapter 1 is open to everyone, including players
     who started before it existed. The driving level was briefly
     Chapter 48: migrate any Chapter 48 unlock/completion to
     Chapter 5, leave Chapter 49 exactly as it was, and never
     take an unlock away — players who progressed under the old
     branching chain keep everything they had already opened,
     and anyone who finished a level keeps everything up to the
     next level in the chain unlocked. */
  ["unlocked", "completed"].forEach(function(key){
    var had48 = store[key].indexOf(48) >= 0;
    store[key] = store[key].filter(function(n){ return n !== 48; });
    if (had48 && store[key].indexOf(5) < 0) store[key].push(5);
  });
  if (store.unlocked.indexOf(1) < 0) store.unlocked.push(1);
  var ORDER = [1, 2, 3, 5, 9, 11, 16, 18, 21, 22, 25, 28, 30, 31, 32, 37, 38, 43, 46, 49];
  ORDER.forEach(function(n, i){
    if (store.completed.indexOf(n) < 0) return;
    ORDER.slice(0, Math.min(i + 2, ORDER.length)).forEach(function(m){
      if (store.unlocked.indexOf(m) < 0) store.unlocked.push(m);
    });
  });
  /* Chapters 9, 11 and 16 were inserted before 49: anyone who
     already had 49 open gets them open too, without replaying. */
  if (store.unlocked.indexOf(49) >= 0 && store.unlocked.indexOf(9) < 0)
    store.unlocked.push(9);
  if (store.unlocked.indexOf(49) >= 0 && store.unlocked.indexOf(11) < 0)
    store.unlocked.push(11);
  if (store.unlocked.indexOf(49) >= 0 && store.unlocked.indexOf(16) < 0)
    store.unlocked.push(16);
  /* Chapter 28 was inserted between 22 and 30: anyone who
     already had 30 open gets 28 open too, without replaying. */
  if (store.unlocked.indexOf(30) >= 0 && store.unlocked.indexOf(28) < 0)
    store.unlocked.push(28);
  /* Chapter 37 sits after 32 in the menu: anyone who had already
     finished 32 — or reached anything beyond it — gets the cat
     open too, without replaying, and keeps every other unlock. */
  if (store.unlocked.indexOf(37) < 0 &&
      (store.completed.indexOf(32) >= 0 ||
       [38, 43, 46, 49].some(function(n){
         return store.unlocked.indexOf(n) >= 0 ||
                store.completed.indexOf(n) >= 0;
       })))
    store.unlocked.push(37);
  /* Chapter 3 sits after 2 in the menu: anyone who had already
     reached Level 5 or beyond gets the seedling open too. */
  if (store.unlocked.indexOf(3) < 0 &&
      [5, 9, 11, 16, 18, 21, 22, 25, 28, 30, 31, 32, 37, 38, 43, 46, 49].some(function(n){
        return store.unlocked.indexOf(n) >= 0 ||
               store.completed.indexOf(n) >= 0;
      }))
    store.unlocked.push(3);
  /* Chapter 46 sits between 43 and 49 in the menu: anyone who
     had already finished 43 — or already had 49 open — gets the
     boat open too, without replaying, and keeps every unlock. */
  if (store.unlocked.indexOf(46) < 0 &&
      (store.completed.indexOf(43) >= 0 ||
       store.unlocked.indexOf(49) >= 0 ||
       store.completed.indexOf(49) >= 0))
    store.unlocked.push(46);
  /* Chapter 38 sits between 37 and 43 in the menu: anyone who
     had already finished 37 — or already had 43, 46 or 49 open —
     gets the driving level open too, without replaying, and
     keeps every unlock. Finishing 38 opens 43. */
  if (store.unlocked.indexOf(38) < 0 &&
      (store.completed.indexOf(37) >= 0 ||
       store.unlocked.indexOf(46) >= 0 ||
       store.completed.indexOf(46) >= 0 ||
       store.unlocked.indexOf(49) >= 0 ||
       store.completed.indexOf(49) >= 0))
    store.unlocked.push(38);
  /* Chapter 32 sits between 31 and 37 in the menu: anyone who
     had already finished 31 — or already had 37 or anything
     beyond it open — gets the candle open too, without
     replaying, and keeps every unlock. Finishing 32 opens 37. */
  if (store.unlocked.indexOf(32) < 0 &&
      (store.completed.indexOf(31) >= 0 ||
       [37, 38, 43, 46, 49].some(function(n){
         return store.unlocked.indexOf(n) >= 0 ||
                store.completed.indexOf(n) >= 0;
       })))
    store.unlocked.push(32);
  if (store.completed.indexOf(32) >= 0 &&
      store.unlocked.indexOf(37) < 0)
    store.unlocked.push(37);
  /* Chapter 43 sits between 38 and 46 in the menu: anyone who
     had already finished 38 — or already had 46 or 49 open —
     gets the bridge open too, without replaying, and keeps
     every unlock. Leaving the bridge in time opens 46. */
  if (store.unlocked.indexOf(43) < 0 &&
      (store.completed.indexOf(38) >= 0 ||
       store.unlocked.indexOf(46) >= 0 ||
       store.completed.indexOf(46) >= 0 ||
       store.unlocked.indexOf(49) >= 0 ||
       store.completed.indexOf(49) >= 0))
    store.unlocked.push(43);
  if (store.completed.indexOf(43) >= 0 &&
      store.unlocked.indexOf(46) < 0)
    store.unlocked.push(46);
  /* Chapter 25 sits between 22 and 28 in the menu: anyone who
     had already finished 22 — or already had 28 or anything
     beyond it open — gets the snowman open too, without
     replaying, and keeps every unlock. Ten hits opens 28. */
  if (store.unlocked.indexOf(25) < 0 &&
      (store.completed.indexOf(22) >= 0 ||
       [28, 30, 31, 32, 37, 38, 43, 46, 49].some(function(n){
         return store.unlocked.indexOf(n) >= 0 ||
                store.completed.indexOf(n) >= 0;
       })))
    store.unlocked.push(25);
  if (store.completed.indexOf(25) >= 0 &&
      store.unlocked.indexOf(28) < 0)
    store.unlocked.push(28);
  save();

  function save(){
    try{ window.localStorage.setItem(KEY, JSON.stringify(store)); }catch(e){}
  }
  function fmtTime(ms){
    if (ms === null || ms === undefined) return "—";
    var total = ms / 1000;
    if (total < 60) return total.toFixed(2) + "s";
    var m = Math.floor(total / 60);
    var sec = total - m * 60;
    return m + ":" + (sec < 10 ? "0" : "") + sec.toFixed(2);
  }

  var wrap = document.getElementById("wrap");
  var screens = {
    menu: document.getElementById("screenMenu"),
    1: document.getElementById("screen1"),
    2: document.getElementById("screen2"),
    18: document.getElementById("screen18"),
    21: document.getElementById("screen21"),
    22: document.getElementById("screen22"),
    25: document.getElementById("screen25"),
    30: document.getElementById("screen30"),
    49: document.getElementById("screen49"),
    31: document.getElementById("screen31"),
    5: document.getElementById("screen5"),
    9: document.getElementById("screen9"),
    11: document.getElementById("screen11"),
    16: document.getElementById("screen16"),
    28: document.getElementById("screen28"),
    32: document.getElementById("screen32"),
    37: document.getElementById("screen37"),
    38: document.getElementById("screen38"),
    43: document.getElementById("screen43"),
    46: document.getElementById("screen46"),
    3: document.getElementById("screen3")
  };
  var api = {store:store, save:save, fmtTime:fmtTime, active:"menu"};

  function setScreen(name){
    api.active = name;
    wrap.setAttribute("data-screen", String(name));
    Object.keys(screens).forEach(function(k){
      screens[k].classList.toggle("active", String(name) === k);
    });
  }
  function renderMenu(){
    [1, 2, 3, 5, 9, 11, 16, 18, 21, 22, 25, 28, 30, 31, 32, 37, 38, 43, 46, 49].forEach(function(n){
      var card = document.querySelector('[data-card="' + n + '"]');
      if (!card) return;
      var unlocked = store.unlocked.indexOf(n) >= 0;
      var completed = store.completed.indexOf(n) >= 0;
      card.classList.toggle("locked", !unlocked);
      card.disabled = !unlocked;
      var stateEl = card.querySelector("[data-state]");
      var bestEl = card.querySelector("[data-best]");
      var lockNote = card.querySelector("[data-locknote]");
      if (lockNote) lockNote.hidden = unlocked;
      if (!unlocked){
        stateEl.textContent = "Locked";
        stateEl.className = "card-state";
        bestEl.textContent = "";
      } else if (completed){
        stateEl.textContent = "Completed ✓";
        stateEl.className = "card-state done";
        bestEl.textContent = "";
      } else {
        stateEl.textContent = "Play";
        stateEl.className = "card-state play";
        bestEl.textContent = "";
      }
    });
  }
  function stopLevels(except){
    if (except !== 1 && window.Level1) window.Level1.stop();
    if (except !== 2 && window.Level2) window.Level2.stop();
    if (except !== 18 && window.Level18) window.Level18.stop();
    if (except !== 21 && window.Level21) window.Level21.stop();
    if (except !== 22 && window.Level22) window.Level22.stop();
    if (except !== 25 && window.Level25) window.Level25.stop();
    if (except !== 49 && window.Level49) window.Level49.stop();
    if (except !== 30 && window.Level30) window.Level30.stop();
    if (except !== 31 && window.Level31) window.Level31.stop();
    if (except !== 5 && window.Level5) window.Level5.stop();
    if (except !== 9 && window.Level9) window.Level9.stop();
    if (except !== 11 && window.Level11) window.Level11.stop();
    if (except !== 16 && window.Level16) window.Level16.stop();
    if (except !== 28 && window.Level28) window.Level28.stop();
    if (except !== 32 && window.Level32) window.Level32.stop();
    if (except !== 37 && window.Level37) window.Level37.stop();
    if (except !== 38 && window.Level38) window.Level38.stop();
    if (except !== 43 && window.Level43) window.Level43.stop();
    if (except !== 46 && window.Level46) window.Level46.stop();
    if (except !== 3 && window.Level3) window.Level3.stop();
  }
  /* ===== Loading gate =====
     Entering a chapter does not start it. openLevel first
     downloads and decodes EVERY image that chapter uses —
     the scene, every sprite that can appear mid-game, and
     the end-panel QR — behind the loading cover, and only
     opens the level once all of them are ready. Nothing is
     playable, and no timer runs, while images are missing.
     If any image fails to load, the level still does not
     open: the cover stays up and offers a retry, so a game
     can never start half-loaded with pieces popping in late
     (the Chapter 9 shoes were exactly that). */
  /* Sprites a level builds in JS rather than markup, so they
     are not in its screen's <img> list. Everything else a
     level shows is collected from the screen itself below. */
  var EXTRA_ASSETS = {
    3:  ["./assets/chapter3-jug.jpg"],
    16: ["./assets/chapter16-orange.webp", "./assets/chapter16-apple.webp"],
    18: ["./assets/walk.webp"],
    25: ["./assets/chapter25-snowman.webp", "./assets/chapter25-snowman-hit.webp",
         "./assets/chapter25-mitten.webp", "./assets/chapter25-mitten-empty.webp"],
    28: ["./assets/chapter28-guest1.webp", "./assets/chapter28-guest2.webp",
         "./assets/chapter28-guest3.webp", "./assets/chapter28-guest4.webp",
         "./assets/chapter28-guest5.webp", "./assets/chapter28-guest6.webp",
         "./assets/chapter28-guest7.webp", "./assets/chapter28-guest8.webp",
         "./assets/chapter28-soup.webp", "./assets/chapter28-roast.webp",
         "./assets/chapter28-stew.webp"],
    32: ["./assets/chapter32-hand.webp"],
    37: ["./assets/chapter37-pet.webp", "./assets/chapter37-feed.webp",
         "./assets/chapter37-gift.webp"],
    49: ["./assets/chapter49-person-idle.webp", "./assets/chapter49-person-crouch.webp",
         "./assets/chapter49-person-rise.webp", "./assets/chapter49-person-apex.webp",
         "./assets/chapter49-person-fall.webp", "./assets/chapter49-person-land.webp",
         "./assets/chapter49-person-bounce.webp"]
  };
  /* Chapter 9: thirteen pairs, each in four colours — all 52
     shoe sprites load up front, so a replacement pair is
     never an empty slot waiting on the network. */
  EXTRA_ASSETS[9] = [];
  ["statement", "sage", "mustard", "dustyblue", "blush", "cream",
   "white3", "white4", "navy", "pink", "teal", "coral", "sandals"]
  .forEach(function(sprite){
    ["", "-b", "-c", "-d"].forEach(function(variant){
      EXTRA_ASSETS[9].push("./assets/chapter9-shoe-" + sprite + variant + ".webp");
    });
  });
  function levelAssets(n){
    var urls = [], seen = {};
    function add(src){
      if (src && !seen[src]){ seen[src] = true; urls.push(src); }
    }
    var scr = screens[n];
    if (scr){
      var imgs = scr.querySelectorAll("img[src], image[href]");
      for (var i = 0; i < imgs.length; i++)
        add(imgs[i].getAttribute("src") || imgs[i].getAttribute("href"));
    }
    (EXTRA_ASSETS[n] || []).forEach(add);
    return urls;
  }
  var loadEls = {
    root:  document.getElementById("loadLock"),
    title: document.getElementById("loadTitle"),
    bar:   document.getElementById("loadBar"),
    fill:  document.getElementById("loadFill"),
    count: document.getElementById("loadCount"),
    note:  document.getElementById("loadNote"),
    retry: document.getElementById("loadRetry"),
    cancel: document.getElementById("loadCancel")
  };
  var loadToken = 0;     /* bumped to abandon a load in flight */
  var pendingLevel = null;
  function setLoadProgress(done, total){
    var pct = total ? Math.round(done / total * 100) : 100;
    loadEls.fill.style.width = pct + "%";
    loadEls.bar.setAttribute("aria-valuenow", String(pct));
    loadEls.count.textContent = done + " of " + total +
      (total === 1 ? " image" : " images") + " loaded";
  }
  function cancelLoad(){
    loadToken++;
    pendingLevel = null;
    loadEls.root.hidden = true;
  }
  /* Resolves true only once the image has downloaded AND
     decoded, so the first frame of the level can paint it
     immediately; false if it cannot be loaded at all. A
     stalled request no longer holds the cover up forever:
     each attempt times out after twelve seconds and the
     image is retried twice more before it counts as failed,
     so one dropped connection mid-load does not leave the
     game unplayable. Retries use the same address, so a
     success also fills the cache the level's own <img>
     paints from. */
  function preloadOne(src){
    function attempt(left){
      return new Promise(function(resolve){
        var im = new Image();
        var settled = false;
        var timer = setTimeout(function(){
          if (settled) return;
          settled = true;
          try{ im.src = ""; }catch(e){}
          resolve(false);
        }, 12000);
        function done(ok){
          if (!settled){
            settled = true;
            clearTimeout(timer);
            resolve(ok);
          }
        }
        im.onload = function(){
          if (!im.naturalWidth){ done(false); return; }
          if (im.decode)
            im.decode().then(function(){ done(true); },
                             function(){ done(true); });
          else done(true);
        };
        im.onerror = function(){ done(false); };
        try{ im.fetchPriority = "high"; }catch(e){}
        im.src = src;
        if (im.complete && im.naturalWidth) im.onload();
      }).then(function(ok){
        if (ok || left <= 1) return ok;
        return new Promise(function(r){
          setTimeout(r, 500 * (4 - left));
        }).then(function(){ return attempt(left - 1); });
      });
    }
    return attempt(3);
  }
  loadEls.cancel.addEventListener("click", function(){ api.showMenu(); });
  loadEls.retry.addEventListener("click", function(){
    if (pendingLevel !== null) api.openLevel(pendingLevel);
  });
  api.showMenu = function(){
    cancelLoad();
    stopLevels(null);
    setScreen("menu");
    renderMenu();
    applyMenuPage();
  };
  api.openLevel = function(n){
    if (store.unlocked.indexOf(n) < 0) return;
    var token = ++loadToken;
    pendingLevel = n;
    stopLevels(null);
    /* "loading" matches no level, so every level's keyboard
       handler stays inert behind the cover. */
    api.active = "loading";
    var urls = levelAssets(n);
    loadEls.title.innerHTML = "Loading Chapter <b>" + n + "</b>…";
    loadEls.note.textContent =
      "The game starts when every image is ready.";
    loadEls.retry.hidden = true;
    setLoadProgress(0, urls.length);
    loadEls.root.hidden = false;
    if (document.activeElement && document.activeElement.blur)
      document.activeElement.blur();
    try{ loadEls.title.focus({preventScroll:true}); }catch(e){}
    var done = 0, failed = 0;
    /* Six at a time, not all at once: Chapter 9 alone has
       fifty-four images, and firing them together is what
       made some of them drop on a slower connection. */
    var nextJob = 0;
    function worker(){
      if (nextJob >= urls.length) return Promise.resolve();
      var src = urls[nextJob++];
      return preloadOne(src).then(function(ok){
        if (!ok) failed++;
        done++;
        if (token === loadToken) setLoadProgress(done, urls.length);
        return worker();
      });
    }
    var jobs = [];
    for (var w = 0; w < Math.min(6, urls.length); w++)
      jobs.push(worker());
    Promise.all(jobs).then(function(){
      if (token !== loadToken) return; /* cancelled or superseded */
      if (failed){
        /* Not all images arrived: do not start. Stay on the
           cover and let the player retry or go back. */
        loadEls.title.textContent = "Some images didn't load";
        loadEls.note.textContent = failed +
          (failed === 1 ? " image" : " images") +
          " couldn't be loaded, so the game hasn't started. " +
          "Check your connection and try again.";
        loadEls.retry.hidden = false;
        try{ loadEls.retry.focus({preventScroll:true}); }catch(e){}
        return;
      }
      pendingLevel = null;
      /* The screen's own images are lazy; now that every file
         is cached and decoded, let them paint at once instead
         of waiting for the lazy loader to notice them. */
      var scr = screens[n];
      if (scr){
        var imgs = scr.querySelectorAll("img[loading]");
        for (var i = 0; i < imgs.length; i++)
          imgs[i].setAttribute("loading", "eager");
      }
      loadEls.root.hidden = true;
      setScreen(n);
      if (n === 1 && window.Level1) window.Level1.open();
      if (n === 2 && window.Level2) window.Level2.open();
      if (n === 18 && window.Level18) window.Level18.open();
      if (n === 21 && window.Level21) window.Level21.open();
      if (n === 22 && window.Level22) window.Level22.open();
      if (n === 25 && window.Level25) window.Level25.open();
      if (n === 49 && window.Level49) window.Level49.open();
      if (n === 30 && window.Level30) window.Level30.open();
      if (n === 31 && window.Level31) window.Level31.open();
      if (n === 5 && window.Level5) window.Level5.open();
      if (n === 9 && window.Level9) window.Level9.open();
      if (n === 11 && window.Level11) window.Level11.open();
      if (n === 16 && window.Level16) window.Level16.open();
      if (n === 28 && window.Level28) window.Level28.open();
      if (n === 32 && window.Level32) window.Level32.open();
      if (n === 37 && window.Level37) window.Level37.open();
      if (n === 38 && window.Level38) window.Level38.open();
      if (n === 43 && window.Level43) window.Level43.open();
      if (n === 46 && window.Level46) window.Level46.open();
      if (n === 3 && window.Level3) window.Level3.open();
    });
  };
  /* Level 1 is a memory game: fewest moves wins, fastest time
     kept alongside. Matching all six pairs unlocks Level 2;
     existing unlocks are never taken away. */
  api.completeLevel1 = function(moves, ms){
    if (store.completed.indexOf(1) < 0) store.completed.push(1);
    var record = store.bestMoves1 === null || moves < store.bestMoves1;
    if (record) store.bestMoves1 = moves;
    if (store.bestTime1 === null || ms < store.bestTime1)
      store.bestTime1 = Math.round(ms);
    var newly = false;
    if (store.unlocked.indexOf(2) < 0){
      store.unlocked.push(2);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 2: highest score wins. Finishing all ten rounds
     unlocks Level 3. Returns the record flag and whether
     Level 3 has just opened. */
  api.completeLevel2 = function(score){
    if (store.completed.indexOf(2) < 0) store.completed.push(2);
    var record = score > (store.best2 || 0);
    if (record) store.best2 = score;
    var newly = false;
    if (store.unlocked.indexOf(3) < 0){
      store.unlocked.push(3);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 3: highest score wins. Best is saved on any finished
     run; growing the seedling to a flower unlocks Level 5. */
  api.completeLevel3 = function(score, finished){
    if (finished && store.completed.indexOf(3) < 0) store.completed.push(3);
    var record = score > (store.best3 || 0);
    if (record) store.best3 = score;
    var newly = false;
    if (finished && store.unlocked.indexOf(5) < 0){
      store.unlocked.push(5);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Completing Level 18 (any score) unlocks Level 21. Returns true
     only the first time, so the game-over screen can celebrate it. */
  api.completeLevel = function(n, score){
    if (store.completed.indexOf(n) < 0) store.completed.push(n);
    if (typeof score === "number" && score > (store.best[n] || 0)) store.best[n] = score;
    var newly = false;
    if (n === 18 && store.unlocked.indexOf(21) < 0){
      store.unlocked.push(21);
      newly = true;
    }
    save();
    return newly;
  };
  /* Level 21 is a time trial: lower is better. Completing it
     unlocks Level 22. Returns the record flag and whether
     Level 22 has just opened. */
  api.completeLevel21 = function(ms){
    if (store.completed.indexOf(21) < 0) store.completed.push(21);
    var record = store.bestTime21 === null || ms < store.bestTime21;
    if (record) store.bestTime21 = Math.round(ms);
    var newly = false;
    if (store.unlocked.indexOf(22) < 0){
      store.unlocked.push(22);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 22 is a sliding puzzle: fewest moves first, fastest
     time kept alongside. Completing it unlocks Level 25; anyone
     who had already unlocked Level 28 or beyond keeps it. */
  api.completeLevel22 = function(moves, ms){
    if (store.completed.indexOf(22) < 0) store.completed.push(22);
    var recordMoves = store.bestMoves22 === null || moves < store.bestMoves22;
    if (recordMoves) store.bestMoves22 = moves;
    var recordTime = store.bestTime22 === null || ms < store.bestTime22;
    if (recordTime) store.bestTime22 = Math.round(ms);
    var newly = false;
    if (store.unlocked.indexOf(25) < 0){
      store.unlocked.push(25);
      newly = true;
    }
    save();
    return {recordMoves:recordMoves, recordTime:recordTime, newly:newly};
  };
  /* Level 25: highest score wins. Best is saved on any finished
     run; landing at least ten snowballs before winter is fully
     here unlocks Level 28. Anyone who already had Level 28 or
     beyond open keeps it. */
  api.completeLevel25 = function(score, finished){
    if (finished && store.completed.indexOf(25) < 0) store.completed.push(25);
    var record = score > (store.best25 || 0);
    if (record) store.best25 = score;
    var newly = false;
    if (finished && store.unlocked.indexOf(28) < 0){
      store.unlocked.push(28);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 28: highest score wins. Best is saved on any finished
     run; serving at least five of the eight guests unlocks
     Level 30. Anyone who had already unlocked Level 30 keeps it. */
  api.completeLevel28 = function(score, finished){
    if (finished && store.completed.indexOf(28) < 0) store.completed.push(28);
    var record = score > (store.best28 || 0);
    if (record) store.best28 = score;
    var newly = false;
    if (finished && store.unlocked.indexOf(30) < 0){
      store.unlocked.push(30);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 30: highest score wins. Finishing all eight rounds
     unlocks Level 31; existing unlocks are never taken away. */
  api.completeLevel30 = function(score){
    if (store.completed.indexOf(30) < 0) store.completed.push(30);
    var record = score > (store.best30 || 0);
    if (record) store.best30 = score;
    var newly = false;
    if (store.unlocked.indexOf(31) < 0){
      store.unlocked.push(31);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 31: highest score wins. Best is saved on any finished
     run; finishing all ten rounds unlocks Level 32. */
  api.completeLevel31 = function(score, finished){
    if (finished && store.completed.indexOf(31) < 0) store.completed.push(31);
    var record = score > (store.best31 || 0);
    if (record) store.best31 = score;
    var newly = false;
    if (finished && store.unlocked.indexOf(32) < 0){
      store.unlocked.push(32);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 32: highest score wins. Best is saved on any finished
     run, blown out included; keeping the flame lit through the
     whole fireworks show unlocks Level 37. Anyone who already
     had Level 37 or beyond open keeps it. */
  api.completeLevel32 = function(score, finished){
    if (finished && store.completed.indexOf(32) < 0) store.completed.push(32);
    var record = score > (store.best32 || 0);
    if (record) store.best32 = score;
    var newly = false;
    if (finished && store.unlocked.indexOf(37) < 0){
      store.unlocked.push(37);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 37: highest score wins. Finishing all ten rounds
     unlocks Level 38; anyone who already had Levels 46 or 49
     open keeps them — existing unlocks are never taken away. */
  api.completeLevel37 = function(score){
    if (store.completed.indexOf(37) < 0) store.completed.push(37);
    var record = score > (store.best37 || 0);
    if (record) store.best37 = score;
    var newly = false;
    if (store.unlocked.indexOf(38) < 0){
      store.unlocked.push(38);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 38: highest score wins. Best is saved on any finished
     run, breakdown included; reaching the destination unlocks
     Level 43. Anyone who already had Level 46 or 49 open keeps
     them — existing unlocks are never taken away. */
  api.completeLevel38 = function(score, finished){
    if (finished && store.completed.indexOf(38) < 0) store.completed.push(38);
    var record = score > (store.best38 || 0);
    if (record) store.best38 = score;
    var newly = false;
    if (finished && store.unlocked.indexOf(43) < 0){
      store.unlocked.push(43);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 43: only banked points count. Leaving with at least
     one crossing done completes the level and unlocks Level 46;
     a broken bridge banks nothing and completes nothing.
     Anyone who already had Level 46 or 49 open keeps them. */
  api.completeLevel43 = function(score, banked){
    if (banked && store.completed.indexOf(43) < 0) store.completed.push(43);
    var record = banked && score > (store.best43 || 0);
    if (record) store.best43 = score;
    var newly = false;
    if (banked && store.unlocked.indexOf(46) < 0){
      store.unlocked.push(46);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 46: finishing all ten boats unlocks Level 49;
     existing unlocks are never taken away. No best score is
     kept or shown for this level. */
  api.completeLevel46 = function(){
    if (store.completed.indexOf(46) < 0) store.completed.push(46);
    var newly = false;
    if (store.unlocked.indexOf(49) < 0){
      store.unlocked.push(49);
      newly = true;
    }
    save();
    return {newly:newly};
  };
  /* Level 5: highest score wins. Finishing the thirty-second
     drive unlocks Level 9. Anyone who had already unlocked or
     completed Level 49 keeps it — unlocks are only ever added. */
  api.completeLevel5 = function(score){
    if (store.completed.indexOf(5) < 0) store.completed.push(5);
    var record = score > (store.best5 || 0);
    if (record) store.best5 = score;
    var newly = false;
    if (store.unlocked.indexOf(9) < 0){
      store.unlocked.push(9);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 9: highest score wins. Best is saved on any finished
     run; surviving the full forty-five seconds unlocks Level 11. */
  api.completeLevel9 = function(score, finished){
    if (finished && store.completed.indexOf(9) < 0) store.completed.push(9);
    var record = score > (store.best9 || 0);
    if (record) store.best9 = score;
    var newly = false;
    if (finished && store.unlocked.indexOf(11) < 0){
      store.unlocked.push(11);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 11 is a race to a full happiness bar: fastest fill
     wins, peak happiness kept alongside. Filling the bar
     unlocks Level 16; existing unlocks are never taken away. */
  api.completeLevel11 = function(ms, finished, peak){
    if (finished && store.completed.indexOf(11) < 0) store.completed.push(11);
    if (typeof peak === "number" && peak > (store.best11 || 0))
      store.best11 = Math.round(peak);
    var record = false;
    if (finished && (store.bestTime11 === null || ms < store.bestTime11)){
      store.bestTime11 = Math.round(ms);
      record = true;
    }
    var newly = false;
    if (finished && store.unlocked.indexOf(16) < 0){
      store.unlocked.push(16);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 16: highest score wins. Best is saved on any finished
     run; balancing all six rates unlocks Level 18. Anyone who
     had already unlocked Level 18 or beyond keeps it. */
  api.completeLevel16 = function(score, finished){
    if (finished && store.completed.indexOf(16) < 0) store.completed.push(16);
    var record = score > (store.best16 || 0);
    if (record) store.best16 = score;
    var newly = false;
    if (finished && store.unlocked.indexOf(18) < 0){
      store.unlocked.push(18);
      newly = true;
    }
    save();
    return {record:record, newly:newly};
  };
  /* Level 49 is the final level: highest score wins. */
  api.completeLevel49 = function(score){
    if (store.completed.indexOf(49) < 0) store.completed.push(49);
    var record = score > (store.best49 || 0);
    if (record) store.best49 = score;
    save();
    return record;
  };
  /* Menu pagination: four level cards per page, in card order, so
     future chapters simply continue onto further pages. */
  var PAGE_SIZE = 4;
  var menuPage = 0;
  function applyMenuPage(){
    var cards = Array.prototype.slice.call(
      document.querySelectorAll(".cards .levelcard"));
    var pages = Math.max(1, Math.ceil(cards.length / PAGE_SIZE));
    if (menuPage > pages - 1) menuPage = pages - 1;
    if (menuPage < 0) menuPage = 0;
    cards.forEach(function(card, i){
      card.hidden = Math.floor(i / PAGE_SIZE) !== menuPage;
    });
    var prev = document.getElementById("menuPrev");
    var next = document.getElementById("menuNext");
    var label = document.getElementById("menuPageLabel");
    var dots = document.getElementById("menuDots");
    if (prev) prev.disabled = menuPage === 0;
    if (next) next.disabled = menuPage >= pages - 1;
    if (label) label.textContent = "Page " + (menuPage + 1) + " of " + pages;
    if (dots){
      var html = "";
      for (var d = 0; d < pages; d++)
        html += '<span class="pagedot' + (d === menuPage ? " on" : "") + '"></span>';
      dots.innerHTML = html;
    }
    /* Warm the next page's four thumbs while this page is
       being read, so turning the page never lands on blank
       cards waiting for their pictures. Only the next page:
       the whole menu's art up front is what made the first
       page slow. */
    if (menuPage + 1 < pages){
      var warm = function(){
        cards.slice((menuPage + 1) * PAGE_SIZE,
                    (menuPage + 2) * PAGE_SIZE)
        .forEach(function(card){
          var img = card.querySelector(".thumb img");
          if (img && img.getAttribute("src")){
            var pre = new Image();
            try{ pre.fetchPriority = "low"; }catch(e){}
            pre.src = img.getAttribute("src");
          }
        });
      };
      if (window.requestIdleCallback)
        requestIdleCallback(warm, {timeout: 2500});
      else setTimeout(warm, 600);
    }
  }
  /* A picture that drops once — a menu thumb, a scene, a
     sprite swapped in mid-game — is asked for once more
     instead of staying blank for the rest of the level. */
  document.addEventListener("error", function(e){
    var t = e.target;
    if (!t || t.tagName !== "IMG" || t.dataset.retried) return;
    var src = t.getAttribute("src");
    if (!src || src.indexOf("./assets/") !== 0) return;
    t.dataset.retried = "1";
    setTimeout(function(){
      t.src = src.split("?")[0] + "?retry=1";
    }, 600);
  }, true);
  document.getElementById("menuPrev").addEventListener("click", function(){
    menuPage--; applyMenuPage();
  });
  document.getElementById("menuNext").addEventListener("click", function(){
    menuPage++; applyMenuPage();
  });
  api.renderMenu = function(){ renderMenu(); applyMenuPage(); };

  document.addEventListener("click", function(e){
    var menuBtn = e.target.closest ? e.target.closest("[data-menu]") : null;
    if (menuBtn){ api.showMenu(); return; }
    var openBtn = e.target.closest ? e.target.closest("[data-open]") : null;
    if (openBtn && !openBtn.disabled) api.openLevel(parseInt(openBtn.getAttribute("data-open"), 10));
  });

  /* One chain, every number: the menu lock notes, the finish
     banners and the "Next level" buttons all take their numbers
     from ORDER above, so finishing a level always names — and
     opens — the next card in the menu, in the same order. */
  function syncNextLabels(){
    ORDER.forEach(function(n, i){
      var next = ORDER[i + 1];
      if (!next) return;
      var suffix = (n === 18) ? "" : String(n);
      var card = document.querySelector('[data-card="' + next + '"]');
      var titleEl = card ? card.querySelector(".card-title") : null;
      var lockNote = card ? card.querySelector("[data-locknote]") : null;
      if (lockNote)
        lockNote.textContent = "Complete Level " + n + " to unlock";
      var banner = document.getElementById("unlockBanner" + suffix);
      if (banner && titleEl)
        banner.textContent = "Level " + next + " unlocked — " +
          titleEl.textContent.trim() + " is open.";
      var btn = document.getElementById("nextBtn" + suffix);
      if (btn) btn.textContent = "Next level · " + next;
    });
  }
  syncNextLabels();
  renderMenu();
  applyMenuPage();
  return api;
})();
(function(){
  "use strict";
  var ROUND_MS = 30000;
  var LANES = 5;

  // Illustrated falling objects, drawn in the same flat style as the Reel.
  var UMBRELLA_VARIANTS = [
    {main:"#263c52", panel:"#2f4a63", rib:"#46637f", trim:"#c0734a"},
    {main:"#b96f45", panel:"#c9835a", rib:"#96552f", trim:"#f0e4cb"},
    {main:"#e9dcbf", panel:"#f4ecd7", rib:"#c9b183", trim:"#b96f45"}
  ];
  var umbrellaCycle = 0;
  function umbrellaIcon(v){
    return '<svg viewBox="0 0 56 56" aria-hidden="true">' +
      '<path d="M28 3v6" stroke="#8a5632" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="28" cy="3.4" r="2.4" fill="' + v.trim + '"/>' +
      '<path d="M3 31Q6.5 9 28 7q21.5 2 25 24-6.2-5.2-12.5 0-6.2-5.2-12.5 0-6.2-5.2-12.5 0Q9.2 25.8 3 31Z" fill="' + v.main + '"/>' +
      '<path d="M28 7Q16.5 11 15.5 31q6.2-5.2 12.5 0Q25 16 28 7Z" fill="' + v.panel + '"/>' +
      '<path d="M28 7q11.5 4 12.5 24-6.2-5.2-12.5 0 3-15 0-24Z" fill="' + v.panel + '"/>' +
      '<path d="M28 8v23M28 9 15.5 30M28 9l12.5 21M28 10 4.5 30M28 10l23 20" stroke="' + v.rib + '" stroke-width="1.7" fill="none"/>' +
      '<path d="M3 31q6.2-5.2 12.5 0 6.2-5.2 12.5 0 6.2-5.2 12.5 0 6.2-5.2 12.5 0" fill="none" stroke="' + v.trim + '" stroke-width="2.1"/>' +
      '<path d="M28 30v13a6.5 6.5 0 0 0 13 0" fill="none" stroke="#8a5632" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path d="M28 30v13a6.5 6.5 0 0 0 13 0" fill="none" stroke="#a06a3e" stroke-width="1.4" stroke-linecap="round"/>' +
      '</svg>';
  }
  var ICONS = {
    rain: '<svg viewBox="0 0 56 56" aria-hidden="true">' +
      '<g stroke="#5f8fb4" stroke-width="3.2" stroke-linecap="round">' +
      '<path d="M17 4l-4.5 15" opacity=".5"/><path d="M29 2l-4.5 17"/>' +
      '<path d="M41 5l-4.5 14" opacity=".72"/><path d="M23 23l-4 13" opacity=".85"/>' +
      '<path d="M36 24l-4 12" opacity=".55"/></g>' +
      '<path d="M15 38c3.8 5 5.2 8.1 5.2 10.6a5.2 5.2 0 1 1-10.4 0c0-2.5 1.4-5.6 5.2-10.6Z" fill="#5f8fb4"/>' +
      '<path d="M12.8 43q-.6 3.4 1.8 5.4-3.4-.4-3.8-3.6-.2-2.4 2-1.8Z" fill="#8fb8d2"/>' +
      '<path d="M42 40c3.2 4.2 4.3 6.8 4.3 8.9a4.3 4.3 0 1 1-8.6 0c0-2.1 1.1-4.7 4.3-8.9Z" fill="#7cabcc"/>' +
      '</svg>',
    lightning: '<svg viewBox="0 0 56 56" aria-hidden="true">' +
      '<path d="M33 2 13 31h12.5L20 54 44 23.5H30.5Z" fill="#e8b84b" stroke="#a87c2e" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M33 2 23.5 23.5H30l-4.5 16 9.5-13.5h-6.5Z" fill="#f2cd72"/>' +
      '</svg>'
  };

  var stage = document.getElementById("stage");
  var shieldEl = document.getElementById("shield");
  var overlay = document.getElementById("overlay");
  var overlayTitle = document.getElementById("overlayTitle");
  var overlayText = document.getElementById("overlayText");
  var overlayBtn = document.getElementById("overlayBtn");
  var primaryBtn = document.getElementById("primaryBtn");
  var scoreVal = document.getElementById("scoreVal");
  var timeVal = document.getElementById("timeVal");
  var timeFill = document.getElementById("timeFill");
  var bestVal = document.getElementById("bestVal");
  var dryPips = document.getElementById("dryPips");
  var endScore = document.getElementById("endScore");
  var endScoreVal = document.getElementById("endScoreVal");
  var legend = document.getElementById("legend");
  var lesson = document.getElementById("lesson");
  var newBest = document.getElementById("newBest");
  var qrCard = document.getElementById("qrCard");
  var unlockBanner = document.getElementById("unlockBanner");
  var panelSecondary = document.getElementById("panelSecondary");
  var nextBtn = document.getElementById("nextBtn");
  var flash = document.getElementById("flash");
  var live = document.getElementById("live");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var state = "idle"; // idle | playing | paused | ended
  var lane = 2;
  var score = 0, dryness = 3, caught = 0;
  var best = (window.Arcade && window.Arcade.store.best[18]) || 0;
  var elapsed = 0, lastTs = null, spawnIn = 0, spawnCount = 0;
  var items = [];
  var rafId = null;
  var shieldTimer = null;
  var audioCtx = null;
  var currentStorm = 0;

  // ---- Layered street, rebuilt from the Reel/reference ----
  // One master walk distance drives everything: stride phase, pavement
  // ground patches, houses, trees, bicycle, camera sway and
  // dolly. Perspective projection makes near houses pass slowly outward
  // while distant houses barely move, as in the Reel. Single canvas,
  // no filters, no particles beyond light rain streaks.
  var STRIDE_M = 1.3;            // metres per full stride (two steps)
  var CYCLE_MS = 1280;           // calm walking cadence
  var DIST0 = 9.4;               // opening composition offset
  var distance = DIST0;
  var camShift = 0;              // eased sideways camera shift, metres
  var laneXPct = 42, laneXTarget = 42;
  var scene = document.getElementById("scene");
  var ctx = scene.getContext("2d");
  var skyCanvas = null;

  function laneCenterPct(l){
    var spacing = 0.5 * (1.05 / 3.89) * stage.clientHeight / stage.clientWidth * 100;
    return 42 + (l - 2) * spacing;
  }
  function laneLeft(l){ return laneCenterPct(l) + "%"; }
  function dolly(){ return 1 + 0.045 * Math.min(1, elapsed / ROUND_MS); }
  function charGeom(){
    var H = stage.clientHeight;
    var feetY = H * 0.945;
    var charH = H * 0.295 * dolly();
    return {
      headY: feetY - charH,
      catchY: feetY - charH * 0.78,
      groundY: feetY + H * 0.02,
      widthPx: charH * 168 / 408
    };
  }
  function renderShield(){
    var g = charGeom();
    var w = Math.max(92, g.widthPx * 2.3);
    shieldEl.style.left = laneXPct + "%";
    shieldEl.style.top = Math.max(g.headY + 4, w * 0.46) + "px";
    shieldEl.style.width = w + "px";
  }
  // The opened umbrella is the one just caught: repaint it with that
  // falling umbrella's exact palette (canopy, panels, ribs and trim)
  // before it opens, and keep that colour until it closes or the
  // next catch replaces it.
  function applyShieldColour(v){
    if (!v) return;
    shieldEl.querySelector(".shield-main").setAttribute("fill", v.main);
    shieldEl.querySelectorAll(".shield-panel").forEach(function(p){
      p.setAttribute("fill", v.panel);
    });
    shieldEl.querySelector(".shield-ribs").setAttribute("stroke", v.rib);
    shieldEl.querySelector(".shield-trim").setAttribute("stroke", v.trim);
    shieldEl.querySelector(".shield-tip").setAttribute("fill", v.trim);
  }
  function hash(n){ var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function mixc(c1, c2, t){
    return "rgb(" + Math.round(lerp(c1[0],c2[0],t)) + "," +
      Math.round(lerp(c1[1],c2[1],t)) + "," + Math.round(lerp(c1[2],c2[2],t)) + ")";
  }
  function hexRgb(hex){
    return [parseInt(hex.slice(1,3),16), parseInt(hex.slice(3,5),16), parseInt(hex.slice(5,7),16)];
  }

  // Tree crowns are lush, continuous masses like the Reel: a solid
  // lobed underpainting following the branch skeleton, then many
  // thousands of very small round leaves layered over it in deep,
  // mid and pale sage tones. There are no sky gaps inside the crown
  // and no isolated pads — only the outer edge is irregular and
  // broken. Branches are drawn before the crown, so they are mostly
  // hidden inside the foliage; only the trunk and a few natural
  // limbs show below it. Each depth layer is pre-rendered once into
  // a cached sprite, so the density costs nothing per frame. Leaf
  // layouts are cached per skeleton variant and shared across
  // palettes.
  var canopyLeafLists = {};
  var canopyLobeLists = {};
  var canopySprites = {};
  // Limb tips in crown-normalised coordinates (x across, y down),
  // each limb a quadratic curve from the fork below the crown. The
  // skeleton now only shapes the crown silhouette and the limbs
  // visible beneath it; the foliage itself fills right across.
  function treeSkeleton(variant){
    var tips = [[-0.88,0.26],[-0.82,-0.24],[-0.55,-0.64],[-0.18,-0.84],
                [0.20,-0.82],[0.55,-0.62],[0.82,-0.20],[0.89,0.28]];
    return tips.map(function(tip, i){
      var tx = tip[0] + Math.sin(variant * 2.1 + i * 1.7) * 0.035;
      var ty = tip[1] + Math.cos(variant * 1.6 + i * 2.3) * 0.035;
      return {p0:[tx * 0.08, 1.58], pc:[tx * 0.52, 0.62 + ty * 0.25],
              p1:[tx, ty]};
    });
  }
  function skeletonPoint(limb, t){
    var u = 1 - t;
    return [u*u*limb.p0[0] + 2*u*t*limb.pc[0] + t*t*limb.p1[0],
            u*u*limb.p0[1] + 2*u*t*limb.pc[1] + t*t*limb.p1[1]];
  }
  function canopyLeaves(variant){
    if (canopyLeafLists[variant]) return canopyLeafLists[variant];
    var a = 987654321 + variant * 1234567;
    function rnd(){
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    // Overlapping foliage lobes stepped along every limb, plus a
    // filled interior, so neighbouring limbs' foliage merges into
    // one broad crown. Lobe sizes vary so the silhouette is a
    // hand-drawn scalloped outline, wider at the shoulders, with
    // lower hanging lobes at the sides and a higher centre where
    // the fork shows beneath.
    var lobes = [];
    var stations = [0.40, 0.55, 0.70, 0.84, 0.96];
    var radii = [0.35, 0.37, 0.35, 0.31, 0.26];
    treeSkeleton(variant).forEach(function(limb){
      stations.forEach(function(st, si){
        var c = skeletonPoint(limb, st);
        var r = radii[si] * (0.90 + rnd() * 0.26);
        lobes.push({x:c[0] + (rnd() - 0.5) * 0.05,
                    y:c[1] + (rnd() - 0.5) * 0.05,
                    rx:r, ry:r * (0.80 + rnd() * 0.22)});
      });
    });
    [[0,-0.48,0.44],[-0.40,-0.12,0.40],[0.40,-0.10,0.40],
     [0,0.22,0.42],[-0.56,0.36,0.33],[0.56,0.38,0.33],
     [-0.22,-0.66,0.34],[0.24,-0.64,0.34]].forEach(function(m){
      var r = m[2] * (0.92 + rnd() * 0.18);
      lobes.push({x:m[0] + Math.sin(variant * 1.9 + m[1] * 4) * 0.04,
                  y:m[1] + Math.cos(variant * 1.4 + m[0] * 4) * 0.04,
                  rx:r, ry:r * (0.82 + rnd() * 0.18)});
    });
    canopyLobeLists[variant] = lobes;
    function inside(x, y){
      var best = 99;
      for (var i = 0; i < lobes.length; i++){
        var dx = (x - lobes[i].x) / lobes[i].rx;
        var dy = (y - lobes[i].y) / lobes[i].ry;
        var d = dx * dx + dy * dy;
        if (d < best) best = d;
        if (best < 0.30) break;
      }
      return best;
    }
    // Dense tiny round leaves sampled right across the whole crown
    // silhouette. Tone is layered by height and by soft internal
    // patches — deep green underneath and in shaded pockets, mid
    // green through the body, pale sage across the sunlit top and
    // outer lobes — the way the reference crown is coloured.
    var leaves = [], attempts = 0;
    while (leaves.length < 2400 && attempts < 40000){
      attempts++;
      var x = (rnd() * 2 - 1) * 1.20;
      var y = -1.18 + rnd() * 2.52;
      var d = inside(x, y);
      if (d > 1){
        // A sparse fringe of small leaves just past the silhouette
        // keeps the outer edge broken rather than clipped.
        if (d > 1.14 || rnd() > 0.34) continue;
      } else if (d > 0.80 && rnd() < (d - 0.80) * 1.1){
        continue;
      }
      var patch = Math.sin(x * 4.1 + variant * 2.0 + y * 2.3) * 0.5 +
                  Math.sin(x * 7.3 - y * 5.1 + variant) * 0.3;
      var toneBase = 2.18 - y * 1.08 - x * 0.16 + patch * 0.85 +
                     (rnd() - 0.5) * 1.15;
      var tone = Math.max(0, Math.min(4, Math.round(toneBase)));
      var depth = tone <= 1 ? 0 : tone === 2 ? 1 : 2;
      if (rnd() < 0.14) depth = Math.max(0, Math.min(2, depth + (rnd() > 0.5 ? 1 : -1)));
      var r = (0.030 + rnd() * 0.020) * (y > 0.45 ? 1.12 : 1);
      leaves.push({x:x, y:y, r:r, tone:tone, depth:depth,
                   squash:0.86 + rnd() * 0.14, rot:rnd() * Math.PI});
    }
    leaves.sort(function(p, q){
      return (p.depth - q.depth) || (p.tone - q.tone);
    });
    canopyLeafLists[variant] = leaves;
    return leaves;
  }
  // One cached sprite per depth layer. Layer 0 carries the solid
  // lobed underpainting — a deep underside offset downward, the mid
  // body, and a paler sunlit mass offset up-left — so the crown is
  // continuous even between individual leaves; layers 1 and 2 add
  // the mid and pale leaf texture over it.
  function canopySprite(cols, variant){
    var key = cols.join("|") + "#" + variant;
    if (canopySprites[key]) return canopySprites[key];
    var W = 640, H = 560, CX = 320, CY = 262, RX = 262, RY = 232;
    var leaves = canopyLeaves(variant);
    var lobes = canopyLobeLists[variant];
    var sprites = [];
    for (var depth = 0; depth < 3; depth++){
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (depth === 0){
        var passes = [
          {col:cols[0], dx:4, dy:13, scale:1.0},
          {col:cols[1], dx:0, dy:4, scale:1.0},
          {col:cols[2], dx:-5, dy:-6, scale:0.97}
        ];
        passes.forEach(function(pass){
          g.beginPath();
          lobes.forEach(function(lobe){
            var px = CX + lobe.x * RX + pass.dx;
            var py = CY + lobe.y * RY + pass.dy;
            g.moveTo(px + lobe.rx * RX * pass.scale, py);
            g.ellipse(px, py, lobe.rx * RX * pass.scale,
                      lobe.ry * RY * pass.scale, 0, 0, Math.PI * 2);
          });
          g.fillStyle = pass.col;
          g.fill();
        });
      }
      for (var tone = 0; tone < 5; tone++){
        g.beginPath();
        for (var i = 0; i < leaves.length; i++){
          var lf = leaves[i];
          if (lf.depth !== depth || lf.tone !== tone) continue;
          var px = CX + lf.x * RX, py = CY + lf.y * RY, r = lf.r * RX;
          g.moveTo(px + Math.cos(lf.rot) * r, py + Math.sin(lf.rot) * r);
          g.ellipse(px, py, r, r * lf.squash, lf.rot, 0, Math.PI * 2);
        }
        g.fillStyle = cols[tone];
        g.fill();
      }
      sprites.push(cv);
    }
    canopySprites[key] = sprites;
    return sprites;
  }

  // Shrubs and grass tufts are pre-rendered the same way as the tree
  // crowns: thousands of tiny round leaves for the shrubs (with a few
  // pale flowers), and many fine tapered arching blades for the grass.
  // Cached sprites keep the per-frame cost to a handful of drawImages,
  // so the planting along the pavement can be rich without any lag.
  function rngFor(seed){
    var a = 2463534242 + seed * 2654435761;
    return function(){
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var shrubSprites = {};
  function shrubSprite(cols, variant){
    var key = cols.join("|") + "#" + variant;
    if (shrubSprites[key]) return shrubSprites[key];
    var W = 640, H = 360, CX = W / 2, CY = H * 0.56, RX = 302, RY = 158;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    var rnd = rngFor(variant * 17 + 5);
    // Wavy mound profile: domed top with hand-drawn undulations,
    // sides falling away, a fairly flat base sitting on the wall/soil.
    function topAt(x){
      var dome = Math.pow(Math.max(0, 1 - x * x), 0.62);
      return -0.18 - 0.82 * dome +
             0.07 * Math.sin(x * 7 + variant * 2.4) +
             0.045 * Math.sin(x * 13 - variant * 1.3);
    }
    var leaves = [], attempts = 0;
    while (leaves.length < 1000 && attempts < 30000){
      attempts++;
      var x = rnd() * 2 - 1;
      var top = topAt(x);
      var y = top + rnd() * (0.92 - top);
      // Broken, airy rim instead of a clipped hedge edge.
      var depth = (y - top) / (0.92 - top);
      if (depth < 0.16 && rnd() < 0.55 - depth * 2.4) continue;
      if (Math.abs(x) > 0.9 && rnd() < (Math.abs(x) - 0.9) * 5) continue;
      var t = 0.62 - y * 0.42 + (rnd() - 0.5) * 0.36 +
              0.08 * Math.sin(x * 5 + variant);
      var tone = Math.max(0, Math.min(4, Math.round(t * 4)));
      leaves.push({x:x, y:y, tone:tone,
                   r: 5.2 + rnd() * 6.4 * (tone === 0 ? 1.15 : 1),
                   squash: 0.85 + rnd() * 0.15, rot: rnd() * Math.PI});
    }
    leaves.sort(function(p, q){ return p.tone - q.tone; });
    // Solid flat mound under the leaves: one clean silhouette.
    g.beginPath();
    for (var mx = -1; mx <= 1.001; mx += 0.08){
      var mpx = CX + mx * RX * 0.96, mpy = CY + topAt(mx) * RY;
      if (mx === -1) g.moveTo(mpx, mpy); else g.lineTo(mpx, mpy);
    }
    g.lineTo(CX + RX * 0.96, CY + RY * 0.92);
    g.lineTo(CX - RX * 0.96, CY + RY * 0.92);
    g.closePath();
    g.fillStyle = cols[1];
    g.fill();
    for (var tone = 0; tone < 5; tone++){
      g.beginPath();
      for (var i = 0; i < leaves.length; i++){
        var lf = leaves[i];
        if (lf.tone !== tone) continue;
        var px = CX + lf.x * RX, py = CY + lf.y * RY;
        g.moveTo(px + Math.cos(lf.rot) * lf.r, py + Math.sin(lf.rot) * lf.r);
        g.ellipse(px, py, lf.r, lf.r * lf.squash, lf.rot, 0, Math.PI * 2);
      }
      g.fillStyle = cols[tone];
      g.fill();
    }
    // Small pale flowers scattered over the sunlit face, like the
    // flowering shrub in the reference foreground.
    for (var f = 0; f < 22; f++){
      var fx = rnd() * 1.7 - 0.85;
      var fy = topAt(fx) + 0.12 + rnd() * 0.75;
      if (fy > 0.8) continue;
      var fpx = CX + fx * RX, fpy = CY + fy * RY, fr = 3.4 + rnd() * 3;
      g.beginPath();
      g.arc(fpx, fpy, fr, 0, Math.PI * 2);
      g.fillStyle = rnd() > 0.4 ? "rgba(246,238,205,.92)" : "rgba(240,214,146,.9)";
      g.fill();
      g.beginPath();
      g.arc(fpx, fpy, fr * 0.38, 0, Math.PI * 2);
      g.fillStyle = "rgba(190,150,80,.85)";
      g.fill();
    }
    shrubSprites[key] = cv;
    return cv;
  }
  var grassSprites = {};
  function grassSprite(variant){
    if (grassSprites[variant]) return grassSprites[variant];
    var W = 640, H = 320, BASE = H - 6;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    var rnd = rngFor(variant * 31 + 11);
    var palettes = [
      ["#55754c","#688a58","#7fa068","#9ab57e","#b3c795"],
      ["#5a7c50","#6f905e","#86a671","#a2bc87","#bccf9e"],
      ["#51704a","#648556","#7a9c64","#94b078","#aec493"]
    ];
    var cols = palettes[variant % 3];
    // Layered blades, dark and tall at the back, paler and shorter in
    // front; every blade is a fine tapered ribbon that arches over,
    // never a spiky triangle. Blades cluster toward the middle with
    // a domed height envelope and staggered bases, so the tuft reads
    // as a soft mound of grass rather than a rectangular patch.
    var blades = [];
    for (var i = 0; i < 95; i++){
      var layer = rnd();
      var off = (rnd() + rnd() - 1) * 0.44;
      var bx = W * (0.5 + off);
      var centre = Math.max(0, 1 - Math.abs(off) * 2.1);
      var h = H * (0.30 + rnd() * 0.55) * (0.30 + 0.70 * centre * centre) *
              (1.12 - layer * 0.3);
      blades.push({
        bx: bx, h: h, by: BASE - rnd() * 12 * centre,
        lean: (rnd() - 0.5) * W * 0.16 + (bx - W / 2) * 0.30,
        w: 3.6 + rnd() * 3.4,
        tone: Math.max(0, Math.min(4, Math.round(layer * 4 + (rnd() - 0.5)))),
        seed: rnd()
      });
    }
    blades.sort(function(p, q){ return p.tone - q.tone; });
    blades.forEach(function(b){
      var tipX = b.bx + b.lean, tipY = b.by - b.h;
      var cx = b.bx + b.lean * 0.28, cy = b.by - b.h * 0.62;
      g.beginPath();
      g.moveTo(b.bx - b.w, b.by);
      g.quadraticCurveTo(cx - b.w * 0.42, cy, tipX, tipY);
      g.quadraticCurveTo(cx + b.w * 0.42, cy, b.bx + b.w, b.by);
      g.closePath();
      g.fillStyle = cols[b.tone];
      g.fill();
      // A few pale seed heads on the tallest front blades.
      if (b.seed > 0.965 && b.h > H * 0.45){
        g.beginPath();
        g.ellipse(tipX, tipY - 3, 2.4, 5.5, b.lean * 0.004, 0, Math.PI * 2);
        g.fillStyle = "rgba(232,220,178,.9)";
        g.fill();
      }
    });
    grassSprites[variant] = cv;
    return cv;
  }

  // One spiky strap-leaf plant, like the reference lower-left planter:
  // a restrained fan of long arching leaves from a single base, drawn
  // once into a cached sprite. Deep muted greens, pale tips.
  var spikySprites = {};
  function spikySprite(variant){
    if (spikySprites[variant]) return spikySprites[variant];
    var W = 480, H = 360, BX = W / 2, BY = H - 8;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    var rnd = rngFor(variant * 41 + 23);
    var cols = ["#4c7046","#5d8452","#71965f","#87a873"];
    var leaves = [];
    for (var i = 0; i < 30; i++){
      var spread = (i / 53 - 0.5) * 2;              // -1..1 across the fan
      var len = H * (0.52 + rnd() * 0.42) * (1 - Math.abs(spread) * 0.30);
      leaves.push({
        spread: spread + (rnd() - 0.5) * 0.12,
        len: len,
        droop: 0.25 + Math.abs(spread) * 0.85 + rnd() * 0.25,
        w: 5.5 + rnd() * 4.5,
        tone: Math.max(0, Math.min(3, Math.round((1 - Math.abs(spread)) * 2 + rnd() * 1.6)))
      });
    }
    leaves.sort(function(a, b){ return a.tone - b.tone; });
    leaves.forEach(function(lf){
      var tipX = BX + lf.spread * W * 0.46;
      var tipY = BY - lf.len * (1 - lf.droop * 0.38);
      var cx = BX + lf.spread * W * 0.16, cy = BY - lf.len * 0.78;
      g.beginPath();
      g.moveTo(BX - lf.w, BY);
      g.quadraticCurveTo(cx - lf.w * 0.5, cy, tipX, tipY);
      g.quadraticCurveTo(cx + lf.w * 0.5, cy, BX + lf.w, BY);
      g.closePath();
      g.fillStyle = cols[lf.tone];
      g.fill();
    });
    spikySprites[variant] = cv;
    return cv;
  }

  function sizeScene(){
    var dpr = Math.min(1.5, window.devicePixelRatio || 1);
    var W = stage.clientWidth, H = stage.clientHeight;
    scene.width = Math.round(W * dpr);
    scene.height = Math.round(H * dpr);
    skyCanvas = document.createElement("canvas");
    skyCanvas.width = scene.width; skyCanvas.height = scene.height;
    var g = skyCanvas.getContext("2d");
    g.scale(dpr, dpr);
    // Flat illustration sky: three clean colour bands and a flat
    // sun disc with a single pale halo ring, no gradients or glow.
    g.fillStyle = "#b7d6e6"; g.fillRect(0, 0, W, H * 0.30);
    g.fillStyle = "#d3e7ee"; g.fillRect(0, H * 0.30, W, H * 0.14);
    g.fillStyle = "#f0e7d0"; g.fillRect(0, H * 0.44, W, H * 0.56);
    g.beginPath();
    g.arc(W * 0.78, H * 0.13, W * 0.115, 0, Math.PI * 2);
    g.fillStyle = "rgba(247,227,186,.55)"; g.fill();
    g.beginPath();
    g.arc(W * 0.78, H * 0.13, W * 0.075, 0, Math.PI * 2);
    g.fillStyle = "#f9ecca"; g.fill();
  }

  var FACADES = [
    ["#e8b48c","#d69c72"], ["#f0e2c6","#e0cba6"], ["#e3aa88","#d29a76"],
    ["#ecd3ac","#dab98d"], ["#e3ac83","#cf9468"], ["#f2e7d2","#e3d3b4"]
  ];
  var DOORS = ["#8a5a3b","#6e4a34","#7a5a40","#5d6a72"];

  function drawScene(storm){
    var W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    var dpr = Math.min(1.5, window.devicePixelRatio || 1);
    if (scene.width !== Math.round(W * dpr) || !skyCanvas) sizeScene();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var phase = distance / STRIDE_M;
    var swayY = reducedMotion ? 0 : Math.sin(phase * Math.PI * 4) * H * 0.0022;
    ctx.translate(0, swayY);
    ctx.drawImage(skyCanvas, 0, -swayY, W, H);

    var horizon = H * 0.46, vx = W * 0.42;
    var F = H * 1.05 * dolly(), CAMH = 1.65, camX = -1 + camShift;
    function P(x, y, z){
      z = Math.max(2.6, z);
      var s = F / z;
      return [vx + (x - camX) * s, horizon + (CAMH - y) * s, s];
    }
    function poly(pts, fill){
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    function line(a, b, stroke, w){
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      ctx.strokeStyle = stroke; ctx.lineWidth = w || 1; ctx.stroke();
    }
    function ellipse(cx, cy, rx, ry, fill){
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.4, ry), 0, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
    }
    // Irregular scalloped silhouette for foliage: radius varies lobe by
    // lobe from a fixed seed, so each tree keeps its own hand-drawn
    // outline as it approaches, instead of reading as an oval blob.
    function blob(cx, cy, rx, ry, seed, fill){
      var n = 13, pts = [];
      for (var i = 0; i < n; i++){
        var ang = i / n * Math.PI * 2;
        var rf = 0.73 + hash(seed + i * 7.3) * 0.46;
        var sy = Math.sin(ang);
        pts.push([cx + Math.cos(ang) * rx * rf,
                  cy + sy * ry * rf * (sy > 0 ? 0.92 : 1)]);
      }
      ctx.beginPath();
      ctx.moveTo((pts[n-1][0] + pts[0][0]) / 2, (pts[n-1][1] + pts[0][1]) / 2);
      for (var j = 0; j < n; j++){
        var p = pts[j], q = pts[(j + 1) % n];
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      }
      ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
    }
    // One depth layer of a lush tree crown: a solid lobed mass with
    // many thousands of very fine round leaves over it, pre-rendered
    // into a cached sprite (see canopySprite) and scaled into place.
    // All layers are drawn over the branches, hiding them inside the
    // foliage. Each tree keeps one seeded variant and facing for its
    // whole approach.
    function canopyLayer(cx, cy, rx, ry, seed, cols, layer){
      var variant = Math.floor(hash(seed) * 3) % 3;
      var sprite = canopySprite(cols, variant)[layer];
      var w = rx * 640 / 262, h = ry * 560 / 232;
      var left = -320 / 262 * rx, top = -262 / 232 * ry;
      if (hash(seed + 3) > 0.5){
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, left, top, w, h);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, cx + left, cy + top, w, h);
      }
    }

    // Planting helpers: cached shrub/grass sprites scaled into place,
    // each with a soft ground shadow. Variants and facing are seeded
    // per plant so neighbouring tufts differ but never reshuffle.
    var SHRUB_COLS = [
      ["#4f7a48","#648c56","#7faa66","#9cbf7c","#bcd69a"],
      ["#557f4c","#6a925c","#86b06e","#a5c685","#c6dda6"],
      ["#4b7444","#5f8652","#7aa462","#95b978","#b4d096"]
    ];
    function drawShrub(cx, cy, w, seed){
      var cols = SHRUB_COLS[Math.floor(hash(seed + 2) * 3) % 3];
      var sprite = shrubSprite(cols, Math.floor(hash(seed + 4) * 3) % 3);
      var h = w * 360 / 640;
      if (hash(seed + 6) > 0.5){
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, cx - w / 2, cy - h / 2, w, h);
      }
    }
    function drawGrass(base, w, seed){
      var sprite = grassSprite(Math.floor(hash(seed + 3) * 3) % 3);
      var h = w * 320 / 640;
      // Soft shadow pooling under the tuft, offset from the sun.
      ellipse(base[0] + w * 0.10, base[1] + h * 0.015, w * 0.42, h * 0.09,
              "rgba(70,84,94,.16)");
      if (hash(seed + 5) > 0.5){
        ctx.save();
        ctx.translate(base[0], base[1]);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, -w / 2, -h, w, h);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, base[0] - w / 2, base[1] - h, w, h);
      }
    }

    function drawSpiky(base, w, seed){
      var sprite = spikySprite(Math.floor(hash(seed + 3) * 3) % 3);
      var h = w * 360 / 480;
      ellipse(base[0] + w * 0.08, base[1] + h * 0.015, w * 0.36, h * 0.07,
              "rgba(70,84,94,.16)");
      if (hash(seed + 5) > 0.5){
        ctx.save();
        ctx.translate(base[0], base[1]);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, -w / 2, -h, w, h);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, base[0] - w / 2, base[1] - h, w, h);
      }
    }

    // Soft clouds, drifting very slowly with the walk distance.
    var cloudFill = "rgba(255,255,255," + (0.42 * (1 - storm * 0.7)).toFixed(3) + ")";
    var drift = (distance * 1.2) % (W * 1.4);
    [[0.18,0.10,0.12],[0.62,0.07,0.15],[0.88,0.16,0.10]].forEach(function(c){
      var cx = ((c[0] * W - drift) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
      var cy = c[1] * H, r = c[2] * W;
      ellipse(cx, cy, r, r * 0.30, cloudFill);
      ellipse(cx - r * 0.45, cy + r * 0.08, r * 0.62, r * 0.22, cloudFill);
      ellipse(cx + r * 0.48, cy + r * 0.06, r * 0.66, r * 0.24, cloudFill);
    });

    // End of the street, drawn through the same perspective projection
    // as everything else: a hazed cross-street terrace far beyond the
    // last side houses, so it lands as a small cluster at the vanishing
    // point instead of a row of flat cutouts across the horizon. Its
    // windows keep the walker's proportions, rooflines step irregularly,
    // and distant trees overlap the joins and bases. The ground drawn
    // next covers everything below the horizon, so nothing floats.
    var endZ = 66;
    var endSegs = [
      {x0:-3.4, x1:-1.5, h:4.6, c:"#dfa07e"},
      {x0:-1.5, x1:0.5,  h:5.4, c:"#f0e2c6"},
      {x0:0.5,  x1:2.5,  h:4.9, c:"#e8b48c"},
      {x0:2.5,  x1:4.9,  h:5.7, c:"#ecd3ac"}
    ];
    function endHaze(c, t){ return mixc(hexRgb(c), [233,231,219], t); }
    endSegs.forEach(function(seg, si){
      // Front roof slope receding to a ridge behind the facade.
      poly([P(seg.x0-0.12,seg.h,endZ), P(seg.x1+0.12,seg.h,endZ),
            P(seg.x1+0.12,seg.h+0.82,endZ+1.5), P(seg.x0-0.12,seg.h+0.82,endZ+1.5)],
           endHaze("#46525c", 0.52));
      poly([P(seg.x0,0,endZ), P(seg.x1,0,endZ),
            P(seg.x1,seg.h,endZ), P(seg.x0,seg.h,endZ)],
           endHaze(seg.c, 0.5));
      // Eaves shadow line and a darker plinth where it meets the street.
      poly([P(seg.x0,seg.h-0.22,endZ), P(seg.x1,seg.h-0.22,endZ),
            P(seg.x1,seg.h,endZ), P(seg.x0,seg.h,endZ)], endHaze(seg.c, 0.34));
      poly([P(seg.x0,0,endZ), P(seg.x1,0,endZ),
            P(seg.x1,0.3,endZ), P(seg.x0,0.3,endZ)], endHaze("#5d6a72", 0.45));
      // Sash windows at the same heights as the near houses; at this
      // distance they are only a few pixels, softened by the haze.
      var winCol = endHaze("#71879a", 0.42);
      [0.55, 2.1, 3.65].forEach(function(wy){
        if (wy + 0.76 > seg.h - 0.35) return;
        for (var wx = seg.x0 + 0.55; wx < seg.x1 - 0.3; wx += 0.95){
          poly([P(wx,wy,endZ), P(wx+0.46,wy,endZ),
                P(wx+0.46,wy+0.76,endZ), P(wx,wy+0.76,endZ)], winCol);
        }
      });
      // One door per segment, same height as the near doors.
      var doorX = seg.x0 + 0.45 + hash(si * 7) * (seg.x1 - seg.x0 - 1.3);
      poly([P(doorX,0,endZ), P(doorX+0.6,0,endZ),
            P(doorX+0.6,1.2,endZ), P(doorX,1.2,endZ)], endHaze("#6e4a34", 0.45));
    });
    // Distant trees in front of the terrace, sized by projection too,
    // their canopies breaking up the facade joins and the horizon line.
    [[-2.5,57,1.15],[3.9,59,1.05],[-0.9,63,0.95],[2.3,64,0.9],[0.7,64,1.2]].forEach(function(tr, ti){
      var tx = tr[0], tz = tr[1], ts = P(tx, 0, tz)[2] * tr[2];
      // Slender trunk and limbs first, then the full dense crown
      // over them, so branches stay hidden inside the foliage.
      line(P(tx,0,tz), P(tx,3.0,tz), endHaze("#5a4030", 0.4), Math.max(1, 0.09*ts));
      var bc = P(tx, 4.15, tz);
      var dcols = [endHaze("#5f8a52",0.32), endHaze("#7aa862",0.32),
                   endHaze("#93bb74",0.34), endHaze("#aecb8a",0.4),
                   endHaze("#c9dda6",0.45)];
      var dflip = hash(ti*41+6) > 0.5 ? -1 : 1;
      var dvar = Math.floor(hash(ti*41+3) * 3) % 3;
      treeSkeleton(dvar).forEach(function(limb, li){
        if (li % 2 === 1 && li !== 3) return;
        function dp(pt){
          return P(tx + dflip * pt[0] * 1.18 * tr[2],
                   4.15 - pt[1] * 0.98 * tr[2], tz);
        }
        var a = dp(limb.p0), b = dp(limb.p1), c = dp(limb.pc);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
        ctx.strokeStyle = endHaze("#4f3828", 0.4);
        ctx.lineWidth = Math.max(1, 0.04*ts);
        ctx.lineCap = "round";
        ctx.stroke();
      });
      canopyLayer(bc[0], bc[1], 1.26*ts, 1.04*ts, ti*41+3, dcols, 0);
      canopyLayer(bc[0], bc[1], 1.26*ts, 1.04*ts, ti*41+3, dcols, 1);
      canopyLayer(bc[0], bc[1], 1.26*ts, 1.04*ts, ti*41+3, dcols, 2);
    });
    // Atmospheric haze that fades upward, with no hard band edge.
    ctx.fillStyle = "rgba(238,242,236,.20)";
    ctx.fillRect(0, horizon - H*0.07, W, H*0.07);

    // Ground: pavement (left), road (right), far pavement.
    poly([P(-2.2,0,2.6), P(0.2,0,2.6), P(0.2,0,70), P(-2.2,0,70)], "#e9ddc6");
    poly([P(0.2,0,2.6), P(3.6,0,2.6), P(3.6,0,70), P(0.2,0,70)], "#b3bdc1");
    poly([P(3.6,0,2.6), P(4.6,0,2.6), P(4.6,0,70), P(3.6,0,70)], "#ded2ba");
    poly([P(-3.4,0,2.6), P(-2.2,0,2.6), P(-2.2,0,70), P(-3.4,0,70)], "#d8c8ab");
    poly([P(0.55,0,2.6), P(2.9,0,2.6), P(2.9,0,70), P(0.55,0,70)], "rgba(70,84,94,.09)");
    line(P(0.42,0,2.6), P(0.42,0,60), "rgba(250,244,230,.72)", Math.max(1.5, H*0.004));
    line(P(0.2,0,2.6), P(0.2,0,60), "rgba(122,110,90,.55)", Math.max(1, H*0.003));
    line(P(-1.0,0,2.6), P(-1.0,0,50), "rgba(150,134,108,.28)", 1);
    line(P(-1.62,0,2.6), P(-1.62,0,46), "rgba(150,134,108,.18)", 1);
    line(P(-0.42,0,2.6), P(-0.42,0,46), "rgba(150,134,108,.16)", 1);
    line(P(3.6,0,2.6), P(3.6,0,55), "rgba(122,110,90,.38)", Math.max(1, H*0.003));
    // No transverse slab joints: the pavement stays clean and pale,
    // with only longitudinal kerb edges and very soft tonal patches
    // drifting toward the viewer at walking pace to carry the sense
    // of forward motion and stride.
    var patchX = [-1.55, -0.75, 0.95, 2.45, -1.15, 1.65];
    for (var pi2 = 0; pi2 < patchX.length; pi2++){
      var pz2 = 3.1 + ((pi2 * 3.9 - distance) % 22 + 22) % 22;
      var pp2 = P(patchX[pi2], 0, pz2);
      var fade = Math.min(1, Math.max(0, (24 - pz2) / 18)) *
                 Math.min(1, Math.max(0, (pz2 - 2.7) / 1.2));
      ellipse(pp2[0], pp2[1], (0.55 + hash(pi2 * 7) * 0.35) * pp2[2],
              0.10 * pp2[2],
              (pi2 % 2 ? "rgba(255,248,228," : "rgba(122,110,90,") +
              (0.055 * fade).toFixed(3) + ")");
    }
    // Road dashes flowing with the same distance.
    for (var ri = 0; ri < 14; ri++){
      var rz = 3.2 - (distance % 4) + ri * 4;
      if (rz < 2.7) continue;
      line(P(1.95,0,rz), P(1.95,0,rz+1.9), "rgba(250,244,230,.55)",
           Math.max(1, H*0.006*(5.64/rz)));
    }
    // Puddles gather as the storm builds, rippling on the pavement.
    if (storm > 0.03){
      var pudX = [-1.55, -0.15, 1.5, -0.85];
      for (var pi = 0; pi < pudX.length; pi++){
        var pz = 3.4 + ((pi * 4.7 - distance) % 18 + 18) % 18;
        var pp = P(pudX[pi], 0, pz);
        ellipse(pp[0], pp[1], 0.55*pp[2], 0.10*pp[2],
                "rgba(110,150,178," + (0.30*storm).toFixed(3) + ")");
        var ring = (phase * 0.5 + pi * 0.37) % 1;
        ctx.beginPath();
        ctx.ellipse(pp[0], pp[1], 0.55*pp[2]*(0.3+ring*0.9), 0.10*pp[2]*(0.3+ring*0.9), 0, 0, Math.PI*2);
        ctx.strokeStyle = "rgba(220,236,245," + (0.5*storm*(1-ring)).toFixed(3) + ")";
        ctx.lineWidth = 1.2; ctx.stroke();
      }
    }

    // ---- Houses, trees and street furniture, far to near ----
    var SEG = 6, PERIOD = 72;
    var drawables = [];
    [-1, 1].forEach(function(side){
      for (var k = 0; k < PERIOD / SEG; k++){
        var rel = ((k * SEG - distance) % PERIOD + PERIOD) % PERIOD;
        drawables.push({kind:"house", side:side, k:k, z:rel});
        if (k % 2 === 0) drawables.push({kind:"tree", side:side, k:k, z:rel + 1.2});
        if (side > 0 && k % 4 === 1) drawables.push({kind:"lamp", side:side, k:k, z:rel + 3});
        if (side > 0 && k % 6 === 3) drawables.push({kind:"bike", side:side, k:k, z:rel + 4.2});
        if (side < 0 && k % 3 === 1) drawables.push({kind:"bush", side:side, k:k, z:rel + 4.6});
        // Grass tufts in the planter beds behind both garden edges,
        // two per segment on the walker's side and one across the
        // road, each at its own seeded offset.
        drawables.push({kind:"grass", side:side, k:k,
                        z:rel + 1.1 + hash(k * 19 + side * 7) * 1.8});
        if (side < 0) drawables.push({kind:"grass", side:side, k:k + 40,
                        z:rel + 3.9 + hash(k * 23 + 3) * 1.6});
      }
    });
    drawables.sort(function(a, b){ return (b.z + SEG) - (a.z + SEG); });

    function quadOnFacade(x, zA, zB, yA, yB, fill){
      poly([P(x,yA,zA), P(x,yA,zB), P(x,yB,zB), P(x,yB,zA)], fill);
    }
    function drawHouse(d){
      var side = d.side;
      // Left houses sit a little behind the pavement edge (front garden),
      // so their doors do not tower over the walker as they pass close
      // to the camera; the right side is already far across the road.
      var x = side < 0 ? -2.65 : 4.6;
      var z0 = d.z, z1 = d.z + SEG;
      if (z1 < 2.7 || z0 > 64) return;
      var idx = ((d.k + (side > 0 ? 3 : 0)) % FACADES.length + FACADES.length) % FACADES.length;
      var col = FACADES[idx];
      // Facade heights scaled to the walker (about 1.0 unit tall where he
      // stands), so doors on BOTH sides sit a touch over head height and
      // windows, eaves and fences keep their proportions to him.
      var hgt = (6.4 + hash(d.k * 7 + side) * 1.3) * 0.74;
      var haze = Math.min(0.55, Math.max(0, (z0 - 26) / 60));
      function hz(c){ return haze > 0 ? mixc(hexRgb(c), [232,230,218], haze) : c; }
      var ridgeX = x + (side < 0 ? -1.0 : 1.0);
      poly([P(x,hgt,z0), P(x,hgt,z1), P(ridgeX,hgt+0.85,z1), P(ridgeX,hgt+0.85,z0)], hz("#46525c"));
      poly([P(ridgeX,hgt+0.85,z0), P(ridgeX,hgt+0.85,z1), P(x,hgt,z1)], hz("#3c4750"));
      quadOnFacade(x, z0, z1, 0, hgt, hz(col[0]));
      quadOnFacade(x, z0, z1, hgt-0.21, hgt, hz(col[1]));
      quadOnFacade(x, z0, z1, 0, 0.28, hz("#5d6a72"));
      line(P(x,0,z1), P(x,hgt,z1), "rgba(90,74,58,.35)", Math.max(1, H*0.0025*(8/Math.max(8,z1))));
      // Windows scaled to the walker like the doors: each sash is about
      // three-quarters of his height and just over half as wide, the
      // ground-floor top lines up with the door frame, and the three
      // rows spread evenly up whatever facade height this house has.
      var cols = [0.24, 0.74];
      var topTop = hgt - 0.48, rowGap = (topTop - 1.26) / 2;
      var rows = [[0.50,1.26],
                  [0.50+rowGap,1.26+rowGap],
                  [0.50+2*rowGap,topTop]];
      var doorCol = hash(d.k*13+side) > 0.45 ? 0 : 1;
      cols.forEach(function(cf, ci){
        rows.forEach(function(rw, rwi){
          if (rwi === 0 && ci === doorCol) return;
          var wz = z0 + cf * SEG, ww = 0.30;
          quadOnFacade(x, wz-ww, wz+ww, rw[0]-0.07, rw[1]+0.07, hz("#f7f1e2"));
          quadOnFacade(x, wz-ww+0.07, wz+ww-0.07, rw[0], rw[1], hz("#71879a"));
          quadOnFacade(x, wz-ww+0.07, wz-0.04, rw[0], rw[1], hz("#a9c2d2"));
          quadOnFacade(x, wz+0.07, wz+ww-0.07, rw[0], rw[0]+(rw[1]-rw[0])*0.42, hz("#e9dfc9"));
          var lw = Math.max(1, H*0.003*(8/Math.max(8,wz)));
          line(P(x,rw[0],wz), P(x,rw[1],wz), hz("#f7f1e2"), lw);
          line(P(x,(rw[0]+rw[1])/2,wz-ww+0.07), P(x,(rw[0]+rw[1])/2,wz+ww-0.07), hz("#f7f1e2"), lw);
          quadOnFacade(x, wz-ww-0.05, wz+ww+0.05, rw[0]-0.13, rw[0]-0.07, hz("#e6dcc4"));
        });
      });
      var dz = z0 + SEG * cols[doorCol];
      // Same door height on both sides of the street: about a fifth
      // taller than the walker, like a real front door.
      var doorH = 1.20;
      quadOnFacade(x, dz-0.36, dz+0.36, 0, doorH + 0.06, hz("#f7f1e2"));
      quadOnFacade(x, dz-0.30, dz+0.30, 0, doorH, hz(DOORS[(d.k + (side>0?1:0)) % DOORS.length]));
      quadOnFacade(x, dz-0.19, dz+0.19, doorH - 0.42, doorH - 0.14, hz("#71879a"));
      var knob = P(x, doorH * 0.46, dz + 0.20);
      ellipse(knob[0], knob[1], Math.max(1.2, 0.032*knob[2]), Math.max(1.2, 0.032*knob[2]), "#f0e4cb");
      var stepX = x + (side < 0 ? 0.42 : -0.42);
      poly([P(x,0.10,dz-0.44), P(x,0.10,dz+0.44), P(stepX,0,dz+0.44), P(stepX,0,dz-0.44)], hz("#d8c8ab"));
      var fx = x + (side < 0 ? 0.38 : -0.38);
      if ((d.k + (side>0?1:0)) % 2 === 0){
        // Low garden wall with a layered shrub hedge growing behind
        // it: shrubs and grass stay in the planter bed behind the
        // wall line, drawn first so the wall clips their bases and
        // nothing spills onto the pavement or road.
        if (z0 > 3.2){
          for (var hi = 0; hi < 6; hi++){
            var hzz = z0 + 0.65 + hi * (SEG - 1.1) / 5;
            var hp = P(fx + (side < 0 ? -0.45 : 0.45),
                       0.52 + hash(d.k*31+hi*7+side) * 0.10, hzz);
            drawShrub(hp[0], hp[1],
                      (0.88 + hash(d.k*17+hi*11) * 0.16) * hp[2],
                      d.k * 29 + hi * 7 + side);
          }
          for (var gi = 0; gi < 3; gi++){
            var gzz = z0 + 1.0 + gi * 2.1 + hash(d.k*13+gi) * 0.7;
            var gp = P(fx + (side < 0 ? -0.20 : 0.20), 0.30, gzz);
            drawGrass(gp, 0.30 * gp[2], d.k * 41 + gi * 3 + side);
          }
        }
        quadOnFacade(fx, z0+0.15, z1-0.15, 0, 0.25, hz("#c9b896"));
        quadOnFacade(fx, z0+0.15, z1-0.15, 0.25, 0.34, hz("#b7a37e"));
      } else {
        // Low hedge growing behind a wooden slat fence, as on the
        // reference right side: shrubs and grass stay in the bed
        // behind the fence line, drawn first so the slats clip
        // their bases, with only the tops showing over the fence.
        if (z0 > 3.2){
          for (var si2 = 0; si2 < 4; si2++){
            var szz = z0 + 0.8 + si2 * 1.55 + hash(d.k*37+si2*5) * 0.5;
            var sp = P(fx + (side < 0 ? -0.42 : 0.42),
                       0.68 + hash(d.k*7+si2) * 0.10, szz);
            drawShrub(sp[0], sp[1], 0.95 * sp[2], d.k * 53 + si2 * 9 + side);
          }
          for (var gj2 = 0; gj2 < 2; gj2++){
            var gzp2 = P(fx + (side < 0 ? -0.20 : 0.20), 0.44,
                         z0 + 1.8 + gj2 * 2.8 + hash(d.k*11+gj2*7) * 0.8);
            drawGrass(gzp2, 0.28 * gzp2[2], d.k * 61 + gj2 * 13 + side);
          }
        }
        var slatCols = ["#9a7350","#8a6547","#a37c56","#916c4b"];
        for (var fi = 0; fi < 15; fi++){
          var fzz = z0 + 0.18 + fi * (SEG - 0.36) / 15;
          quadOnFacade(fx, fzz, fzz + 0.30, 0, 0.56,
                       hz(slatCols[(fi + d.k) % 4]));
        }
        var flw = Math.max(1, H*0.004*(8/Math.max(8,z0)));
        line(P(fx,0.56,z0+0.12), P(fx,0.56,z1-0.12), "#77563a", flw);
        line(P(fx,0.16,z0+0.12), P(fx,0.16,z1-0.12), "rgba(90,64,42,.55)", flw * 0.8);
        quadOnFacade(fx, z0+0.1, z1-0.1, 0, 0.07, hz("#c9b896"));
      }
    }
    function drawTree(d){
      var x = d.side < 0 ? -1.92 : 3.18;
      var z = d.z;
      if (z < 4.4 || z > 58) return;
      var base = P(x, 0, z), s = base[2];
      // Each tree keeps one seeded silhouette — lean, canopy width and
      // lobe pattern — for its whole approach, like a drawn asset
      // travelling with the street rather than reshaping every frame.
      var seed = d.k * 37 + d.side * 101;
      var lean = (hash(seed + 1) - 0.5) * 0.3;
      // Broad, tall crown like the reference: wider than the old cap,
      // reaching well above the ground-floor doors and windows and
      // overlapping the houses behind it.
      var cw = 1.34 + hash(seed + 2) * 0.32;   // canopy half-width
      var ch = 1.06 + hash(seed + 3) * 0.26;   // canopy half-height
      var cy = 4.34 + hash(seed + 4) * 0.22;   // canopy centre height
      // Reference greens: pale sage/yellow-green in the sun, medium
      // green through the middle, deeper green only underneath.
      // Three close variants so neighbouring trees differ the way
      // hand-coloured ones do, without leaving the palette.
      var palettes = [
        ["#4a7140","#628c4f","#7dab62","#a6c787","#cfe3ab"],
        ["#507a46","#6b9757","#86b46a","#b0cd8f","#d7e8b4"],
        ["#466c3d","#5d8750","#78a45f","#9fc27f","#c4dda2"]
      ];
      var cols = palettes[Math.floor(hash(seed + 8) * 3) % 3];
      // Soft, irregular ground shadow, offset away from the sun, with
      // a paler dapple where light falls through the leaves.
      blob(base[0] + 0.46*s, base[1], 0.88*s, 0.12*s, seed + 5, "rgba(70,84,94,.20)");
      blob(base[0] + 0.3*s, base[1] - 0.01*s, 0.4*s, 0.055*s, seed + 6, "rgba(255,246,220,.35)");
      // A curved, tapered ribbon along a quadratic bezier in world
      // space: branches bow naturally and narrow to a point instead
      // of reading as straight sticks or uniform Y forks.
      function bez(p0, pc, p1, t){
        var u = 1 - t;
        return [u*u*p0[0] + 2*u*t*pc[0] + t*t*p1[0],
                u*u*p0[1] + 2*u*t*pc[1] + t*t*p1[1]];
      }
      function ribbon(p0, pc, p1, w0, w1, fill){
        var left = [], right = [], N = 9;
        for (var i = 0; i <= N; i++){
          var t = i / N;
          var pt = bez(p0, pc, p1, t);
          var pt2 = bez(p0, pc, p1, Math.min(1, t + 0.02));
          var dx = pt2[0] - pt[0], dy = pt2[1] - pt[1];
          var len = Math.sqrt(dx*dx + dy*dy) || 1;
          var hw = (w0 + (w1 - w0) * t) / 2;
          left.push(P(pt[0] - dy/len*hw, pt[1] + dx/len*hw, z));
          right.push(P(pt[0] + dy/len*hw, pt[1] - dx/len*hw, z));
        }
        poly(left.concat(right.reverse()), fill);
      }
      function sunEdge(p0, pc, p1, w0, w1, alpha){
        // Warm light catching the upper-left edge of the branch.
        ctx.beginPath();
        for (var i = 0; i <= 8; i++){
          var t = i / 8;
          var pt = bez(p0, pc, p1, t);
          var pt2 = bez(p0, pc, p1, Math.min(1, t + 0.02));
          var dx = pt2[0] - pt[0], dy = pt2[1] - pt[1];
          var len = Math.sqrt(dx*dx + dy*dy) || 1;
          var hw = (w0 + (w1 - w0) * t) / 2;
          var ep = P(pt[0] - dy/len*hw*0.82, pt[1] + dx/len*hw*0.82, z);
          if (i === 0) ctx.moveTo(ep[0], ep[1]); else ctx.lineTo(ep[0], ep[1]);
        }
        ctx.strokeStyle = "rgba(222,186,146," + alpha + ")";
        ctx.lineWidth = Math.max(0.7, 0.011*s);
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // Tall, slender dark-brown trunk: a gentle S-curve sampled into
      // a tapered ribbon with root flare, subtle bark tone bands and
      // a sunlit edge, like the reference trees.
      var trunkPts = [];
      for (var ti2 = 0; ti2 <= 10; ti2++){
        var tt = ti2 / 10, ty = tt * 3.05;
        var txc = x + lean * tt * tt +
                  Math.sin(tt * 2.6 + hash(seed + 9) * 2) * 0.028 * tt;
        var tw = 0.060 * (1 - tt * 0.60) + (tt < 0.12 ? (0.12 - tt) * 0.42 : 0);
        trunkPts.push({x:txc, y:ty, w:tw});
      }
      var tLeft = [], tRight = [];
      trunkPts.forEach(function(p){
        tLeft.push(P(p.x - p.w, p.y, z));
        tRight.push(P(p.x + p.w, p.y, z));
      });
      poly(tLeft.concat(tRight.reverse()), "#5a4030");
      // Bark variation: two soft darker furrows following the curve,
      // plus the warm sunlit edge down the left side.
      [0.30].forEach(function(off, oi){
        ctx.beginPath();
        trunkPts.forEach(function(p, pi){
          var bp = P(p.x + p.w * off, p.y, z);
          if (pi === 0) ctx.moveTo(bp[0], bp[1]); else ctx.lineTo(bp[0], bp[1]);
        });
        ctx.strokeStyle = oi ? "rgba(66,44,30,.45)" : "rgba(122,88,60,.5)";
        ctx.lineWidth = Math.max(0.7, 0.012*s);
        ctx.stroke();
      });
      ctx.beginPath();
      trunkPts.forEach(function(p, pi){
        var ep = P(p.x - p.w * 0.8, p.y, z);
        if (pi === 0) ctx.moveTo(ep[0], ep[1]); else ctx.lineTo(ep[0], ep[1]);
      });
      ctx.strokeStyle = "rgba(226,192,152,.55)";
      ctx.lineWidth = Math.max(0.8, 0.014*s);
      ctx.lineCap = "round";
      ctx.stroke();

      // Branch system from the same skeleton that shapes the crown:
      // the clean trunk forks into curved main limbs with finer
      // secondaries. They are drawn before the crown, so the dense
      // foliage hides them inside it and only the trunk and a few
      // natural limbs show below the leaves.
      var crownSeed = seed + 6;
      var crownVar = Math.floor(hash(crownSeed) * 3) % 3;
      var crownFlip = hash(crownSeed + 3) > 0.5 ? -1 : 1;
      var C = P(x + lean, cy, z);
      function crownPt(nx, ny){
        return [x + lean + crownFlip * nx * cw, cy - ny * ch];
      }
      var branches = [];
      treeSkeleton(crownVar).forEach(function(limb, bi){
        var p0 = crownPt(limb.p0[0], limb.p0[1]);
        p0[0] = x + lean * 0.78 + crownFlip * limb.p0[0] * cw;
        var pc = crownPt(limb.pc[0], limb.pc[1]);
        var p1 = crownPt(limb.p1[0], limb.p1[1]);
        branches.push({p0:p0, pc:pc, p1:p1,
                       w0:0.052 + 0.02 * (1 - Math.abs(limb.p1[0])),
                       w1:0.011, lvl:0});
        var st = 0.62 + hash(seed + 110 + bi) * 0.14;
        var sp0 = bez(p0, pc, p1, st);
        var ahead = bez(p0, pc, p1, Math.min(1, st + 0.05));
        var ang = Math.atan2(ahead[1] - sp0[1], ahead[0] - sp0[0]) +
                  ((bi % 2 ? -1 : 1) * (0.5 + hash(seed + 120 + bi) * 0.28));
        var slen = (0.26 + hash(seed + 130 + bi) * 0.11) * cw;
        var sp1 = [sp0[0] + Math.cos(ang) * slen,
                   sp0[1] + Math.sin(ang) * slen + 0.04];
        var spc = [(sp0[0] + sp1[0]) / 2 + Math.cos(ang + 1.2) * slen * 0.12,
                   (sp0[1] + sp1[1]) / 2 + Math.abs(Math.sin(ang)) * slen * 0.08 + 0.03];
        branches.push({p0:sp0, pc:spc, p1:sp1, w0:0.028, w1:0.007, lvl:1});
      });
      var barkTones = ["#4f3828", "#573e2c", "#46301f"];
      branches.forEach(function(br, i){
        ribbon(br.p0, br.pc, br.p1, br.w0, br.w1, barkTones[i % 3]);
        if (br.lvl === 0) sunEdge(br.p0, br.pc, br.p1, br.w0, br.w1, 0.5);
      });
      canopyLayer(C[0], C[1], cw*s, ch*s, crownSeed, cols, 0);
      canopyLayer(C[0], C[1], cw*s, ch*s, crownSeed, cols, 1);
      canopyLayer(C[0], C[1], cw*s, ch*s, crownSeed, cols, 2);
      // Tiny tufts confined to the soil pit at the foot of the
      // trunk, never spilling across the pavement or road.
      ellipse(base[0], base[1], 0.30*s, 0.055*s, "rgba(122,104,80,.35)");
      var tuftBase = P(x + 0.11, 0, z - 0.08);
      drawGrass(tuftBase, 0.24 * s, seed + 21);
      var tuftBase2 = P(x - 0.12, 0, z + 0.08);
      drawGrass(tuftBase2, 0.19 * s, seed + 23);
    }
    function drawBush(d){
      var x = -1.95, z = d.z;
      if (z < 5.2 || z > 50) return;
      var base = P(x, 0, z), s = base[2];
      var seed = d.k * 43 + 7;
      // Left foreground planting like the reference: layered shrubs
      // with tiny leaves and pale flowers behind a low planter wall,
      // one spiky strap-leaf plant at the front corner, and only a
      // small grass tuft where the wall meets the pavement.
      blob(base[0] + 0.34*s, base[1], 0.78*s, 0.11*s, seed, "rgba(70,84,94,.18)");
      // All planting stays inside the planter, behind its wall:
      // shrub edges stop at the wall line and the grass and spiky
      // plant grow from the bed, bases hidden by the wall.
      var wx = -1.66;
      var back = P(x - 0.39, 0.72, z + 0.40);
      drawShrub(back[0], back[1], 1.30 * back[2], seed + 1);
      var front = P(x - 0.25, 0.50, z - 0.05);
      drawShrub(front[0], front[1], 1.05 * s, seed + 2);
      var g1 = P(wx - 0.20, 0.32, z + 0.72);
      drawGrass(g1, 0.28 * s, seed + 4);
      var spiky = P(x - 0.03, 0.32, z - 0.78);
      drawSpiky(spiky, 0.60 * s, seed + 3);
      // Planter wall in front of the shrubs, coping stone on top.
      poly([P(wx,0,z-1.05), P(wx,0,z+1.05), P(wx,0.34,z+1.05), P(wx,0.34,z-1.05)],
           "#d9c9a8");
      poly([P(wx,0.34,z-1.05), P(wx,0.34,z+1.05),
            P(wx-0.16,0.40,z+1.05), P(wx-0.16,0.40,z-1.05)], "#e7dbc0");
      line(P(wx,0.34,z-1.05), P(wx,0.34,z+1.05), "rgba(140,120,90,.5)",
           Math.max(1, 0.012*s));
    }
    function drawGrassTuft(d){
      // Small tufts growing from the planter beds behind the
      // garden wall and fence lines, bases at bed height so only
      // the tips show over the edge — never on the pavement, the
      // road, or in the character's lanes. Drawn before the house
      // segment at the same depth, so wall and fence clip them.
      var x = d.side < 0 ? -2.42 : 4.42;
      var z = d.z;
      if (z < 4.6 || z > 46) return;
      var seed = d.k * 47 + d.side * 13;
      var base = P(x, d.side < 0 ? 0.30 : 0.34, z), s = base[2];
      var w = (d.side < 0 ? 0.30 : 0.26) *
              (0.82 + hash(seed + 1) * 0.36) * s;
      drawGrass(base, w, seed);
      if (hash(seed + 8) > 0.45){
        var sideBase = P(x + (d.side < 0 ? 0.06 : -0.06),
                         d.side < 0 ? 0.30 : 0.34, z + 0.62);
        drawGrass(sideBase, w * 0.55, seed + 9);
      }
    }
    function drawLamp(d){
      var x = 3.05, z = d.z;
      if (z < 2.7 || z > 58) return;
      var base = P(x, 0, z), top = P(x, 4.6, z), s = base[2];
      ellipse(base[0], base[1], 0.28*s, 0.05*s, "rgba(70,84,94,.22)");
      line(base, top, "#4a5a62", Math.max(1.2, 0.055*s));
      var arm = P(x - 0.85, 4.78, z);
      ctx.beginPath();
      ctx.moveTo(top[0], top[1]);
      ctx.quadraticCurveTo(top[0] - 0.45*s, top[1] - 0.22*s, arm[0], arm[1]);
      ctx.strokeStyle = "#4a5a62"; ctx.lineWidth = Math.max(1.2, 0.05*s); ctx.stroke();
      ellipse(arm[0], arm[1] + 0.05*s, 0.20*s, 0.08*s, "#46525c");
      ellipse(arm[0], arm[1] + 0.10*s, 0.13*s, 0.05*s, storm > 0.4 ? "#ffe9a8" : "#f4e3b8");
    }
    function drawBike(d){
      var x = 3.28, z = d.z;
      if (z < 2.7 || z > 52) return;
      var s = P(x, 0, z)[2];
      var w1 = P(x, 0.34, z - 0.55), w2 = P(x, 0.34, z + 0.55);
      ellipse((w1[0]+w2[0])/2, P(x,0,z)[1], 0.75*s, 0.07*s, "rgba(70,84,94,.20)");
      ctx.strokeStyle = "#4a5a62"; ctx.lineWidth = Math.max(1, 0.035*s);
      [w1, w2].forEach(function(w){
        ctx.beginPath(); ctx.arc(w[0], w[1], 0.34*s, 0, Math.PI*2); ctx.stroke();
      });
      var seat = P(x, 0.92, z - 0.38), head = P(x, 0.98, z + 0.42), crank = P(x, 0.36, z);
      var fw = Math.max(1, 0.04*s);
      line(w1, seat, "#51626c", fw);
      line(seat, head, "#51626c", fw);
      line(head, w2, "#51626c", fw);
      line(w1, crank, "#51626c", fw);
      line(crank, head, "#51626c", fw);
      line(P(x,0.98,z+0.30), P(x,1.04,z+0.52), "#4a5a62", Math.max(1, 0.045*s));
      line(P(x,0.95,z-0.50), P(x,0.95,z-0.26), "#4a5a62", Math.max(1, 0.05*s));
    }
    drawables.forEach(function(d){
      if (d.kind === "house") drawHouse(d);
      else if (d.kind === "tree") drawTree(d);
      else if (d.kind === "lamp") drawLamp(d);
      else if (d.kind === "bike") drawBike(d);
      else if (d.kind === "grass") drawGrassTuft(d);
      else drawBush(d);
    });

    // Weather: light rain streaks only — no dark veil over the
    // scene and no storm-cloud band across the top, so the street
    // stays bright and clean while it rains. Puddles (drawn with
    // the ground above) and the streaks carry the rain.
    if (storm > 0.01){
      if (!reducedMotion){
        var t = elapsed / 1000;
        ctx.strokeStyle = "rgba(105,145,178," + (0.5 * storm).toFixed(3) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (var ri2 = 0; ri2 < 70; ri2++){
          var rx = (hash(ri2*3.7) * W + t * 55) % W;
          var ry = (hash(ri2*9.1) * H + t * 540) % H;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 5, ry + 17);
        }
        ctx.stroke();
      }
    }
  }

  // Character stride: six sprite frames crossfaded continuously, bob and
  // sway locked to the same phase that moves the ground.
  var charA = document.getElementById("charA");
  var charB = document.getElementById("charB");
  var playerEl = document.getElementById("player");
  var shadowEl = playerEl.querySelector(".shadow");
  var silA = shadowEl.querySelector(".sil-a");
  var silB = shadowEl.querySelector(".sil-b");
  var walkFrame = -1;
  function renderWalker(storm){
    var phase = distance / STRIDE_M;
    var pos = phase * 6;
    var frame = Math.floor(pos) % 6;
    var frac = pos - Math.floor(pos);
    if (frame !== walkFrame){
      walkFrame = frame;
      charA.style.backgroundPositionX = (frame * 20) + "%";
      charB.style.backgroundPositionX = (((frame + 1) % 6) * 20) + "%";
      silA.style.webkitMaskPositionX = (frame * 20) + "%";
      silA.style.maskPositionX = (frame * 20) + "%";
      silB.style.webkitMaskPositionX = (((frame + 1) % 6) * 20) + "%";
      silB.style.maskPositionX = (((frame + 1) % 6) * 20) + "%";
    }
    var t = Math.max(0, (frac - 0.45) / 0.55);
    var cross = t * t * (3 - 2 * t);
    charB.style.opacity = cross.toFixed(3);
    shadowEl.style.setProperty("--sil-b-o", cross.toFixed(3));
    var bob = reducedMotion ? 0 : -Math.abs(Math.sin(phase * Math.PI * 2)) * 2.2;
    var sway = reducedMotion ? 0 : Math.sin(phase * Math.PI * 2) * 1.1;
    playerEl.style.left = laneXPct + "%";
    playerEl.style.transform = "translateX(-50%) translateY(" + bob.toFixed(2) +
      "px) rotate(" + sway.toFixed(2) + "deg) scale(" + dolly().toFixed(4) + ")";
    // Projected-silhouette shadow: the shear stretches the figure
    // diagonally up-left from the shoes across the pavement, easing
    // stride and lagging lane changes; cloud and rain soften its
    // edge and fade it. The feet stay planted at the transform
    // origin, so the shadow never detaches from the shoes.
    var st = storm || 0;
    var lean = laneXTarget - laneXPct;
    var stride = reducedMotion ? 0 : Math.sin(phase * Math.PI * 2);
    var shear = 0.62 + stride * 0.016 - Math.max(-0.05, Math.min(0.05, lean * 0.0022));
    var flat = 0.30 + Math.abs(stride) * 0.008;
    var silTransform = "matrix(1, 0, " + shear.toFixed(3) + ", " +
      flat.toFixed(3) + ", 0, 0)";
    silA.style.transform = silTransform;
    silB.style.transform = silTransform;
    shadowEl.style.setProperty("--shadow-blur",
      (1.6 + st * 4.2).toFixed(2) + "px");
    shadowEl.style.setProperty("--cast-o", (1 - st * 0.58).toFixed(3));
  }
  function renderWorld(storm){
    drawScene(storm);
    renderWalker(storm);
    if (shieldEl.classList.contains("on")) renderShield();
  }

  // Gentle opening so the first seconds teach the game: an umbrella
  // drops straight to you, then the weather starts making decisions.
  var OPENING = [
    {type:"umbrella", lane:2},
    {type:"rain", lane:0},
    {type:"umbrella", lane:4},
    {type:"umbrella", lane:1},
    {type:"lightning", lane:3}
  ];

  var hudCache = {score:-1, best:-1, time:-1, dry:-1};
  function renderHud(){
    if (hudCache.score !== score){ hudCache.score = score; scoreVal.textContent = score; }
    if (hudCache.best !== best){ hudCache.best = best; bestVal.textContent = best; }
    var remain = Math.max(0, ROUND_MS - elapsed);
    var secs = Math.ceil(remain / 1000);
    if (hudCache.time !== secs){ hudCache.time = secs; timeVal.textContent = secs; }
    timeFill.style.transform = "scaleX(" + (remain / ROUND_MS).toFixed(4) + ")";
    if (hudCache.dry !== dryness){
      hudCache.dry = dryness;
      dryPips.innerHTML = "";
      for (var i = 0; i < 3; i++){
        var pip = document.createElement("span");
        pip.className = "pip" + (i < dryness ? "" : " lost");
        dryPips.appendChild(pip);
      }
      dryPips.setAttribute("aria-label", dryness + " of 3 dryness left");
      stage.setAttribute("data-dry", dryness);
    }
  }

  // The Chapter 18 QR appears only on the game-over screen.
  function hideQr(){
    qrCard.hidden = true;
    qrCard.classList.remove("show");
  }
  function showQr(){
    qrCard.hidden = false;
    qrCard.classList.remove("show");
    void qrCard.offsetWidth; // restart the gentle pop-in
    qrCard.classList.add("show");
  }

  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "ended" ? "Play again" : "Start";
  }

  function beep(freq, dur, type, gain){
    try{
      if (!audioCtx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.05, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + dur);
    }catch(e){ /* sound is decoration; never break the game for it */ }
  }

  function pop(l, text, good){
    var el = document.createElement("div");
    el.className = "pop " + (good ? "good" : "bad");
    el.textContent = text;
    el.style.left = laneLeft(l);
    el.style.bottom = (stage.clientHeight - charGeom().catchY + 26) + "px";
    stage.appendChild(el);
    setTimeout(function(){ el.remove(); }, 900);
  }

  function moveTo(l){
    var next = Math.max(0, Math.min(LANES - 1, l));
    if (next === lane) return;
    lane = next;
    laneXTarget = laneCenterPct(lane);
    if (state !== "playing" || reducedMotion){
      laneXPct = laneXTarget;
      camShift = (lane - 2) * 0.10;
      renderWorld(currentStorm);
    }
    renderShield();
  }
  function moveBy(d){ moveTo(lane + d); }

  function pickSpawn(){
    if (spawnCount < OPENING.length) return OPENING[spawnCount];
    var r = Math.random();
    var type = r < 0.50 ? "umbrella" : (r < 0.86 ? "rain" : "lightning");
    var l = Math.floor(Math.random() * LANES);
    // Avoid an unavoidable wall: never drop a hazard in the same lane
    // as the previous hazard while it is still near the top.
    var recent = items[items.length - 1];
    if (type !== "umbrella" && recent && recent.type !== "umbrella" && recent.lane === l && recent.y < 130){
      l = (l + 2) % LANES;
    }
    return {type:type, lane:l};
  }

  function spawn(){
    var s = pickSpawn();
    spawnCount++;
    var el = document.createElement("div");
    el.className = "item";
    var variant = s.type === "umbrella"
      ? UMBRELLA_VARIANTS[umbrellaCycle++ % UMBRELLA_VARIANTS.length]
      : null;
    el.innerHTML = variant ? umbrellaIcon(variant) : ICONS[s.type];
    el.style.left = laneLeft(s.lane);
    stage.appendChild(el);
    var h = stage.clientHeight;
    var progress = elapsed / ROUND_MS;
    // Fall speed matched to the shorter drop to his shoulders, so each
    // item gives roughly a second to react.
    var speed = h * (0.48 + progress * 0.19) * (0.92 + Math.random() * 0.16);
    if (s.type === "lightning") speed *= 1.12;
    var item = {el:el, type:s.type, lane:s.lane, y:-56, speed:speed, resolved:false, variant:variant};
    el.style.transform = "translateY(-56px)";
    items.push(item);
  }

  function removeItem(item){
    item.el.remove();
    var i = items.indexOf(item);
    if (i >= 0) items.splice(i, 1);
  }

  function resolveCatch(item){
    item.resolved = true;
    if (item.type === "umbrella"){
      score += 10;
      caught++;
      pop(item.lane, "+10", true);
      applyShieldColour(item.variant);
      renderShield();
      shieldEl.classList.add("on");
      clearTimeout(shieldTimer);
      shieldTimer = setTimeout(function(){ shieldEl.classList.remove("on"); }, 950);
      beep(660, 0.14, "sine", 0.045);
      setTimeout(function(){ beep(880, 0.16, "sine", 0.04); }, 70);
    } else {
      var loss = item.type === "lightning" ? 2 : 1;
      dryness = Math.max(0, dryness - loss);
      pop(item.lane, item.type === "lightning" ? "−2 dry!" : "−1 dry", false);
      stage.classList.remove("shake"); void stage.offsetWidth; stage.classList.add("shake");
      if (item.type === "lightning"){
        flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
        beep(150, 0.28, "sawtooth", 0.05);
      } else {
        beep(240, 0.2, "triangle", 0.05);
      }
    }
    removeItem(item);
    renderHud();
    if (dryness <= 0) endGame(true);
  }

  function update(dt){
    elapsed += dt;
    // One master distance: stride, ground, houses and camera all derive
    // from it, so speeds cannot drift apart. Calm pace, slow background.
    if (!reducedMotion) distance += STRIDE_M * dt / CYCLE_MS;
    currentStorm = Math.min(1, elapsed / 16000);
    // Ease the lane step every frame: continuous footwork across the
    // pavement, with a slight counter-shift of the camera.
    if (laneXPct !== laneXTarget){
      var k = 1 - Math.exp(-dt / 170);
      laneXPct += (laneXTarget - laneXPct) * k;
      if (Math.abs(laneXTarget - laneXPct) < 0.02) laneXPct = laneXTarget;
    }
    var spacing = laneCenterPct(3) - laneCenterPct(2);
    camShift = (laneXPct - 42) / spacing * 0.10;
    renderWorld(currentStorm);
    if (elapsed >= ROUND_MS){
      elapsed = ROUND_MS;
      renderHud();
      endGame(false);
      return;
    }
    spawnIn -= dt;
    if (spawnIn <= 0 && items.length < 5){
      spawn();
      var progress = elapsed / ROUND_MS;
      spawnIn = 900 - progress * 330 + Math.random() * 140;
    }
    var g = charGeom();
    for (var i = items.length - 1; i >= 0; i--){
      var item = items[i];
      item.y += item.speed * dt / 1000;
      var sway = item.type === "umbrella" ? Math.sin((item.y + item.lane * 40) / 34) * 4 : 0;
      item.el.style.transform = "translate(" + sway + "px," + item.y + "px)";
      // Catch zone tracks his shoulders through the Reel's camera zoom.
      if (!item.resolved && item.y + 40 >= g.catchY && item.y <= g.catchY + 76 && item.lane === lane){
        resolveCatch(item);
        if (state !== "playing") return;
        continue;
      }
      if (item.y > g.groundY){
        item.resolved = true;
        item.el.classList.add("splash");
        var ripple = document.createElement("div");
        ripple.className = "ripple";
        ripple.style.left = laneLeft(item.lane);
        ripple.style.bottom = (stage.clientHeight - g.groundY - 6) + "px";
        stage.appendChild(ripple);
        setTimeout(function(){ ripple.remove(); }, 750);
        (function(it){ setTimeout(function(){ removeItem(it); }, 230); })(item);
        items.splice(i, 1);
      }
    }
    renderHud();
  }

  function loop(ts){
    if (state !== "playing") return;
    if (lastTs === null) lastTs = ts;
    var dt = Math.min(64, ts - lastTs);
    lastTs = ts;
    update(dt);
    if (state === "playing") rafId = requestAnimationFrame(loop);
  }

  function clearItems(){
    items.forEach(function(item){ item.el.remove(); });
    items = [];
    var pops = stage.querySelectorAll(".pop");
    pops.forEach(function(p){ p.remove(); });
  }

  function startGame(){
    hideQr();
    unlockBanner.hidden = true;
    panelSecondary.hidden = true;
    clearItems();
    score = 0; dryness = 3; caught = 0;
    elapsed = 0; spawnIn = 0; spawnCount = 0; lastTs = null;
    lane = 2;
    laneXPct = laneXTarget = laneCenterPct(2);
    camShift = 0;
    distance = DIST0;
    currentStorm = 0;
    shieldEl.classList.remove("on");
    stage.classList.add("playing");
    renderWorld(0);
    renderShield();
    renderHud();
    overlay.hidden = true;
    state = "playing";
    setPrimary();
    live.textContent = "Game started. Catch umbrellas, dodge rain and lightning.";
    beep(520, 0.12, "sine", 0.04);
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    stage.classList.remove("playing");
    cancelAnimationFrame(rafId);
    lastTs = null;
    hideQr();
    overlayTitle.textContent = "Paused. The rain waits.";
    endScore.hidden = true;
    legend.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Score " + score + " · " + Math.ceil((ROUND_MS - elapsed) / 1000) + " seconds left · dryness " + dryness + " of 3.";
    overlayBtn.textContent = "Resume";
    unlockBanner.hidden = true;
    panelSecondary.hidden = false;
    nextBtn.hidden = true;
    overlay.hidden = false;
    setPrimary();
  }

  function resumeGame(){
    if (state !== "paused") return;
    overlay.hidden = true;
    stage.classList.add("playing");
    state = "playing";
    lastTs = null;
    setPrimary();
    rafId = requestAnimationFrame(loop);
  }

  function resultTitle(soaked){
    if (soaked) return "Soaked. The tail risk arrived on schedule.";
    if (score >= 180) return "Still dry. The tail missed you this time.";
    if (score >= 120) return "Mostly dry. The forecast respects you.";
    if (score >= 60) return "Damp, but financially literate.";
    if (score > 0) return "You brought optimism instead of an umbrella.";
    return "The sky collected its premium.";
  }

  function endGame(soaked){
    state = "ended";
    stage.classList.remove("playing");
    cancelAnimationFrame(rafId);
    renderWorld(currentStorm);
    shieldEl.classList.remove("on");
    var isBest = score > best;
    if (isBest) best = score;
    var newlyUnlocked = false;
    if (window.Arcade){
      newlyUnlocked = window.Arcade.completeLevel(18, score);
      best = window.Arcade.store.best[18] || best;
    }
    unlockBanner.hidden = !newlyUnlocked;
    panelSecondary.hidden = false;
    nextBtn.hidden = false;
    renderHud();
    overlayTitle.textContent = resultTitle(soaked);
    endScoreVal.textContent = score;
    endScore.hidden = false;
    legend.hidden = true;
    lesson.hidden = false;
    newBest.hidden = !isBest || score === 0;
    overlayText.textContent =
      "You caught " + caught + (caught === 1 ? " umbrella" : " umbrellas") +
      " and finished with dryness " + dryness + " of 3." +
      (best > 0 ? " Best: " + best + "." : "");
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    showQr();
    setPrimary();
    live.textContent = "Game over. Score " + score + ". Tail risk: unlikely is not impossible.";
    beep(soaked ? 196 : 587, 0.25, "sine", 0.045);
  }

  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 18) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    else startGame();
  }

  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(21);
  });
  overlayBtn.addEventListener("click", primaryAction);
  primaryBtn.addEventListener("click", primaryAction);
  document.getElementById("leftBtn").addEventListener("click", function(){ moveBy(-1); });
  document.getElementById("rightBtn").addEventListener("click", function(){ moveBy(1); });

  // Tap near a lane to step there; drag to follow your finger.
  var dragging = false;
  function laneFromEvent(e){
    var rect = stage.getBoundingClientRect();
    var pct = (e.clientX - rect.left) / rect.width * 100;
    var spacing = laneCenterPct(3) - laneCenterPct(2);
    var l = Math.round((pct - laneCenterPct(2)) / spacing) + 2;
    return Math.max(0, Math.min(LANES - 1, l));
  }
  stage.addEventListener("pointerdown", function(e){
    if (state !== "playing") return;
    dragging = true;
    try{ stage.setPointerCapture(e.pointerId); }catch(err){}
    moveTo(laneFromEvent(e));
    e.preventDefault();
  });
  stage.addEventListener("pointermove", function(e){
    if (!dragging || state !== "playing") return;
    moveTo(laneFromEvent(e));
    e.preventDefault();
  });
  function endDrag(){ dragging = false; }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 18) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A"){
      moveBy(-1); e.preventDefault();
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D"){
      moveBy(1); e.preventDefault();
    } else if (e.key === " " || e.key === "Enter"){
      if (e.target && e.target.tagName === "BUTTON") return; // let the button handle it
      primaryAction(); e.preventDefault();
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    }
  });

  document.addEventListener("visibilitychange", function(){
    if (document.hidden && state === "playing" &&
        (!window.Arcade || window.Arcade.active === 18)) pauseGame();
  });
  if ("IntersectionObserver" in window){
    new IntersectionObserver(function(entries){
      if (!entries[0].isIntersecting && state === "playing" &&
          (!window.Arcade || window.Arcade.active === 18)) pauseGame();
    }, {threshold:0.2}).observe(stage);
  }

  window.addEventListener("resize", function(){
    if (window.Arcade && window.Arcade.active !== 18) return;
    sizeScene();
    laneXPct = laneXTarget = laneCenterPct(lane);
    renderWorld(currentStorm);
    renderShield();
  });

  function stopGame(){
    state = "idle";
    cancelAnimationFrame(rafId);
    lastTs = null;
    clearItems();
    shieldEl.classList.remove("on");
    hideQr();
    stage.classList.remove("playing");
  }
  function resetToStart(){
    stopGame();
    score = 0; dryness = 3; caught = 0;
    elapsed = 0; spawnIn = 0; spawnCount = 0;
    lane = 2; distance = DIST0; currentStorm = 0;
    best = (window.Arcade && window.Arcade.store.best[18]) || best;
    hudCache = {score:-1, best:-1, time:-1, dry:-1};
    sizeScene();
    laneXPct = laneXTarget = laneCenterPct(2);
    camShift = 0;
    renderWorld(0);
    renderShield();
    renderHud();
    overlayTitle.textContent = "Blue skies. Zero clouds.";
    endScore.hidden = true;
    legend.hidden = false;
    lesson.hidden = true;
    newBest.hidden = true;
    unlockBanner.hidden = true;
    panelSecondary.hidden = true;
    overlayText.textContent = "A 10% chance is still a chance. Catch umbrellas, dodge the tail risk, and guard three units of dryness.";
    overlayBtn.textContent = "Start · 30 seconds";
    overlay.hidden = false;
    setPrimary();
  }
  window.Level18 = {open: resetToStart, stop: stopGame};

  if (stage.clientWidth > 0){
    sizeScene();
    laneXPct = laneXTarget = laneCenterPct(2);
    renderWorld(0);
    renderShield();
  }
  renderHud();
  setPrimary();
})();
/* Level 21 — Correlation Fruit Bowl (Chapter 21, "Space to Breathe").
   A time trial: eight ripe bananas sit among five apples. Drag every
   banana up to the plate on the cabinet as fast as you can; the clock starts on
   your first grab. Apples gradually brown while bananas linger near
   them — visual pressure, the score is the time. */
(function(){
  "use strict";
  var stage = document.getElementById("stage21");
  var fruitLayer = document.getElementById("fruitLayer");
  var plateZone = document.getElementById("plateZone");
  var overlay = document.getElementById("overlay21");
  var panel = document.getElementById("panel21");
  var overlayTitle = document.getElementById("overlayTitle21");
  var overlayText = document.getElementById("overlayText21");
  var overlayBtn = document.getElementById("overlayBtn21");
  var primaryBtn = document.getElementById("primary21");
  var restartBtn = document.getElementById("restart21");
  var timeEl = document.getElementById("time21");
  var sepEl = document.getElementById("sep21");
  var bestEl = document.getElementById("best21");
  var freshPips = document.getElementById("freshPips");
  var endScore = document.getElementById("endScore21");
  var endTime = document.getElementById("endTime21");
  var legend = document.getElementById("legend21");
  var lesson = document.getElementById("lesson21");
  var newBest = document.getElementById("newBest21");
  var qrCard = document.getElementById("qrCard21");
  var unlockBanner = document.getElementById("unlockBanner21");
  var nextBtn = document.getElementById("nextBtn21");
  var readyHint = document.getElementById("readyHint");
  var flyLayer = document.getElementById("flyLayer");
  var live = document.getElementById("live21");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var TOTAL = 8;
  /* Fruit nestled in the bowl in stage percentages, back to front:
     smaller pieces ride higher at the back, larger ones settle low
     at the front, each resting against its neighbours and the inner
     wall at its own angle — a piled bowl, not rows on a disc. The
     front wall occludes every lower edge. */
  var SLOTS = [
    {x:21,y:56},{x:39,y:54.2},{x:57,y:55},{x:76,y:54.6},
    {x:17.5,y:60.5},{x:34,y:59.5},{x:52,y:60.8},{x:69,y:59.8},{x:83,y:60.5},
    {x:27,y:65.5},{x:46,y:65.8},{x:63,y:66.2},{x:79,y:65}
  ];
  var APPLE_SLOTS = [1, 3, 4, 7, 10];
  var BANANA_ROTS = [-26, 16, -12, 22, -18, 8, -6, 12];

  var state = "idle"; // idle | ready | playing | paused | ended
  var apples = [], bananas = [], flies = [];
  var separated = 0, elapsed = 0, startStamp = 0, lastFrame = 0;
  var rafId = null, dragging = null, dragDX = 0, dragDY = 0;
  var audioCtx = null;
  var endedSpoiled = false;
  /* Spoilage is local, never uniform. Each banana ripens at its
     own pace (BANANA_RATES, by banana index): the back-left pair
     turns first and forms the blackening cluster, the right side
     stays yellow and fresh far longer. Ripeness also spreads by
     proximity — a banana beside an already-darkening neighbour
     speeds up, a distant one barely notices — and apples brown
     only in proportion to how ripe the bananas near them are.
     The fastest cluster still goes fully black (game over) at
     about SPOIL_SECONDS if left alone; a normal run dragging
     eight bananas takes well under that. Settled bananas stop
     spoiling, as before. */
  var SPOIL_SECONDS = 35;
  var BANANA_RATES = [1.0, 0.42, 0.82, 0.52, 0.36, 0.68, 0.58, 0.45];
  var FLY_START = 0.34; // ripeness of the worst banana when the first fly arrives

  /* Fruit drawn after the Chapter 21 reference: thin brown outline,
     layered flat cel shading (never glossy or gradient-heavy), one
     soft highlight, contact shadow. Each piece varies slightly in
     shade, rotation and scale. Spoilage marks are clipped to the
     fruit's own surface and follow its curves — speckles along the
     banana's ridges, browning pooling on the apple's cheek — so
     they read as the fruit turning, not dots pasted on. */
  var APPLE_PALETTES = [
    {base:"#cf554b", shade:"#b8443d", deep:"#a03a34", blush:"#e08a7a"},
    {base:"#c94f45", shade:"#ae4038", deep:"#97362f", blush:"#dd8272"},
    {base:"#d45c4e", shade:"#bc4a3f", deep:"#a54036", blush:"#e3947f"},
    {base:"#c75147", shade:"#b04038", deep:"#993830", blush:"#de8574"},
    {base:"#ce574b", shade:"#b5473d", deep:"#9e3c34", blush:"#e18c7a"}
  ];
  var APPLE_ROTS = [-4, 3, -2, 5, -3];
  var APPLE_SCALES = [0.90, 0.92, 0.99, 1.0, 1.10];
  function appleIcon(variant){
    var p = APPLE_PALETTES[variant % APPLE_PALETTES.length];
    var body = "M55 30C50 21 36 17 26 24 12 34 12 58 22 76c9 15 22 20 33 16 11 4 24-1 33-16 10-18 10-42-4-52C74 17 60 21 55 30Z";
    var clip = "aclip" + variant;
    return '<svg viewBox="0 0 110 110" aria-hidden="true">' +
      '<defs><clipPath id="' + clip + '"><path d="' + body + '"/></clipPath></defs>' +
      '<ellipse cx="55" cy="98" rx="32" ry="5.5" fill="#9a764e" opacity=".16"/>' +
      '<path d="' + body + '" fill="' + p.base + '"/>' +
      '<g clip-path="url(#' + clip + ')">' +
      '<path d="M26 24C12 34 12 58 22 76c7 12 17 18 27 17C34 82 26 62 28 42c1-9 3-15 6-19-3 0-6 0-8 1Z" fill="' + p.shade + '" opacity=".6"/>' +
      '<path d="M84 24c14 10 14 34 4 52-7 12-17 18-27 17 15-11 23-31 21-51-1-9-3-15-6-19 3 0 6 0 8 1Z" fill="' + p.deep + '" opacity=".34"/>' +
      '<ellipse cx="71" cy="57" rx="17" ry="21" fill="' + p.blush + '" opacity=".34" transform="rotate(-14 71 57)"/>' +
      '<path d="M30 82q25 13 50 0-6 11-25 12-19-1-25-12Z" fill="' + p.deep + '" opacity=".3"/>' +
      /* Browning: a wash, then soft mottling that pools on the
         cheek and lower curve rather than uniform dots. */
      '<path class="brown" d="' + body + '" fill="#96613c" opacity="0"/>' +
      '<g class="spots" fill="#7a4e2c" opacity="0">' +
      '<ellipse cx="68" cy="62" rx="11" ry="13" opacity=".5" transform="rotate(-16 68 62)"/>' +
      '<ellipse cx="42" cy="74" rx="9" ry="8" opacity=".45" transform="rotate(12 42 74)"/>' +
      '<ellipse cx="76" cy="40" rx="6" ry="8" opacity=".4" transform="rotate(-20 76 40)"/>' +
      '<ellipse cx="52" cy="84" rx="12" ry="6" opacity=".5"/>' +
      '<ellipse cx="34" cy="50" rx="5" ry="8" opacity=".38" transform="rotate(14 34 50)"/></g>' +
      '<path d="M72 30q10 4 9 16-1 11-8 17 2-16-1-33Z" fill="#f0aea2" opacity=".65"/>' +
      '</g>' +
      '<path d="M41 26q14 9 28 0-3 6-14 7-11-1-14-7Z" fill="#8f3a34" opacity=".42"/>' +
      '<path d="' + body + '" fill="none" stroke="#7c4a3a" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M55 29c1-9 6-16 14-21" fill="none" stroke="#6f4a32" stroke-width="4.6" stroke-linecap="round"/>' +
      '<path d="M54 28c1-8 5-14 12-19" fill="none" stroke="#9a7350" stroke-width="1.4" stroke-linecap="round"/>' +
      '</svg>';
  }
  var BANANA_PALETTES = [
    {base:"#f4d35e", gold:"#e9bd45", pale:"#f9e28a", ridge:"#d9a83f"},
    {base:"#f2cf5a", gold:"#e4b843", pale:"#f7dd82", ridge:"#d2a03a"},
    {base:"#f6d76e", gold:"#ecc24c", pale:"#fae79a", ridge:"#dcb04a"},
    {base:"#f0cc54", gold:"#e0b03e", pale:"#f5d97c", ridge:"#c99a34"}
  ];
  var BANANA_SCALES = [0.90, 0.92, 0.98, 1.0, 0.96, 1.08, 1.06, 1.02];
  function bananaIcon(variant){
    var p = BANANA_PALETTES[variant % BANANA_PALETTES.length];
    /* Elegant tapered curve: stem up at left, body sweeping down
       and along to a fine blossom tip at right, as in the Reel. */
    var body = "M27 13C20 34 26 56 46 69c20 13 52 15 78 5 9-3 12-9 7-13-27 2-55-7-73-23C46 27 39 17 37 9c-4-2-8 0-10 4Z";
    var clip = "bclip" + variant;
    return '<svg viewBox="0 0 150 96" aria-hidden="true">' +
      '<defs><clipPath id="' + clip + '"><path d="' + body + '"/></clipPath></defs>' +
      '<ellipse cx="76" cy="85" rx="52" ry="6.5" fill="#9a764e" opacity=".15"/>' +
      '<path d="' + body + '" fill="' + p.base + '"/>' +
      '<g clip-path="url(#' + clip + ')">' +
      '<path d="M37 9c2 8 9 18 21 29 18 16 46 25 73 23-24 9-56 7-78-6C36 45 28 26 31 12c2-3 4-4 6-3Z" fill="' + p.gold + '" opacity=".48"/>' +
      '<path d="M24 42c4 16 16 28 34 34 22 8 50 6 72-4-26 14-62 13-86-2C30 61 23 51 24 42Z" fill="' + p.gold + '" opacity=".42"/>' +
      /* Longitudinal facet and ridge lines following the curve. */
      '<g class="shine">' +
      '<path d="M30 18c-3 20 6 38 25 49-13-15-20-33-18-50-3-1-6 0-7 1Z" fill="' + p.pale + '" opacity=".8"/>' +
      '<path d="M40 22c4 20 20 36 44 43 16 5 32 4 45-2-30 2-58-9-76-28-6-6-10-11-13-13Z" fill="' + p.pale + '" opacity=".5"/>' +
      '</g>' +
      '<path d="M36 18c0 20 12 38 34 47 18 7 38 7 56 0" fill="none" stroke="' + p.ridge + '" stroke-width="1.7" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M43 15c5 18 20 33 42 40 15 5 31 5 44 1" fill="none" stroke="' + p.ridge + '" stroke-width="1.4" stroke-linecap="round" opacity=".45"/>' +
      '<path d="M30 26c-1 17 8 32 25 41" fill="none" stroke="' + p.pale + '" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' +
      /* Ripening follows the surface: speckles gather along the
         ridges, patches stretch along the curve, then the whole
         peel blackens. JS fades these in and stops once plated. */
      '<path class="darken" d="' + body + '" fill="#b97f35" opacity="0"/>' +
      '<g class="speckles" fill="#8a5a2b" opacity="0">' +
      '<ellipse cx="48" cy="58" rx="2.4" ry="1.6" transform="rotate(-32 48 58)"/>' +
      '<ellipse cx="66" cy="66" rx="2.8" ry="1.8" transform="rotate(-12 66 66)"/>' +
      '<ellipse cx="86" cy="67" rx="2.3" ry="1.5" transform="rotate(-4 86 67)"/>' +
      '<ellipse cx="58" cy="48" rx="2" ry="1.4" transform="rotate(-38 58 48)"/>' +
      '<ellipse cx="100" cy="64" rx="1.9" ry="1.3" transform="rotate(2 100 64)"/>' +
      '<ellipse cx="40" cy="44" rx="1.8" ry="1.3" transform="rotate(-48 40 44)"/>' +
      '<ellipse cx="76" cy="57" rx="1.7" ry="1.2" transform="rotate(-16 76 57)"/>' +
      '<ellipse cx="112" cy="61" rx="1.5" ry="1.1" transform="rotate(6 112 61)"/>' +
      '<ellipse cx="52" cy="70" rx="1.6" ry="1.1" transform="rotate(-18 52 70)"/></g>' +
      '<g class="patches" fill="#6b4423" opacity="0">' +
      '<path d="M46 62q16 9 34 9-3 6-13 6-15-1-24-9-2-5 3-6Z" opacity=".85"/>' +
      '<path d="M78 68q16 2 30-3 3 4-4 8-14 5-27 1-4-3 1-6Z" opacity=".8"/>' +
      '<path d="M38 44q8 12 22 19-4 4-10 1-11-7-15-16 0-5 3-4Z" opacity=".75"/>' +
      '<path d="M102 60q12 1 22-2 2 4-5 7-10 3-19 0-3-3 2-5Z" opacity=".7"/></g>' +
      '<path class="blacken" d="' + body + '" fill="#241a12" opacity="0"/>' +
      '</g>' +
      '<path d="' + body + '" fill="none" stroke="#8a6a3b" stroke-width="1.9" stroke-linejoin="round"/>' +
      /* Green-brown stem with a pale cut top. */
      '<path d="M26 17l3-12q1-4 6-3l5 3-2 11q-6 4-12 1Z" fill="#8f9c52" stroke="#77683c" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M31 6l2 9" stroke="#6d7a3e" stroke-width="1.5" stroke-linecap="round"/>' +
      '<ellipse cx="34.5" cy="3.6" rx="5" ry="2.3" fill="#cbb98a" stroke="#77683c" stroke-width="1.2" transform="rotate(-8 34.5 3.6)"/>' +
      /* Dark blossom tip. */
      '<path d="M124 59q10 1 9 7-1 7-10 8 4-7 1-15Z" fill="#5f4630"/>' +
      '<path d="M128 62q3 4 1 9" fill="none" stroke="#3f2e1e" stroke-width="1.4" stroke-linecap="round"/>' +
      '</svg>';
  }

  function beep(freq, dur, type, gain){
    try{
      if (!audioCtx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.04, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + dur);
    }catch(e){}
  }

  function fmt(ms){
    return window.Arcade ? window.Arcade.fmtTime(ms) : (ms / 1000).toFixed(2) + "s";
  }
  function bestTime(){
    return window.Arcade ? window.Arcade.store.bestTime21 : null;
  }
  function freshnessNote(){
    var a = 0, b = 0;
    apples.forEach(function(x){ a += x.ripe; });
    bananas.forEach(function(x){ b += x.ripe; });
    var score = 1 - ((apples.length ? a / apples.length : 0) +
                     (bananas.length ? b / bananas.length : 0)) / 2;
    if (score > 0.82) return "The fruit stayed bright — barely a spot.";
    if (score > 0.62) return "A few speckles appeared, but everything still looks fresh.";
    if (score > 0.42) return "The fruit left waiting darkened noticeably.";
    return "The last fruit turned quite dark — speed really is freshness here.";
  }
  function freshCount(){
    var n = 0;
    apples.forEach(function(a){ if (a.ripe < 0.8) n++; });
    return n;
  }
  function renderHud(){
    timeEl.innerHTML = (elapsed / 1000).toFixed(2) + "<small>s</small>";
    sepEl.textContent = separated;
    var bt = bestTime();
    bestEl.textContent = bt === null ? "—" : fmt(bt);
    var fresh = freshCount();
    if (freshPips.childElementCount !== apples.length || freshPips.dataset.fresh !== String(fresh)){
      freshPips.dataset.fresh = String(fresh);
      freshPips.innerHTML = "";
      for (var i = 0; i < apples.length; i++){
        var pip = document.createElement("span");
        pip.className = "pip fresh" + (i < fresh ? "" : " lost");
        freshPips.appendChild(pip);
      }
      freshPips.setAttribute("aria-label", fresh + " of " + apples.length + " apples fresh");
    }
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "ended" ? "Play again" :
      state === "ready" ? "Ready…" : "Start";
    primaryBtn.disabled = state === "ready";
    primaryBtn.style.opacity = state === "ready" ? ".65" : "";
  }
  function hideQr(){
    qrCard.hidden = true;
    qrCard.classList.remove("show");
  }
  function showQr(){
    qrCard.hidden = false;
    qrCard.classList.remove("show");
    void qrCard.offsetWidth;
    qrCard.classList.add("show");
  }
  function pop(xPct, yPct, text, good){
    var el = document.createElement("div");
    el.className = "pop at " + (good ? "good" : "bad");
    el.textContent = text;
    el.style.left = xPct + "%";
    el.style.top = yPct + "%";
    stage.appendChild(el);
    setTimeout(function(){ el.remove(); }, 900);
  }

  /* One spoilage fly: a flattened black heart drawn as a slim pair
     of wings — two thin leaves sweeping up and out from a tiny centre
     speck, never an emoji. Its flight path is drawn behind it as a
     thin black dashed trail that fades with distance. */
  function flyIcon(){
    return '<svg viewBox="0 0 30 14" aria-hidden="true">' +
      '<path d="M14.7 10.8C10.6 4.6 5.4 1.6 1.1 2.2c2.2 3.6 7.4 6.2 13.6 8.6Z" fill="#211a14"/>' +
      '<path d="M15.3 10.8c4.1-6.2 9.3-9.2 13.6-8.6-2.2 3.6-7.4 6.2-13.6 8.6Z" fill="#211a14"/>' +
      '<ellipse cx="15" cy="10.7" rx="1.1" ry="1.5" fill="#211a14"/>' +
      '<path d="M5 4.4q2.4-1.2 5-.7" fill="none" stroke="#f4ead8" stroke-width=".9" stroke-linecap="round" opacity=".35"/>' +
      '</svg>';
  }
  /* Flies cluster only over the fruit that has actually turned:
     every fly loops on a small lissajous path around one shared
     anchor — the ripeness-weighted centre of the blackening
     bananas still in the bowl — never over the whole bowl or the
     fresh fruit. When that cluster is plated, the anchor glides
     to whatever blackened fruit remains and the count falls with
     the worst ripeness left. JS speeds the orbits up and adds
     jitter as spoilage worsens. */
  var FLY_PATHS = [
    {ox:-3,oy:0,rx:6,ry:2.6,phase:0.4,speed:1.0},
    {ox:4,oy:-2,rx:7,ry:3.0,phase:2.6,speed:0.9},
    {ox:0,oy:2.5,rx:8,ry:2.2,phase:4.4,speed:1.1},
    {ox:7,oy:1,rx:5.5,ry:3.2,phase:1.5,speed:1.05},
    {ox:-7,oy:1.5,rx:5,ry:2.4,phase:5.3,speed:0.95},
    {ox:2,oy:-3.5,rx:6.5,ry:2.0,phase:3.4,speed:1.15},
    {ox:-5,oy:-2.5,rx:5.5,ry:2.8,phase:0.9,speed:1.2},
    {ox:6,oy:3,rx:6,ry:2.0,phase:5.9,speed:1.0},
    {ox:0,oy:-1,rx:9,ry:3.4,phase:2.1,speed:0.85}
  ];
  var flyAnchor = {x:26, y:49};
  var SVGNS = "http://www.w3.org/2000/svg";
  function buildFlies(){
    flyLayer.innerHTML = "";
    var trails = document.createElementNS(SVGNS, "svg");
    trails.setAttribute("class", "fly-trails");
    trails.setAttribute("viewBox", "0 0 100 100");
    trails.setAttribute("preserveAspectRatio", "none");
    trails.setAttribute("aria-hidden", "true");
    flyLayer.appendChild(trails);
    flies = FLY_PATHS.map(function(p){
      /* Two trail segments: near the fly a little darker, the far
         tail fainter, so the dashed path fades behind it. */
      var far = document.createElementNS(SVGNS, "path");
      var near = document.createElementNS(SVGNS, "path");
      trails.appendChild(far);
      trails.appendChild(near);
      var el = document.createElement("div");
      el.className = "fly";
      el.innerHTML = flyIcon();
      flyLayer.appendChild(el);
      return {el:el, near:near, far:far, ox:p.ox, oy:p.oy, rx:p.rx, ry:p.ry,
              phase:p.phase, speed:p.speed, on:false};
    });
    positionFlies(0);
  }
  function spoilLevel(){
    var worst = 0;
    bananas.forEach(function(b){ if (!b.settled && b.ripe > worst) worst = b.ripe; });
    return worst;
  }
  function flyCountFor(spoil){
    if (spoil < FLY_START) return 0;
    return Math.min(flies.length, 1 + Math.floor((spoil - FLY_START) / 0.075));
  }
  /* Centre of the blackening cluster: unsettled bananas past the
     fly threshold, weighted by how far gone each one is, lifted a
     little above the fruit so the loops hover over that side of
     the bowl. Null when nothing in the bowl has turned. */
  function clusterAnchor(){
    var wx = 0, wy = 0, total = 0;
    bananas.forEach(function(b){
      if (b.settled || b.ripe <= FLY_START) return;
      var w = (b.ripe - 0.3) * (b.ripe - 0.3);
      wx += b.slot.x * w;
      wy += b.slot.y * w;
      total += w;
    });
    if (!total) return null;
    return {
      x: Math.max(12, Math.min(88, wx / total)),
      y: Math.max(42, Math.min(58, wy / total - 8.5))
    };
  }
  function flyPos(f, a, spoil){
    var jitter = reducedMotion ? 0 : Math.max(0, spoil - FLY_START) * 1.5;
    return {
      x: flyAnchor.x + f.ox + Math.cos(a) * f.rx + Math.sin(a * 3.7) * jitter,
      y: flyAnchor.y + f.oy + Math.sin(a * 1.6) * f.ry + Math.cos(a * 5.3) * jitter * 0.55
    };
  }
  function trailPath(f, spoil, fromStep, toStep){
    var d = "";
    for (var k = fromStep; k >= toStep; k--){
      var pt = flyPos(f, f.phase - k * 0.13, spoil);
      d += (d ? "L" : "M") + pt.x.toFixed(2) + " " + pt.y.toFixed(2);
    }
    return d;
  }
  function positionFlies(spoil){
    flies.forEach(function(f){
      var a = f.phase;
      var pt = flyPos(f, a, spoil);
      var dx = -Math.sin(a) * f.rx;
      var tilt = Math.max(-18, Math.min(18, Math.cos(a * 1.6) * 15));
      var pulse = reducedMotion ? 1 : 1 + Math.sin(a * 6) * 0.07;
      f.el.style.left = pt.x.toFixed(2) + "%";
      f.el.style.top = pt.y.toFixed(2) + "%";
      f.el.style.transform = "translate(-50%,-50%) rotate(" + tilt.toFixed(1) +
        "deg) scale(" + pulse.toFixed(3) + ") scaleX(" + (dx < 0 ? -1 : 1) + ")";
      if (f.on){
        f.near.setAttribute("d", trailPath(f, spoil, 6, 0));
        f.far.setAttribute("d", trailPath(f, spoil, 13, 6));
      }
    });
  }
  function updateFlies(dtMs){
    var spoil = spoilLevel();
    var count = flyCountFor(spoil);
    /* Follow the blackening cluster. Snap to it while no fly is
       showing (so the first fly arrives over the right fruit),
       then glide as the cluster grows or is plated away; when
       nothing turned remains, the count falls to zero. */
    var target = clusterAnchor();
    if (target){
      var anyOn = flies.some(function(f){ return f.on; });
      var k = anyOn ? Math.min(1, dtMs / 450) : 1;
      flyAnchor.x += (target.x - flyAnchor.x) * k;
      flyAnchor.y += (target.y - flyAnchor.y) * k;
    }
    flies.forEach(function(f, i){
      var on = i < count;
      if (on !== f.on){
        f.on = on;
        f.el.classList.toggle("on", on);
        f.near.style.opacity = on ? ".42" : "0";
        f.far.style.opacity = on ? ".16" : "0";
      }
    });
    if (!count) return;
    /* Calm loops at first, faster and more frantic as the fruit
       blackens; reduced-motion keeps a slow drift. */
    var rate = (0.0021 + spoil * 0.0036) * (reducedMotion ? 0.22 : 1);
    flies.forEach(function(f){ if (f.on) f.phase += dtMs * rate * f.speed; });
    positionFlies(spoil);
  }
  function hideFlies(){
    flyLayer.classList.remove("live");
    flies.forEach(function(f){
      f.on = false;
      f.el.classList.remove("on");
      f.near.style.opacity = "0";
      f.far.style.opacity = "0";
    });
  }

  function buildFruit(){
    fruitLayer.innerHTML = "";
    stage.querySelectorAll(".fruit.banana").forEach(function(el){ el.remove(); });
    apples = []; bananas = [];
    SLOTS.forEach(function(slot, i){
      var isApple = APPLE_SLOTS.indexOf(i) >= 0;
      var el = document.createElement("div");
      var row = slot.y < 57.5 ? 0 : slot.y < 62.5 ? 1 : 2;
      el.style.left = slot.x + "%";
      el.style.top = slot.y + "%";
      el.style.zIndex = 10 + row * 3;
      if (isApple){
        el.className = "fruit apple";
        var ai = apples.length;
        el.innerHTML = appleIcon(ai);
        el.style.transform = "translate(-50%,-50%) rotate(" + APPLE_ROTS[ai % APPLE_ROTS.length] +
          "deg) scale(" + APPLE_SCALES[ai % APPLE_SCALES.length] + ")";
        el.setAttribute("aria-hidden", "true");
        fruitLayer.appendChild(el);
        apples.push({el:el, x:slot.x, y:slot.y, ripe:0,
                     brown:el.querySelector(".brown"),
                     spots:el.querySelector(".spots")});
      } else {
        el.className = "fruit banana";
        var idx = bananas.length;
        el.innerHTML = bananaIcon(idx);
        var rot = BANANA_ROTS[idx % BANANA_ROTS.length];
        var scale = BANANA_SCALES[idx % BANANA_SCALES.length];
        el.style.transform = "translate(-50%,-50%) rotate(" + rot + "deg) scale(" + scale + ")";
        el.setAttribute("role", "button");
        el.setAttribute("aria-label", "Banana — drag up to the plate on the cabinet");
        fruitLayer.appendChild(el);
        var banana = {el:el, slot:slot, x:slot.x, y:slot.y, rot:rot, scale:scale, settled:false, ripe:0,
                      rate:BANANA_RATES[idx % BANANA_RATES.length],
                      darken:el.querySelector(".darken"),
                      speckles:el.querySelector(".speckles"),
                      patches:el.querySelector(".patches"),
                      blacken:el.querySelector(".blacken"),
                      shine:el.querySelector(".shine")};
        bananas.push(banana);
        el.addEventListener("pointerdown", function(e){ onBananaDown(e, banana); });
      }
    });
  }

  /* Drop target on the cabinet-top plate (centre ~23%, 40.3%),
     generously larger than the drawn plate so a thumb drag up from
     the bowl lands easily on iPhone. */
  function plateHot(xPct, yPct){
    var dx = (xPct - 23) / 23, dy = (yPct - 40.3) / 7.5;
    return dx * dx + dy * dy < 1;
  }
  /* Where each banana settles on the big plate: two loose rows
     spread across its full width, each at its own slight angle,
     edges well inside the rim so eight pile on without spilling. */
  var PLATE_SLOTS = [
    {x:10,y:39.0,r:-8},{x:18.7,y:38.7,r:5},{x:27.3,y:39.1,r:-4},{x:36,y:38.8,r:7},
    {x:10.6,y:41.8,r:4},{x:19.3,y:42.1,r:-6},{x:27.9,y:41.7,r:6},{x:36.4,y:42.0,r:-5}
  ];
  function stagePct(e){
    var rect = stage.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width * 100,
      y: (e.clientY - rect.top) / rect.height * 100,
      rect: rect
    };
  }

  function onBananaDown(e, banana){
    if (banana.settled) return;
    if (state === "ready") beginClock();
    if (state !== "playing") return;
    e.preventDefault();
    dragging = banana;
    var p = stagePct(e);
    dragDX = banana.x - p.x;
    dragDY = banana.y - p.y;
    banana.el.style.transition = "none";
    banana.el.classList.add("dragging");
    banana.el.style.transform = "translate(-50%,-50%) rotate(" + (banana.rot * 0.4) + "deg) scale(" + (banana.scale * 1.12).toFixed(3) + ")";
    stage.appendChild(banana.el); // lift above the bowl front
    try{ banana.el.setPointerCapture(e.pointerId); }catch(err){}
    beep(440, 0.07, "sine", 0.025);
  }
  stage.addEventListener("pointermove", function(e){
    if (!dragging || state !== "playing") return;
    e.preventDefault();
    var p = stagePct(e);
    dragging.x = Math.max(4, Math.min(96, p.x + dragDX));
    dragging.y = Math.max(6, Math.min(95, p.y + dragDY));
    dragging.el.style.left = dragging.x + "%";
    dragging.el.style.top = dragging.y + "%";
    plateZone.classList.toggle("hot", plateHot(dragging.x, dragging.y));
  });
  function endDrag(){
    if (!dragging) return;
    var banana = dragging;
    dragging = null;
    plateZone.classList.remove("hot");
    banana.el.classList.remove("dragging");
    if (state === "playing" && plateHot(banana.x, banana.y)){
      settle(banana);
    } else {
      returnToSlot(banana);
    }
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  function settle(banana){
    banana.settled = true;
    separated++;
    var i = separated - 1;
    var row = Math.floor(i / 4);
    var slot = PLATE_SLOTS[i % PLATE_SLOTS.length];
    banana.x = slot.x;
    banana.y = slot.y;
    var rot = slot.r;
    banana.el.classList.add("settled");
    banana.el.style.zIndex = 30 + row;
    banana.el.style.transition = reducedMotion ? "none" :
      "left .26s cubic-bezier(.22,1,.36,1), top .26s cubic-bezier(.22,1,.36,1), width .26s, transform .26s";
    banana.el.style.left = banana.x + "%";
    banana.el.style.top = banana.y + "%";
    banana.el.style.transform = "translate(-50%,-50%) rotate(" + rot + "deg) scale(" + banana.scale + ")";
    stage.appendChild(banana.el); // plated bananas sit above the plate
    pop(23, 33.2, separated + " / " + TOTAL, true);
    beep(560 + separated * 45, 0.13, "sine", 0.04);
    renderHud();
    live.textContent = separated + " of " + TOTAL + " bananas separated.";
    if (separated >= TOTAL) finish();
  }
  function returnToSlot(banana){
    banana.x = banana.slot.x;
    banana.y = banana.slot.y;
    banana.el.style.transition = reducedMotion ? "none" :
      "left .3s cubic-bezier(.22,1,.36,1), top .3s cubic-bezier(.22,1,.36,1), transform .3s";
    banana.el.style.left = banana.x + "%";
    banana.el.style.top = banana.y + "%";
    banana.el.style.transform = "translate(-50%,-50%) rotate(" + banana.rot + "deg) scale(" + banana.scale + ")";
    fruitLayer.appendChild(banana.el);
  }

  /* Thresholded so a banana that has not really turned still
     reads yellow and fresh: faint speckles first, then a golden
     darken, brown patches, and only the ripest cluster blackens. */
  function applyBananaRipeness(b){
    var r = b.ripe;
    b.darken.setAttribute("opacity",
      (Math.max(0, (r - 0.18) / 0.82) * 0.55).toFixed(3));
    b.speckles.setAttribute("opacity",
      Math.min(1, Math.max(0, (r - 0.12) / 0.45)).toFixed(3));
    b.patches.setAttribute("opacity",
      (Math.max(0, (r - 0.34) / 0.66) * 0.9).toFixed(3));
    /* The ripest cluster blackens well before game over, while
       distant fruit is still only speckled yellow. */
    var black = Math.max(0, (r - 0.54) / 0.46);
    b.blacken.setAttribute("opacity", (black * 0.97).toFixed(3));
    b.shine.setAttribute("opacity", (0.85 * (1 - black)).toFixed(3));
  }
  function fruitDist(ax, ay, bx, by){
    var dx = (ax - bx) * 0.72, dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function updateRipening(dtMs){
    var dt = dtMs / 1000;
    /* Each banana ripens at its own rate, boosted only by
       darkening neighbours close beside it — spoilage spreads
       outward from the ripest cluster, not across the whole bowl.
       Positions are the bowl slots, so a banana being dragged
       still counts where it sits until it is plated. */
    var next = bananas.map(function(b){
      if (b.settled || b.ripe >= 1) return b.ripe;
      var spread = 0;
      bananas.forEach(function(o){
        if (o === b || o.settled) return;
        var dist = fruitDist(b.slot.x, b.slot.y, o.slot.x, o.slot.y);
        var w = Math.max(0, 1 - dist / 30);
        spread += w * w * Math.max(0, o.ripe - 0.35) * 1.6;
      });
      return Math.min(1, b.ripe + dt / SPOIL_SECONDS * b.rate * (1 + spread));
    });
    bananas.forEach(function(b, i){
      if (next[i] !== b.ripe){ b.ripe = next[i]; applyBananaRipeness(b); }
    });
    /* Apples brown only from bananas near them that have actually
       turned; an apple beside fresh yellow bananas stays red. */
    apples.forEach(function(apple){
      if (apple.ripe >= 1) return;
      var exposure = 0;
      bananas.forEach(function(b){
        if (b.settled) return;
        var dist = fruitDist(b.slot.x, b.slot.y, apple.x, apple.y);
        if (dist < 30){
          exposure += (1 - dist / 30) * Math.max(0, b.ripe - 0.25) / 0.75;
        }
      });
      if (exposure > 0){
        apple.ripe = Math.min(1, apple.ripe + dt * exposure / 8);
        apple.brown.setAttribute("opacity",
          (Math.max(0, (apple.ripe - 0.08) / 0.92) * 0.82).toFixed(3));
        apple.spots.setAttribute("opacity",
          (Math.min(1, Math.max(0, (apple.ripe - 0.18) / 0.6)) * 0.55).toFixed(3));
      }
    });
    /* Fully black before all eight are separated: game over. */
    if (state === "playing" && separated < TOTAL && spoilLevel() >= 1){
      bananas.forEach(function(b){ if (!b.settled) applyBananaRipeness(b); });
      gameOverSpoiled();
    }
  }

  function loop(ts){
    if (state !== "playing" && !endedSpoiled) return;
    if (!lastFrame) lastFrame = ts;
    var dt = Math.min(100, ts - lastFrame);
    lastFrame = ts;
    if (state === "playing"){
      elapsed = performance.now() - startStamp;
      updateRipening(dt); // may end the run; flies keep looping below
      renderHud();
    }
    updateFlies(dt);
    rafId = requestAnimationFrame(loop);
  }
  function beginClock(){
    state = "playing";
    endedSpoiled = false;
    flyLayer.classList.add("live");
    readyHint.hidden = true;
    startStamp = performance.now() - elapsed;
    lastFrame = 0;
    setPrimary();
    live.textContent = "Clock running. Drag all eight bananas up to the plate on the cabinet.";
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function reset(showOverlay){
    cancelAnimationFrame(rafId);
    dragging = null;
    endedSpoiled = false;
    hideFlies();
    panel.classList.remove("compact");
    plateZone.classList.remove("hot");
    separated = 0;
    elapsed = 0;
    buildFruit();
    hideQr();
    renderHud();
    if (showOverlay){
      state = "idle";
      readyHint.hidden = true;
      overlayTitle.textContent = "Give them space to breathe.";
      endScore.hidden = true;
      legend.hidden = false;
      lesson.hidden = true;
      newBest.hidden = true;
      var bt = bestTime();
      overlayText.textContent = "Eight ripe bananas are mixed in with the apples, and ripe bananas make nearby apples turn, and the bananas themselves spot and darken while they wait. Drag every banana up to the plate on the cabinet — fastest time wins. Flies are the warning: if the bananas left in the bowl go fully black, it's game over. The clock starts on your first grab." +
        (bt !== null ? " Best time: " + fmt(bt) + "." : "");
      overlayBtn.textContent = "Start";
      overlay.hidden = false;
    } else {
      state = "ready";
      overlay.hidden = true;
      readyHint.hidden = false;
    }
    setPrimary();
  }
  function startReady(){ reset(false); }

  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    elapsed = performance.now() - startStamp;
    cancelAnimationFrame(rafId);
    flyLayer.classList.remove("live"); // wings and trails freeze; loop stopped, so flies, spoilage and timer all pause
    if (dragging){
      var banana = dragging;
      dragging = null;
      plateZone.classList.remove("hot");
      banana.el.classList.remove("dragging");
      returnToSlot(banana);
    }
    hideQr();
    overlayTitle.textContent = "Paused. The fruit waits.";
    endScore.hidden = true;
    legend.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Time " + fmt(elapsed) + " · " + separated + " of " + TOTAL +
      " bananas separated · " + freshCount() + " apples still fresh.";
    overlayBtn.textContent = "Resume";
    overlay.hidden = false;
    setPrimary();
    renderHud();
  }
  function resumeGame(){
    if (state !== "paused") return;
    overlay.hidden = true;
    beginClock();
  }
  function finish(){
    elapsed = performance.now() - startStamp;
    state = "ended";
    endedSpoiled = false;
    hideFlies();
    cancelAnimationFrame(rafId);
    readyHint.hidden = true;
    var record = false, newly = false;
    if (window.Arcade){
      var result = window.Arcade.completeLevel21(elapsed);
      record = result.record;
      newly = result.newly;
    }
    unlockBanner.hidden = !newly;
    nextBtn.hidden = false;
    renderHud();
    overlayTitle.textContent = "All separated.";
    endTime.textContent = fmt(elapsed);
    endScore.hidden = false;
    legend.hidden = true;
    lesson.hidden = false;
    lesson.textContent = "Correlation: what sits close together changes together.";
    newBest.hidden = !record;
    var bt = bestTime();
    overlayText.textContent = "Eight bananas, given their own space, in " + fmt(elapsed) + ". " +
      freshCount() + " of 5 apples stayed fresh. " + freshnessNote() +
      (bt !== null && !record ? " Best time: " + fmt(bt) + "." : "");
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    showQr();
    setPrimary();
    live.textContent = "All separated in " + fmt(elapsed) + (record ? ". New best time." : ".");
    beep(587, 0.16, "sine", 0.045);
    setTimeout(function(){ beep(880, 0.2, "sine", 0.04); }, 110);
  }
  /* The bananas left in the bowl went fully black. The run ends at
     once: no completion, best time untouched. Flies keep buzzing
     over the black fruit behind the popup (the loop keeps running
     for them only) until Play again / Menu. */
  function gameOverSpoiled(){
    if (state !== "playing") return;
    elapsed = performance.now() - startStamp;
    state = "ended";
    endedSpoiled = true;
    readyHint.hidden = true;
    if (dragging){
      var banana = dragging;
      dragging = null;
      plateZone.classList.remove("hot");
      banana.el.classList.remove("dragging");
      returnToSlot(banana);
    }
    renderHud();
    overlayTitle.textContent = "Too late. The bananas have gone black.";
    endTime.textContent = fmt(elapsed);
    endScore.hidden = false;
    legend.hidden = true;
    lesson.hidden = true;
    panel.classList.add("compact");
    newBest.hidden = true;
    var bt = bestTime();
    overlayText.textContent = "Game over — " + separated + " of " + TOTAL +
      " separated. The flies have claimed the bowl." +
      (bt !== null ? " Best time stays " + fmt(bt) + "."
                   : " No best time yet — finish a run to set one.");
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    showQr();
    setPrimary();
    live.textContent = "Game over. The bananas have gone black. " + separated +
      " of " + TOTAL + " bananas separated in " + fmt(elapsed) + ".";
    beep(392, 0.18, "sine", 0.04);
    setTimeout(function(){ beep(311, 0.22, "sine", 0.04); }, 140);
    setTimeout(function(){ beep(233, 0.3, "sine", 0.04); }, 300);
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 21) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    else if (state === "idle" || state === "ended") startReady();
  }
  function stop(){
    cancelAnimationFrame(rafId);
    endedSpoiled = false;
    hideFlies();
    if (dragging){
      dragging.el.classList.remove("dragging");
      dragging = null;
    }
    plateZone.classList.remove("hot");
    readyHint.hidden = true;
    hideQr();
    if (state === "playing" || state === "ready" || state === "paused") state = "idle";
    setPrimary();
  }

  overlayBtn.addEventListener("click", primaryAction);
  primaryBtn.addEventListener("click", primaryAction);
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(22);
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 21) return;
    startReady();
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 21) return;
    if (e.key === " " || e.key === "Enter"){
      if (e.target && e.target.tagName === "BUTTON") return;
      primaryAction(); e.preventDefault();
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && state === "playing" &&
        (!window.Arcade || window.Arcade.active === 21)) pauseGame();
  });

  window.Level21 = {
    open: function(){ reset(true); },
    stop: stop
  };
  buildFlies();
  buildFruit();
  renderHud();
  setPrimary();
})();
/* Level 22 — Calendar Liquidity (Chapter 22, "A Calendar with No
   White Space"). A sliding-block puzzle on the wall calendar:
   meeting blocks slide only along their own axis, and the one
   ad hoc task block must ease out through the opening on the
   right. Three boards of rising difficulty (solver-verified
   solvable in 8, 14 and 17 moves at best); fewest total moves
   wins, time kept alongside. */
(function(){
  "use strict";
  var stage = document.getElementById("stage22");
  var grid = document.getElementById("calGrid");
  var overlay = document.getElementById("overlay22");
  var overlayTitle = document.getElementById("overlayTitle22");
  var overlayText = document.getElementById("overlayText22");
  var overlayBtn = document.getElementById("overlayBtn22");
  var primaryBtn = document.getElementById("primary22");
  var undoBtn = document.getElementById("undo22");
  var hintBtn = document.getElementById("hint22");
  var resetBtn = document.getElementById("reset22");
  var boardEl = document.getElementById("board22");
  var movesEl = document.getElementById("moves22");
  var timeEl = document.getElementById("time22");
  var bestEl = document.getElementById("best22");
  var endScore = document.getElementById("endScore22");
  var endMoves = document.getElementById("endMoves22");
  var lesson = document.getElementById("lesson22");
  var newBest = document.getElementById("newBest22");
  var qrCard = document.getElementById("qrCard22");
  var unlockBanner = document.getElementById("unlockBanner22");
  var nextBtn = document.getElementById("nextBtn22");
  var live = document.getElementById("live22");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* [x, y, length, dir] on a 6x6 grid; dir 0 slides left/right,
     1 slides up/down. Block 0 is always the ad hoc task block on
     the exit row (row 2), goal x = 4, then out to the right. */
  var BOARDS = [
    [[0,2,2,0],[0,4,2,0],[0,5,3,0],[4,1,2,1],[3,1,2,1],[4,4,2,0],
     [2,1,2,1],[3,4,2,1],[0,0,2,1],[1,0,3,0],[1,3,2,0]],
    [[0,2,2,0],[5,4,2,1],[1,0,2,1],[2,3,2,0],[4,0,2,1],[2,1,2,1],
     [2,0,2,0],[4,4,2,1],[3,1,2,1],[0,4,2,1],[2,4,2,0],[5,2,2,1]],
    [[0,2,2,0],[3,0,3,1],[2,2,2,1],[4,5,2,0],[3,4,2,0],[0,0,2,0],
     [5,0,2,1],[0,4,2,1],[4,0,2,1],[5,3,2,1],[4,2,2,1],[1,3,2,1],[1,5,2,0]]
  ];
  var LABELS = ["quick call","sync","review","urgent","FYI","stand-up",
                "1:1","planning","check-in","deadline","follow-up","briefing"];

  var state = "idle"; // idle | playing | paused | boardclear | ended
  var boardIndex = 0, blocks = [], history = [];
  var moves = 0, boardMoves = 0;
  var elapsed = 0, startStamp = 0, clockStarted = false, timerId = null;
  var drag = null, audioCtx = null;

  function beep(freq, dur, type, gain){
    try{
      if (!audioCtx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.035, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + dur);
    }catch(e){}
  }
  function fmt(ms){
    return window.Arcade ? window.Arcade.fmtTime(ms) : (ms / 1000).toFixed(2) + "s";
  }
  function bestMoves(){
    return window.Arcade ? window.Arcade.store.bestMoves22 : null;
  }
  function renderHud(){
    boardEl.textContent = boardIndex + 1;
    movesEl.textContent = moves;
    timeEl.innerHTML = (elapsed / 1000).toFixed(2) + "<small>s</small>";
    var bm = bestMoves();
    bestEl.textContent = bm === null ? "—" : bm;
    undoBtn.disabled = !history.length || state !== "playing";
    undoBtn.style.opacity = undoBtn.disabled ? ".5" : "";
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "ended" ? "Play again" : "Start";
  }
  function hideQr(){
    qrCard.hidden = true;
    qrCard.classList.remove("show");
  }
  function showQr(){
    qrCard.hidden = false;
    qrCard.classList.remove("show");
    void qrCard.offsetWidth;
    qrCard.classList.add("show");
  }

  function buildBoard(index){
    grid.querySelectorAll(".cal-block").forEach(function(el){ el.remove(); });
    history = [];
    boardMoves = 0;
    blocks = BOARDS[index].map(function(spec, i){
      var el = document.createElement("div");
      var player = i === 0;
      el.className = "cal-block " + (player ? "target" : "c" + ((i + index) % 6)) +
        (spec[3] === 1 ? " vert" : "");
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      /* On-block label is just "Ad hoc" so it fits inside the
         block; instructions spell out "ad hoc task" in full. */
      var label = player ? "Ad hoc" : LABELS[(i - 1 + index * 3) % LABELS.length];
      el.setAttribute("aria-label", (player ? "Ad hoc task block" : label + " block") +
        (spec[3] === 0 ? " — slide left or right" : " — slide up or down"));
      var inner = document.createElement("div");
      inner.className = "inner";
      inner.textContent = label;
      el.appendChild(inner);
      grid.appendChild(el);
      var block = {x:spec[0], y:spec[1], len:spec[2], dir:spec[3],
                   player:player, label:label, el:el};
      el.addEventListener("pointerdown", function(e){ onBlockDown(e, block); });
      el.addEventListener("keydown", function(e){ onBlockKey(e, block); });
      return block;
    });
    renderBlocks();
  }
  function renderBlocks(){
    blocks.forEach(function(b){
      b.el.style.left = (b.x * 100 / 6) + "%";
      b.el.style.top = (b.y * 100 / 6) + "%";
      b.el.style.width = ((b.dir === 0 ? b.len : 1) * 100 / 6) + "%";
      b.el.style.height = ((b.dir === 1 ? b.len : 1) * 100 / 6) + "%";
    });
  }
  function occupancy(except){
    var occ = {};
    blocks.forEach(function(b){
      if (b === except) return;
      for (var k = 0; k < b.len; k++){
        occ[(b.dir === 0 ? b.x + k : b.x) + "," + (b.dir === 1 ? b.y + k : b.y)] = true;
      }
    });
    return occ;
  }
  /* How far this block can slide each way, in cells. */
  function slideLimits(block){
    var occ = occupancy(block);
    var min = 0, max = 0, d, cx, cy;
    for (d = -1; ; d--){
      cx = block.dir === 0 ? block.x + d : block.x;
      cy = block.dir === 1 ? block.y + d : block.y;
      if (cx < 0 || cy < 0 || occ[cx + "," + cy]) break;
      min = d;
    }
    for (d = 1; ; d++){
      cx = block.dir === 0 ? block.x + block.len - 1 + d : block.x;
      cy = block.dir === 1 ? block.y + block.len - 1 + d : block.y;
      if (cx > 5 || cy > 5 || occ[cx + "," + cy]) break;
      max = d;
    }
    return {min:min, max:max};
  }
  function snapshot(){
    return blocks.map(function(b){ return [b.x, b.y]; });
  }
  function applyMove(block, delta){
    if (!delta) return;
    history.push(snapshot());
    if (block.dir === 0) block.x += delta; else block.y += delta;
    moves++; boardMoves++;
    renderBlocks();
    startClock();
    beep(block.player ? 520 : 380, 0.08, "sine", 0.03);
    renderHud();
    if (block.player && block.x >= 4) boardClear();
  }
  function onBlockDown(e, block){
    if (state !== "playing" || drag) return;
    e.preventDefault();
    var rect = grid.getBoundingClientRect();
    drag = {block:block, startX:e.clientX, startY:e.clientY,
            cell:rect.width / 6, limits:slideLimits(block), delta:0};
    block.el.classList.add("dragging");
    block.el.style.zIndex = 30;
    try{ block.el.setPointerCapture(e.pointerId); }catch(err){}
  }
  grid.addEventListener("pointermove", function(e){
    if (!drag || state !== "playing") return;
    e.preventDefault();
    var raw = drag.block.dir === 0
      ? (e.clientX - drag.startX) / drag.cell
      : (e.clientY - drag.startY) / drag.cell;
    var clamped = Math.max(drag.limits.min, Math.min(drag.limits.max, raw));
    drag.delta = Math.round(clamped);
    var px = clamped * drag.cell;
    drag.block.el.style.transform = drag.block.dir === 0
      ? "translateX(" + px + "px)" : "translateY(" + px + "px)";
  });
  function endDrag(){
    if (!drag) return;
    var block = drag.block, delta = drag.delta;
    drag = null;
    block.el.classList.remove("dragging");
    block.el.style.transform = "";
    block.el.style.zIndex = block.player ? 20 : "";
    if (state === "playing") applyMove(block, delta);
  }
  grid.addEventListener("pointerup", endDrag);
  grid.addEventListener("pointercancel", endDrag);
  function onBlockKey(e, block){
    if (state !== "playing") return;
    var delta = 0;
    if (block.dir === 0 && e.key === "ArrowLeft") delta = -1;
    else if (block.dir === 0 && e.key === "ArrowRight") delta = 1;
    else if (block.dir === 1 && e.key === "ArrowUp") delta = -1;
    else if (block.dir === 1 && e.key === "ArrowDown") delta = 1;
    if (!delta) return;
    e.preventDefault();
    var limits = slideLimits(block);
    if (delta >= limits.min && delta <= limits.max) applyMove(block, delta);
  }

  /* Hint: breadth-first search from the current position for the
     first slide of a shortest solution, capped so a tangled board
     never hangs the page. */
  function hint(){
    if (state !== "playing") return;
    var specs = blocks.map(function(b){ return [b.len, b.dir]; });
    var start = blocks.map(function(b){ return [b.x, b.y]; });
    function key(s){ return s.map(function(p){ return p[0] + "," + p[1]; }).join(";"); }
    var seen = {};
    seen[key(start)] = null;
    var queue = [start], head = 0, found = null;
    while (head < queue.length && !found){
      if (queue.length > 220000) break;
      var s = queue[head++];
      var occ = {};
      s.forEach(function(p, i){
        for (var k = 0; k < specs[i][0]; k++){
          occ[(specs[i][1] === 0 ? p[0] + k : p[0]) + "," +
              (specs[i][1] === 1 ? p[1] + k : p[1])] = i;
        }
      });
      for (var i = 0; i < s.length && !found; i++){
        for (var step = -1; step <= 1; step += 2){
          var nx = s[i][0], ny = s[i][1];
          while (true){
            nx += specs[i][1] === 0 ? step : 0;
            ny += specs[i][1] === 1 ? step : 0;
            var leadX = specs[i][1] === 0 ? (step > 0 ? nx + specs[i][0] - 1 : nx) : nx;
            var leadY = specs[i][1] === 1 ? (step > 0 ? ny + specs[i][0] - 1 : ny) : ny;
            if (leadX < 0 || leadX > 5 || leadY < 0 || leadY > 5) break;
            var owner = occ[leadX + "," + leadY];
            if (owner !== undefined && owner !== i) break;
            var ns = s.map(function(p){ return [p[0], p[1]]; });
            ns[i] = [nx, ny];
            var k2 = key(ns);
            if (!(k2 in seen)){
              seen[k2] = {from:key(s), block:i, dx:nx - s[i][0], dy:ny - s[i][1]};
              if (ns[0][0] >= 4){ found = k2; break; }
              queue.push(ns);
            }
          }
        }
      }
    }
    if (!found){
      live.textContent = "No hint from here — try undo or reset.";
      beep(240, 0.1, "sine", 0.03);
      return;
    }
    var first = null, cur = found;
    while (seen[cur]){
      first = seen[cur];
      cur = first.from;
    }
    var block = blocks[first.block];
    var dirText = block.dir === 0
      ? (first.dx > 0 ? "right" : "left")
      : (first.dy > 0 ? "down" : "up");
    block.el.classList.add("hinted");
    setTimeout(function(){ block.el.classList.remove("hinted"); }, 1800);
    live.textContent = "Hint: slide " + block.label + " " + dirText + ".";
    beep(660, 0.09, "sine", 0.03);
  }

  function startClock(){
    if (clockStarted) return;
    clockStarted = true;
    startStamp = performance.now() - elapsed;
    clearInterval(timerId);
    timerId = setInterval(function(){
      if (state !== "playing") return;
      elapsed = performance.now() - startStamp;
      timeEl.innerHTML = (elapsed / 1000).toFixed(2) + "<small>s</small>";
    }, 50);
  }
  function boardClear(){
    state = "boardclear";
    var player = blocks[0];
    var cell = grid.getBoundingClientRect().width / 6;
    player.el.style.transition = reducedMotion ? "none" :
      "transform .6s cubic-bezier(.22,1,.36,1), opacity .6s";
    player.el.style.transform = "translateX(" + cell * 2.3 + "px)";
    player.el.style.opacity = "0";
    beep(587, 0.16, "sine", 0.045);
    setTimeout(function(){
      player.el.style.transition = "";
      player.el.style.transform = "";
      player.el.style.opacity = "";
      if (boardIndex < BOARDS.length - 1){
        overlayTitle.textContent = "Board " + (boardIndex + 1) + " clear.";
        endScore.hidden = true;
        lesson.hidden = true;
        newBest.hidden = true;
        hideQr();
        overlayText.textContent = "The ad hoc task slipped out in " + boardMoves +
          " moves. The next week is packed tighter.";
        overlayBtn.textContent = "Next board · " + (boardIndex + 2) + " →";
        unlockBanner.hidden = true;
        nextBtn.hidden = true;
        overlay.hidden = false;
        live.textContent = "Board " + (boardIndex + 1) + " clear in " + boardMoves + " moves.";
      } else {
        finish();
      }
      setPrimary();
      renderHud();
    }, reducedMotion ? 60 : 680);
  }
  function finish(){
    state = "ended";
    clearInterval(timerId);
    if (clockStarted) elapsed = performance.now() - startStamp;
    var result = window.Arcade
      ? window.Arcade.completeLevel22(moves, elapsed)
      : {recordMoves:false, recordTime:false, newly:false};
    overlayTitle.textContent = "Ad hoc task, out.";
    endMoves.textContent = moves;
    endScore.hidden = false;
    lesson.hidden = false;
    newBest.hidden = !(result.recordMoves || result.recordTime);
    newBest.textContent = result.recordMoves ? "New best · fewest moves" : "New best time";
    var bm = bestMoves();
    var bt = window.Arcade ? window.Arcade.store.bestTime22 : null;
    overlayText.textContent = "All three weeks cleared in " + moves + " moves and " +
      fmt(elapsed) + "." +
      (bm !== null && !result.recordMoves ? " Best is " + bm + " moves" +
        (bt !== null ? " · " + fmt(bt) : "") + "." : "");
    overlayBtn.textContent = "Play again";
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = false;
    overlay.hidden = false;
    showQr();
    live.textContent = "All boards clear in " + moves + " moves, " + fmt(elapsed) + ".";
    beep(880, 0.2, "sine", 0.04);
  }
  function resetRun(showOverlay){
    clearInterval(timerId);
    drag = null;
    boardIndex = 0;
    moves = 0;
    elapsed = 0;
    clockStarted = false;
    buildBoard(0);
    hideQr();
    if (showOverlay){
      state = "idle";
      overlayTitle.textContent = "Get the ad hoc task out.";
      endScore.hidden = true;
      lesson.hidden = true;
      newBest.hidden = true;
      var bm = bestMoves();
      overlayText.textContent = "Three packed weeks, one after another. Meeting blocks slide only along their own direction — sideways blocks left and right, upright blocks up and down. Drag them out of the way and slide the ad hoc task out on the right. Fewest moves wins; the clock starts on your first slide." +
        (bm !== null ? " Best so far: " + bm + " moves." : "");
      overlayBtn.textContent = "Start · Board 1";
      unlockBanner.hidden = true;
      nextBtn.hidden = true;
      overlay.hidden = false;
    } else {
      state = "playing";
      overlay.hidden = true;
    }
    setPrimary();
    renderHud();
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    if (clockStarted) elapsed = performance.now() - startStamp;
    endDrag();
    hideQr();
    overlayTitle.textContent = "Paused. The week waits.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Board " + (boardIndex + 1) + " of 3 · " + moves +
      " moves · " + fmt(elapsed) + ".";
    overlayBtn.textContent = "Resume";
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlay.hidden = false;
    setPrimary();
    renderHud();
  }
  function resumeGame(){
    if (state !== "paused") return;
    state = "playing";
    overlay.hidden = true;
    if (clockStarted) startStamp = performance.now() - elapsed;
    setPrimary();
    renderHud();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 22) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    else if (state === "boardclear"){
      boardIndex++;
      buildBoard(boardIndex);
      state = "playing";
      overlay.hidden = true;
      if (clockStarted) startStamp = performance.now() - elapsed;
      setPrimary();
      renderHud();
    }
    else if (state === "idle" || state === "ended") resetRun(false);
  }
  function stop(){
    clearInterval(timerId);
    if (clockStarted && state === "playing") elapsed = performance.now() - startStamp;
    drag = null;
    hideQr();
    if (state === "playing" || state === "paused" || state === "boardclear") state = "idle";
    setPrimary();
  }

  overlayBtn.addEventListener("click", primaryAction);
  primaryBtn.addEventListener("click", primaryAction);
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(25);
  });
  undoBtn.addEventListener("click", function(){
    if (state !== "playing" || !history.length) return;
    var prev = history.pop();
    blocks.forEach(function(b, i){ b.x = prev[i][0]; b.y = prev[i][1]; });
    moves--; boardMoves--;
    renderBlocks();
    beep(330, 0.07, "sine", 0.025);
    renderHud();
  });
  hintBtn.addEventListener("click", hint);
  resetBtn.addEventListener("click", function(){
    if (state !== "playing" && state !== "paused") return;
    moves -= boardMoves;
    buildBoard(boardIndex);
    state = "playing";
    overlay.hidden = true;
    if (clockStarted) startStamp = performance.now() - elapsed;
    setPrimary();
    renderHud();
    live.textContent = "Board " + (boardIndex + 1) + " reset.";
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 22) return;
    if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && state === "playing" &&
        (!window.Arcade || window.Arcade.active === 22)) pauseGame();
  });

  window.Level22 = {
    open: function(){ resetRun(true); },
    stop: stop
  };
  buildBoard(0);
  renderHud();
  setPrimary();
})();
/* Level 49 — Safety Net Bounce (Chapter 49, "When Safety Nets
   Change How We Act"). Drag back, aim along the dotted arc, and
   release to jump the cliff gap onto the trampoline. He wears a
   harness clipped to a safety rope anchored to a post beside
   the board: the rope sags with slack, pulls taut on a miss,
   and catches him dangling above the sea — no jumping into the
   water. Three rounds of moral hazard: a small net close by,
   then a medium trampoline further off, then a large one much
   further — the bigger the safety net, the bigger the jump we
   dare. Three attempts a round; score by landing accuracy and
   attempts spared. */
(function(){
  "use strict";
  var stage = document.getElementById("stage49");
  var scene = document.getElementById("cliffScene");
  var rightCliff = document.getElementById("rightCliffImg");
  var trampoline = document.getElementById("trampolineImg");
  var trampShadow = document.getElementById("trampShadow");
  var matDipShade = document.getElementById("matDipShade");
  var trajectory = document.getElementById("trajectory");
  var jumper = document.getElementById("jumper");
  var overlay = document.getElementById("overlay49");
  var overlayTitle = document.getElementById("overlayTitle49");
  var overlayText = document.getElementById("overlayText49");
  var overlayBtn = document.getElementById("overlayBtn49");
  var primaryBtn = document.getElementById("primary49");
  var restartBtn = document.getElementById("restart49");
  var roundEl = document.getElementById("round49");
  var attemptsEl = document.getElementById("attempts49");
  var scoreEl = document.getElementById("score49");
  var bestEl = document.getElementById("best49");
  var endScore = document.getElementById("endScore49");
  var endScoreVal = document.getElementById("endScoreVal49");
  var lesson = document.getElementById("lesson49");
  var newBest = document.getElementById("newBest49");
  var qrCard = document.getElementById("qrCard49");
  var roundNote = document.getElementById("roundNote49");
  var powerWrap = document.getElementById("powerWrap49");
  var powerFill = document.getElementById("powerFill49");
  var live = document.getElementById("live49");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";

  /* Feet (ANCHOR.y + FEET = 288) stand on the jump board's plank
     top, mid-board: the board image spans x76-188, y250-350 and
     its top surface at the shoes (x126-144) runs y262-304, so
     288 sits squarely on the planks, clear of the front edge. */
  var ANCHOR = {x:142, y:262};
  var GRAVITY = 980, MAX_SPEED = 560, TRAMP_Y = 318, CLIFF_TOP = 334;
  /* The rope catches a miss with the feet at CATCH_Y, well above
     the water; ROPE_ANCHOR is the ring on the anchor post. */
  var CATCH_Y = 438, ROPE_ANCHOR = {x:66, y:320};
  var ROUNDS = [
    {edge:254, centre:301, width:56,
     note:"Round 1 · A small net, close by. A cautious hop will do.",
     clear:"Landed. Sensible. The net was small, so the jump was too."},
    {edge:288, centre:334, width:72,
     note:"Round 2 · The trampoline grew. So did the gap.",
     clear:"Bigger net, bigger jump. Nobody decided that. It just felt fine."},
    {edge:310, centre:352, width:82,
     note:"Round 3 · A very large net, very far away. Full power, surely.",
     clear:"Full power, no hesitation. The net did that."}
  ];
  var MISS = {
    short:"Short — but the rope caught him. The sea stays unimpressed.",
    past:"Past everything. Good thing for the rope.",
    grass:"Safe on the grass. Also, not the trampoline.",
    back:"Back where you started. A very insured jump."
  };

  var state = "idle"; // idle | ready | aiming | flying | bouncing | paused | roundclear | ended
  var pausedFrom = null;
  var roundIndex = 0, attempts = 3, score = 0;
  var pos = {x:ANCHOR.x, y:ANCHOR.y}, vel = {x:0, y:0};
  var bounces = 0, rafId = null, lastFrame = 0;
  var aimAngle = 42, aimPower = 0.62, audioCtx = null;

  function beep(freq, dur, type, gain){
    try{
      if (!audioCtx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.035, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + dur);
    }catch(e){}
  }
  function best(){
    return window.Arcade ? window.Arcade.store.best49 : 0;
  }
  function renderHud(){
    roundEl.textContent = roundIndex + 1;
    attemptsEl.textContent = attempts;
    scoreEl.textContent = score;
    bestEl.textContent = best() > 0 ? best() : "—";
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "paused" ? "Resume" :
      state === "ended" ? "Play again" :
      state === "idle" ? "Start" : "Pause";
  }
  function hideQr(){
    qrCard.hidden = true;
    qrCard.classList.remove("show");
  }
  function showQr(){
    qrCard.hidden = false;
    qrCard.classList.remove("show");
    void qrCard.offsetWidth;
    qrCard.classList.add("show");
  }
  function note(text){
    roundNote.textContent = text;
    roundNote.hidden = !text;
  }
  function pop(x, y, text, good){
    var el = document.createElement("div");
    el.className = "pop at " + (good ? "good" : "bad");
    el.textContent = text;
    el.style.left = (x / 4) + "%";
    el.style.top = (y / 6) + "%";
    stage.appendChild(el);
    setTimeout(function(){ el.remove(); }, 1100);
  }

  /* The figure from the supplied Gemini sprite sheet, segmented
     as raster poses and recoloured to match the cliff-path
     reference figure: tall and slim with natural proportions,
     back view — short dark brown hair, muted terracotta /
     dusty-salmon long-sleeve top, very dark teal-navy slim
     trousers, dark brown shoes. The sprites have no outline:
     the silhouette edge is the clothing colour itself, in soft
     flat colour shapes with subtle shading, so the figure sits
     in the backdrop's light without a drawn line around it and
     without turning 3D or cartoon. Display widths are a touch
     narrower than the source poses for the reference's slim
     build. Idle, crouch, jump, fly, land and bounce share
     one scale; squash, stretch and rotation carry the motion
     between them. Feet sit FEET units below pos, and every
     landing test uses the feet. */
  var FEET = 26;
  /* belt: [centre x, top y, width] of the harness waist belt in
     jumper-local units, fitted to each pose's hips; the rope
     clips to the ring at the belt's centre. */
  var POSE_SPRITES = {
    idle:   {src:"./assets/chapter49-person-idle.webp",   w:29.5, h:85, cx:0.54, fy:0.973, belt:[-1, -15, 21]},
    crouch: {src:"./assets/chapter49-person-crouch.webp", w:48, h:70, cx:0.57, fy:0.975, belt:[-9, -12.5, 21]},
    rise:   {src:"./assets/chapter49-person-rise.webp",   w:45, h:98, cx:0.49, belt:[0.5, -17.5, 19]},
    apex:   {src:"./assets/chapter49-person-apex.webp",   w:64, h:77, cx:0.50, belt:[-5, -15.5, 20]},
    fall:   {src:"./assets/chapter49-person-fall.webp",   w:64, h:77, cx:0.50, belt:[-5, -15.5, 20]},
    land:   {src:"./assets/chapter49-person-land.webp",   w:63, h:66, cx:0.55, fy:0.975, belt:[-8, -7, 21]},
    bounce: {src:"./assets/chapter49-person-bounce.webp", w:46, h:93, cx:0.54, belt:[-2.7, -11.5, 20]}
  };
  /* No pose preload here: the loading gate fetches every pose
     when Chapter 49 is opened, and downloading them on the
     menu only slowed the menu's own pictures. */
  var pose = "idle", squashX = 1, squashY = 1;
  var contact = null, matDip = 0, settleAnim = null;
  var jumperImg = document.getElementById("jumperImg");
  var harnessBelt = document.getElementById("harnessBelt");
  var harnessStripe = document.getElementById("harnessStripe");
  var harnessStitch = document.getElementById("harnessStitch");
  var harnessLegs = document.getElementById("harnessLegs");
  var harnessRing = document.getElementById("harnessRing");
  var ropeShadow = document.getElementById("rope49shadow");
  var ropeUnder = document.getElementById("rope49under");
  var ropeMain = document.getElementById("rope49main");
  var ropeStrandA = document.getElementById("rope49strandA");
  var ropeStrandB = document.getElementById("rope49strandB");
  var ropeClipAnchor = document.getElementById("ropeClipAnchor49");
  var ropeClipEnd = document.getElementById("ropeClipEnd49");
  var ropeTaut = false, caughtAnim = null, missToken = 0;
  var shownPose = "";
  function drawJumper(name){
    if (name) pose = name;
    if (pose === shownPose) return;
    shownPose = pose;
    var s = POSE_SPRITES[pose] || POSE_SPRITES.idle;
    jumperImg.setAttribute("href", s.src);
    jumperImg.setAttribute("width", s.w);
    jumperImg.setAttribute("height", s.h);
    jumperImg.setAttribute("x", (-s.w * s.cx).toFixed(1));
    jumperImg.setAttribute("y", (FEET - s.h * (s.fy || 1)).toFixed(1));
    var b = s.belt;
    harnessBelt.setAttribute("x", (b[0] - b[2] / 2).toFixed(1));
    harnessBelt.setAttribute("y", b[1]);
    harnessBelt.setAttribute("width", b[2]);
    harnessStripe.setAttribute("x", (b[0] - b[2] / 2).toFixed(1));
    harnessStripe.setAttribute("y", (b[1] + 1.8).toFixed(1));
    harnessStripe.setAttribute("width", b[2]);
    harnessStitch.setAttribute("x1", (b[0] - b[2] / 2 + 1.6).toFixed(1));
    harnessStitch.setAttribute("x2", (b[0] + b[2] / 2 - 1.6).toFixed(1));
    harnessStitch.setAttribute("y1", (b[1] + 4.1).toFixed(1));
    harnessStitch.setAttribute("y2", (b[1] + 4.1).toFixed(1));
    harnessLegs.setAttribute("d",
      "M" + (b[0] - 6) + " " + (b[1] + 5.2) + " L" + (b[0] - 7) + " " + (b[1] + 12) +
      " M" + (b[0] + 6) + " " + (b[1] + 5.2) + " L" + (b[0] + 7) + " " + (b[1] + 12));
    harnessRing.setAttribute("cx", b[0]);
    harnessRing.setAttribute("cy", (b[1] + 2.6).toFixed(1));
  }
  /* Safety rope from the anchor post's ring to the harness ring.
     Slack rope hangs in a soft catenary-like bow — mostly
     downward, leaning a little to the downhill side of the
     line; the further he travels — and outright when it
     catches a miss — the straighter and finer it pulls. The
     two woven strands ride a hair either side of the body,
     dashed in opposite phase, and a steel carabiner at each
     end turns to lie along the line. */
  function drawRope(rot){
    var s = POSE_SPRITES[pose] || POSE_SPRITES.idle;
    var lx = s.belt[0] * squashX;
    var ly = FEET + (s.belt[1] + 2.6 - FEET) * squashY;
    var rad = (rot || 0) * Math.PI / 180;
    var ex = pos.x + lx * Math.cos(rad) - ly * Math.sin(rad);
    var ey = pos.y + lx * Math.sin(rad) + ly * Math.cos(rad);
    var ax = ROPE_ANCHOR.x, ay = ROPE_ANCHOR.y;
    var dx = ex - ax, dy = ey - ay;
    var dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    var ux = dx / dist, uy = dy / dist;
    var nx = -uy, ny = ux;
    if (ny < 0){ nx = -nx; ny = -ny; }
    var sag = Math.max(3, Math.min(17, 28 - dist * 0.075));
    if (ropeTaut) sag *= 0.07;
    var bx = nx * 0.45, by = 0.78 + ny * 0.45;
    var bl = Math.sqrt(bx * bx + by * by);
    bx = bx / bl * sag; by = by / bl * sag;
    function curve(ox, oy){
      return "M" + (ax + ox).toFixed(1) + " " + (ay + oy).toFixed(1) +
        " C" + (ax + dx * 0.3 + bx + ox).toFixed(1) + " " +
               (ay + dy * 0.3 + by + oy).toFixed(1) + " " +
               (ax + dx * 0.7 + bx * 1.04 + ox).toFixed(1) + " " +
               (ay + dy * 0.7 + by * 1.04 + oy).toFixed(1) + " " +
               (ex + ox).toFixed(1) + " " + (ey + oy).toFixed(1);
    }
    var d = curve(0, 0);
    ropeShadow.setAttribute("d", d);
    ropeUnder.setAttribute("d", d);
    ropeMain.setAttribute("d", d);
    ropeStrandA.setAttribute("d", curve(nx * 0.95, ny * 0.95));
    ropeStrandB.setAttribute("d", curve(-nx * 0.95, -ny * 0.95));
    /* Under load the line draws a touch finer. */
    var w = ropeTaut ? 3.05 : 3.5;
    ropeMain.setAttribute("stroke-width", w.toFixed(2));
    ropeUnder.setAttribute("stroke-width", (w + 1).toFixed(2));
    var ang = Math.atan2(dy, dx) * 180 / Math.PI;
    ropeClipAnchor.setAttribute("transform",
      "translate(" + (ax + ux * 6.5).toFixed(1) + " " + (ay + uy * 6.5).toFixed(1) +
      ") rotate(" + ang.toFixed(1) + ")");
    ropeClipEnd.setAttribute("transform",
      "translate(" + (ex - ux * 5.5).toFixed(1) + " " + (ey - uy * 5.5).toFixed(1) +
      ") rotate(" + ang.toFixed(1) + ")");
  }
  var jumperShadow = document.getElementById("jumperShadow");
  function groundUnder(x){
    var r = ROUNDS[roundIndex];
    if (x >= r.centre - r.width / 2 && x <= r.centre + r.width / 2) return TRAMP_Y + 5;
    /* Over the jump board the shadow falls on its plank top,
       just under the shoes; left of the board, on the path. */
    if (x >= 92 && x < 195) return 290;
    if (x < 195) return 314;
    if (x >= r.edge) return 352;
    return 492;
  }
  function placeJumper(rot){
    jumper.setAttribute("transform",
      "translate(" + pos.x.toFixed(1) + " " + pos.y.toFixed(1) + ") rotate(" + (rot || 0).toFixed(1) +
      ") translate(0 " + FEET + ") scale(" + squashX.toFixed(3) + " " + squashY.toFixed(3) +
      ") translate(0 " + (-FEET) + ")");
    /* Soft shadow tracking the figure over path, mat, grass or sea. */
    var ground = groundUnder(pos.x);
    var height = Math.max(0, ground - (pos.y + FEET));
    var k = Math.max(0.32, 1 - height / 300);
    /* Centred under the shoes (they sit left of pos in the
       back-view poses), cast slightly left, away from the
       sea light; tight, dark and higher-contrast at contact
       to match the backdrop's shadows, softening aloft. */
    jumperShadow.setAttribute("cx", (pos.x - 6).toFixed(1));
    jumperShadow.setAttribute("cy", ground.toFixed(1));
    jumperShadow.setAttribute("rx", (6 + 10 * k).toFixed(1));
    jumperShadow.setAttribute("ry", (1.8 + 2.6 * k).toFixed(1));
    jumperShadow.setAttribute("opacity", (0.50 * k).toFixed(3));
    drawRope(rot);
  }
  /* Painted trampoline sprite, scaled per round. The mat dip
     is a soft squash of the whole sprite plus a blurred shade
     where the feet press, so it springs without hard shapes. */
  function drawTrampoline(dip, dipX){
    var r = ROUNDS[roundIndex];
    var w = r.width + 14, h = w * 324 / 380;
    matDip = dip || 0;
    dipX = (dipX == null ? r.centre : dipX);
    trampoline.setAttribute("x", (r.centre - w / 2).toFixed(1));
    trampoline.setAttribute("y", (TRAMP_Y - h * 0.46).toFixed(1));
    trampoline.setAttribute("width", w.toFixed(1));
    trampoline.setAttribute("height", h.toFixed(1));
    var sx = 1 + matDip * 0.004, sy = 1 - matDip * 0.014;
    trampoline.setAttribute("transform",
      "translate(" + r.centre + " " + (TRAMP_Y + matDip * 0.45).toFixed(1) +
      ") scale(" + sx.toFixed(3) + " " + sy.toFixed(3) +
      ") translate(" + (-r.centre) + " " + (-TRAMP_Y) + ")");
    trampShadow.setAttribute("cx", r.centre);
    trampShadow.setAttribute("cy", TRAMP_Y + 34);
    trampShadow.setAttribute("rx", (w * 0.54).toFixed(1));
    matDipShade.setAttribute("cx", dipX.toFixed(1));
    matDipShade.setAttribute("cy", (TRAMP_Y + matDip * 0.55).toFixed(1));
    matDipShade.setAttribute("rx", (12 + matDip * 1.2).toFixed(1));
    matDipShade.setAttribute("ry", (3.6 + matDip * 0.34).toFixed(1));
    matDipShade.setAttribute("opacity", Math.min(0.45, matDip * 0.045).toFixed(2));
  }
  /* Painted wooden jump platform at the cliff edge. It bends
     down as the aim pulls back and springs with a decaying
     wobble on release, rotating about its anchored end. */
  var jumpBoard = document.getElementById("boardImg");
  var boardFlex = 0, boardAnim = null;
  function drawBoard(flex){
    boardFlex = flex || 0;
    jumpBoard.setAttribute("transform",
      "rotate(" + (boardFlex * 0.55).toFixed(2) + " 88 318)");
  }
  function springBoard(amp){
    if (reducedMotion || amp < 0.4){ drawBoard(0); return; }
    boardAnim = {t: 0, amp: amp};
    lastFrame = 0;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }
  function drawRound(){
    var r = ROUNDS[roundIndex];
    /* The far cliff drifts further away each round; the
       trampoline grows with it. */
    rightCliff.setAttribute("x", r.edge - 25);
    drawTrampoline(0, r.centre);
  }
  function resetJumper(){
    pos = {x:ANCHOR.x, y:ANCHOR.y};
    vel = {x:0, y:0};
    bounces = 0;
    contact = null;
    settleAnim = null;
    boardAnim = null;
    caughtAnim = null;
    ropeTaut = false;
    drawBoard(0);
    squashX = 1; squashY = 1;
    pose = "idle";
    drawJumper();
    drawTrampoline(0, ROUNDS[roundIndex].centre);
    jumper.style.opacity = "";
    placeJumper(0);
    trajectory.innerHTML = "";
    powerWrap.hidden = true;
  }
  function aimVelocity(){
    var rad = aimAngle * Math.PI / 180;
    var speed = aimPower * MAX_SPEED;
    return {x:Math.cos(rad) * speed, y:-Math.sin(rad) * speed};
  }
  function drawTrajectory(){
    if (state === "ready" || state === "aiming"){
      pose = aimPower > 0.07 ? "crouch" : "idle";
      drawBoard(aimPower * 7);
      drawJumper();
      squashY = 1 - aimPower * 0.07;
      squashX = 1 + aimPower * 0.05;
      placeJumper(-aimPower * 11);
    }
    var v = aimVelocity();
    var dots = "";
    for (var i = 1; i <= 16; i++){
      var t = i * 0.085;
      var x = ANCHOR.x + v.x * t;
      /* Dots trace the feet, so the arc ends where the landing does. */
      var y = ANCHOR.y + FEET + v.y * t + 0.5 * GRAVITY * t * t;
      if (y > CATCH_Y || x > 405) break;
      dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) +
        '" r="' + (3.6 - i * 0.11).toFixed(2) + '" opacity="' + (0.9 - i * 0.04).toFixed(2) + '"/>';
    }
    trajectory.innerHTML = dots;
    powerWrap.hidden = false;
    powerFill.style.width = Math.round(aimPower * 100) + "%";
  }
  function toScene(e){
    var rect = stage.getBoundingClientRect();
    var scale = Math.max(rect.width / 400, rect.height / 600);
    return {
      x:(e.clientX - rect.left - (rect.width - 400 * scale) / 2) / scale,
      y:(e.clientY - rect.top - (rect.height - 600 * scale) / 2) / scale
    };
  }
  stage.addEventListener("pointerdown", function(e){
    if (state !== "ready") return;
    if (e.target.closest && e.target.closest(".overlay")) return;
    e.preventDefault();
    state = "aiming";
    try{ stage.setPointerCapture(e.pointerId); }catch(err){}
    updateAim(e);
  });
  stage.addEventListener("pointermove", function(e){
    if (state !== "aiming") return;
    e.preventDefault();
    updateAim(e);
  });
  function updateAim(e){
    var p = toScene(e);
    /* Pull back down-left to launch up-right: the launch angle is
       measured from how far below the anchor the drag ends. */
    var pullX = ANCHOR.x - p.x, pullY = p.y - ANCHOR.y;
    var dist = Math.sqrt(pullX * pullX + pullY * pullY);
    aimPower = Math.max(0, Math.min(1, dist / 165));
    aimAngle = Math.atan2(pullY, pullX) * 180 / Math.PI;
    aimAngle = Math.max(8, Math.min(68, aimAngle));
    /* Sink into a crouch against the pull, deeper with power —
       but the shoes stay planted on the plank top, settling
       only as far as the board itself flexes under them. */
    pos = {x:ANCHOR.x - Math.cos(aimAngle * Math.PI / 180) * aimPower * 8,
           y:ANCHOR.y + aimPower * 3.4};
    pose = aimPower > 0.07 ? "crouch" : "idle";
    drawJumper();
    squashY = 1 - aimPower * 0.07;
    squashX = 1 + aimPower * 0.05;
    placeJumper(-aimPower * 11);
    drawTrajectory();
  }
  function endAim(){
    if (state !== "aiming") return;
    trajectory.innerHTML = "";
    powerWrap.hidden = true;
    if (aimPower < 0.12){
      var amp = aimPower * 7;
      state = "ready";
      resetJumper();
      springBoard(amp);
      return;
    }
    launch();
  }
  stage.addEventListener("pointerup", endAim);
  stage.addEventListener("pointercancel", endAim);

  function launch(){
    pos = {x:ANCHOR.x, y:ANCHOR.y};
    vel = aimVelocity();
    bounces = 0;
    contact = null;
    pose = "rise";
    drawJumper();
    squashX = 0.94; squashY = 1.09;
    state = "flying";
    note("");
    beep(440 + aimPower * 220, 0.12, "sine", 0.04);
    boardAnim = reducedMotion ? null : {t: 0, amp: aimPower * 7};
    if (!boardAnim) drawBoard(0);
    lastFrame = 0;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
    setPrimary();
  }
  function flightPose(dt){
    pose = vel.y < -130 ? "rise" : vel.y > 150 ? "fall" : "apex";
    drawJumper();
  }
  function loop(ts){
    if (state !== "flying" && state !== "bouncing" && !settleAnim && !boardAnim && !caughtAnim) return;
    if (!lastFrame) lastFrame = ts;
    var dt = Math.min(0.033, (ts - lastFrame) / 1000);
    lastFrame = ts;
    var r = ROUNDS[roundIndex];
    if (boardAnim){
      boardAnim.t += dt;
      var bt = boardAnim.t;
      drawBoard(boardAnim.amp * Math.cos(bt * 17) * Math.exp(-bt * 5.2));
      if (bt > 0.75){ boardAnim = null; drawBoard(0); }
      if (state !== "flying" && state !== "bouncing" && !settleAnim && !caughtAnim){
        if (boardAnim) rafId = requestAnimationFrame(loop);
        return;
      }
    }

    /* Caught by the rope: he dangles above the sea on a taut
       line, bouncing on its stretch and swinging a little,
       before being hauled back to the board. */
    if (caughtAnim){
      caughtAnim.t += dt;
      var ct = caughtAnim.t;
      var decay = Math.exp(-ct * 2.1);
      pos.x = caughtAnim.x + Math.sin(ct * 4.4) * 6 * decay;
      pos.y = caughtAnim.y + Math.sin(ct * 7.2) * 8 * decay;
      pose = "fall";
      drawJumper();
      squashX = 1; squashY = 1;
      placeJumper(Math.sin(ct * 4.4) * 11 * decay);
      if (ct >= 1.15){ caughtAnim = null; return; }
      rafId = requestAnimationFrame(loop);
      return;
    }

    /* Settling: two diminishing hops on the mat, arms up, then
       standing still as the round-clear panel arrives. */
    if (settleAnim){
      settleAnim.t += dt;
      var st = settleAnim.t, hop = 0, dip = 0;
      if (st < 0.62){
        var phase = st / 0.31;
        hop = Math.abs(Math.sin(Math.PI * phase)) * 11 * (1 - st / 0.85);
        dip = Math.max(0, 1 - hop / 6) * 5 * (1 - st / 0.85);
      }
      pos.x += (settleAnim.x - pos.x) * Math.min(1, dt * 5);
      pos.y = TRAMP_Y - FEET - hop + dip * 0.8;
      pose = st < 0.55 ? "bounce" : "idle";
      drawJumper();
      squashY = 1 - dip * 0.016;
      squashX = 1 + dip * 0.011;
      drawTrampoline(dip, pos.x);
      placeJumper(0);
      if (st >= (reducedMotion ? 0.2 : 0.8)){
        settleAnim = null;
        squashX = 1; squashY = 1;
        pose = "idle";
        drawJumper();
        drawTrampoline(0, r.centre);
        pos.y = TRAMP_Y - FEET;
        placeJumper(0);
        showRoundClear();
        return;
      }
      rafId = requestAnimationFrame(loop);
      return;
    }

    /* Mat contact: the mat takes the landing, dips under the
       feet with a squash, then springs the figure back up with
       a stretch. Scoring and bounce strength are unchanged. */
    if (contact){
      contact.t += dt;
      var k = Math.min(1, contact.t / contact.dur);
      var dipNow = contact.dipMax * Math.sin(Math.PI * k);
      pos.x += (contact.driftX - pos.x) * Math.min(1, dt * 6);
      pos.y = TRAMP_Y - FEET + dipNow * 0.68;
      pose = "land";
      drawJumper();
      squashY = 1 - 0.16 * Math.sin(Math.PI * k);
      squashX = 1 + 0.10 * Math.sin(Math.PI * k);
      drawTrampoline(dipNow, pos.x);
      placeJumper(0);
      if (k >= 1){
        var done = contact;
        contact = null;
        drawTrampoline(0, r.centre);
        if (done.final){
          settle();
          return;
        }
        vel.y = -done.impact * 0.52;
        vel.x = done.vx * 0.22 + (r.centre - pos.x) * 0.8;
        pose = "rise";
        drawJumper();
        squashX = 0.92; squashY = 1.13;
        lastFrame = 0;
      }
      rafId = requestAnimationFrame(loop);
      return;
    }

    var prevFeet = pos.y + FEET;
    vel.y += GRAVITY * dt;
    pos.x += vel.x * dt;
    pos.y += vel.y * dt;
    squashX += (1 - squashX) * Math.min(1, dt * 9);
    squashY += (1 - squashY) * Math.min(1, dt * 9);
    flightPose(dt);
    var rot = Math.max(-28, Math.min(42,
      Math.atan2(vel.y, Math.abs(vel.x) + 46) * 180 / Math.PI * 0.62));
    placeJumper(rot);
    var feet = pos.y + FEET;
    if (vel.y > 0 && prevFeet < TRAMP_Y && feet >= TRAMP_Y &&
        pos.x >= r.centre - r.width / 2 && pos.x <= r.centre + r.width / 2){
      onTrampoline();
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (feet >= CLIFF_TOP + 8 && pos.x >= r.edge && vel.y > 0 &&
        !(pos.x >= r.centre - r.width / 2 && pos.x <= r.centre + r.width / 2 && feet < CLIFF_TOP + 22)){
      pos.y = CLIFF_TOP + 8 - FEET;
      pose = "land"; drawJumper(); placeJumper(0);
      return miss("grass");
    }
    /* Falling back onto the jump board (plank top, feet 290) or
       the path left of it (314) ends the attempt where it lands. */
    if (state === "flying" && vel.y > 0 && pos.x >= 92 && pos.x < 190 && feet >= 290){
      pos.y = 290 - FEET;
      pose = "land"; drawJumper(); placeJumper(0);
      return miss("back");
    }
    if (state === "flying" && feet >= 314 && pos.x < 92 && vel.y > 0 && pos.x > 20){
      pos.y = 314 - FEET;
      pose = "land"; drawJumper(); placeJumper(0);
      return miss("back");
    }
    /* The rope runs out before the sea does: a miss is caught
       dangling at CATCH_Y, never a splash. */
    if (feet >= CATCH_Y) return miss(pos.x < r.edge ? "short" : "past");
    if (pos.x > 428) return miss("past");
    rafId = requestAnimationFrame(loop);
  }
  function onTrampoline(){
    var r = ROUNDS[roundIndex];
    pos.y = TRAMP_Y - FEET;
    bounces++;
    beep(520 + bounces * 90, 0.12, "sine", 0.045);
    var impact = Math.abs(vel.y);
    state = "bouncing";
    contact = {
      t: 0,
      dur: reducedMotion ? 0.08 : Math.max(0.17, Math.min(0.3, impact / 1900)),
      dipMax: Math.max(5, Math.min(11, impact * 0.024)),
      impact: impact,
      vx: vel.x,
      driftX: pos.x + (r.centre - pos.x) * 0.22,
      final: bounces >= 3 || impact < 190
    };
    lastFrame = 0;
  }
  function settle(){
    var r = ROUNDS[roundIndex];
    state = "roundclear";
    var accuracy = Math.max(40,
      Math.round(100 - 60 * Math.abs(pos.x - r.centre) / (r.width / 2)));
    var gained = accuracy + 25 * (attempts - 1);
    score += gained;
    pop(r.centre, TRAMP_Y - 78, "+" + gained, true);
    renderHud();
    live.textContent = "Landed on the trampoline. " + gained + " points.";
    settleAnim = {t: 0, x: pos.x + (r.centre - pos.x) * 0.35};
    lastFrame = 0;
    rafId = requestAnimationFrame(loop);
  }
  function showRoundClear(){
    var r = ROUNDS[roundIndex];
    if (state !== "roundclear") return;
    if (roundIndex < ROUNDS.length - 1){
      overlayTitle.textContent = "Round " + (roundIndex + 1) + " clear.";
      endScore.hidden = true;
      lesson.hidden = true;
      newBest.hidden = true;
      hideQr();
      overlayText.textContent = r.clear + " Score " + score + ".";
      overlayBtn.textContent = "Round " + (roundIndex + 2) + " →";
      overlay.hidden = false;
    } else {
      finish();
    }
    setPrimary();
  }
  function miss(kind){
    cancelAnimationFrame(rafId);
    attempts--;
    renderHud();
    note(MISS[kind]);
    live.textContent = MISS[kind] + " " + attempts + " attempts left.";
    beep(262, 0.18, "sine", 0.04);
    var caught = (kind === "short" || kind === "past");
    if (caught){
      /* The rope catches him above the sea: taut line, a dangle
         and a swing, then he is hauled back. No splash. */
      ropeTaut = true;
      pos.x = Math.max(150, Math.min(388, pos.x));
      pos.y = CATCH_Y - FEET;
      vel = {x:0, y:0};
      pose = "fall";
      drawJumper();
      squashX = 1; squashY = 1;
      placeJumper(0);
      beep(196, 0.22, "triangle", 0.045);
      if (!reducedMotion){
        caughtAnim = {t:0, x:pos.x, y:pos.y};
        lastFrame = 0;
        rafId = requestAnimationFrame(loop);
      }
    }
    var token = ++missToken;
    setTimeout(function(){
      if (token !== missToken) return; // restarted or left meanwhile
      if (attempts > 0){
        state = "ready";
        resetJumper();
        setPrimary();
      } else {
        gameOver();
      }
    }, reducedMotion ? 350 : caught ? 1300 : 850);
    state = "roundclear"; // brief pause before the next attempt
    setPrimary();
  }
  function finish(){
    state = "ended";
    var record = window.Arcade ? window.Arcade.completeLevel49(score) : false;
    overlayTitle.textContent = "The net held. Again.";
    endScoreVal.textContent = score;
    endScore.hidden = false;
    lesson.hidden = false;
    newBest.hidden = !record;
    overlayText.textContent = "All three jumps landed, " + score + " points. " +
      ROUNDS[2].clear +
      (best() > 0 && !record ? " Best score: " + best() + "." : "") +
      " That was the last chapter — the arcade is complete.";
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    showQr();
    note("");
    live.textContent = "Finished with " + score + " points.";
    beep(880, 0.2, "sine", 0.04);
    renderHud();
    setPrimary();
  }
  function gameOver(){
    state = "ended";
    var record = window.Arcade ? window.Arcade.completeLevel49(score) : false;
    overlayTitle.textContent = "Caught by the rope.";
    endScoreVal.textContent = score;
    endScore.hidden = false;
    lesson.hidden = false;
    newBest.hidden = !record;
    overlayText.textContent = "Out of attempts on round " + (roundIndex + 1) +
      ", with " + score + " points banked. The rope did its job every time — a safety net only helps the jumps it can actually catch.";
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    showQr();
    note("");
    live.textContent = "Game over. Score " + score + ".";
    renderHud();
    setPrimary();
  }
  function startRound(index){
    roundIndex = index;
    attempts = 3;
    drawRound();
    resetJumper();
    state = "ready";
    overlay.hidden = true;
    note(ROUNDS[index].note);
    renderHud();
    setPrimary();
  }
  function resetRun(showOverlay){
    cancelAnimationFrame(rafId);
    missToken++;
    roundIndex = 0;
    attempts = 3;
    score = 0;
    drawRound();
    resetJumper();
    hideQr();
    if (showOverlay){
      state = "idle";
      overlayTitle.textContent = "Mind the gap.";
      endScore.hidden = true;
      lesson.hidden = true;
      newBest.hidden = true;
      overlayText.textContent = "Three jumps across the cliff gap, three attempts each — harness on, safety rope clipped to the anchor post, so a miss ends in a dangle, not the sea. Round one: a small net, close by — a cautious hop. Then the trampoline grows, the far side drifts further away, and somehow full power starts to feel reasonable. Drag back to aim; the dotted line shows the arc. Land on the trampoline, near the middle, for the best score." +
        (best() > 0 ? " Best score: " + best() + "." : "");
      overlayBtn.textContent = "Start · Round 1";
      unlockBanner.hidden = true;
      nextBtn.hidden = true;
      overlay.hidden = false;
      note("");
    } else {
      startRound(0);
    }
    renderHud();
    setPrimary();
  }
  function pauseGame(){
    if (state !== "ready" && state !== "aiming" &&
        state !== "flying" && state !== "bouncing") return;
    pausedFrom = state === "aiming" ? "ready" : state;
    state = "paused";
    cancelAnimationFrame(rafId);
    trajectory.innerHTML = "";
    powerWrap.hidden = true;
    if (pausedFrom === "ready") resetJumper();
    hideQr();
    overlayTitle.textContent = "Paused. Mind the gap.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Round " + (roundIndex + 1) + " of 3 · " + attempts +
      " attempts left · score " + score + ".";
    overlayBtn.textContent = "Resume";
    overlay.hidden = false;
    setPrimary();
  }
  function resumeGame(){
    if (state !== "paused") return;
    state = pausedFrom || "ready";
    pausedFrom = null;
    overlay.hidden = true;
    if (state === "flying" || state === "bouncing"){
      lastFrame = 0;
      rafId = requestAnimationFrame(loop);
    }
    setPrimary();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 49) return;
    if (state === "paused") resumeGame();
    else if (state === "roundclear" && overlay.hidden === false &&
             roundIndex < ROUNDS.length - 1 && attempts > 0 &&
             overlayBtn.textContent.indexOf("Round") === 0){
      startRound(roundIndex + 1);
    }
    else if (state === "idle" || state === "ended") resetRun(false);
    else pauseGame();
  }
  function stop(){
    cancelAnimationFrame(rafId);
    missToken++;
    caughtAnim = null;
    hideQr();
    note("");
    if (state !== "idle" && state !== "ended") state = "idle";
    setPrimary();
  }

  overlayBtn.addEventListener("click", primaryAction);
  primaryBtn.addEventListener("click", primaryAction);
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 49) return;
    resetRun(false);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 49) return;
    if (state === "ready"){
      if (e.key === "ArrowUp"){ aimAngle = Math.min(68, aimAngle + 2); drawTrajectory(); e.preventDefault(); }
      else if (e.key === "ArrowDown"){ aimAngle = Math.max(8, aimAngle - 2); drawTrajectory(); e.preventDefault(); }
      else if (e.key === "ArrowRight"){ aimPower = Math.min(1, aimPower + 0.03); drawTrajectory(); e.preventDefault(); }
      else if (e.key === "ArrowLeft"){ aimPower = Math.max(0.1, aimPower - 0.03); drawTrajectory(); e.preventDefault(); }
      else if (e.key === " "){
        if (e.target && e.target.tagName === "BUTTON") return;
        trajectory.innerHTML = "";
        powerWrap.hidden = true;
        launch();
        e.preventDefault();
      }
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "paused") resumeGame();
      else pauseGame();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && (!window.Arcade || window.Arcade.active === 49) &&
        (state === "flying" || state === "bouncing" || state === "ready")) pauseGame();
  });

  window.Level49 = {
    open: function(){ resetRun(true); },
    stop: stop
  };
  drawJumper();
  drawRound();
  resetJumper();
  renderHud();
  setPrimary();
})();
/* Level 31 — Find the Red Cup (Chapter 31, "Beta to Belong, Alpha
   to Be Yourself"). Six mugs on the kitchen shelf from the chapter
   illustration: five grey-blue, one terracotta. The red mug shows
   itself, turns grey-blue to belong, then the mugs swap places —
   more swaps and faster each of ten rounds. Tap the Alpha. */
(function(){
  "use strict";
  var ROUNDS = 10, MUGS = 6;
  var IMG_W = 1136, IMG_H = 2032, POS_Y = 0.38;
  var SLOT_X = [0.315, 0.425, 0.53, 0.635, 0.74, 0.855];
  /* The shelf is drawn in perspective: its top surface slopes down
     to the right (back edge at image y 1053 at the first slot,
     1092 at the last, of 2032). Each slot's base line sits on that
     surface, about two-thirds of the way from the back edge to the
     front edge, like the mugs in the illustration — a single flat
     shelf height left the right-hand mugs floating above the wood. */
  var SLOT_Y = [0.5315, 0.5354, 0.5392, 0.5431, 0.5469, 0.5508];
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var stage = document.getElementById("stage31");
  var overlay = document.getElementById("overlay31");
  var overlayTitle = document.getElementById("overlayTitle31");
  var overlayText = document.getElementById("overlayText31");
  var overlayBtn = document.getElementById("overlayBtn31");
  var primaryBtn = document.getElementById("primary31");
  var restartBtn = document.getElementById("restart31");
  var scoreEl = document.getElementById("score31");
  var streakEl = document.getElementById("streak31");
  var bestEl = document.getElementById("best31");
  var lifePips = document.getElementById("lifePips31");
  var endScore = document.getElementById("endScore31");
  var endScoreVal = document.getElementById("endScoreVal31");
  var lesson = document.getElementById("lesson31");
  var newBest = document.getElementById("newBest31");
  var qrCard = document.getElementById("qrCard31");
  var roundNote = document.getElementById("roundNote31");
  var unlockBanner = document.getElementById("unlockBanner31");
  var nextBtn = document.getElementById("nextBtn31");
  var live = document.getElementById("live31");

  var state = "idle"; /* idle | reveal | shuffle | guess | verdict | paused | ended */
  var paused = false;
  var runToken = 0;
  var round = 1, score = 0, streak = 0, lives = 3;
  var mugs = [];        /* mug objects, fixed identity; slot = current position */
  var slotMug = [];     /* slot index -> mug */
  var redMug = null;
  var audioCtx = null;

  function beep(freq, dur, type, gain){
    try{
      if (!audioCtx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.04, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + dur);
    }catch(e){}
  }
  function best(){
    return window.Arcade ? window.Arcade.store.best31 : 0;
  }
  function note(text){
    roundNote.textContent = text;
    roundNote.hidden = !text;
  }
  function renderHud(){
    scoreEl.textContent = score;
    streakEl.textContent = streak;
    bestEl.textContent = best() > 0 ? best() : "—";
    var html = "";
    for (var i = 0; i < 3; i++)
      html += '<span class="pip life' + (i < lives ? "" : " lost") + '"></span>';
    lifePips.innerHTML = html;
    lifePips.setAttribute("aria-label", lives + " of 3 lives left");
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "paused" ? "Resume" :
      (state === "idle" || state === "ended") ? "Start" : "Pause";
  }
  function showQr(){
    qrCard.hidden = false;
    qrCard.classList.remove("show");
    void qrCard.offsetWidth;
    qrCard.classList.add("show");
  }
  function hideQr(){
    qrCard.hidden = true;
    qrCard.classList.remove("show");
  }

  /* One mug, drawn like the illustration: soft colour blocks, no
     outline, handle at right, darker interior, side shade, a pale
     highlight and three curling wisps of steam. Colours come from CSS variables
     so the terracotta mug can fade into grey-blue. */
  function mugSvg(){
    return '<svg viewBox="0 0 104 118" aria-hidden="true">' +
      '<g class="steam">' +
        '<path d="M33 25C28 19 38 16 33 10c-4-5 3-8 1-14"/>' +
        '<path d="M46 26C41 19 52 15 46 8c-5-6 4-10 1-17"/>' +
        '<path d="M59 25C54 19 64 16 59 10c-4-5 3-8 1-14"/>' +
      '</g>' +
      '<ellipse cx="51" cy="109.5" rx="34" ry="3.8" fill="#8a5a33" opacity=".24"/>' +
      '<ellipse cx="48" cy="108.8" rx="25" ry="2.7" fill="#6d4525" opacity=".30"/>' +
      '<path class="stroke-s" d="M70 44q24 1 22 19-2 17-23 17" fill="none" stroke-width="9.5" stroke-linecap="round"/>' +
      /* Flat base with small corner radius, like the illustration,
         so the mug sits on the shelf instead of balancing on a
         rounded bottom. Base line is y=108. */
      '<path class="fill-m" d="M15 30h62v64q0 14-14 14H29q-14 0-14-14Z"/>' +
      '<path class="fill-s" d="M77 30v64q0 14-14 14h-6q16-6 16-28V30Z" opacity=".55"/>' +
      '<path class="fill-h" d="M22 34h9v60q-9-2-9-14Z" opacity=".5"/>' +
      '<ellipse class="fill-m" cx="46" cy="30" rx="31" ry="7.5"/>' +
      '<ellipse class="fill-i" cx="46" cy="30" rx="25.5" ry="5.4"/>' +
      '<path class="fill-h" d="M21 27q10-4.6 25-4.6-14 1.4-21 5.4Z" opacity=".65"/>' +
      '</svg>';
  }
  function buildMugs(){
    mugs.forEach(function(m){ m.el.remove(); });
    mugs = []; slotMug = [];
    for (var i = 0; i < MUGS; i++){
      var el = document.createElement("button");
      el.type = "button";
      el.className = "mug";
      el.innerHTML = mugSvg();
      el.setAttribute("aria-label", "Mug " + (i + 1));
      /* Exactly one handler, bound to this mug's real object, so a
         tap is judged against the mug that actually travelled to
         that slot during the shuffle. */
      var mug = {el:el, slot:i};
      el.addEventListener("click", (function(m){
        return function(){ guess(m); };
      })(mug));
      stage.insertBefore(el, overlay);
      mugs.push(mug);
      slotMug.push(mug);
    }
    layout();
  }
  /* Mugs sit on the illustration's shelf: map image fractions
     through the same cover-crop the photo uses. */
  function geometry(){
    var W = stage.clientWidth, H = stage.clientHeight;
    var scale = Math.max(W / IMG_W, H / IMG_H);
    var rw = IMG_W * scale, rh = IMG_H * scale;
    return {
      ox:(W - rw) * 0.5, oy:(H - rh) * POS_Y, rw:rw, rh:rh,
      mugW:Math.max(44, 0.108 * rw)
    };
  }
  /* Shelf surface height at one slot, in stage pixels. */
  function shelfYAt(g, slot){ return g.oy + SLOT_Y[slot] * g.rh; }
  function place(mug){
    var g = geometry();
    var x = g.ox + SLOT_X[mug.slot] * g.rw;
    mug.el.style.width = g.mugW + "px";
    mug.el.style.left = (x - g.mugW / 2) + "px";
    /* Base of the mug (SVG y=108 of 118) sits exactly on the
       shelf surface at this slot, sunk 1px so contact reads solid. */
    mug.el.style.top = (shelfYAt(g, mug.slot) - g.mugW * 108 / 104 + 1) + "px";
  }
  function layout(){ mugs.forEach(place); }
  window.addEventListener("resize", function(){
    if (window.Arcade && window.Arcade.active === 31) layout();
  });

  function sleep(ms, token){
    return new Promise(function(resolve){
      var waited = 0, last = performance.now();
      (function tick(){
        if (token !== runToken){ resolve(false); return; }
        var now = performance.now();
        if (!paused) waited += now - last;
        last = now;
        if (waited >= ms) resolve(true);
        else setTimeout(tick, 40);
      })();
    });
  }
  function animateEl(el, frames, dur, fill){
    if (reducedMotion || !el.animate) return Promise.resolve();
    var anim = el.animate(frames, {duration:dur, easing:"cubic-bezier(.45,.05,.35,1)", fill:fill || "none"});
    if (paused) anim.pause();
    el._anim31 = anim;
    return anim.finished.catch(function(){});
  }
  function setPausedAnims(){
    mugs.forEach(function(m){
      if (m.el._anim31 && m.el._anim31.playState !== "finished"){
        if (paused) m.el._anim31.pause(); else m.el._anim31.play();
      }
    });
  }

  function swap(a, b, dur, token){
    var ma = slotMug[a], mb = slotMug[b];
    var g = geometry();
    var dx = (SLOT_X[b] - SLOT_X[a]) * g.rw;
    /* The shelf slopes down to the right, so a mug sliding right
       also slides down the surface (and up it going left) — its
       base never leaves the wood mid-swap. */
    var dy = shelfYAt(g, b) - shelfYAt(g, a);
    ma.el.style.zIndex = 14; mb.el.style.zIndex = 11;
    /* Both mugs slide along the shelf surface, bases planted:
       the front one grows a touch as it passes, the back one
       shrinks — scaling from the base, never floating. */
    /* fill forwards: each mug stays where it slid to until its
       slot is updated below, instead of flashing back to its old
       place for a frame and breaking the eye's track. */
    var p1 = animateEl(ma.el, [
      {transform:"translate(0,0) scale(1)"},
      {transform:"translate(" + dx * 0.5 + "px," + dy * 0.5 + "px) scale(1.045)", offset:.5},
      {transform:"translate(" + dx + "px," + dy + "px) scale(1)"}
    ], dur, "forwards");
    var p2 = animateEl(mb.el, [
      {transform:"translate(0,0) scale(1)"},
      {transform:"translate(" + (-dx * 0.5) + "px," + (-dy * 0.5) + "px) scale(.955)", offset:.5},
      {transform:"translate(" + (-dx) + "px," + (-dy) + "px) scale(1)"}
    ], dur, "forwards");
    return Promise.all([p1, p2]).then(function(){
      if (token !== runToken) return false;
      slotMug[a] = mb; slotMug[b] = ma;
      ma.slot = b; mb.slot = a;
      place(ma); place(mb);
      /* The mugs now sit at their new slots for real; drop the
         held transforms in the same frame so nothing jumps. */
      if (ma.el._anim31) ma.el._anim31.cancel();
      if (mb.el._anim31) mb.el._anim31.cancel();
      ma.el.style.zIndex = 10; mb.el.style.zIndex = 10;
      return true;
    });
  }

  function popAt(mug, text, good){
    var g = geometry();
    var pop = document.createElement("div");
    pop.className = "pop at " + (good ? "good" : "bad");
    pop.textContent = text;
    pop.style.left = (g.ox + SLOT_X[mug.slot] * g.rw) + "px";
    pop.style.top = (shelfYAt(g, mug.slot) - g.mugW * 1.35) + "px";
    stage.appendChild(pop);
    setTimeout(function(){ pop.remove(); }, 900);
  }

  async function playRound(token){
    state = "reveal"; setPrimary();
    mugs.forEach(function(m){
      m.el.classList.remove("red", "guessable", "wrongpick");
      m.el.disabled = true;
    });
    redMug = mugs[Math.floor(Math.random() * MUGS)];
    /* fresh shelf order each round */
    var order = mugs.slice();
    for (var i = order.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var t = order[i]; order[i] = order[j]; order[j] = t;
    }
    order.forEach(function(m, slot){ m.slot = slot; slotMug[slot] = m; place(m); });
    note("Round " + round + " of " + ROUNDS + " — watch the red cup");
    live.textContent = "Round " + round + ". Watch the terracotta mug.";
    await sleep(260, token); if (token !== runToken) return;
    redMug.el.classList.add("red");
    beep(660, 0.12, "sine", 0.03);
    var revealMs = Math.max(650, 1550 - round * 85);
    await sleep(revealMs, token); if (token !== runToken) return;
    redMug.el.classList.remove("red");
    note("Now it belongs…");
    await sleep(560, token); if (token !== runToken) return;

    state = "shuffle";
    note("Round " + round + " — follow it");
    var swaps = 2 + round;
    var dur = Math.max(285, 650 - round * 38);
    var lastPair = "";
    for (var sIdx = 0; sIdx < swaps; sIdx++){
      var a, b, key, tries = 0;
      do{
        a = Math.floor(Math.random() * MUGS);
        b = Math.floor(Math.random() * MUGS);
        key = Math.min(a, b) + "-" + Math.max(a, b);
        tries++;
      }while ((a === b || key === lastPair) && tries < 12);
      lastPair = key;
      beep(420 + sIdx * 18, 0.05, "sine", 0.012);
      var ok = await swap(a, b, dur, token);
      if (!ok || token !== runToken) return;
      await sleep(36, token); if (token !== runToken) return;
    }
    state = "guess"; setPrimary();
    note("Which one is the Alpha?");
    mugs.forEach(function(m){ m.el.disabled = false; m.el.classList.add("guessable"); });
    live.textContent = "Shuffle done. Tap the mug you think is terracotta.";
  }

  async function guess(mug){
    if (state !== "guess" || paused) return;
    if (window.Arcade && window.Arcade.active !== 31) return;
    state = "verdict"; setPrimary();
    var token = runToken;
    mugs.forEach(function(m){ m.el.disabled = true; m.el.classList.remove("guessable"); });
    redMug.el.classList.add("red");
    if (mug === redMug){
      streak++;
      var pts = 100 + (round - 1) * 20 + (streak - 1) * 25;
      score += pts;
      popAt(mug, "+" + pts, true);
      note(streak > 1 ? "Alpha found — streak " + streak + "!" : "Alpha found!");
      live.textContent = "Correct. Plus " + pts + " points.";
      beep(784, 0.14, "sine", 0.04);
      setTimeout(function(){ beep(1046, 0.18, "sine", 0.04); }, 110);
      animateEl(mug.el, [
        {transform:"scale(1,1)"},
        {transform:"scale(1.06,1.09)", offset:.45},
        {transform:"scale(1,1)"}
      ], 420);
    } else {
      streak = 0;
      lives--;
      mug.el.classList.add("wrongpick");
      popAt(mug, "Beta", false);
      note("That one belonged. The Alpha was here →");
      live.textContent = "Wrong mug. " + lives + " lives left.";
      beep(220, 0.2, "triangle", 0.045);
      animateEl(mug.el, [
        {transform:"translateX(0)"},
        {transform:"translateX(-5px)", offset:.3},
        {transform:"translateX(5px)", offset:.6},
        {transform:"translateX(0)"}
      ], 340);
    }
    renderHud();
    await sleep(1250, token); if (token !== runToken) return;
    if (lives <= 0){ endRun(false); return; }
    if (round >= ROUNDS){ endRun(true); return; }
    round++;
    renderHud();
    playRound(token);
  }

  function endRun(finished){
    state = "ended"; paused = false;
    var result = window.Arcade ? window.Arcade.completeLevel31(score, finished) : {record:false, newly:false};
    var record = result.record;
    overlayTitle.textContent = finished ? "You found yourself, ten times." : "Lost in the crowd.";
    endScoreVal.textContent = score;
    endScore.hidden = false;
    lesson.hidden = false;
    newBest.hidden = !record;
    overlayText.textContent = finished
      ? "All ten rounds done with " + lives + (lives === 1 ? " life" : " lives") +
        " to spare. Blending in is easy; staying yourself under the shuffle is the skill."
      : "Out of lives on round " + round + " of " + ROUNDS +
        ". The red cup never changed — it just learned to look like everyone else.";
    if (best() > 0 && !record) overlayText.textContent += " Best score: " + best() + ".";
    overlayBtn.textContent = "Play again";
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = !(finished || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(32) >= 0));
    overlay.hidden = false;
    showQr();
    note("");
    live.textContent = (finished ? "Finished" : "Game over") + ". Score " + score + ".";
    beep(finished ? 880 : 330, 0.22, "sine", 0.04);
    renderHud(); setPrimary();
  }

  function resetRun(showOverlay){
    runToken++;
    paused = false;
    round = 1; score = 0; streak = 0; lives = 3;
    buildMugs();
    hideQr();
    if (showOverlay){
      state = "idle";
      mugs.forEach(function(m){ m.el.disabled = true; });
      /* idle shelf mirrors the illustration: red third from left */
      redMug = slotMug[2];
      redMug.el.classList.add("red");
      overlayTitle.textContent = "Spot the Alpha.";
      endScore.hidden = true;
      lesson.hidden = true;
      newBest.hidden = true;
      overlayText.textContent = "Ten rounds on the kitchen shelf. Each round the terracotta mug shows itself, turns grey-blue to belong, then the mugs swap places — more swaps, faster every round. Tap the one you tracked. Three lives; streaks earn bonus points." +
        (best() > 0 ? " Best score: " + best() + "." : "");
      overlayBtn.textContent = "Start · Round 1";
      overlay.hidden = false;
      note("");
    } else {
      overlay.hidden = true;
      playRound(runToken);
    }
    renderHud(); setPrimary();
  }
  function pauseGame(){
    if (state === "idle" || state === "ended" || paused) return;
    paused = true;
    setPausedAnims();
    overlayTitle.textContent = "Paused. The shelf waits.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    hideQr();
    overlayText.textContent = "Round " + round + " of " + ROUNDS + " · score " + score +
      " · streak " + streak + " · " + lives + (lives === 1 ? " life" : " lives") + " left.";
    overlayBtn.textContent = "Resume";
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlay.hidden = false;
    setPrimary();
    primaryBtn.textContent = "Resume";
  }
  function resumeGame(){
    if (!paused) return;
    paused = false;
    setPausedAnims();
    overlay.hidden = true;
    setPrimary();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 31) return;
    if (paused) resumeGame();
    else if (state === "idle" || state === "ended") resetRun(false);
    else pauseGame();
  }
  function stop(){
    runToken++;
    paused = false;
    hideQr();
    note("");
    if (state !== "idle" && state !== "ended") state = "idle";
    setPrimary();
  }

  overlayBtn.addEventListener("click", primaryAction);
  primaryBtn.addEventListener("click", primaryAction);
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(32);
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 31) return;
    resetRun(false);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 31) return;
    if (e.key >= "1" && e.key <= "6" && state === "guess"){
      guess(slotMug[parseInt(e.key, 10) - 1]);
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (paused) resumeGame(); else pauseGame();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 31) pauseGame();
  });

  window.Level31 = {
    open: function(){ resetRun(true); requestAnimationFrame(layout); },
    stop: stop
  };
  buildMugs();
  redMug = slotMug[2];
  redMug.el.classList.add("red");
  mugs.forEach(function(m){ m.el.disabled = true; });
  renderHud(); setPrimary();
})();
/* Level 2 — Stop at Twenty (Chapter 2, expected value).
   The wooden sign jumps to a new waiting time every second
   (faster each round): sometimes ten, sometimes forty, and
   exactly twenty appears once per round. Stop on 20 for 100;
   every minute away costs 15. Ten rounds, best shown only on
   the finish screen, finishing unlocks Level 3. */
(function(){
  "use strict";
  var ROUNDS = 10;

  var stage = document.getElementById("stage2");
  var sign = document.getElementById("sign2");
  var signNum = document.getElementById("signNum2");
  var overlay = document.getElementById("overlay2");
  var overlayTitle = document.getElementById("overlayTitle2");
  var overlayText = document.getElementById("overlayText2");
  var overlayBtn = document.getElementById("overlayBtn2");
  var primaryBtn = document.getElementById("primary2");
  var pauseBtn = document.getElementById("pause2");
  var restartBtn = document.getElementById("restart2");
  var roundEl = document.getElementById("round2");
  var scoreEl = document.getElementById("score2");
  var exactEl = document.getElementById("exact2");
  var lastEl = document.getElementById("last2");
  var endScore = document.getElementById("endScore2");
  var endScoreVal = document.getElementById("endScoreVal2");
  var lesson = document.getElementById("lesson2");
  var newBest = document.getElementById("newBest2");
  var qrCard = document.getElementById("qrCard2");
  var roundNote = document.getElementById("roundNote2");
  var unlockBanner = document.getElementById("unlockBanner2");
  var nextBtn = document.getElementById("nextBtn2");
  var live = document.getElementById("live2");

  var state = "idle"; /* idle | playing | verdict | ended */
  var paused = false;
  var round = 1, score = 0, exactHits = 0, lastStop = null;
  var sequence = [], idx = 0;
  var timer = null, pendingFn = null, deadline = 0, remaining = 0;
  var audioCtx = null;

  function beep(freq, dur, type, gain, delay){
    try{
      if (!audioCtx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.035, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + dur);
    }catch(e){}
  }
  function best(){
    return window.Arcade ? (window.Arcade.store.best2 || 0) : 0;
  }
  function intervalMs(){
    return Math.max(460, 1000 - (round - 1) * 60);
  }
  function note(text){
    roundNote.textContent = text;
    roundNote.hidden = !text;
  }
  function renderHud(){
    roundEl.textContent = Math.min(round, ROUNDS);
    scoreEl.textContent = score;
    exactEl.textContent = exactHits;
    lastEl.textContent = lastStop === null ? "—" : lastStop;
  }
  function setPrimary(){
    primaryBtn.textContent =
      paused ? "STOP" :
      state === "playing" ? "STOP" :
      state === "verdict" ? "…" :
      state === "ended" ? "Play again" : "Start";
    primaryBtn.disabled = paused;
    pauseBtn.querySelector("small").textContent = paused ? "Resume" : "Pause";
    pauseBtn.disabled = (state === "idle" || state === "ended");
    pauseBtn.style.opacity = pauseBtn.disabled ? ".45" : "";
  }
  function showQr(){
    qrCard.hidden = false;
    qrCard.classList.remove("show");
    void qrCard.offsetWidth;
    qrCard.classList.add("show");
  }
  function hideQr(){
    qrCard.hidden = true;
    qrCard.classList.remove("show");
  }

  /* One pending step at a time, so pause can freeze the sign
     mid-jump and resume with the time that was left. */
  function schedule(fn, ms){
    clearTimer();
    pendingFn = fn;
    remaining = ms;
    deadline = performance.now() + ms;
    timer = setTimeout(function(){
      timer = null;
      var f = pendingFn; pendingFn = null;
      if (f) f();
    }, ms);
  }
  function clearTimer(){
    if (timer !== null){ clearTimeout(timer); timer = null; }
  }
  function cancelPending(){
    clearTimer();
    pendingFn = null;
  }

  /* The sign's jumps for one round: values scattered around
     twenty — sometimes ten, sometimes forty, wider as rounds
     go on — with exactly one 20 hiding at an unpredictable
     jump, and a few jumps after it to salvage a near stop. */
  function genSequence(){
    var targetIdx = 3 + Math.floor(Math.random() * 5); /* 4th–8th jump */
    var total = targetIdx + 4;
    var maxOff = 9 + round; /* 10 … 19 minutes either way */
    var values = [], prev = null;
    for (var i = 0; i < total; i++){
      if (i === targetIdx){ values.push(20); prev = 20; continue; }
      var v;
      do {
        var mag = 1 + Math.floor(Math.pow(Math.random(), 1.3) * maxOff);
        v = 20 + (Math.random() < 0.5 ? -mag : mag);
        v = Math.max(4, Math.min(44, v));
      } while (v === 20 || v === prev);
      values.push(v); prev = v;
    }
    /* Half the time, a tantalising 19 or 21 sits right before
       the twenty — stop early, or trust the average? */
    if (Math.random() < 0.5 && targetIdx > 0)
      values[targetIdx - 1] = Math.random() < 0.5 ? 19 : 21;
    return values;
  }

  function showValue(v, silent){
    signNum.textContent = v;
    sign.classList.remove("exact", "near", "jump");
    void sign.offsetWidth;
    sign.classList.add("jump");
    if (!silent) beep(v === 20 ? 660 : 440 + (v % 7) * 22, 0.07, "triangle", 0.022);
  }

  function startRound(){
    state = "playing";
    sequence = genSequence();
    idx = 0;
    var secs = (intervalMs() / 1000).toFixed(2).replace(/0$/, "");
    note("Round " + round + " of " + ROUNDS + " · sign jumps every " + secs + "s — stop at 20");
    showValue(sequence[0]);
    renderHud(); setPrimary();
    schedule(tick, intervalMs());
  }
  function tick(){
    idx++;
    if (idx >= sequence.length){ endRound(null); return; }
    showValue(sequence[idx]);
    schedule(tick, intervalMs());
  }

  function popPoints(points, good){
    var el = document.createElement("div");
    el.className = "pop " + (good ? "good" : "bad");
    el.textContent = "+" + points;
    el.style.left = "76%";
    el.style.top = "63%";
    stage.appendChild(el);
    setTimeout(function(){ el.remove(); }, 900);
  }

  /* stopped === null means the queue moved on without you. */
  function endRound(stopped){
    cancelPending();
    state = "verdict";
    var points = 0, msg;
    if (stopped === null){
      msg = "The queue moved on · +0";
      beep(262, 0.2, "sine", 0.035);
    } else {
      lastStop = stopped;
      var diff = Math.abs(stopped - 20);
      points = diff === 0 ? 100 : Math.max(0, 100 - 15 * diff);
      if (diff === 0){
        exactHits++;
        sign.classList.add("exact");
        msg = "Exactly twenty · +100";
        beep(784, 0.16, "sine", 0.04);
        beep(1047, 0.22, "sine", 0.04, 0.11);
      } else {
        if (diff <= 2) sign.classList.add("near");
        msg = stopped + " — " + diff + (diff === 1 ? " minute " : " minutes ") +
              (stopped < 20 ? "early" : "over") + " · +" + points;
        beep(diff <= 2 ? 587 : 330, 0.16, "sine", 0.035);
      }
    }
    score += points;
    note(msg);
    popPoints(points, points >= 70);
    live.textContent = msg + ". Score " + score + ".";
    renderHud(); setPrimary();
    schedule(function(){
      round++;
      if (round > ROUNDS) finish();
      else startRound();
    }, 1250);
  }

  function stopTap(){
    if (state !== "playing" || paused) return;
    endRound(sequence[idx]);
  }

  function finish(){
    state = "ended";
    cancelPending();
    var result = window.Arcade
      ? window.Arcade.completeLevel2(score)
      : {record:false, newly:false};
    overlayTitle.textContent =
      exactHits >= 7 ? "Right on twenty." :
      exactHits >= 4 ? "The average held." :
      exactHits >= 1 ? "Sometimes ten, sometimes forty." :
                       "The sign kept its secret.";
    endScoreVal.textContent = score;
    endScore.hidden = false;
    overlayText.textContent =
      "You stopped exactly on twenty " + exactHits +
      (exactHits === 1 ? " time" : " times") + " in ten rounds." +
      (best() > 0 ? " Best score: " + best() + "." : "");
    lesson.hidden = false;
    newBest.hidden = !result.record;
    overlayBtn.textContent = "Play again";
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = false;
    overlay.hidden = false;
    showQr();
    note("");
    live.textContent = "Finished. Score " + score + " of 1000. " +
      exactHits + " exact twenties.";
    beep(880, 0.22, "sine", 0.04);
    renderHud(); setPrimary();
  }

  function startRun(){
    cancelPending();
    paused = false;
    round = 1; score = 0; exactHits = 0; lastStop = null;
    overlay.hidden = true;
    hideQr();
    startRound();
  }
  function resetIdle(){
    cancelPending();
    paused = false;
    state = "idle";
    round = 1; score = 0; exactHits = 0; lastStop = null;
    sign.classList.remove("exact", "near");
    signNum.textContent = "20";
    overlayTitle.textContent = "The sign says twenty.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Ten rounds in the queue. Each round the wooden sign jumps to a new waiting time every second — sometimes ten, sometimes forty — and twenty appears just once. Tap STOP the moment it shows 20. The closer your stop, the more you score; every round, the sign jumps faster.";
    overlayBtn.textContent = "Start · Round 1";
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlay.hidden = false;
    hideQr();
    note("");
    renderHud(); setPrimary();
  }

  function pauseGame(){
    if ((state !== "playing" && state !== "verdict") || paused) return;
    paused = true;
    remaining = Math.max(0, deadline - performance.now());
    clearTimer();
    overlayTitle.textContent = "Paused. The queue waits.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    hideQr();
    overlayText.textContent = "Round " + round + " of " + ROUNDS +
      " · score " + score + " · " + exactHits +
      (exactHits === 1 ? " exact twenty" : " exact twenties") + " so far.";
    overlayBtn.textContent = "Resume";
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlay.hidden = false;
    setPrimary();
  }
  function resumeGame(){
    if (!paused) return;
    paused = false;
    overlay.hidden = true;
    setPrimary();
    if (pendingFn) schedule(pendingFn, remaining);
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 2) return;
    if (paused) resumeGame();
    else if (state === "playing") stopTap();
    else if (state === "idle" || state === "ended") startRun();
  }
  function stop(){
    cancelPending();
    paused = false;
    hideQr();
    note("");
    if (state !== "idle" && state !== "ended") state = "idle";
    setPrimary();
  }

  overlayBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  primaryBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  pauseBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 2) return;
    if (paused) resumeGame(); else pauseGame();
    this.blur();
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 2) return;
    startRun();
    this.blur();
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(3);
  });
  stage.addEventListener("pointerdown", function(e){
    if (window.Arcade && window.Arcade.active !== 2) return;
    if (e.target.closest && e.target.closest(".overlay")) return;
    if (state === "playing" && !paused) stopTap();
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 2) return;
    if (e.key === " " || e.key === "Enter"){
      if (e.target && e.target.closest && e.target.closest("a")) return;
      e.preventDefault();
      if (!e.repeat) primaryAction();
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (paused) resumeGame(); else pauseGame();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 2) pauseGame();
  });

  window.Level2 = {
    open: function(){ resetIdle(); },
    stop: stop
  };
  renderHud(); setPrimary();
})();
/* Level 5 — Peaks, Valleys and the Way Back (Chapter 5,
   regression to the mean). Thirty seconds driving a winding
   mountain road drawn after the Chapter 5 flat illustration:
   pale sky, low sun, layered green hills, beige road, roadside
   trees. Steer by dragging, holding the ◀ ▶ buttons, or the
   arrow keys. Score rewards finding the way back to the middle
   of the road — the baseline — with smooth steering; leaving
   the road slows the car on the grass and costs points.
   Finishing the drive unlocks Level 9; best shows only on the
   finish screen. */
(function(){
  "use strict";
  var DURATION = 30;
  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var stage = document.getElementById("stage5");
  var canvas = document.getElementById("canvas5");
  var ctx = canvas.getContext("2d");
  if (ctx && !ctx.roundRect){
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r){
      r = Math.min(r, w / 2, h / 2);
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }
  var overlay = document.getElementById("overlay5");
  var overlayTitle = document.getElementById("overlayTitle5");
  var overlayText = document.getElementById("overlayText5");
  var overlayBtn = document.getElementById("overlayBtn5");
  var primaryBtn = document.getElementById("primary5");
  var leftBtn = document.getElementById("left5");
  var rightBtn = document.getElementById("right5");
  var timeEl = document.getElementById("time5");
  var timeFill = document.getElementById("timeFill5");
  var scoreEl = document.getElementById("score5");
  var onRoadEl = document.getElementById("onRoad5");
  var steadinessEl = document.getElementById("steadiness5");
  var endScore = document.getElementById("endScore5");
  var endScoreVal = document.getElementById("endScoreVal5");
  var lesson = document.getElementById("lesson5");
  var newBest = document.getElementById("newBest5");
  var qrCard = document.getElementById("qrCard5");
  var noteEl = document.getElementById("roundNote5");
  var unlockBanner = document.getElementById("unlockBanner5");
  var nextBtn = document.getElementById("nextBtn5");
  var live = document.getElementById("live5");

  var state = "idle"; /* idle | playing | paused | ended */
  var raf = null, lastTs = 0, cloudT = 0;
  var W = 300, H = 420;
  var dist = 0, speed = 0, timeLeft = DURATION, score = 0;
  var carX = 0.5, carVel = 0, prevVel = 0, cam = 0;
  var jerkEma = 0, steadinessSum = 0, steadinessTime = 0;
  var onRoadTime = 0, driveTime = 0, offRoad = false;
  var keyDir = 0, btnDir = 0, dragTarget = null;
  var dust = [], audioCtx = null;
  var CAR_Z = Math.pow((0.845 - 0.30) / 0.70, 1 / 1.6);

  function beep(freq, dur, type, gain, delay){
    try{
      if (!audioCtx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.03, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + dur);
    }catch(e){}
  }
  function best(){
    return window.Arcade ? (window.Arcade.store.best5 || 0) : 0;
  }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function curve(s){
    return 0.55 * Math.sin(s * 0.05) + 0.32 * Math.sin(s * 0.017 + 1.3);
  }
  /* Road geometry at depth z (0 = horizon, 1 = bottom edge).
     Centre and half-width are fractions of the stage width. */
  function geom(z){
    var ahead = Math.pow(1 - z, 2) * 90;
    return {
      ahead: ahead,
      y: H * (0.30 + 0.70 * Math.pow(z, 1.6)),
      center: 0.5 + (curve(dist + ahead) - cam) * 0.40 * Math.pow(z, 0.65),
      half: 0.016 + 0.245 * Math.pow(z, 1.75)
    };
  }
  function hash(n){
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function resize(){
    var r = stage.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    W = r.width; H = r.height;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* Roadside trees after the supplied Chapter 5 illustration:
     each canopy is two overlapping circles in muted sage/olive
     (sampled from the artwork) — a larger upper circle and a
     slightly smaller lower one offset to the side, so the
     silhouette reads as two round masses, never one oval — no
     outline, over a thin brown trunk with just two or three
     short branches showing inside the lower circle. Each variant
     is pre-rendered once to an offscreen raster — flat colour, a
     whisper of tonal falloff and fine grain — then scaled into
     the scene, so the trees read as part of the illustration
     rather than vector shapes. */
  var treeSprites = null;
  function makeTreeSprite(seed, fill){
    var SW = 220, SH = 360;
    var c = document.createElement("canvas");
    c.width = SW; c.height = SH;
    var g = c.getContext("2d");
    var cx = SW / 2, cy = SH * 0.36;
    var rx = SW * 0.42, ry = SH * 0.32;
    var i;
    var lean = (hash(seed * 7 + 3) - 0.5) * SW * 0.06;
    /* Two circles, seeded per variant: the upper one larger and
       shifted one way, the lower one a touch smaller and shifted
       the other, overlapping enough to stay one tree while each
       circle keeps its own round silhouette. */
    var side = hash(seed * 17 + 8) < 0.5 ? -1 : 1;
    var circles = [
      { x: cx - side * SW * (0.03 + hash(seed * 3 + 1) * 0.02),
        y: cy - SH * (0.085 + hash(seed * 5 + 2) * 0.015),
        r: SW * (0.345 + hash(seed * 19 + 4) * 0.02) },
      { x: cx + side * SW * (0.055 + hash(seed * 23 + 5) * 0.02),
        y: cy + SH * (0.115 + hash(seed * 29 + 6) * 0.015),
        r: SW * (0.295 + hash(seed * 31 + 7) * 0.02) }
    ];
    function canopyPath(){
      g.beginPath();
      circles.forEach(function(circle){
        g.moveTo(circle.x + circle.r, circle.y);
        g.arc(circle.x, circle.y, circle.r, 0, Math.PI * 2);
      });
    }
    canopyPath();
    g.fillStyle = fill;
    g.fill();
    /* A whisper of shade on the lower circle, so the two circles
       read as two overlapping masses rather than one blob. */
    g.beginPath();
    g.arc(circles[1].x, circles[1].y, circles[1].r, 0, Math.PI * 2);
    g.fillStyle = "rgba(66,78,52,.07)";
    g.fill();
    /* Tonal falloff and grain, clipped inside the canopy. */
    g.save();
    canopyPath();
    g.clip();
    var grad = g.createLinearGradient(cx - rx, cy - ry, cx + rx * 0.7, cy + ry);
    grad.addColorStop(0, "rgba(255,250,228,.16)");
    grad.addColorStop(0.55, "rgba(255,250,228,0)");
    grad.addColorStop(1, "rgba(66,78,52,.15)");
    g.fillStyle = grad;
    g.fillRect(0, 0, SW, SH);
    for (i = 0; i < 900; i++){
      var gx = cx + (hash(seed * 101 + i * 3) - 0.5) * rx * 2;
      var gy = cy + (hash(seed * 103 + i * 5) - 0.5) * ry * 2;
      g.fillStyle = i % 2
        ? "rgba(250,246,222,.05)" : "rgba(70,84,54,.05)";
      g.fillRect(gx, gy, 1.6, 1.6);
    }
    g.restore();
    /* Thin trunk rising into the canopy, with a few short branches
       drawn over the foliage the way the illustration shows them. */
    var trunkX = cx + (hash(seed * 11 + 4) - 0.5) * SW * 0.05;
    g.strokeStyle = "#66513c";
    g.lineCap = "round";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(trunkX, SH - 2);
    g.quadraticCurveTo(trunkX + lean * 0.3, SH * 0.66,
      trunkX + lean * 0.5, cy + ry * 0.18);
    g.stroke();
    g.lineWidth = 3.4;
    var branches = [
      [-1, 0.52, 0.30], [1, 0.60, 0.36], [-1, 0.64, 0.24]
    ];
    var nBranch = hash(seed * 13 + 6) < 0.4 ? 2 : 3;
    for (i = 0; i < nBranch; i++){
      var b = branches[i];
      var by = cy + ry * b[1];
      g.beginPath();
      g.moveTo(trunkX + lean * 0.4, by + ry * 0.34);
      g.quadraticCurveTo(
        trunkX + b[0] * rx * b[2] * 0.55, by + ry * 0.12,
        trunkX + b[0] * rx * (b[2] + 0.28), by - ry * 0.16);
      g.stroke();
    }
    return c;
  }
  function drawTree(x, y, h, tone){
    if (!treeSprites){
      var fills = ["#a3ab82", "#9aa374", "#a2a570",
                   "#7c8862", "#8b9770", "#6f8062"];
      treeSprites = fills.map(function(fill, i){
        return makeTreeSprite(i + 1, fill);
      });
    }
    var sprite = treeSprites[
      Math.floor(hash(tone * 3.7 + 1) * treeSprites.length)];
    var w = h * (220 / 360);
    ctx.save();
    ctx.translate(x, y);
    if (hash(tone * 5.3 + 2) < 0.5) ctx.scale(-1, 1);
    ctx.drawImage(sprite, -w / 2, -h, w, h);
    ctx.restore();
  }

  /* The little car, seen from behind, in the same flat-illustration
     language as the hills: one smooth terracotta silhouette with
     soft tonal shading, no hard outline, a pale rear window with a
     diagonal sheen, tucked wheels and small pill tail lights. */
  function drawCar(){
    var cw = clamp(W * 0.168, 50, 92);
    var ch = cw * 0.86;
    var x = carX * W;
    var y = H * 0.845 + (offRoad && !reduced ? (Math.random() - 0.5) * 3 : 0);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(clamp(carVel * 0.16, -0.09, 0.09));
    /* soft ground shadow */
    ctx.fillStyle = "rgba(63,84,58,.24)";
    ctx.beginPath();
    ctx.ellipse(0, ch * 0.47, cw * 0.52, ch * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    /* wheels, mostly tucked under the body */
    ctx.fillStyle = "#454a4e";
    [-1, 1].forEach(function(s){
      ctx.beginPath();
      ctx.roundRect(s * cw * 0.40 - cw * 0.062, ch * 0.20,
        cw * 0.124, ch * 0.27, cw * 0.055);
      ctx.fill();
      ctx.fillStyle = "rgba(255,250,240,.16)";
      ctx.beginPath();
      ctx.roundRect(s * cw * 0.40 - cw * 0.062, ch * 0.20,
        cw * 0.045, ch * 0.27, cw * 0.02);
      ctx.fill();
      ctx.fillStyle = "#454a4e";
    });
    /* mirrors */
    ctx.fillStyle = "#a85f3c";
    [-1, 1].forEach(function(s){
      ctx.beginPath();
      ctx.ellipse(s * cw * 0.475, -ch * 0.17, cw * 0.052, ch * 0.045,
        s * 0.25, 0, Math.PI * 2);
      ctx.fill();
    });
    /* small roof fin */
    ctx.fillStyle = "#b96f45";
    ctx.beginPath();
    ctx.moveTo(-cw * 0.028, -ch * 0.545);
    ctx.quadraticCurveTo(0, -ch * 0.635, cw * 0.028, -ch * 0.545);
    ctx.quadraticCurveTo(0, -ch * 0.52, -cw * 0.028, -ch * 0.545);
    ctx.closePath();
    ctx.fill();
    /* body and cabin as one curved silhouette */
    var bodyGrad = ctx.createLinearGradient(0, -ch * 0.55, 0, ch * 0.48);
    bodyGrad.addColorStop(0, "#d38a5c");
    bodyGrad.addColorStop(0.55, "#c0734a");
    bodyGrad.addColorStop(1, "#ac623c");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.47, ch * 0.40);
    ctx.quadraticCurveTo(-cw * 0.50, ch * 0.10, -cw * 0.44, -ch * 0.06);
    ctx.quadraticCurveTo(-cw * 0.40, -ch * 0.34, -cw * 0.30, -ch * 0.47);
    ctx.quadraticCurveTo(-cw * 0.16, -ch * 0.56, 0, -ch * 0.56);
    ctx.quadraticCurveTo(cw * 0.16, -ch * 0.56, cw * 0.30, -ch * 0.47);
    ctx.quadraticCurveTo(cw * 0.40, -ch * 0.34, cw * 0.44, -ch * 0.06);
    ctx.quadraticCurveTo(cw * 0.50, ch * 0.10, cw * 0.47, ch * 0.40);
    ctx.quadraticCurveTo(cw * 0.30, ch * 0.48, 0, ch * 0.48);
    ctx.quadraticCurveTo(-cw * 0.30, ch * 0.48, -cw * 0.47, ch * 0.40);
    ctx.closePath();
    ctx.fill();
    /* gentle light down the left flank, shade on the right */
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,240,214,.14)";
    ctx.beginPath();
    ctx.ellipse(-cw * 0.34, -ch * 0.02, cw * 0.15, ch * 0.46, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(110,58,32,.13)";
    ctx.beginPath();
    ctx.ellipse(cw * 0.40, ch * 0.08, cw * 0.14, ch * 0.44, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    /* rear window: a soft trapezoid with a diagonal sheen */
    var winGrad = ctx.createLinearGradient(0, -ch * 0.48, 0, -ch * 0.14);
    winGrad.addColorStop(0, "#e6efe9");
    winGrad.addColorStop(1, "#c3d4cd");
    ctx.fillStyle = winGrad;
    ctx.beginPath();
    ctx.moveTo(-cw * 0.27, -ch * 0.44);
    ctx.quadraticCurveTo(0, -ch * 0.50, cw * 0.27, -ch * 0.44);
    ctx.quadraticCurveTo(cw * 0.33, -ch * 0.28, cw * 0.315, -ch * 0.155);
    ctx.quadraticCurveTo(0, -ch * 0.11, -cw * 0.315, -ch * 0.155);
    ctx.quadraticCurveTo(-cw * 0.33, -ch * 0.28, -cw * 0.27, -ch * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,252,244,.55)";
    ctx.beginPath();
    ctx.moveTo(-cw * 0.20, -ch * 0.50);
    ctx.lineTo(-cw * 0.02, -ch * 0.50);
    ctx.lineTo(-cw * 0.20, -ch * 0.10);
    ctx.lineTo(-cw * 0.34, -ch * 0.10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    /* narrow side glass either side of the rear window */
    [-1, 1].forEach(function(s){
      ctx.fillStyle = "rgba(185,205,196,.92)";
      ctx.beginPath();
      ctx.moveTo(s * cw * 0.335, -ch * 0.40);
      ctx.quadraticCurveTo(s * cw * 0.385, -ch * 0.30, s * cw * 0.375, -ch * 0.17);
      ctx.quadraticCurveTo(s * cw * 0.345, -ch * 0.145, s * cw * 0.325, -ch * 0.16);
      ctx.quadraticCurveTo(s * cw * 0.335, -ch * 0.29, s * cw * 0.335, -ch * 0.40);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255,252,244,.55)";
      ctx.lineWidth = Math.max(1, cw * 0.014);
      ctx.beginPath();
      ctx.moveTo(s * cw * 0.352, -ch * 0.36);
      ctx.quadraticCurveTo(s * cw * 0.362, -ch * 0.27, s * cw * 0.355, -ch * 0.19);
      ctx.stroke();
    });
    /* rear wiper resting along the window's lower edge */
    ctx.strokeStyle = "rgba(74,64,58,.75)";
    ctx.lineWidth = Math.max(1.2, cw * 0.02);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cw * 0.02, -ch * 0.135);
    ctx.quadraticCurveTo(cw * 0.14, -ch * 0.165, cw * 0.25, -ch * 0.20);
    ctx.stroke();
    ctx.fillStyle = "rgba(74,64,58,.85)";
    ctx.beginPath();
    ctx.arc(cw * 0.02, -ch * 0.135, Math.max(1.4, cw * 0.022), 0, Math.PI * 2);
    ctx.fill();
    /* hatch seam under the window */
    ctx.strokeStyle = "rgba(122,68,38,.32)";
    ctx.lineWidth = Math.max(1, cw * 0.016);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-cw * 0.34, -ch * 0.075);
    ctx.quadraticCurveTo(0, -ch * 0.03, cw * 0.34, -ch * 0.075);
    ctx.stroke();
    /* body creases sweeping from the hatch to the flanks */
    ctx.strokeStyle = "rgba(122,68,38,.26)";
    ctx.lineWidth = Math.max(1, cw * 0.014);
    [-1, 1].forEach(function(s){
      ctx.beginPath();
      ctx.moveTo(s * cw * 0.335, -ch * 0.06);
      ctx.quadraticCurveTo(s * cw * 0.43, ch * 0.02, s * cw * 0.445, ch * 0.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * cw * 0.20, ch * 0.30);
      ctx.quadraticCurveTo(s * cw * 0.34, ch * 0.315, s * cw * 0.43, ch * 0.29);
      ctx.stroke();
    });
    /* segmented pill tail lights: amber, red and cream sections
       inside one soft housing, with a thin highlight on top */
    [-1, 1].forEach(function(s){
      var lx = s * cw * 0.335 - cw * 0.09;
      ctx.fillStyle = "rgba(110,58,32,.30)";
      ctx.beginPath();
      ctx.roundRect(lx, ch * 0.048, cw * 0.18, ch * 0.088, ch * 0.044);
      ctx.fill();
      var segs = ["#e9c46a", "#c95f4a", "#f2e3c2"];
      segs.forEach(function(col, si){
        var order = s < 0 ? si : 2 - si;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(lx + cw * (0.008 + order * 0.056), ch * 0.056,
          cw * 0.05, ch * 0.072, ch * 0.03);
        ctx.fill();
      });
      ctx.fillStyle = "rgba(255,252,244,.5)";
      ctx.beginPath();
      ctx.roundRect(lx + cw * 0.014, ch * 0.058, cw * 0.15, ch * 0.018, ch * 0.009);
      ctx.fill();
    });
    /* number plate and bumper shade */
    ctx.fillStyle = "#fffaf0";
    ctx.beginPath();
    ctx.roundRect(-cw * 0.115, ch * 0.155, cw * 0.23, ch * 0.115, cw * 0.03);
    ctx.fill();
    ctx.fillStyle = "rgba(122,68,38,.55)";
    [-0.062, -0.021, 0.021, 0.062].forEach(function(px){
      ctx.beginPath();
      ctx.roundRect(px * cw - cw * 0.013, ch * 0.185,
        cw * 0.026, ch * 0.055, cw * 0.008);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(110,58,32,.28)";
    ctx.beginPath();
    ctx.roundRect(-cw * 0.44, ch * 0.345, cw * 0.88, ch * 0.075, ch * 0.038);
    ctx.fill();
    /* bumper reflectors and a small exhaust tip */
    [-1, 1].forEach(function(s){
      ctx.fillStyle = "#c95f4a";
      ctx.beginPath();
      ctx.roundRect(s * cw * 0.36 - cw * 0.045, ch * 0.365,
        cw * 0.09, ch * 0.032, ch * 0.016);
      ctx.fill();
    });
    ctx.fillStyle = "#6b6259";
    ctx.beginPath();
    ctx.roundRect(cw * 0.24, ch * 0.435, cw * 0.085, ch * 0.05, ch * 0.02);
    ctx.fill();
    ctx.fillStyle = "#3f3a35";
    ctx.beginPath();
    ctx.ellipse(cw * 0.282, ch * 0.46, cw * 0.026, ch * 0.016, 0, 0, Math.PI * 2);
    ctx.fill();
    /* wheel-arch trim curving over each tucked wheel */
    ctx.strokeStyle = "rgba(110,58,32,.42)";
    ctx.lineWidth = Math.max(1.4, cw * 0.022);
    [-1, 1].forEach(function(s){
      ctx.beginPath();
      ctx.arc(s * cw * 0.40, ch * 0.40, cw * 0.082, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    });
    ctx.restore();
  }

  function draw(){
    var horizon = H * 0.30;
    /* sky */
    var sky = ctx.createLinearGradient(0, 0, 0, horizon * 1.25);
    sky.addColorStop(0, "#cfdfdf");
    sky.addColorStop(0.55, "#eee7d6");
    sky.addColorStop(0.85, "#f7e3c8");
    sky.addColorStop(1, "#f9e0c2");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizon + 2);
    /* low peach sun, its lower edge soon covered by the far ridge */
    ctx.fillStyle = "#f4c795";
    ctx.beginPath();
    ctx.arc(W * 0.70, horizon - H * 0.022, W * 0.064, 0, Math.PI * 2);
    ctx.fill();
    /* Clouds after the illustration: each one is built from
       several overlapping soft, flat shapes — a row of flattened
       ellipses of different widths laid over one another, widest
       and faintest underneath, so the cloud reads as a long,
       layered streak with a gently uneven top and a nearly level
       underside, never a single circle or one plain band. */
    [[0.28, 0.075, 1.04, 0.011], [0.66, 0.145, 1.20, 0.013],
     [0.20, 0.205, 0.84, 0.010]].forEach(function(c, i){
      var cx = ((c[0] + cloudT * (0.0035 + i * 0.0014)) % 1.7 - 0.35) * W;
      var cy = H * c[1], cw2 = W * c[2], ch2 = H * c[3];
      /* [x offset, y offset, width share, height share, alpha] —
         seven very flat, elongated shapes per cloud, stretched
         wide and overlapping so the cloud is a long thin streak
         like the illustration's, never a round puff. */
      var lobes = [
        [-0.42,  0.14, 0.40, 0.55, 0.28],
        [-0.30, -0.10, 0.50, 0.72, 0.42],
        [-0.15, -0.20, 0.56, 0.84, 0.52],
        [ 0.02, -0.24, 0.62, 0.90, 0.58],
        [ 0.19, -0.14, 0.54, 0.78, 0.48],
        [ 0.34,  0.02, 0.46, 0.64, 0.38],
        [ 0.44,  0.16, 0.34, 0.50, 0.26],
        [ 0.00,  0.20, 0.78, 0.52, 0.34]
      ];
      lobes.forEach(function(lobe, li){
        var lx = cx + lobe[0] * cw2;
        var ly = cy + lobe[1] * ch2 + (li % 2 ? ch2 * 0.05 : 0);
        ctx.fillStyle = "rgba(255,252,246," + lobe[4] + ")";
        ctx.beginPath();
        ctx.ellipse(lx, ly, cw2 * lobe[2] / 2, ch2 * lobe[3],
          0, 0, Math.PI * 2);
        ctx.fill();
      });
      /* a thin bright core where the shapes overlap most */
      ctx.fillStyle = "rgba(255,253,248,.5)";
      ctx.beginPath();
      ctx.ellipse(cx + cw2 * 0.02, cy - ch2 * 0.08,
        cw2 * 0.34, ch2 * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    /* far hill silhouettes, parallax with the camera */
    [["#b9c8b6", 0.014, 3.1], ["#a7bb9a", 0.026, 5.3]].forEach(function(layer, li){
      ctx.fillStyle = layer[0];
      ctx.beginPath();
      ctx.moveTo(0, horizon + 2);
      for (var x = 0; x <= W; x += W / 24){
        var yy = horizon - H * (0.018 + layer[1] *
          (0.6 + 0.4 * Math.sin(x / W * layer[2] + li * 2.2 - cam * 1.4)));
        ctx.lineTo(x, yy);
      }
      ctx.lineTo(W, horizon + 2);
      ctx.closePath();
      ctx.fill();
    });
    /* ground */
    var ground = ctx.createLinearGradient(0, horizon, 0, H);
    ground.addColorStop(0, "#a9ba8a");
    ground.addColorStop(0.55, "#8aa06c");
    ground.addColorStop(1, "#7d9a66");
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, W, H - horizon);
    /* Layered hill bands like the illustration's rolling slopes:
       three broad, gently undulating washes across the ground (the
       road is drawn over them), instead of scattered round patches.
       Their crests drift very slowly with distance and camera. */
    var seg, ahead, z, g, side;
    [["rgba(147,169,111,.55)", 0.385, 0.024, 2.6, 0.030, -0.05],
     ["rgba(85,112,92,.52)", 0.555, 0.036, 2.1, 0.050, 0.07],
     ["rgba(138,160,108,.58)", 0.775, 0.042, 1.7, 0.070, -0.06]
    ].forEach(function(band, bi){
      ctx.fillStyle = band[0];
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (var bx = 0; bx <= W; bx += W / 28){
        var by = H * (band[1] + band[5] * (bx / W - 0.5) + band[2] *
          Math.sin(bx / W * band[3] + bi * 2.4 - cam * 1.2 - dist * band[4]));
        ctx.lineTo(bx, by);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    });
    /* Moving grass, anchored in world distance exactly like the
       road and the trees: every contour wash and grass patch sits
       at a fixed point along the drive (gidx * 5), so as dist
       advances at the car's speed they flow from the horizon
       toward the viewer, spreading and quickening with the same
       perspective — and slowing with the car on the grass. This
       is what makes the hills visibly travel past, as in the
       earlier version, instead of sitting still under the road.
       Shapes stay flat and elongated, in the illustration's
       language: soft horizontal washes, never green circles. */
    for (var grassSeg = 18; grassSeg >= 0; grassSeg--){
      var gidx = Math.floor(dist / 5) + grassSeg;
      var gahead = gidx * 5 - dist;
      if (gahead < -2 || gahead > 88) continue;
      var gz = 1 - Math.sqrt(Math.max(0, gahead) / 90);
      if (gz < 0.04) continue;
      var gg2 = geom(gz);
      /* a soft contour wash sweeping across the whole slope */
      var bandH = H * (0.006 + 0.052 * Math.pow(gz, 2.2));
      ctx.fillStyle = gidx % 2
        ? "rgba(255,250,220,.10)" : "rgba(66,94,60,.13)";
      ctx.beginPath();
      var bx2, by2;
      for (bx2 = 0; bx2 <= W; bx2 += W / 24){
        by2 = gg2.y + Math.sin(bx2 / W * 3.1 + gidx * 1.7) * H * 0.007 * gz;
        if (bx2 === 0) ctx.moveTo(bx2, by2); else ctx.lineTo(bx2, by2);
      }
      for (bx2 = W; bx2 >= 0; bx2 -= W / 24){
        by2 = gg2.y + bandH +
          Math.sin(bx2 / W * 3.1 + gidx * 1.7) * H * 0.007 * gz;
        ctx.lineTo(bx2, by2);
      }
      ctx.closePath();
      ctx.fill();
      /* elongated grass patches either side of the road, each
         two overlapping flat shapes with a few blade strokes
         once close enough to read */
      [-1, 1].forEach(function(s){
        if (hash(gidx * 37 + s * 11) < 0.16) return;
        var px = (gg2.center + s * (gg2.half + 0.04 +
          hash(gidx * 41 + s * 7) * (0.10 + 0.30 * gz))) * W;
        var pw = W * (0.07 + 0.20 * Math.pow(gz, 1.6)) *
          (0.75 + hash(gidx * 43 + s * 3) * 0.7);
        var ph = pw * 0.14;
        var py = gg2.y + bandH * 0.45;
        ctx.fillStyle = (gidx + (s > 0 ? 1 : 0)) % 2
          ? "rgba(196,214,156," + (0.16 + 0.12 * gz).toFixed(3) + ")"
          : "rgba(74,104,66," + (0.15 + 0.13 * gz).toFixed(3) + ")";
        ctx.beginPath();
        ctx.ellipse(px, py, pw / 2, ph / 2, s * 0.04, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(px + pw * 0.18, py - ph * 0.38,
          pw * 0.30, ph * 0.38, s * 0.04, 0, Math.PI * 2);
        ctx.fill();
        if (gz > 0.38){
          ctx.strokeStyle = "rgba(70,98,60," +
            (0.22 + 0.25 * gz).toFixed(3) + ")";
          ctx.lineWidth = Math.max(1, W * 0.0045 * gz);
          ctx.lineCap = "round";
          for (var bl = -1; bl <= 1; bl++){
            var blx = px + bl * pw * 0.16;
            var blh = H * 0.020 * gz * (1 - Math.abs(bl) * 0.25);
            ctx.beginPath();
            ctx.moveTo(blx, py);
            ctx.quadraticCurveTo(blx + bl * pw * 0.03, py - blh * 0.6,
              blx + bl * pw * 0.07, py - blh);
            ctx.stroke();
          }
        }
      });
    }
    /* road: the beige ribbon from the illustration, back to the
       earlier warmer look — a soft shaded edge where it meets the
       grass, the warm cream surface, and a pale sheen down its
       middle where the light catches it. No centre markings. */
    [[1.10, "#d9c49c"], [1.045, "#e6d3ae"], [1, "#f0dfbe"],
     [0.62, "#f6ead0"]].forEach(function(pass){
      ctx.fillStyle = pass[1];
      ctx.beginPath();
      var zz, gg;
      for (zz = 0; zz <= 1.001; zz += 0.02){
        gg = geom(zz);
        var lx = (gg.center - gg.half * pass[0]) * W;
        if (zz === 0) ctx.moveTo(lx, gg.y); else ctx.lineTo(lx, gg.y);
      }
      for (zz = 1; zz >= -0.001; zz -= 0.02){
        gg = geom(Math.max(0, zz));
        ctx.lineTo((gg.center + gg.half * pass[0]) * W, gg.y);
      }
      ctx.closePath();
      ctx.fill();
    });
    /* Roadside trees, far to near — back to the fuller earlier
       planting the illustration shows: lone trees and little
       pairs scattered over the open hills, tall enough to read
       as trees even at a distance, with the odd empty stretch
       so the hills still breathe. */
    for (seg = 12; seg >= 0; seg--){
      var tidx = Math.floor(dist / 9) + seg;
      if (hash(tidx * 23 + 7) < 0.16) continue;
      ahead = tidx * 9 - dist + hash(tidx * 11) * 3;
      if (ahead < 0 || ahead > 88) continue;
      z = 1 - Math.sqrt(ahead / 90);
      if (z < 0.05) continue;
      g = geom(z);
      side = hash(tidx * 5 + 3) < 0.5 ? -1 : 1;
      var tx = (g.center + side * (g.half + 0.07 + hash(tidx * 13) * 0.20)) * W;
      var th = H * (0.045 + 0.20 * Math.pow(z, 1.45));
      drawTree(tx, g.y + th * 0.06, th, tidx);
      /* the illustration's companion tree, a little smaller and
         tucked beside the first */
      if (hash(tidx * 29) < 0.42){
        drawTree(tx + side * th * 0.34, g.y + th * 0.055,
          th * (0.62 + hash(tidx * 31) * 0.18), tidx + 4);
      }
      if (hash(tidx * 17) < 0.30){
        var tx2 = (g.center - side * (g.half + 0.08 + hash(tidx * 19) * 0.24)) * W;
        drawTree(tx2, g.y + th * 0.05, th * 0.78, tidx + 2);
      }
    }
    /* dust kicked up off road */
    dust.forEach(function(p){
      ctx.fillStyle = "rgba(217,200,166," + (0.5 * p.life) + ")";
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    drawCar();
    if (offRoad && state === "playing"){
      ctx.strokeStyle = "rgba(185,111,69,.55)";
      ctx.lineWidth = 5;
      ctx.strokeRect(2.5, 2.5, W - 5, H - 5);
    }
  }

  function steadinessNow(){
    return clamp(Math.round(100 - jerkEma * 10), 35, 100);
  }
  function renderHud(){
    timeEl.textContent = Math.max(0, Math.ceil(timeLeft));
    timeFill.style.transform = "scaleX(" + clamp(timeLeft / DURATION, 0, 1) + ")";
    scoreEl.textContent = Math.round(score);
    onRoadEl.textContent = driveTime > 0.5
      ? Math.round(100 * onRoadTime / driveTime) : 100;
    steadinessEl.textContent = driveTime > 1 ? steadinessNow() : "—";
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "ended" ? "Play again" : "Start";
  }
  function note(text){
    noteEl.textContent = text;
    noteEl.hidden = !text;
  }
  function showQr(){
    qrCard.hidden = false;
    qrCard.classList.remove("show");
    void qrCard.offsetWidth;
    qrCard.classList.add("show");
  }
  function hideQr(){
    qrCard.hidden = true;
    qrCard.classList.remove("show");
  }

  function step(dt){
    cloudT += dt * (reduced ? 0.25 : 1);
    if (state !== "playing"){
      /* idle preview: the car rolls gently along the road behind
         the start panel, grass flowing past at the same pace */
      if (state === "idle" && !reduced){
        dist += dt * 4.5;
        carX += (clamp(geom(CAR_Z).center, 0.15, 0.85) - carX) *
          Math.min(1, dt * 2.5);
        cam += ((carX - 0.5) * 0.55 - cam) * Math.min(1, dt * 3);
      }
      draw();
      return;
    }
    timeLeft -= dt;
    driveTime += dt;
    /* steering */
    var dir = keyDir + btnDir;
    if (dragTarget !== null){
      var desired = clamp((dragTarget - carX) * 5.5, -0.85, 0.85);
      carVel += (desired - carVel) * Math.min(1, dt * 7);
    } else if (dir !== 0){
      carVel += dir * 2.4 * dt;
      carVel = clamp(carVel, -0.72, 0.72);
    } else {
      carVel *= Math.exp(-3.6 * dt);
    }
    var jerk = Math.abs(carVel - prevVel) / Math.max(dt, 0.001);
    jerkEma += (jerk - jerkEma) * Math.min(1, dt * 2.4);
    prevVel = carVel;
    carX = clamp(carX + carVel * dt, 0.07, 0.93);
    if (carX === 0.07 || carX === 0.93) carVel = 0;
    cam += ((carX - 0.5) * 0.55 - cam) * Math.min(1, dt * 3);
    /* where is the road under the car? */
    var g = geom(CAR_Z);
    var off = Math.abs(carX - g.center);
    var wasOff = offRoad;
    offRoad = off > g.half * 0.92;
    if (offRoad && !wasOff){
      note("Off road — the grass slows you down");
      live.textContent = "Off road. Steer back to the middle of the road.";
      beep(196, 0.16, "triangle", 0.032);
    } else if (!offRoad && wasOff){
      note("");
    }
    /* speed: full on the road, bogged down on the grass */
    var targetSpeed = offRoad ? 6.5 : 15;
    speed += (targetSpeed - speed) * Math.min(1, dt * (offRoad ? 2.6 : 1.7));
    dist += speed * dt;
    /* scoring: closeness to the baseline, smoothed by steadiness */
    var steadiness = steadinessNow();
    steadinessSum += steadiness * dt;
    steadinessTime += dt;
    if (offRoad){
      score = Math.max(0, score - 14 * dt);
      if (!reduced && Math.random() < 0.75){
        dust.push({
          x: carX + (Math.random() - 0.5) * 0.09,
          y: 0.885 + Math.random() * 0.02,
          r: 3 + Math.random() * 6, life: 1
        });
      }
    } else {
      onRoadTime += dt;
      var closeness = clamp(1 - off / g.half, 0, 1);
      score += dt * (18 + 38 * closeness * closeness) *
        (0.75 + 0.35 * steadiness / 100) * (speed / 15);
    }
    dust = dust.filter(function(p){
      p.life -= dt * 1.7;
      p.y += dt * 0.05;
      p.r += dt * 9;
      return p.life > 0;
    });
    renderHud();
    draw();
    if (timeLeft <= 0) finish();
  }

  function loop(ts){
    raf = requestAnimationFrame(loop);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    step(dt);
  }
  function startLoop(){
    if (raf === null){
      lastTs = 0;
      raf = requestAnimationFrame(loop);
    }
  }
  function stopLoop(){
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
  }

  function resetRun(){
    dist = 0; speed = 8; timeLeft = DURATION; score = 0;
    carX = 0.5; carVel = 0; prevVel = 0; cam = 0;
    jerkEma = 0; steadinessSum = 0; steadinessTime = 0;
    onRoadTime = 0; driveTime = 0; offRoad = false;
    keyDir = 0; btnDir = 0; dragTarget = null; dust = [];
    /* start centred on the road, wherever the first bend is */
    carX = clamp(geom(CAR_Z).center, 0.15, 0.85);
    cam = (carX - 0.5) * 0.55;
    carX = clamp(geom(CAR_Z).center, 0.15, 0.85);
  }
  function startRun(){
    resetRun();
    state = "playing";
    overlay.hidden = true;
    hideQr();
    note("Peaks pass, valleys pass — steer back to the middle");
    setTimeout(function(){ if (state === "playing" && !offRoad) note(""); }, 3200);
    live.textContent = "Driving. Steer back to the middle of the road.";
    beep(587, 0.12, "sine", 0.03);
    renderHud(); setPrimary();
    startLoop();
  }
  function finish(){
    state = "ended";
    timeLeft = 0;
    offRoad = false;
    var finalScore = Math.round(score);
    var result = window.Arcade
      ? window.Arcade.completeLevel5(finalScore)
      : {record:false, newly:false};
    var onPct = driveTime > 0 ? Math.round(100 * onRoadTime / driveTime) : 100;
    var steadinessAvg = steadinessTime > 0 ? Math.round(steadinessSum / steadinessTime) : 100;
    overlayTitle.textContent =
      finalScore >= 1250 ? "You found the way back." :
      finalScore >= 950 ? "Peaks, valleys — still centred." :
      finalScore >= 600 ? "The road kept bringing you back." :
                          "The grass remembers you.";
    endScoreVal.textContent = finalScore;
    endScore.hidden = false;
    overlayText.textContent =
      "Thirty seconds: " + onPct + "% on the road, steadiness " + steadinessAvg + "%." +
      (best() > 0 ? " Best score: " + best() + "." : "");
    lesson.hidden = false;
    newBest.hidden = !result.record;
    overlayBtn.textContent = "Play again";
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = false;
    overlay.hidden = false;
    showQr();
    note("");
    live.textContent = "Finished. Score " + finalScore + ". " +
      onPct + "% on the road, steadiness " + steadinessAvg + "%.";
    beep(784, 0.16, "sine", 0.035);
    beep(1047, 0.22, "sine", 0.035, 0.12);
    renderHud(); setPrimary();
    draw();
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    overlayTitle.textContent = "Paused by the roadside.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    hideQr();
    overlayText.textContent = Math.ceil(timeLeft) + " seconds left · score " +
      Math.round(score) + ". The hills will wait.";
    overlayBtn.textContent = "Resume";
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlay.hidden = false;
    setPrimary();
  }
  function resumeGame(){
    if (state !== "paused") return;
    state = "playing";
    overlay.hidden = true;
    lastTs = 0;
    setPrimary();
    startLoop();
  }
  function resetIdle(){
    state = "idle";
    resetRun();
    overlayTitle.textContent = "Peaks and valleys. Neither one lasts.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Thirty seconds driving a winding mountain road. Drag, hold ◀ ▶, or use the arrow keys to steer. The road bends away, then back — the closer you stay to its middle, your baseline, and the smoother your steering, the more you score. Leave the road and the grass slows you down and costs points.";
    overlayBtn.textContent = "Start · 30 seconds";
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlay.hidden = false;
    hideQr();
    note("");
    renderHud(); setPrimary();
    resize();
    draw();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 5) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    else startRun();
  }
  function stop(){
    if (state === "playing" || state === "paused") state = "idle";
    keyDir = 0; btnDir = 0; dragTarget = null;
    hideQr();
    note("");
    stopLoop();
    setPrimary();
  }

  overlayBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  primaryBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(9);
  });
  function holdButton(btn, dir){
    function on(e){
      if (window.Arcade && window.Arcade.active !== 5) return;
      e.preventDefault();
      btnDir = dir;
      if (state === "idle" || state === "ended") startRun();
    }
    function off(){ if (btnDir === dir) btnDir = 0; }
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
    btn.addEventListener("pointercancel", off);
    btn.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  }
  holdButton(leftBtn, -1);
  holdButton(rightBtn, 1);

  function stageX(e){
    var r = stage.getBoundingClientRect();
    return clamp((e.clientX - r.left) / r.width, 0.05, 0.95);
  }
  stage.addEventListener("pointerdown", function(e){
    if (window.Arcade && window.Arcade.active !== 5) return;
    if (e.target.closest && e.target.closest(".overlay")) return;
    if (state !== "playing") return;
    dragTarget = stageX(e);
    if (stage.setPointerCapture) {
      try { stage.setPointerCapture(e.pointerId); } catch(err){}
    }
  });
  stage.addEventListener("pointermove", function(e){
    if (dragTarget !== null) dragTarget = stageX(e);
  });
  function endDrag(){ dragTarget = null; }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 5) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A"){
      e.preventDefault();
      keyDir = -1;
      if (state === "idle" || state === "ended") startRun();
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D"){
      e.preventDefault();
      keyDir = 1;
      if (state === "idle" || state === "ended") startRun();
    } else if (e.key === " " || e.key === "Enter"){
      if (e.target && e.target.closest && e.target.closest("a")) return;
      e.preventDefault();
      if (!e.repeat) primaryAction();
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R"){
      startRun();
    }
  });
  document.addEventListener("keyup", function(e){
    if ((e.key === "ArrowLeft" || e.key === "a" || e.key === "A") && keyDir < 0) keyDir = 0;
    if ((e.key === "ArrowRight" || e.key === "d" || e.key === "D") && keyDir > 0) keyDir = 0;
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 5) pauseGame();
  });
  window.addEventListener("resize", function(){
    if (window.Arcade && window.Arcade.active === 5){ resize(); draw(); }
  });

  window.Level5 = {
    open: function(){ resetIdle(); startLoop(); },
    stop: stop
  };
  renderHud(); setPrimary();
})();
/* Level 30 — Drifting from Balance (Chapter 30, rebalancing).
   A hanging mobile by a tall window, after the Chapter 30 flat
   illustration: terracotta circle, sage leaf, mustard moon and a
   small bead on fine rods, potted plant below. Each round starts
   tilted; tapping a shape adds weight to it and the heavier side
   sinks, shapes further from the middle pulling harder. Bring
   the needle into the green zone and hold it level to finish the
   round. Eight rounds drift further each time, the level zone
   narrows, and from round five a soft breeze nudges the mobile.
   Finishing all eight unlocks Level 31; best shows on the finish
   screen and in the HUD. */
(function(){
  "use strict";
  var ROUNDS = 8;
  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* torque per tap, by distance from the middle: circle and bead
     at the ends pull hardest, the leaf near the centre gentlest */
  var PULL = [-1, -0.375, 0.55, 1];
  var CENTRE = [[88,238],[158,292],[262,246],[318,308]];
  var NAMES = ["circle", "leaf", "moon", "bead"];
  var DRIFT = [1.2, 1.8, 2.4, 3.0, 3.4, 4.0, 4.6, 5.2];
  var TOL = [0.55, 0.50, 0.45, 0.40, 0.36, 0.32, 0.28, 0.25];
  var MAXADD = 9;

  var stage = document.getElementById("stage30");
  var mobile = document.getElementById("mobile30");
  var shapeEls = Array.prototype.slice.call(
    document.querySelectorAll("#svg30 .shape30"));
  var overlay = document.getElementById("overlay30");
  var overlayTitle = document.getElementById("overlayTitle30");
  var overlayText = document.getElementById("overlayText30");
  var overlayBtn = document.getElementById("overlayBtn30");
  var primaryBtn = document.getElementById("primary30");
  var removeBtn = document.getElementById("remove30");
  var undoBtn = document.getElementById("undo30");
  var roundEl = document.getElementById("round30");
  var scoreEl = document.getElementById("score30");
  var tapsEl = document.getElementById("taps30");
  var bestEl = document.getElementById("best30");
  var endScore = document.getElementById("endScore30");
  var endScoreVal = document.getElementById("endScoreVal30");
  var lesson = document.getElementById("lesson30");
  var newBest = document.getElementById("newBest30");
  var qrCard = document.getElementById("qrCard30");
  var noteEl = document.getElementById("roundNote30");
  var unlockBanner = document.getElementById("unlockBanner30");
  var nextBtn = document.getElementById("nextBtn30");
  var live = document.getElementById("live30");
  var needle = document.getElementById("balanceNeedle30");
  var zone = document.getElementById("balanceZone30");

  var state = "idle"; /* idle | playing | between | paused | ended */
  var raf = null, lastTs = 0, tGlobal = 0;
  var round = 1, score = 0, taps = 0, roundTaps = 0, roundTime = 0;
  var added = [0,0,0,0], history = [], removeMode = false;
  var driftTorque = 0, angle = 0, angVel = 0, holdTime = 0;
  var audioCtx = null;

  function beep(freq, dur, type, gain, delay){
    try{
      if (!audioCtx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.03, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + dur);
    }catch(e){}
  }
  function best(){
    return window.Arcade ? (window.Arcade.store.best30 || 0) : 0;
  }
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function breeze(){
    if (round < 5 || reduced) return 0;
    var amp = 0.10 + (round - 5) * 0.045;
    return amp * Math.sin(tGlobal * (0.55 + round * 0.06) + round);
  }
  function torque(){
    var t = driftTorque + breeze();
    for (var i = 0; i < 4; i++) t += added[i] * PULL[i];
    return t;
  }
  function tol(){ return TOL[round - 1]; }

  function renderHud(){
    roundEl.textContent = Math.min(round, ROUNDS);
    scoreEl.textContent = score;
    tapsEl.textContent = taps;
    bestEl.textContent = best() > 0 ? best() : "—";
    var half = tol() / 6 * 50;
    zone.style.left = (50 - half) + "%";
    zone.style.width = (half * 2) + "%";
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" || state === "between" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "ended" ? "Play again" : "Start";
  }
  function note(text){
    noteEl.textContent = text;
    noteEl.hidden = !text;
  }
  function showQr(){
    qrCard.hidden = false;
    qrCard.classList.remove("show");
    void qrCard.offsetWidth;
    qrCard.classList.add("show");
  }
  function hideQr(){
    qrCard.hidden = true;
    qrCard.classList.remove("show");
  }
  function pop(text, good){
    var el = document.createElement("div");
    el.className = "pop " + (good ? "good" : "bad");
    el.textContent = text;
    el.style.left = "50%";
    el.style.top = "38%";
    stage.appendChild(el);
    setTimeout(function(){ el.remove(); }, 900);
  }
  /* Added weight shows as a slightly larger shape and a row of
     small dots beneath it, so the player can read the mobile. */
  function renderShapes(){
    shapeEls.forEach(function(el, i){
      var inner = el.querySelector(".shapeInner30");
      var scale = 1 + added[i] * 0.022;
      inner.setAttribute("transform",
        "translate(" + CENTRE[i][0] + " " + CENTRE[i][1] + ") scale(" +
        scale + ") translate(" + (-CENTRE[i][0]) + " " + (-CENTRE[i][1]) + ")");
      var pips = el.querySelector(".pips30");
      var html = "";
      var r = i === 3 ? 34 : 52;
      for (var k = 0; k < added[i]; k++){
        var px = CENTRE[i][0] + (k - (added[i] - 1) / 2) * 13;
        html += '<circle cx="' + px + '" cy="' + (CENTRE[i][1] + r) +
          '" r="4" fill="#8a6a4e" opacity=".85"/>';
      }
      pips.innerHTML = html;
    });
  }
  function draw(){
    mobile.setAttribute("transform",
      "rotate(" + angle.toFixed(3) + " 200 10)");
    var t = clamp(torque() / 6, -1, 1);
    needle.style.left = (50 + t * 48) + "%";
    needle.style.background =
      Math.abs(torque()) <= tol() ? "#5f8f6e" : "#b96f45";
  }

  function step(dt){
    tGlobal += dt;
    /* pendulum physics: torque tilts the mobile, the heavier
       side sinking; a gentle spring and damping settle it */
    var target = clamp(torque() * 3.4, -15, 15);
    if (state === "idle" && !reduced)
      target += Math.sin(tGlobal * 0.7) * 1.6;
    var accel = (target - angle) * 14 - angVel * 3.4;
    angVel += accel * dt;
    angle += angVel * dt;
    if (state === "playing"){
      roundTime += dt;
      if (Math.abs(torque()) <= tol()){
        holdTime += dt;
        if (holdTime > 0.25 && holdTime - dt <= 0.25)
          note("Level… hold it there");
        if (holdTime >= 1.1) completeRound();
      } else {
        if (holdTime > 0.25) note("");
        holdTime = 0;
      }
    }
    draw();
  }
  function loop(ts){
    raf = requestAnimationFrame(loop);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state !== "paused") step(dt);
  }
  function startLoop(){
    if (raf === null){
      lastTs = 0;
      raf = requestAnimationFrame(loop);
    }
  }
  function stopLoop(){
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
  }

  function setupRound(){
    added = [0,0,0,0];
    history = [];
    roundTaps = 0;
    roundTime = 0;
    holdTime = 0;
    var sign = Math.random() < 0.5 ? -1 : 1;
    driftTorque = sign * DRIFT[round - 1] *
      (0.92 + Math.random() * 0.16);
    renderShapes();
    renderHud();
    draw();
  }
  function startRun(){
    round = 1; score = 0; taps = 0;
    removeMode = false;
    removeBtn.classList.remove("on");
    removeBtn.setAttribute("aria-pressed", "false");
    setupRound();
    state = "playing";
    overlay.hidden = true;
    hideQr();
    note(driftTorque > 0
      ? "The right side is heavy — add weight to the left"
      : "The left side is heavy — add weight to the right");
    setTimeout(function(){ if (state === "playing") note(""); }, 3400);
    live.textContent = "Round 1. Tap a shape to add weight and bring the mobile level.";
    beep(587, 0.12, "sine", 0.03);
    renderHud(); setPrimary();
    startLoop();
  }
  function completeRound(){
    var gained = 120 +
      Math.max(0, 66 - roundTaps * 6) +
      Math.max(0, Math.round(42 - roundTime * 2));
    score += gained;
    pop("+" + gained, true);
    beep(784, 0.15, "sine", 0.035);
    beep(1047, 0.2, "sine", 0.03, 0.11);
    renderHud();
    if (round >= ROUNDS){ finish(); return; }
    state = "between";
    note("Level again. Round " + (round + 1) +
      (round + 1 === 5 ? " — a soft breeze joins in" : ""));
    live.textContent = "Balanced. Round " + (round + 1) + " of " + ROUNDS + ".";
    setTimeout(function(){
      if (state !== "between") return;
      round++;
      setupRound();
      state = "playing";
      note(driftTorque > 0
        ? "Right side heavy this time"
        : "Left side heavy this time");
      setTimeout(function(){ if (state === "playing") note(""); }, 2600);
      renderHud(); setPrimary();
    }, 1300);
  }
  function finish(){
    state = "ended";
    var result = window.Arcade
      ? window.Arcade.completeLevel30(score)
      : {record:false, newly:false};
    overlayTitle.textContent =
      score >= 1500 ? "A gentle hand, a level mobile." :
      score >= 1200 ? "Balance, found eight times." :
      score >= 900 ? "It sways, but it settles." :
                     "Still drifting — but closer.";
    endScoreVal.textContent = score;
    endScore.hidden = false;
    overlayText.textContent =
      "Eight rounds balanced in " + taps + " taps." +
      (best() > 0 ? " Best score: " + best() + "." : "");
    lesson.hidden = false;
    newBest.hidden = !result.record;
    overlayBtn.textContent = "Play again";
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = false;
    overlay.hidden = false;
    showQr();
    note("");
    live.textContent = "Finished. Score " + score + " in " + taps + " taps.";
    beep(784, 0.16, "sine", 0.035);
    beep(1047, 0.22, "sine", 0.035, 0.12);
    renderHud(); setPrimary();
  }
  function pauseGame(){
    if (state !== "playing" && state !== "between") return;
    state = "paused";
    overlayTitle.textContent = "Paused by the window.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    hideQr();
    overlayText.textContent = "Round " + round + " of " + ROUNDS +
      " · score " + score + ". The mobile will wait.";
    overlayBtn.textContent = "Resume";
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlay.hidden = false;
    setPrimary();
  }
  function resumeGame(){
    if (state !== "paused") return;
    state = "playing";
    overlay.hidden = true;
    lastTs = 0;
    setPrimary();
    startLoop();
  }
  function resetIdle(){
    state = "idle";
    round = 1; score = 0; taps = 0;
    setupRound();
    angle = clamp(driftTorque * 3.4, -15, 15);
    overlayTitle.textContent = "Bring it level.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Eight rounds by the window. The mobile starts tilted — tap a shape to add weight to it, and the heavier side sinks. Shapes far from the middle pull harder than the leaf near the centre. Get the needle into the green and hold it level. Later rounds drift further, and a soft breeze joins in.";
    overlayBtn.textContent = "Start · Round 1";
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlay.hidden = false;
    hideQr();
    note("");
    renderHud(); setPrimary();
    draw();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 30) return;
    if (state === "playing" || state === "between") pauseGame();
    else if (state === "paused") resumeGame();
    else startRun();
  }
  function stop(){
    if (state === "playing" || state === "paused" || state === "between")
      state = "idle";
    hideQr();
    note("");
    stopLoop();
    setPrimary();
  }

  function tapShape(i, remove){
    if (window.Arcade && window.Arcade.active !== 30) return;
    if (state === "idle" || state === "ended"){ startRun(); return; }
    if (state !== "playing") return;
    if (remove){
      if (added[i] <= 0){
        note("The " + NAMES[i] + " has no added weight to remove");
        return;
      }
      added[i]--;
      history.push({i:i, d:-1});
    } else {
      if (added[i] >= MAXADD){
        note("The " + NAMES[i] + " can carry no more");
        return;
      }
      added[i]++;
      history.push({i:i, d:1});
    }
    taps++; roundTaps++;
    holdTime = 0;
    beep(remove ? 392 : 523 + i * 65, 0.1, "sine", 0.028);
    renderShapes();
    renderHud();
    draw();
  }
  shapeEls.forEach(function(el, i){
    el.addEventListener("pointerdown", function(e){
      e.preventDefault();
      tapShape(i, removeMode || e.shiftKey);
    });
    el.addEventListener("keydown", function(e){
      if (e.key === "Enter" || e.key === " "){
        e.preventDefault();
        tapShape(i, removeMode || e.shiftKey);
      }
    });
  });
  removeBtn.addEventListener("click", function(){
    removeMode = !removeMode;
    removeBtn.classList.toggle("on", removeMode);
    removeBtn.setAttribute("aria-pressed", String(removeMode));
    note(removeMode
      ? "Remove mode: tap a shape to take weight off"
      : "Add mode: tap a shape to add weight");
    this.blur();
  });
  undoBtn.addEventListener("click", function(){
    if (state === "playing" && history.length){
      var last = history.pop();
      added[last.i] -= last.d;
      taps = Math.max(0, taps - 1);
      roundTaps = Math.max(0, roundTaps - 1);
      holdTime = 0;
      renderShapes(); renderHud(); draw();
      beep(330, 0.09, "sine", 0.025);
    }
    this.blur();
  });
  overlayBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  primaryBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(31);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 30) return;
    if (e.key >= "1" && e.key <= "4"){
      tapShape(parseInt(e.key, 10) - 1, removeMode || e.shiftKey);
    } else if (e.key === "u" || e.key === "U"){
      undoBtn.click();
    } else if (e.key === " " || e.key === "Enter"){
      if (e.target && e.target.closest &&
          (e.target.closest("a") || e.target.closest(".shape30"))) return;
      e.preventDefault();
      if (!e.repeat) primaryAction();
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing" || state === "between") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R"){
      startRun();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 30)
      pauseGame();
  });

  window.Level30 = {
    open: function(){ resetIdle(); startLoop(); },
    stop: stop
  };
  renderHud(); setPrimary();
})();
/* Level 1 — Why a Year Feels Shorter: memory pairs on the desk.
   Six small things, twelve cards. A match turns the calendar page
   and shifts the season's light; a miss lets the days blur past. */
(function(){
  "use strict";
  var THINGS = [
    {id:"coffee", label:"Coffee", svg:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<path d="M25 6q-3 5 0 9M36 5q-3 5 0 9" fill="none" stroke="#8fae94" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M12 24h34l-3.2 20a6 6 0 0 1-6 5H21a6 6 0 0 1-6-5Z" fill="#fffaf0" stroke="#8a6a4e" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<ellipse cx="29" cy="24" rx="17" ry="3.6" fill="#a9714b"/>' +
      '<ellipse cx="29" cy="23.4" rx="12.5" ry="2.3" fill="#c08552"/>' +
      '<path d="M46 28q9 .5 8 7.5Q53 43 44.5 42" fill="none" stroke="#8a6a4e" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M10 55q19 5 38 0-2 4.5-8 5.5H18q-6-1-8-5.5Z" fill="#e3cdaa"/>' +
      '</svg>'},
    {id:"plant", label:"Plant", svg:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<path d="M32 34V20" stroke="#5f7f5e" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M32 22Q20 22 15 9q13-1 17 13Z" fill="#7fa383"/>' +
      '<path d="M32 19q1-13 13-17 1 13-13 17Z" fill="#93b495"/>' +
      '<path d="M32 27q-11 1-17-7 11-3 17 7Z" fill="#a9c2a4"/>' +
      '<path d="M32 25q11 1 16-8-11-2-16 8Z" fill="#6d926e"/>' +
      '<path d="M17 36h30l-3.4 19a5 5 0 0 1-5 4H25.4a5 5 0 0 1-5-4Z" fill="#c47a52"/>' +
      '<rect x="14.5" y="32.5" width="35" height="6" rx="2.4" fill="#b96f45"/>' +
      '<path d="M20 44h24" stroke="#a55f38" stroke-width="2" stroke-linecap="round" opacity=".65"/>' +
      '</svg>'},
    {id:"notebook", label:"Notebook", svg:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<path d="M32 16Q22 10 8 12v36q14-2 24 4Z" fill="#b96f45"/>' +
      '<path d="M32 16q10-6 24-4v36q-14-2-24 4Z" fill="#a55f38"/>' +
      '<path d="M32 14Q23 8.5 10 10.5v34Q23 43 32 49Z" fill="#fffaf0"/>' +
      '<path d="M32 14q9-5.5 22-3.5v34q-13-1.5-22 4.5Z" fill="#f7efdc"/>' +
      '<path d="M32 14v35" stroke="#c9b48c" stroke-width="2"/>' +
      '<g stroke="#b3a284" stroke-width="2" stroke-linecap="round">' +
      '<path d="M15 19q6-1 12 1.6M15 27q6-1 12 1.6M15 35q6-1 12 1.6"/>' +
      '<path d="M37 20.6q6-2.6 12-1.6M37 28.6q6-2.6 12-1.6M37 36.6q6-2.6 12-1.6"/></g>' +
      '<path d="M44 52l9-9 3.4 3.4-9 9-4.6 1.2Z" fill="#7d97ad"/>' +
      '</svg>'},
    {id:"umbrella", label:"Umbrella", svg:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<path d="M32 4v5" stroke="#8a5632" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="32" cy="4" r="2.3" fill="#b96f45"/>' +
      '<path d="M5 34Q8.5 11 32 9q23.5 2 27 25-6.8-5.6-13.5 0-6.8-5.6-13.5 0-6.8-5.6-13.5 0Q11.8 28.4 5 34Z" fill="#2c4257"/>' +
      '<path d="M32 9Q19.5 13.5 18.5 34q6.8-5.6 13.5 0Q29 18 32 9Z" fill="#3d5a74"/>' +
      '<path d="M32 9q12.5 4.5 13.5 25-6.8-5.6-13.5 0 3-16 0-25Z" fill="#3d5a74"/>' +
      '<path d="M5 34q6.8-5.6 13.5 0 6.8-5.6 13.5 0 6.8-5.6 13.5 0 6.8-5.6 13.5 0" fill="none" stroke="#c0734a" stroke-width="2.2"/>' +
      '<path d="M32 33v17a7 7 0 0 0 14 0" fill="none" stroke="#8a5632" stroke-width="3.4" stroke-linecap="round"/>' +
      '</svg>'},
    {id:"leaf", label:"Leaf", svg:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<path d="M18 50Q14 26 34 12q14-9 22-8-1 22-13 33Q30 50 18 50Z" fill="#7fa383"/>' +
      '<path d="M18 50Q28 34 50 10" fill="none" stroke="#5f7f5e" stroke-width="2.4" stroke-linecap="round"/>' +
      '<g stroke="#93b495" stroke-width="2" stroke-linecap="round">' +
      '<path d="M27 38q7 .5 12-3M33 29q7 0 12-4M40 20q6 0 10-3"/></g>' +
      '<path d="M18 50q-4 5-8 8" fill="none" stroke="#8a6a4e" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M14 34Q10 22 20 15q3 12-6 19Z" fill="#d9a05f" opacity=".85"/>' +
      '</svg>'},
    {id:"moon", label:"Moon", svg:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<path d="M44 6a26 26 0 1 0 14 38A21 21 0 0 1 44 6Z" fill="#e3b45c"/>' +
      '<path d="M44 6a26 26 0 1 0 14 38A21 21 0 0 1 44 6Z" fill="none" stroke="#b9832f" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="24" cy="24" r="3.4" fill="#d9a05f" opacity=".7"/>' +
      '<circle cx="19" cy="38" r="2.4" fill="#d9a05f" opacity=".6"/>' +
      '<path d="M50 12l1.7 4.4L56 18l-4.3 1.7L50 24l-1.7-4.3L44 18l4.3-1.6Z" fill="#2c4257"/>' +
      '<circle cx="57" cy="32" r="1.8" fill="#7d97ad"/>' +
      '<circle cx="46" cy="54" r="1.6" fill="#7d97ad"/>' +
      '</svg>'}
  ];
  var MONTHS = [
    {m:"January", s:"Winter"},
    {m:"March", s:"Spring"},
    {m:"May", s:"Late spring"},
    {m:"July", s:"Summer"},
    {m:"September", s:"Early autumn"},
    {m:"November", s:"Autumn"},
    {m:"December", s:"Winter again"}
  ];
  var MATCH_NOTES = [
    "A small thing noticed — March already.",
    "Another memory kept. The year stretches.",
    "Summer, and the days feel distinct.",
    "September leaves, still remembered.",
    "November — almost a whole year, held.",
    "December. A year full of small things."
  ];

  var stage = document.getElementById("stage1");
  var grid = document.getElementById("memGrid1");
  var note = document.getElementById("note1");
  var cal = document.getElementById("cal1");
  var calMonth = document.getElementById("calMonth1");
  var calSeason = document.getElementById("calSeason1");
  var pairsEl = document.getElementById("pairs1");
  var movesEl = document.getElementById("moves1");
  var timeEl = document.getElementById("time1");
  var bestEl = document.getElementById("best1");
  var overlay = document.getElementById("overlay1");
  var overlayTitle = document.getElementById("overlayTitle1");
  var overlayText = document.getElementById("overlayText1");
  var overlayBtn = document.getElementById("overlayBtn1");
  var endScore = document.getElementById("endScore1");
  var endMoves = document.getElementById("endMoves1");
  var endTime = document.getElementById("endTime1");
  var lesson = document.getElementById("lesson1");
  var newBest = document.getElementById("newBest1");
  var qrCard = document.getElementById("qrCard1");
  var unlockBanner = document.getElementById("unlockBanner1");
  var nextBtn = document.getElementById("nextBtn1");
  var primaryBtn = document.getElementById("primary1");
  var restartBtn = document.getElementById("restart1");
  var live = document.getElementById("live1");

  var state = "idle"; /* idle | preview | playing | paused | finished */
  var cards = [];
  var first = null;
  var lock = false;
  var moves = 0;
  var pairs = 0;
  var startedAt = 0;
  var elapsedBefore = 0;
  var timer = null;
  var timeouts = [];

  var audio = null;
  function beep(freq, dur, type, gain){
    try{
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.03, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dur);
    }catch(e){}
  }
  function later(fn, ms){
    var id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  }
  function clearTimers(){
    timeouts.forEach(clearTimeout);
    timeouts = [];
    if (timer){ clearInterval(timer); timer = null; }
  }
  function fmt(ms){
    var total = Math.floor(ms / 1000);
    var m = Math.floor(total / 60), sec = total % 60;
    return m + ":" + (sec < 10 ? "0" : "") + sec;
  }
  function elapsed(){
    return elapsedBefore + (state === "playing" ? Date.now() - startedAt : 0);
  }
  function renderHud(){
    pairsEl.textContent = pairs;
    movesEl.textContent = moves;
    timeEl.textContent = fmt(elapsed());
    var best = window.Arcade ? window.Arcade.store.bestMoves1 : null;
    bestEl.textContent = (best === null || best === undefined) ? "—" : best;
  }
  function setMonth(i, animate){
    stage.setAttribute("data-season", String(i));
    calMonth.textContent = MONTHS[i].m;
    calSeason.textContent = MONTHS[i].s;
    if (animate){
      cal.classList.remove("flip");
      void cal.offsetWidth;
      cal.classList.add("flip");
    }
  }
  function buildDeck(){
    var deck = [];
    THINGS.forEach(function(t){ deck.push(t); deck.push(t); });
    for (var i = deck.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
    }
    grid.innerHTML = "";
    cards = deck.map(function(thing, idx){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "memcard";
      btn.setAttribute("aria-label", "Card " + (idx + 1) + ", face down");
      btn.innerHTML =
        '<span class="meminner">' +
          '<span class="memface mem-back" aria-hidden="true"></span>' +
          '<span class="memface mem-front">' + thing.svg +
            '<span class="mem-label">' + thing.label + '</span></span>' +
        '</span>';
      var card = {el:btn, thing:thing, up:false, matched:false};
      btn.addEventListener("click", function(){ flip(card); });
      grid.appendChild(btn);
      return card;
    });
  }
  function setUp(card, up){
    card.up = up;
    card.el.classList.toggle("up", up);
    card.el.setAttribute("aria-label",
      up ? card.thing.label + (card.matched ? ", matched" : ", face up")
         : "Card face down");
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "preview" ? "Skip" :
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "finished" ? "Play again" : "Start";
  }
  function resetIdle(){
    clearTimers();
    state = "idle";
    first = null; lock = false; moves = 0; pairs = 0;
    elapsedBefore = 0;
    buildDeck();
    setMonth(0, false);
    note.textContent = "January — the year begins.";
    overlay.hidden = false;
    overlayTitle.textContent = "The year flies by.";
    overlayText.textContent =
      "Twelve cards on the desk, six small things to remember: coffee, " +
      "plant, notebook, umbrella, leaf and moon. Flip two at a time. " +
      "Each pair you find turns the calendar page and changes the " +
      "season; each miss, and the days blur past. Finish in as few " +
      "moves as you can.";
    overlayBtn.textContent = "Start";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    renderHud();
    setPrimary();
  }
  function startRun(){
    clearTimers();
    first = null; lock = true; moves = 0; pairs = 0;
    elapsedBefore = 0;
    buildDeck();
    setMonth(0, false);
    note.textContent = "Remember the small things…";
    overlay.hidden = true;
    state = "preview";
    cards.forEach(function(c){ setUp(c, true); });
    renderHud();
    setPrimary();
    beep(523, 0.1, "sine", 0.025);
    later(beginPlay, 1250);
  }
  function beginPlay(){
    if (state !== "preview") return;
    cards.forEach(function(c){ setUp(c, false); });
    lock = false;
    state = "playing";
    startedAt = Date.now();
    note.textContent = "January — find the first pair.";
    timer = setInterval(renderHud, 250);
    renderHud();
    setPrimary();
  }
  function pauseGame(){
    if (state !== "playing") return;
    elapsedBefore = elapsed();
    state = "paused";
    if (timer){ clearInterval(timer); timer = null; }
    overlay.hidden = false;
    overlayTitle.textContent = "Paused.";
    overlayText.textContent = "The calendar waits. " + pairs +
      " of 6 pairs found, " + moves + " moves so far.";
    overlayBtn.textContent = "Resume";
    endScore.hidden = true;
    lesson.hidden = true;
    renderHud();
    setPrimary();
  }
  function resumeGame(){
    if (state !== "paused") return;
    overlay.hidden = true;
    state = "playing";
    startedAt = Date.now();
    timer = setInterval(renderHud, 250);
    setPrimary();
  }
  function finish(){
    elapsedBefore = elapsed();
    state = "finished";
    if (timer){ clearInterval(timer); timer = null; }
    var result = window.Arcade
      ? window.Arcade.completeLevel1(moves, elapsedBefore)
      : {record:false, newly:false};
    overlayTitle.textContent =
      moves <= 8 ? "Every day left a mark." :
      moves <= 11 ? "A year, well remembered." :
      moves <= 15 ? "The year stretches out." :
                    "Even blurred days can be gathered.";
    overlayText.textContent =
      "Six small things, twelve months. The more of the year you " +
      "noticed, the longer it felt.";
    endMoves.textContent = moves;
    endTime.textContent = fmt(elapsedBefore);
    endScore.hidden = false;
    lesson.hidden = false;
    newBest.hidden = !result.record;
    overlayBtn.textContent = "Play again";
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = false;
    overlay.hidden = false;
    note.textContent = "December — a year full of small things.";
    live.textContent = "Finished in " + moves + " moves, " + fmt(elapsedBefore) + ".";
    beep(659, 0.14, "sine", 0.03);
    later(function(){ beep(880, 0.18, "sine", 0.03); }, 140);
    renderHud();
    setPrimary();
  }
  function flip(card){
    if (state !== "playing" || lock || card.up || card.matched) return;
    setUp(card, true);
    beep(440, 0.07, "sine", 0.02);
    if (!first){ first = card; return; }
    var a = first, b = card;
    first = null;
    moves++;
    if (a.thing.id === b.thing.id){
      a.matched = true; b.matched = true;
      a.el.classList.add("matched");
      b.el.classList.add("matched");
      setUp(a, true); setUp(b, true);
      pairs++;
      setMonth(pairs, true);
      note.textContent = MATCH_NOTES[pairs - 1];
      live.textContent = a.thing.label + " pair found. " + pairs + " of 6.";
      beep(659, 0.12, "sine", 0.03);
      later(function(){ beep(784, 0.14, "sine", 0.025); }, 110);
      renderHud();
      if (pairs === 6) later(finish, 650);
    } else {
      lock = true;
      a.el.classList.add("wrong");
      b.el.classList.add("wrong");
      cal.classList.remove("fly");
      void cal.offsetWidth;
      cal.classList.add("fly");
      note.textContent = "Same days blur together…";
      beep(330, 0.1, "sine", 0.022);
      renderHud();
      later(function(){
        a.el.classList.remove("wrong");
        b.el.classList.remove("wrong");
        setUp(a, false);
        setUp(b, false);
        lock = false;
      }, 820);
    }
  }
  function primaryAction(){
    if (state === "idle" || state === "finished") startRun();
    else if (state === "preview"){ clearTimers(); beginPlay(); }
    else if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }
  overlayBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  primaryBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  restartBtn.addEventListener("click", function(){ startRun(); this.blur(); });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(2);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 1) return;
    if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R"){
      startRun();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 1)
      pauseGame();
  });

  window.Level1 = {
    open: function(){ resetIdle(); },
    stop: function(){ clearTimers(); if (state === "playing") pauseGame(); }
  };
  resetIdle();
})();
/* Level 9 — The Shoe Cabinet (Chapter 9, "One Statement Pair, or
   a Variety Pack?", diversification). The burgundy statement
   loafers alone on the top shelf wear out last; the twelve
   budget pairs below get wet and damaged one by one. Tap a damaged pair
   to replace it. Three damaged at once ruins one and costs a
   life. Survive forty-five seconds to unlock Level 11. */
(function(){
  "use strict";
  var DURATION = 45;
  var STATEMENT_LIFE = 37; /* damages last, near the end */
  /* Each pair is a high-resolution sprite redrawn from the
     Chapter 9 illustration in its flat style (laces, stitching,
     buckles and shading detailed, clean edges), with three
     recoloured variants of the same pair for replacements, so a
     fresh pair always keeps its shelf's perspective and footing. */
  var VARIANTS = ["", "-b", "-c", "-d"];
  /* Five shelves in the scene; each pair's sole rests exactly on
     its shelf board. left/bottom/width are percents of the stage,
     bottoms following each board's slope down to the right, so
     rows stay level with the boards and nothing floats. The
     burgundy loafers sit alone on top; twelve budget pairs fill
     the four shelves below, three to a shelf, as painted. */
  var SLOT_DEFS = [
    {kind:"statement", sprite:"statement", left:67.0, bottom:57.8, width:28.0},
    {kind:"budget", sprite:"sage",      left:52.5, bottom:45.3, width:19.0},
    {kind:"budget", sprite:"mustard",   left:68.0, bottom:44.9, width:19.0},
    {kind:"budget", sprite:"dustyblue", left:83.5, bottom:44.6, width:19.0},
    {kind:"budget", sprite:"blush",     left:52.5, bottom:33.0, width:19.0},
    {kind:"budget", sprite:"cream",     left:68.0, bottom:32.2, width:19.0},
    {kind:"budget", sprite:"white3",    left:83.5, bottom:31.4, width:19.0},
    {kind:"budget", sprite:"white4",    left:52.5, bottom:20.6, width:19.0},
    {kind:"budget", sprite:"navy",      left:68.0, bottom:19.4, width:19.0},
    {kind:"budget", sprite:"pink",      left:83.5, bottom:18.2, width:19.0},
    {kind:"budget", sprite:"teal",      left:52.5, bottom:9.3,  width:19.0},
    {kind:"budget", sprite:"coral",     left:68.0, bottom:7.8,  width:19.0},
    {kind:"budget", sprite:"sandals",   left:83.5, bottom:6.3,  width:19.0}
  ];
  var FIRST_LIVES = [6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28];

  function spriteSrc(def, variant){
    return "./assets/chapter9-shoe-" + def.sprite +
      VARIANTS[variant % VARIANTS.length] + ".webp";
  }
  var stage = document.getElementById("stage9");
  var rack = document.getElementById("rack9");
  var noteEl = document.getElementById("note9");
  var timeEl = document.getElementById("time9");
  var timeFill = document.getElementById("timeFill9");
  var scoreEl = document.getElementById("score9");
  var replacedEl = document.getElementById("replaced9");
  var livesEl = document.getElementById("lives9");
  var overlay = document.getElementById("overlay9");
  var overlayTitle = document.getElementById("overlayTitle9");
  var overlayText = document.getElementById("overlayText9");
  var overlayBtn = document.getElementById("overlayBtn9");
  var endScore = document.getElementById("endScore9");
  var endScoreVal = document.getElementById("endScoreVal9");
  var lesson = document.getElementById("lesson9");
  var newBest = document.getElementById("newBest9");
  var qrCard = document.getElementById("qrCard9");
  var unlockBanner = document.getElementById("unlockBanner9");
  var nextBtn = document.getElementById("nextBtn9");
  var primaryBtn = document.getElementById("primary9");
  var restartBtn = document.getElementById("restart9");
  var live = document.getElementById("live9");

  var state = "idle"; /* idle | playing | paused | finished */
  var opened = false; /* sprites load on first open, not at page load */
  var slots = [];
  var elapsed = 0;
  var score = 0;
  var replaced = 0;
  var lives = 3;
  var lifeCooldown = 0;
  var dangerTime = 0;
  var raf = null;
  var lastTs = 0;
  var timeouts = [];

  var audio = null;
  function beep(freq, dur, type, gain){
    try{
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.03, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dur);
    }catch(e){}
  }
  function later(fn, ms){
    var id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  }
  function clearTimers(){
    timeouts.forEach(clearTimeout);
    timeouts = [];
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
  }
  function note(text){ noteEl.textContent = text; }
  function best(){
    return window.Arcade ? (window.Arcade.store.best9 || 0) : 0;
  }

  function buildSlots(){
    rack.innerHTML = "";
    var firstLives = FIRST_LIVES.slice();
    for (var i = firstLives.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var t = firstLives[i]; firstLives[i] = firstLives[j]; firstLives[j] = t;
    }
    slots = SLOT_DEFS.map(function(def, idx){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "slot9";
      btn.style.left = def.left + "%";
      btn.style.bottom = def.bottom + "%";
      btn.style.width = def.width + "%";
      btn.style.zIndex = 10 + idx;
      var src = spriteSrc(def, 0);
      btn.innerHTML =
        '<span class="pair9">' +
          '<img decoding="async" class="shoe9" src="' + src + '" alt="" draggable="false" />' +
          '<span class="wet9" aria-hidden="true" style="' +
            '-webkit-mask-image:url(' + src + ');mask-image:url(' + src + ')"></span>' +
        '</span>' +
        '<span class="badge9" aria-hidden="true">!</span>' +
        '<span class="wear9" aria-hidden="true"><i></i></span>';
      /* Warm the recoloured variants so a replacement never pops in
         late. Low priority: the pairs on the shelves load first. */
      for (var v = 1; v < VARIANTS.length; v++){
        var warm = new Image();
        warm.fetchPriority = "low";
        warm.src = spriteSrc(def, v);
      }
      var slot = {
        def: def, el: btn, kind: def.kind,
        colourIdx: 0,
        wear: 0,
        lifespan: def.kind === "statement" ? STATEMENT_LIFE : firstLives[idx - 1],
        damaged: false, damagedAt: 0, wornFlag: false, bar: null, img: null
      };
      slot.bar = btn.querySelector(".wear9 i");
      slot.img = btn.querySelector(".shoe9");
      btn.addEventListener("click", function(){ tapSlot(slot); });
      rack.appendChild(btn);
      paintSlot(slot);
      return slot;
    });
  }
  function paintSlot(slot){
    var src = spriteSrc(slot.def, slot.colourIdx);
    if (slot.img && slot.img.getAttribute("src") !== src){
      /* Swap only once the fresh pair has actually arrived, so a
         slow load never leaves an empty slot with just its badge
         and wear bar showing. */
      var img = slot.img;
      var pre = new Image();
      pre.onload = function(){
        if (spriteSrc(slot.def, slot.colourIdx) === src)
          img.setAttribute("src", src);
      };
      pre.onerror = function(){ img.setAttribute("src", src); };
      pre.src = src;
      if (pre.complete && pre.naturalWidth)
        img.setAttribute("src", src);
    }
    slot.el.classList.toggle("damaged", slot.damaged);
    slot.el.classList.toggle("worn", !slot.damaged && slot.wear >= 0.55);
    slot.wornFlag = !slot.damaged && slot.wear >= 0.55;
    if (slot.bar) slot.bar.style.width = Math.min(100, slot.wear * 100) + "%";
    var label = slot.kind === "statement"
      ? "Statement pair, burgundy leather loafers"
      : "Budget pair";
    slot.el.setAttribute("aria-label", label + (
      slot.damaged ? ", damaged — tap to replace it" :
      slot.wear >= 0.55 ? ", worn and damp" : ", in good shape"));
  }
  function damagedSlots(){
    return slots.filter(function(s){ return s.damaged; });
  }
  function renderHud(){
    var left = Math.max(0, DURATION - elapsed);
    timeEl.textContent = Math.ceil(left);
    timeFill.style.transform = "scaleX(" + (left / DURATION) + ")";
    scoreEl.textContent = Math.floor(score);
    replacedEl.textContent = replaced;
    if (renderHud._lives !== lives){
      renderHud._lives = lives;
      var html = "";
      for (var i = 0; i < 3; i++)
        html += '<span class="pip' + (i < lives ? "" : " lost") + '"></span>';
      livesEl.innerHTML = html;
      livesEl.setAttribute("aria-label", lives + " of 3 lives left");
    }
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "finished" ? "Play again" : "Start";
  }
  function pop(slot, text, good){
    var el = document.createElement("span");
    el.className = "pop " + (good ? "good" : "bad");
    el.textContent = text;
    el.style.left = slot.def.left + "%";
    el.style.bottom = (slot.def.bottom + 8.5) + "%";
    stage.appendChild(el);
    later(function(){ el.remove(); }, 900);
  }
  function newLifespan(slot){
    if (slot.kind === "statement") return 30;
    var progress = Math.min(1, elapsed / DURATION);
    var base = 16 - 5.5 * progress;
    return Math.max(7.5, base * (0.8 + Math.random() * 0.45));
  }
  function replacePair(slot, award){
    var colours = VARIANTS;
    var next = slot.colourIdx;
    while (next === slot.colourIdx)
      next = Math.floor(Math.random() * colours.length);
    slot.colourIdx = next;
    slot.wear = 0;
    slot.damaged = false;
    slot.lifespan = newLifespan(slot);
    slot.el.classList.remove("swap");
    void slot.el.offsetWidth;
    slot.el.classList.add("swap");
    paintSlot(slot);
    if (award){
      replaced++;
      var quick = elapsed - slot.damagedAt <= 2.5;
      var points = (slot.kind === "statement" ? 120 : 25) + (quick ? 10 : 0);
      score += points;
      pop(slot, "+" + points, true);
      note(slot.kind === "statement"
        ? "A new statement pair."
        : "Fresh pair on the shelf.");
      beep(slot.kind === "statement" ? 784 : 659, 0.12, "sine", 0.03);
    }
    renderHud();
  }
  function tapSlot(slot){
    if (state !== "playing") return;
    if (slot.damaged){
      replacePair(slot, true);
      return;
    }
    slot.el.classList.remove("nope");
    void slot.el.offsetWidth;
    slot.el.classList.add("nope");
    note(slot.wear >= 0.55
      ? "Worn and damp, but not ruined yet."
      : slot.kind === "statement"
        ? "Still going strong."
        : "Still good — save the replacement.");
    beep(330, 0.08, "sine", 0.018);
  }
  function loseLife(){
    lives--;
    lifeCooldown = 3;
    var ruined = damagedSlots().sort(function(a, b){
      return a.damagedAt - b.damagedAt;
    })[0];
    stage.classList.remove("shake");
    void stage.offsetWidth;
    stage.classList.add("shake");
    beep(196, 0.22, "triangle", 0.04);
    if (ruined){
      pop(ruined, "Ruined", false);
      replacePair(ruined, false);
    }
    note("Three soaked — one ruined, " + lives + " left.");
    live.textContent = "Three pairs damaged at once. One ruined, " +
      lives + " lives left.";
    renderHud();
    if (lives <= 0) finish(false);
  }
  function damage(slot){
    slot.damaged = true;
    slot.damagedAt = elapsed;
    paintSlot(slot);
    beep(slot.kind === "statement" ? 262 : 392, 0.14, "triangle", 0.03);
    if (slot.kind === "statement"){
      note("Statement pair worn out — tap it.");
      live.textContent = "The statement pair is damaged. Tap it to replace it.";
    } else {
      note("A pair soaked — tap to replace it.");
      live.textContent = "A pair is damaged. " +
        damagedSlots().length + " damaged now.";
    }
    if (damagedSlots().length >= 3){
      note("Three soaked — replace one, quick!");
      live.textContent = "Three pairs damaged at once. Replace one quickly or a life is lost.";
    }
  }
  function step(dt){
    elapsed += dt;
    score += dt * 5;
    if (lifeCooldown > 0) lifeCooldown -= dt;
    for (var i = 0; i < slots.length; i++){
      var slot = slots[i];
      if (slot.damaged) continue;
      slot.wear += dt / slot.lifespan;
      if (slot.wear >= 1){
        slot.wear = 1;
        damage(slot);
        if (state !== "playing") return;
      } else {
        if (slot.bar)
          slot.bar.style.width = Math.min(100, slot.wear * 100) + "%";
        if (!slot.wornFlag && slot.wear >= 0.55) paintSlot(slot);
      }
    }
    /* Three soaked at once starts a short warning: replace one
       within two and a half seconds and no life is lost. */
    if (damagedSlots().length >= 3 && lifeCooldown <= 0){
      dangerTime += dt;
      stage.classList.add("danger");
      if (dangerTime >= 2.5){
        dangerTime = 0;
        stage.classList.remove("danger");
        loseLife();
        if (state !== "playing") return;
      }
    } else {
      dangerTime = 0;
      stage.classList.remove("danger");
    }
    renderHud();
    if (elapsed >= DURATION) finish(true);
  }
  function loop(ts){
    if (state !== "playing"){ raf = null; return; }
    raf = requestAnimationFrame(loop);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    step(dt);
  }
  function startLoop(){
    if (raf === null){
      lastTs = 0;
      raf = requestAnimationFrame(loop);
    }
  }
  function hideEndBits(){
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
  }
  function resetIdle(){
    clearTimers();
    state = "idle";
    elapsed = 0; score = 0; replaced = 0; lives = 3; lifeCooldown = 0; dangerTime = 0;
    stage.classList.remove("danger");
    /* The init call only sets the idle panel; building the rack
       (13 sprites + 39 warmed variants) waits until the level is
       opened, so it never competes with the menu's own loading. */
    if (opened) buildSlots();
    note("A quiet morning by the door.");
    overlay.hidden = false;
    overlayTitle.textContent = "One pair, or many?";
    overlayText.textContent =
      "Forty-five seconds of mornings. The burgundy statement pair " +
      "on top is built to last — it will be the last to wear out. " +
      "The twelve budget pairs below get wet and damaged one by one: " +
      "tap a damaged pair to replace it with a fresh one. But if " +
      "three pairs are soaked at the same time, replace one " +
      "quickly — or one is ruined and you lose a life.";
    overlayBtn.textContent = "Start · 45 seconds";
    hideEndBits();
    renderHud();
    setPrimary();
  }
  function startRun(){
    clearTimers();
    elapsed = 0; score = 0; replaced = 0; lives = 3; lifeCooldown = 0; dangerTime = 0;
    stage.classList.remove("danger");
    buildSlots();
    state = "playing";
    overlay.hidden = true;
    hideEndBits();
    note("Morning one — all pairs dry.");
    live.textContent = "Playing. Tap damaged pairs to replace them.";
    beep(587, 0.12, "sine", 0.03);
    renderHud();
    setPrimary();
    startLoop();
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
    overlay.hidden = false;
    overlayTitle.textContent = "Paused by the front door.";
    overlayText.textContent =
      Math.ceil(DURATION - elapsed) + " seconds left · score " +
      Math.floor(score) + " · " + replaced + " pairs replaced. " +
      "The shoes will wait.";
    overlayBtn.textContent = "Resume";
    hideEndBits();
    renderHud();
    setPrimary();
  }
  function resumeGame(){
    if (state !== "paused") return;
    overlay.hidden = true;
    state = "playing";
    setPrimary();
    startLoop();
  }
  function finish(survived){
    if (state === "finished") return;
    state = "finished";
    stage.classList.remove("danger");
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
    if (survived){
      elapsed = DURATION;
      score += lives * 50;
    }
    var finalScore = Math.floor(score);
    var result = window.Arcade
      ? window.Arcade.completeLevel9(finalScore, survived)
      : {record:false, newly:false};
    overlayTitle.textContent = survived
      ? (lives === 3 ? "Every morning, covered." :
         lives === 2 ? "The variety pack held." :
                       "Down to the last dry pair.")
      : "The cabinet is soaked.";
    endScoreVal.textContent = finalScore;
    endScore.hidden = false;
    overlayText.textContent = survived
      ? "Forty-five seconds, " + replaced + " pairs replaced, " +
        lives + (lives === 1 ? " life" : " lives") + " to spare" +
        " (dry bonus +" + (lives * 50) + ")." +
        (best() > 0 && !result.record ? " Best score: " + best() + "." : "")
      : "You lasted " + Math.floor(elapsed) + " seconds and replaced " +
        replaced + " pairs before three soaked pairs ruined the week." +
        (best() > 0 && !result.record ? " Best score: " + best() + "." : "");
    lesson.hidden = false;
    newBest.hidden = !result.record;
    overlayBtn.textContent = "Play again";
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = !(survived || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(11) >= 0));
    overlay.hidden = false;
    note(survived
      ? "A cabinet for a wet week."
      : "Too many wet pairs at once.");
    live.textContent = (survived ? "Finished. " : "Game over. ") +
      "Score " + finalScore + ", " + replaced + " pairs replaced.";
    if (survived){
      beep(784, 0.16, "sine", 0.035);
      later(function(){ beep(1047, 0.22, "sine", 0.035); }, 140);
    }
    renderHud();
    setPrimary();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 9) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    else startRun();
  }
  overlayBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  primaryBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  restartBtn.addEventListener("click", function(){ startRun(); this.blur(); });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(11);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 9) return;
    if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R"){
      startRun();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 9)
      pauseGame();
  });

  window.Level9 = {
    open: function(){ opened = true; resetIdle(); },
    stop: function(){
      clearTimers();
      if (state === "playing" || state === "paused") state = "idle";
      setPrimary();
    }
  };
  resetIdle();
})();
/* Level 11 — The First Bite, the Fifth Bite (Chapter 11,
   diminishing marginal utility). Tap the ramen bowl: every bite
   adds happiness, but each bite adds less than the one before
   (gain = 4 / (1 + 0.03 x bites)), while the bar drains faster
   and faster as it fills and as the bowl cools. Fill the bar
   within thirty seconds to unlock Level 16. A steady four taps
   a second just makes it; slower and the bar peaks and fades. */
(function(){
  "use strict";
  var DURATION = 30;
  var stage = document.getElementById("stage11");
  var bowl = document.getElementById("bowl11");
  var noteEl = document.getElementById("note11");
  var timeEl = document.getElementById("time11");
  var timeFill = document.getElementById("timeFill11");
  var happyVal = document.getElementById("happyVal11");
  var bitesEl = document.getElementById("bites11");
  var bestEl = document.getElementById("best11");
  var happyBar = document.getElementById("happyBar11");
  var happyFill = document.getElementById("happyFill11");
  var happyPct = document.getElementById("happyPct11");
  var overlay = document.getElementById("overlay11");
  var overlayTitle = document.getElementById("overlayTitle11");
  var overlayText = document.getElementById("overlayText11");
  var overlayBtn = document.getElementById("overlayBtn11");
  var endScore = document.getElementById("endScore11");
  var endScoreLabel = document.getElementById("endScoreLabel11");
  var endScoreVal = document.getElementById("endScoreVal11");
  var lesson = document.getElementById("lesson11");
  var newBest = document.getElementById("newBest11");
  var qrCard = document.getElementById("qrCard11");
  var unlockBanner = document.getElementById("unlockBanner11");
  var nextBtn = document.getElementById("nextBtn11");
  var primaryBtn = document.getElementById("primary11");
  var restartBtn = document.getElementById("restart11");
  var live = document.getElementById("live11");

  var state = "idle"; /* idle | playing | paused | finished */
  var elapsed = 0;
  var happiness = 0;
  var peak = 0;
  var bites = 0;
  var raf = null;
  var lastTs = 0;
  var timeouts = [];
  var heartTimer = null;
  var milestone = 0;

  var audio = null;
  function beep(freq, dur, type, gain){
    try{
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.03, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dur);
    }catch(e){}
  }
  function later(fn, ms){
    var id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  }
  function clearTimers(){
    timeouts.forEach(clearTimeout);
    timeouts = [];
    if (heartTimer !== null){ clearTimeout(heartTimer); heartTimer = null; }
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
  }
  function note(text){ noteEl.textContent = text; }
  function bestTime(){
    return window.Arcade ? window.Arcade.store.bestTime11 : null;
  }
  function renderHud(){
    var left = Math.max(0, DURATION - elapsed);
    timeEl.textContent = Math.ceil(left);
    timeFill.style.transform = "scaleX(" + (left / DURATION) + ")";
    var pct = Math.floor(happiness);
    happyVal.textContent = pct;
    happyPct.textContent = pct + "%";
    happyFill.style.width = happiness + "%";
    happyBar.classList.toggle("full", happiness >= 85);
    bitesEl.textContent = bites;
    bestEl.textContent = bestTime() === null ? "—" :
      (window.Arcade ? window.Arcade.fmtTime(bestTime()) : "—");
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "finished" ? "Play again" : "Start";
  }
  function pop(text){
    var el = document.createElement("span");
    el.className = "pop good";
    el.textContent = text;
    el.style.left = (38 + Math.random() * 24) + "%";
    el.style.top = "50%";
    stage.appendChild(el);
    later(function(){ el.remove(); }, 850);
  }
  /* Each bite delights a little less than the last. */
  function biteGain(){ return 4 / (1 + 0.03 * bites); }
  /* Happiness fades — faster the fuller the bar, faster as the
     bowl cools. Standing still is falling behind. */
  function drainRate(){ return 0.5 + 0.025 * happiness + 0.06 * elapsed; }

  var MILESTONES = [
    {at:1,  text:"The first bite — the best one."},
    {at:5,  text:"The fifth bite. Still lovely, a little less."},
    {at:15, text:"Each bite adds less than the last."},
    {at:30, text:"The flavour fades — tap faster."},
    {at:45, text:"Chasing the first bite now."},
    {at:60, text:"Faster — happiness is slipping away."}
  ];
  /* Small hearts rise from the bowl with every bite — the
     first bite sends the biggest ones. */
  function spawnHearts(){
    var colours = ["#d96f4e","#e89a7a","#c9542e","#eec27a"];
    for (var i = 0; i < 3; i++){
      var h = document.createElement("span");
      h.className = "heart11";
      var size = 15 + Math.random() * 13 + Math.max(0, 8 - bites * 0.15);
      h.style.width = size + "px";
      h.style.height = size + "px";
      h.style.left = (41 + Math.random() * 18) + "%";
      h.style.top = (60 + Math.random() * 5) + "%";
      h.style.setProperty("--sway", (Math.random() * 34 - 17).toFixed(0) + "px");
      h.style.animationDelay = (i * 0.09) + "s";
      h.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="' +
        colours[Math.floor(Math.random() * colours.length)] +
        '" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
      stage.appendChild(h);
      (function(el){ later(function(){ el.remove(); }, 1500); })(h);
    }
  }
  function takeBite(){
    if (state !== "playing") return;
    var gain = biteGain();
    bites++;
    happiness = Math.min(100, happiness + gain);
    if (happiness > peak) peak = happiness;
    pop("+" + gain.toFixed(1));
    bowl.classList.remove("tap");
    void bowl.offsetWidth;
    bowl.classList.add("tap");
    spawnHearts();
    stage.classList.add("eating");
    if (heartTimer !== null) clearTimeout(heartTimer);
    heartTimer = setTimeout(function(){
      stage.classList.remove("eating");
      heartTimer = null;
    }, 300);
    beep(520 + Math.min(320, happiness * 3.2), 0.07, "sine", 0.02);
    while (milestone < MILESTONES.length && bites >= MILESTONES[milestone].at){
      note(MILESTONES[milestone].text);
      milestone++;
    }
    renderHud();
    if (happiness >= 100) finish(true);
  }
  function step(dt){
    elapsed += dt;
    happiness = Math.max(0, happiness - drainRate() * dt);
    renderHud();
    if (elapsed >= DURATION) finish(false);
  }
  function loop(ts){
    if (state !== "playing"){ raf = null; return; }
    raf = requestAnimationFrame(loop);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    step(dt);
  }
  function startLoop(){
    if (raf === null){
      lastTs = 0;
      raf = requestAnimationFrame(loop);
    }
  }
  function hideEndBits(){
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
  }
  function resetRun(){
    elapsed = 0; happiness = 0; peak = 0; bites = 0; milestone = 0;
    stage.classList.remove("eating");
  }
  function resetIdle(){
    clearTimers();
    state = "idle";
    resetRun();
    note("Dusk, and the first bite is waiting.");
    overlay.hidden = false;
    overlayTitle.textContent = "The first bite is the best.";
    overlayText.textContent =
      "Thirty seconds before the bowl goes cold. Tap the ramen " +
      "to eat: the first bite adds the most happiness, and every " +
      "bite after adds a little less — while the bar drains " +
      "faster and faster. Tap faster and faster to fill it.";
    overlayBtn.textContent = "Start · 30 seconds";
    hideEndBits();
    renderHud();
    setPrimary();
  }
  function startRun(){
    clearTimers();
    resetRun();
    state = "playing";
    overlay.hidden = true;
    hideEndBits();
    note("Tap the ramen — bite after bite.");
    live.textContent = "Playing. Tap the bowl to eat. Each bite adds less happiness, and the bar drains faster and faster.";
    beep(587, 0.12, "sine", 0.03);
    renderHud();
    setPrimary();
    startLoop();
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
    overlay.hidden = false;
    overlayTitle.textContent = "A short pause.";
    overlayText.textContent =
      Math.ceil(DURATION - elapsed) + " seconds left · happiness " +
      Math.floor(happiness) + "% · " + bites + " bites. " +
      "The ramen will keep warm — briefly.";
    overlayBtn.textContent = "Resume";
    hideEndBits();
    renderHud();
    setPrimary();
  }
  function resumeGame(){
    if (state !== "paused") return;
    overlay.hidden = true;
    state = "playing";
    setPrimary();
    startLoop();
  }
  function finish(filled){
    if (state === "finished") return;
    state = "finished";
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
    stage.classList.remove("eating");
    var ms = Math.round(elapsed * 1000);
    var result = window.Arcade
      ? window.Arcade.completeLevel11(ms, filled, peak)
      : {record:false, newly:false};
    overlayTitle.textContent = filled
      ? "Full — and still, the first bite was best."
      : "The bowl went cold.";
    endScoreLabel.textContent = filled ? "Full in" : "Peak happiness";
    endScoreVal.textContent = filled
      ? (window.Arcade ? window.Arcade.fmtTime(ms) : (elapsed.toFixed(2) + "s"))
      : (Math.floor(peak) + "%");
    endScore.hidden = false;
    overlayText.textContent = filled
      ? bites + " bites to fill the bar. The first added +4.0; " +
        "the last, barely +" + biteGain().toFixed(1) + "." +
        (bestTime() !== null && !result.record
          ? " Best time: " + window.Arcade.fmtTime(bestTime()) + "." : "")
      : "Happiness peaked at " + Math.floor(peak) + "% after " +
        bites + " bites, then faded faster than the bites could " +
        "chase it. Tap faster, sooner." +
        (bestTime() !== null
          ? " Best time: " + window.Arcade.fmtTime(bestTime()) + "." : "");
    lesson.hidden = false;
    newBest.hidden = !result.record;
    overlayBtn.textContent = "Play again";
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = !(filled || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(16) >= 0));
    overlay.hidden = false;
    note(filled ? "A full bar, a quiet dusk." : "Steam fading over the table.");
    live.textContent = filled
      ? "Finished. Happiness full in " + elapsed.toFixed(1) + " seconds, " + bites + " bites."
      : "Game over. Happiness peaked at " + Math.floor(peak) + " percent after " + bites + " bites.";
    if (filled){
      beep(784, 0.16, "sine", 0.035);
      later(function(){ beep(1047, 0.22, "sine", 0.035); }, 140);
    } else {
      beep(262, 0.2, "triangle", 0.03);
    }
    renderHud();
    setPrimary();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 11) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    else startRun();
  }
  /* Pointerdown, not click: every finger counts, the instant it
     lands — this level is a race against diminishing returns. */
  bowl.addEventListener("pointerdown", function(e){
    e.preventDefault();
    takeBite();
  });
  bowl.addEventListener("click", function(e){ e.preventDefault(); });
  overlayBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  primaryBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  restartBtn.addEventListener("click", function(){ startRun(); this.blur(); });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(16);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 11) return;
    if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R"){
      startRun();
    } else if ((e.key === " " || e.key === "Enter") && state === "playing"){
      e.preventDefault();
      if (!e.repeat) takeBite();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 11)
      pauseGame();
  });

  window.Level11 = {
    open: function(){ resetIdle(); },
    stop: function(){
      clearTimers();
      if (state === "playing" || state === "paused") state = "idle";
      setPrimary();
    }
  };
  resetIdle();
})();
/* Level 16 — Oranges, for Someone Who Eats Apples (Chapter 16,
   FX hedging). The board shows today's rate, e.g. 3 oranges =
   2 apples: drag exactly that many oranges onto the left pan
   and apples onto the right to balance the scale, then the
   rate moves. Balance six rates in sixty seconds to unlock
   Level 18. Tap places a fruit, tap on the pan takes it back,
   so the level plays by drag or by tap. */
(function(){
  "use strict";
  var DURATION = 60;
  var TARGET = 6;
  var stage = document.getElementById("stage16");
  var layer = document.getElementById("fruitLayer16");
  var board = document.getElementById("board16");
  var rateO = document.getElementById("rateO16");
  var rateA = document.getElementById("rateA16");
  var badgeO = document.getElementById("badgeO16");
  var badgeA = document.getElementById("badgeA16");
  var noteEl = document.getElementById("note16");
  var timeEl = document.getElementById("time16");
  var timeFill = document.getElementById("timeFill16");
  var balancedEl = document.getElementById("balanced16");
  var scoreEl = document.getElementById("score16");
  var bestEl = document.getElementById("best16");
  var overlay = document.getElementById("overlay16");
  var overlayTitle = document.getElementById("overlayTitle16");
  var overlayText = document.getElementById("overlayText16");
  var overlayBtn = document.getElementById("overlayBtn16");
  var endScore = document.getElementById("endScore16");
  var endScoreLabel = document.getElementById("endScoreLabel16");
  var endScoreVal = document.getElementById("endScoreVal16");
  var lesson = document.getElementById("lesson16");
  var newBest = document.getElementById("newBest16");
  var qrCard = document.getElementById("qrCard16");
  var unlockBanner = document.getElementById("unlockBanner16");
  var nextBtn = document.getElementById("nextBtn16");
  var primaryBtn = document.getElementById("primary16");
  var restartBtn = document.getElementById("restart16");
  var live = document.getElementById("live16");

  /* Fruit slots, in stage percentages. Pans sit at x 37.5 / 62.5,
     dish tops near y 64. The crates in the scene span x 0-30 and
     x 70-100, back rim near y 68.5, front rim near y 73.5, base
     near y 81.5; crate fruit is 8.2% wide (5.7% tall). The pile
     heaps well above the crate, like the reference stall: back
     row centres near y 67 so their tops (near y 64) stand clear
     above the back rim, front row offset between the back pieces
     with centres near y 70.9 and bottoms near y 73.8, resting on
     the front rim rather than sinking down the crate's front
     wall. Slight per-piece y variation keeps the heap natural,
     sides within x 2.1-28.4 and x 71.6-97.9 — nothing spilling
     over the crate sides or onto the table. */
  var PAN = {orange:{x:37.5, y:61.5}, apple:{x:62.5, y:61.5}};
  var PAN_SLOTS = [[-6.5,0.5],[0,-0.5],[6.5,0.5],[-3.4,-5.6],[3.4,-5.6],[0,-10.5]];
  var CRATE = {
    orange:[[6.2,67.2],[14.9,66.7],[23.1,67.3],[8.6,71.1],[16.7,70.7],[24.3,71.2]],
    apple:[[93.8,67.2],[85.1,66.7],[76.9,67.3],[91.4,71.1],[83.3,70.7],[75.7,71.2]]
  };
  var RATES = [[2,1],[1,2],[4,3],[3,4],[5,3],[3,5],[4,5],[5,4],[2,5],[5,2],[1,1],[3,2]];

  var state = "idle"; /* idle | playing | paused | finished */
  var elapsed = 0;
  var balanced = 0;
  var score = 0;
  var rate = [3,2];
  var onPan = {orange:0, apple:0};
  var settling = false;
  var raf = null;
  var lastTs = 0;
  var timeouts = [];

  var fruits = {orange:[], apple:[]};
  ["orange","apple"].forEach(function(kind){
    for (var i = 0; i < 6; i++){
      var b = document.createElement("button");
      b.type = "button";
      b.className = "fruit16";
      b.setAttribute("aria-label",
        (kind === "orange" ? "Orange" : "Apple") + " — drag onto the " +
        (kind === "orange" ? "left" : "right") + " pan, or tap to place it");
      var img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.src = "./assets/chapter16-" + kind + ".webp";
      img.alt = "";
      img.draggable = false;
      b.appendChild(img);
      b.dataset.kind = kind;
      b.dataset.index = i;
      layer.appendChild(b);
      fruits[kind].push(b);
      attachDrag(b, kind);
    }
  });

  var audio = null;
  function beep(freq, dur, type, gain){
    try{
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.03, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dur);
    }catch(e){}
  }
  function later(fn, ms){
    var id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  }
  function clearTimers(){
    timeouts.forEach(clearTimeout);
    timeouts = [];
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
  }
  function note(text){ noteEl.textContent = text; }
  function bestScore(){
    return window.Arcade ? (window.Arcade.store.best16 || 0) : 0;
  }
  function renderHud(){
    var left = Math.max(0, DURATION - elapsed);
    timeEl.textContent = Math.ceil(left);
    timeFill.style.transform = "scaleX(" + (left / DURATION) + ")";
    balancedEl.textContent = balanced;
    scoreEl.textContent = score;
    bestEl.textContent = bestScore();
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "finished" ? "Play again" : "Start";
  }
  function pop(text){
    var el = document.createElement("span");
    el.className = "pop good";
    el.textContent = text;
    el.style.left = "50%";
    el.style.top = "52%";
    stage.appendChild(el);
    later(function(){ el.remove(); }, 900);
  }
  /* Place every fruit: the first onPan[kind] sit piled on the
     pan, the rest wait in the crate. */
  function layout(){
    ["orange","apple"].forEach(function(kind){
      fruits[kind].forEach(function(el, i){
        if (el.classList.contains("dragging")) return;
        var pos;
        if (i < onPan[kind]){
          var s = PAN_SLOTS[i];
          pos = [PAN[kind].x + s[0], PAN[kind].y + s[1]];
          el.classList.add("onpan");
        } else {
          pos = CRATE[kind][i - onPan[kind]];
          el.classList.remove("onpan");
        }
        el.style.left = pos[0] + "%";
        el.style.top = pos[1] + "%";
        el.style.zIndex = i < onPan[kind] ? 22 + i : 20;
      });
    });
    badgeO.textContent = onPan.orange + " / " + rate[0];
    badgeA.textContent = onPan.apple + " / " + rate[1];
    badgeO.className = "badge16" +
      (onPan.orange > rate[0] ? " over" : onPan.orange === rate[0] ? " met" : "");
    badgeA.className = "badge16" +
      (onPan.apple > rate[1] ? " over" : onPan.apple === rate[1] ? " met" : "");
  }
  function showRate(flip){
    rateO.textContent = rate[0];
    rateA.textContent = rate[1];
    if (flip){
      board.classList.remove("flip");
      void board.offsetWidth;
      board.classList.add("flip");
    }
    layout();
  }
  function nextRate(){
    var pool = RATES.filter(function(r){
      return !(r[0] === rate[0] && r[1] === rate[1]);
    });
    rate = pool[Math.floor(Math.random() * pool.length)];
  }
  function checkBalance(){
    if (onPan.orange === rate[0] && onPan.apple === rate[1]){
      settling = true;
      balanced++;
      score += 100;
      pop("Balanced +100");
      note("Balanced — locked in at " + rate[0] + " oranges = " +
           rate[1] + " apples.");
      live.textContent = "Balanced. " + balanced + " of " + TARGET + " rates done.";
      beep(784, 0.14, "sine", 0.035);
      later(function(){ beep(1047, 0.18, "sine", 0.03); }, 120);
      renderHud();
      later(function(){
        settling = false;
        if (state !== "playing") return;
        if (balanced >= TARGET){ finish(true); return; }
        onPan = {orange:0, apple:0};
        nextRate();
        showRate(true);
        note("The rate moved — " + rate[0] + " oranges = " + rate[1] + " apples.");
        beep(587, 0.1, "triangle", 0.025);
      }, 950);
    } else if (onPan.orange > rate[0] || onPan.apple > rate[1]){
      var heavy = onPan.orange > rate[0] ? "oranges" : "apples";
      note("Too many " + heavy + " — that side sinks. Tap one to take it back.");
      beep(220, 0.12, "triangle", 0.025);
    } else if (onPan.orange === rate[0] || onPan.apple === rate[1]){
      note(onPan.orange === rate[0]
        ? "Oranges exact. Now the apples."
        : "Apples exact. Now the oranges.");
    }
  }
  function setCount(kind, n){
    if (state !== "playing" || settling) { layout(); return; }
    n = Math.max(0, Math.min(6, n));
    if (n === onPan[kind]){ layout(); return; }
    onPan[kind] = n;
    beep(kind === "orange" ? 520 : 620, 0.06, "sine", 0.02);
    layout();
    checkBalance();
  }

  /* Drag with pointer events; a tap (no real movement) toggles
     the fruit between crate and pan, so both hands work. */
  function attachDrag(el, kind){
    var startX = 0, startY = 0, moved = false, active = false;
    el.addEventListener("pointerdown", function(e){
      if (state !== "playing" || settling) return;
      e.preventDefault();
      active = true; moved = false;
      startX = e.clientX; startY = e.clientY;
      try{ el.setPointerCapture(e.pointerId); }catch(err){}
    });
    el.addEventListener("pointermove", function(e){
      if (!active) return;
      if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 7) return;
      moved = true;
      el.classList.add("dragging");
      var r = stage.getBoundingClientRect();
      el.style.left = ((e.clientX - r.left) / r.width * 100) + "%";
      el.style.top = ((e.clientY - r.top) / r.height * 100) + "%";
    });
    function end(e){
      if (!active) return;
      active = false;
      var idx = Number(el.dataset.index);
      var wasOnPan = idx < onPan[kind];
      el.classList.remove("dragging");
      if (!moved){
        /* Tap: crate fruit goes up, pan fruit comes back. */
        setCount(kind, wasOnPan ? onPan[kind] - 1 : onPan[kind] + 1);
        return;
      }
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width * 100;
      var y = (e.clientY - r.top) / r.height * 100;
      var pan = PAN[kind];
      var overPan = Math.abs(x - pan.x) < 15 && y > 42 && y < 72;
      var overCrate = y > 66 && (kind === "orange" ? x < 34 : x > 66);
      if (overPan && !wasOnPan) setCount(kind, onPan[kind] + 1);
      else if (overCrate && wasOnPan) setCount(kind, onPan[kind] - 1);
      else {
        if ((kind === "orange" && x > 54 && y > 42 && y < 72) ||
            (kind === "apple" && x < 46 && y > 42 && y < 72))
          note(kind === "orange"
            ? "Oranges go on the left pan."
            : "Apples go on the right pan.");
        layout();
      }
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", function(){
      active = false;
      el.classList.remove("dragging");
      layout();
    });
    el.addEventListener("click", function(e){ e.preventDefault(); });
    el.addEventListener("keydown", function(e){
      if (e.key === "Enter" || e.key === " "){
        e.preventDefault();
        var idx = Number(el.dataset.index);
        setCount(kind, idx < onPan[kind] ? onPan[kind] - 1 : onPan[kind] + 1);
      }
    });
  }

  function step(dt){
    elapsed += dt;
    renderHud();
    if (elapsed >= DURATION) finish(false);
  }
  function loop(ts){
    if (state !== "playing"){ raf = null; return; }
    raf = requestAnimationFrame(loop);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    step(dt);
  }
  function startLoop(){
    if (raf === null){
      lastTs = 0;
      raf = requestAnimationFrame(loop);
    }
  }
  function hideEndBits(){
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
  }
  function resetRun(){
    elapsed = 0; balanced = 0; score = 0; settling = false;
    rate = [3,2];
    onPan = {orange:0, apple:0};
    showRate(false);
  }
  function resetIdle(){
    clearTimers();
    state = "idle";
    resetRun();
    note("The market opens — read the board.");
    overlay.hidden = false;
    overlayTitle.textContent = "Today's rate is on the board.";
    overlayText.textContent =
      "Sixty seconds before the market closes. The board shows " +
      "the rate — say 3 oranges = 2 apples. Drag 3 oranges onto " +
      "the left pan and 2 apples onto the right to balance the " +
      "scale. Then the rate moves. Balance six rates. Tap a " +
      "fruit to place it; tap one on the pan to take it back.";
    overlayBtn.textContent = "Start · 60 seconds";
    hideEndBits();
    renderHud();
    setPrimary();
  }
  function startRun(){
    clearTimers();
    resetRun();
    state = "playing";
    overlay.hidden = true;
    hideEndBits();
    note("3 oranges = 2 apples. Load the pans.");
    live.textContent = "Playing. Drag 3 oranges to the left pan and 2 apples to the right pan.";
    beep(587, 0.12, "sine", 0.03);
    renderHud();
    setPrimary();
    startLoop();
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
    overlay.hidden = false;
    overlayTitle.textContent = "Market paused.";
    overlayText.textContent =
      Math.ceil(DURATION - elapsed) + " seconds left · " + balanced +
      " of " + TARGET + " rates balanced · score " + score +
      ". The rate waits — briefly.";
    overlayBtn.textContent = "Resume";
    hideEndBits();
    renderHud();
    setPrimary();
  }
  function resumeGame(){
    if (state !== "paused") return;
    overlay.hidden = true;
    state = "playing";
    setPrimary();
    startLoop();
  }
  function finish(won){
    if (state === "finished") return;
    state = "finished";
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
    var bonus = won ? Math.round(Math.max(0, DURATION - elapsed)) * 5 : 0;
    score += bonus;
    var result = window.Arcade
      ? window.Arcade.completeLevel16(score, won)
      : {record:false, newly:false};
    overlayTitle.textContent = won
      ? "Six rates, all locked in."
      : "The market closed.";
    endScoreLabel.textContent = "Score";
    endScoreVal.textContent = score;
    endScore.hidden = false;
    overlayText.textContent = won
      ? "Every rate balanced before it could move against you" +
        (bonus ? ", with " + bonus + " points for time to spare" : "") +
        "." + (!result.record && bestScore() > score
          ? " Best score: " + bestScore() + "." : "")
      : balanced + " of " + TARGET + " rates balanced. The rate " +
        "keeps moving — load the pans faster, and tap if dragging " +
        "is slow." + (bestScore() > 0
          ? " Best score: " + bestScore() + "." : "");
    lesson.hidden = false;
    newBest.hidden = !result.record;
    overlayBtn.textContent = "Play again";
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = !(won || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(18) >= 0));
    overlay.hidden = false;
    note(won ? "A quiet stall, a balanced scale." : "Crates packed away for today.");
    live.textContent = won
      ? "Finished. Six rates balanced, score " + score + "."
      : "Game over. " + balanced + " of " + TARGET + " rates balanced, score " + score + ".";
    if (won){
      beep(784, 0.16, "sine", 0.035);
      later(function(){ beep(1047, 0.22, "sine", 0.035); }, 140);
    } else {
      beep(262, 0.2, "triangle", 0.03);
    }
    renderHud();
    setPrimary();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 16) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    else startRun();
  }
  overlayBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  primaryBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  restartBtn.addEventListener("click", function(){ startRun(); this.blur(); });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(18);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 16) return;
    if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R"){
      startRun();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 16)
      pauseGame();
  });

  window.Level16 = {
    open: function(){ resetIdle(); },
    stop: function(){
      clearTimers();
      if (state === "playing" || state === "paused") state = "idle";
      setPrimary();
    }
  };
  resetIdle();
})();
/* Level 28 — Host Like a Bank (Chapter 28, asset–liability
   management). Guests arrive at their own times, like promises
   falling due; each dish takes its own time to cook, like an
   asset maturing. Orders never have to be served in order:
   a portion is not tied to one guest when tapped — when it
   finishes cooking it serves itself at once to any open order
   for that food and scores, even if an earlier order is still
   not cooked and even if that guest has not sat down yet.
   Timing still sets the points: ready near the arrival is
   perfect, far too early or late earns less. Five burners and
   patient guests keep it gentle. Serve five of eight to unlock
   Level 30. Portions have no cap: tap a food as often as you
   like — five cook at once, the rest queue for a free burner.
   A portion that finishes with no matching open order is
   crossed out (✕) on its burner and loses 50 points only when
   it finishes cooking, not when it is tapped or queued. The
   whole service is timed: 60 seconds on the clock (the last
   guest arrives at 56s, so their stew must already be on), and
   if a penalty ever takes the score below zero the game ends
   at once — game over, however many guests were served. */
(function(){
  "use strict";
  var HOT = 12;       /* seconds a ready dish stays hot */
  var PATIENCE = 18;  /* seconds a guest waits before leaving */
  var LEAD = 18;      /* ticket appears this long before arrival */
  var TARGET = 5;     /* guests to serve to unlock Level 30 */
  var NO_ORDER_PENALTY = 50; /* lost when a portion cooks with no order */
  var TIME_LIMIT = 60; /* seconds for the whole service */

  var DISHES = {
    soup: {name:"Soup", cook:6, icon:
      '<img decoding="async" src="./assets/chapter28-soup.webp" alt="" aria-hidden="true" />'},
    roast: {name:"Roast", cook:9, icon:
      '<img decoding="async" src="./assets/chapter28-roast.webp" alt="" aria-hidden="true" />'},
    stew: {name:"Stew", cook:13, icon:
      '<img decoding="async" src="./assets/chapter28-stew.webp" alt="" aria-hidden="true" />'}
  };
  /* Arrival times are spaced so a well-matched evening flows:
     short soup, medium roast, long stew started well ahead. */
  var GUESTS = [
    {name:"Mia", img:"./assets/chapter28-guest1.webp",  dish:"soup",  arrive:7,  color:"#b96f45"},
    {name:"Leo", img:"./assets/chapter28-guest2.webp",  dish:"roast", arrive:14, color:"#5f7c8a"},
    {name:"Ana", img:"./assets/chapter28-guest3.webp",  dish:"stew",  arrive:21, color:"#7d9b6a"},
    {name:"Sam", img:"./assets/chapter28-guest4.webp",  dish:"soup",  arrive:28, color:"#8a6a9b"},
    {name:"Ivy", img:"./assets/chapter28-guest5.webp",  dish:"stew",  arrive:35, color:"#c07a8a"},
    {name:"Noah", img:"./assets/chapter28-guest6.webp", dish:"roast", arrive:42, color:"#4d7038"},
    {name:"Eve", img:"./assets/chapter28-guest8.webp",  dish:"soup",  arrive:49, color:"#a85a28"},
    {name:"Max", img:"./assets/chapter28-guest7.webp",  dish:"stew",  arrive:56, color:"#2c4257"}
  ];

  var stage = document.getElementById("stage28");
  var ticketsEl = document.getElementById("tickets28");
  var noteEl = document.getElementById("note28");
  var timeEl = document.getElementById("time28");
  var timeFill = document.getElementById("timeFill28");
  var servedEl = document.getElementById("served28");
  var scoreEl = document.getElementById("score28");
  var bestEl = document.getElementById("best28");
  var burnerEls = [document.getElementById("burner28-0"),
                   document.getElementById("burner28-1"),
                   document.getElementById("burner28-2"),
                   document.getElementById("burner28-3"),
                   document.getElementById("burner28-4")];
  var overlay = document.getElementById("overlay28");
  var overlayTitle = document.getElementById("overlayTitle28");
  var overlayText = document.getElementById("overlayText28");
  var overlayBtn = document.getElementById("overlayBtn28");
  var endScore = document.getElementById("endScore28");
  var endScoreVal = document.getElementById("endScoreVal28");
  var lesson = document.getElementById("lesson28");
  var newBest = document.getElementById("newBest28");
  var qrCard = document.getElementById("qrCard28");
  var unlockBanner = document.getElementById("unlockBanner28");
  var nextBtn = document.getElementById("nextBtn28");
  var primaryBtn = document.getElementById("primary28");
  var restartBtn = document.getElementById("restart28");
  var live = document.getElementById("live28");
  var dishKey = document.getElementById("dishKey28");
  /* Empty burner: just the ring. Occupied: the food itself. */
  var BURNER_ICON =
    '<svg viewBox="0 0 56 56" aria-hidden="true">' +
    '<circle cx="28" cy="28" r="24" fill="#2c3742" stroke="#8fa0ae" stroke-width="2.4"/>' +
    '<circle cx="28" cy="28" r="16.5" fill="none" stroke="#5d7182" stroke-width="3"/>' +
    '<circle cx="28" cy="28" r="8.5" fill="none" stroke="#8fa0ae" stroke-width="3"/>' +
    '<path d="M28 6v9M28 41v9M6 28h9M41 28h9" stroke="#46586a" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="28" cy="28" r="2.6" fill="#c8d4dc"/></svg>';
  dishKey.innerHTML = ["soup","roast","stew"].map(function(k){
    return '<span>' + DISHES[k].icon + DISHES[k].cook + 's</span>';
  }).join("");
  var foodBtns = {};
  ["soup","roast","stew"].forEach(function(k){
    var el = document.querySelector('.foodbtn28[data-dish="' + k + '"]');
    el.querySelector(".f-food").innerHTML = DISHES[k].icon;
    el.querySelector(".f-sec").textContent = DISHES[k].cook + "s";
    foodBtns[k] = {el:el, badge:el.querySelector(".f-count")};
  });

  var state = "idle"; /* idle | playing | paused | finished */
  var guests = [];
  var extras = [];  /* every portion tapped — generic, no cap,
                       matched to an open order only when cooked */
  var queue = [];   /* portions waiting for a free burner, FIFO */
  var extraSeq = 0;
  var score = 0, served = 0, perfect = 0;
  var elapsed = 0, lastTs = 0, raf = null, finishScheduled = false;
  var timeouts = [];

  var audio = null;
  function beep(freq, dur, type, gain){
    try{
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.03, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dur);
    }catch(e){}
  }
  function later(fn, ms){
    var id = setTimeout(fn, ms);
    timeouts.push(id);
    return id;
  }
  function clearTimers(){
    timeouts.forEach(clearTimeout);
    timeouts = [];
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
  }
  function note(text){ noteEl.textContent = text; }
  function ceilSec(x){ return Math.max(0, Math.ceil(x)); }

  function freshGuests(){
    return GUESTS.map(function(g){
      return {name:g.name, img:g.img, dish:g.dish, arrive:g.arrive, color:g.color,
              status:"pending", arrived:false, hideAt:0, el:null,
              statusEl:null, barEl:null};
    });
  }
  function buildTickets(){
    ticketsEl.innerHTML = "";
    guests.forEach(function(g){
      var d = DISHES[g.dish];
      var b = document.createElement("div");
      b.className = "ticket28";
      b.setAttribute("aria-hidden", "true");
      b.style.setProperty("--g", g.color);
      b.innerHTML =
        '<span class="t-row" aria-hidden="true">' +
        '<span class="t-guest"><img decoding="async" src="' + g.img + '" alt="" /></span>' +
        '<span class="t-food">' + d.icon + '</span></span>' +
        '<span class="t-badge" aria-hidden="true"></span>' +
        '<span class="t-bar" aria-hidden="true"><i></i></span>';
      ticketsEl.appendChild(b);
      g.el = b;
      g.statusEl = b.querySelector(".t-badge");
      g.barEl = b.querySelector(".t-bar i");
    });
  }
  function freeBurner(){
    for (var i = 0; i < burnerEls.length; i++){
      var busy = extras.some(function(p){
        return p.burner === i &&
          (p.status === "cooking" || p.status === "ready");
      });
      if (!busy) return i;
    }
    return -1;
  }
  /* Start queued portions on any free burners, oldest first.
     The queue itself has no limit. */
  function promoteQueue(){
    while (queue.length){
      var b = freeBurner();
      if (b < 0) return;
      var p = queue.shift();
      if (p.status !== "queued") continue;
      p.burner = b;
      p.status = "cooking";
      p.readyAt = elapsed + DISHES[p.dish].cook;
    }
  }
  function renderHud(){
    var left = Math.max(0, TIME_LIMIT - elapsed);
    timeEl.textContent = Math.ceil(left);
    timeFill.style.transform = "scaleX(" + (left / TIME_LIMIT) + ")";
    var low = state === "playing" && left <= 10;
    timeEl.classList.toggle("low", low);
    timeFill.classList.toggle("low", low);
    stage.classList.toggle("time-low28", low);
    servedEl.textContent = served;
    scoreEl.textContent = score;
    scoreEl.classList.toggle("neg", score < 0);
    bestEl.textContent = window.Arcade ? (window.Arcade.store.best28 || 0) : 0;
  }
  function setPrimary(){
    primaryBtn.textContent =
      state === "playing" ? "Pause" :
      state === "paused" ? "Resume" :
      state === "finished" ? "Play again" : "Start";
  }
  function pop(text, good, left, top){
    var el = document.createElement("span");
    el.className = "pop" + (good ? " good" : " bad");
    el.textContent = text;
    el.style.left = (left != null ? left : 40 + Math.random() * 20) + "%";
    el.style.top = (top != null ? top : 46) + "%";
    stage.appendChild(el);
    later(function(){ el.remove(); }, 900);
  }

  /* The only cooking tap: a large food button at the bottom.
     No cap on portions — every tap cooks one more, and the same
     food can cook on several burners at once. A portion is not
     tied to a guest or to ticket order: when it finishes it
     serves any open order for that food (see update), so a
     later order scores even while an earlier one is still not
     cooked. Only if no open order matches at the moment it
     finishes does it lose NO_ORDER_PENALTY, shown then as a
     red ✕ over that food on its burner with a ✕ −50 pop.
     Tapping and queueing cost nothing. Five burners cook at a
     time and any further portions queue, starting by
     themselves as burners free up. Serving is automatic. */
  function cookDish(dish){
    if (state !== "playing") return;
    var d = DISHES[dish];
    var p = {name:"Portion " + (++extraSeq), dish:dish,
             color:"#8a7a63", status:"queued", burner:-1,
             readyAt:0, clearAt:0, servedTo:null};
    extras.push(p);
    queue.push(p);
    promoteQueue();
    var open = guests.filter(function(g){
      return g.dish === dish && g.status === "idle";
    }).length;
    if (p.status === "queued"){
      note("Queued · " + queue.length);
      live.textContent = d.name + " queued, " + queue.length +
        " waiting for a burner. No limit — tap again for another. " +
        "When cooked it serves any open " + d.name + " order, " +
        "in any order.";
    } else {
      note("Cooking…");
      live.textContent = "Cooking " + d.name + ", ready in " +
        d.cook + " seconds. It serves itself to any open " +
        d.name + " order when cooked — orders need not be " +
        "served in order." +
        (open ? "" : " No open order for " + d.name +
          " right now — minus " + NO_ORDER_PENALTY +
          " points if there is still none when it finishes." +
          (score < NO_ORDER_PENALTY
            ? " That would take your score below zero — game over."
            : ""));
    }
    beep(523, 0.1, "sine", 0.025);
    render();
  }
  function serve(g, p){
    var d = DISHES[g.dish];
    /* Points by timing alone: ready near the arrival is
       perfect, far too early (it would go cold waiting) or
       late earns less — but a cooked portion matching any
       open order always scores at once, whatever earlier
       orders are still outstanding. */
    var delta = p.readyAt - g.arrive;
    var points, label;
    if (delta < -HOT){ points = 30; label = "Early"; }
    else if (delta >= -5 && delta <= 4){ points = 150; label = "Perfect"; }
    else if (delta <= 10){ points = 110; label = "Hot"; }
    else { points = 70; label = "Late"; }
    g.status = "served";
    g.hideAt = elapsed + 1.1;
    served++;
    if (label === "Perfect") perfect++;
    score += points;
    pop("+" + points, points >= 110,
        p.burner >= 0 ? 11.3 + p.burner * 19.4 : 50, 65);
    if (label === "Perfect"){
      note("Perfect ✓ — " + g.name);
      beep(880, 0.16, "sine", 0.035);
      later(function(){ beep(1175, 0.2, "sine", 0.03); }, 120);
    } else if (label === "Hot"){
      note("Hot ✓ — " + g.name);
      beep(784, 0.14, "sine", 0.03);
    } else if (label === "Late"){
      note("Served late — " + g.name);
      beep(440, 0.16, "triangle", 0.03);
    } else {
      note("Served early — " + g.name);
      beep(294, 0.18, "triangle", 0.03);
    }
    live.textContent = label + ". Served " + served + " of 8. Score " + score + ".";
    renderHud();
    checkEnd();
  }
  function guestLeaves(g){
    g.status = "left";
    g.hideAt = elapsed + 1.1;
    pop("✕", false);
    note(g.name + " left hungry");
    beep(196, 0.24, "triangle", 0.03);
    live.textContent = g.name + " left hungry. Served " + served + " of 8.";
    checkEnd();
  }
  function checkEnd(){
    if (state !== "playing") return;
    var done = guests.every(function(g){
      return g.status === "served" || g.status === "left";
    });
    if (done && !finishScheduled){
      finishScheduled = true;
      later(function(){ finishScheduled = false; finish(); }, 650);
    }
  }

  /* A portion has just finished cooking with no open order:
     this is the moment the −50 lands — the food on its burner
     gets a big red cross (render, "wasted" phase), a ✕ −50 pop
     rises over that burner, and the food button shakes. If the
     deduction takes the score below zero, the game is over on
     the spot. Called once per portion, on its cooking → ready
     transition in update. */
  function penalizeCookedNoOrder(p){
    score -= NO_ORDER_PENALTY;
    renderHud();
    var btn = foodBtns[p.dish].el;
    btn.classList.remove("shake");
    void btn.offsetWidth;
    btn.classList.add("shake");
    later(function(){ btn.classList.remove("shake"); }, 360);
    pop("✕ −" + NO_ORDER_PENALTY,
        false,
        p.burner >= 0 ? 11.3 + p.burner * 19.4
                      : p.dish === "soup" ? 18 : p.dish === "roast" ? 50 : 82,
        65);
    note("No order ✕ −" + NO_ORDER_PENALTY);
    live.textContent = DISHES[p.dish].name +
      " finished cooking with no open order — marked with a cross, minus " +
      NO_ORDER_PENALTY + " points. Score " + score + ".";
    beep(196, 0.2, "triangle", 0.035);
    if (score < 0) finish("negative");
  }

  function update(){
    guests.forEach(function(g){
      if (g.status === "pending" && elapsed >= g.arrive - LEAD)
        g.status = "idle";
      if (!g.arrived && elapsed >= g.arrive &&
          g.status !== "served" && g.status !== "left"){
        g.arrived = true;
        if (state === "playing" && g.status === "idle")
          note(g.name + " here — start!");
      }
      if (g.status === "idle" && elapsed >= g.arrive + PATIENCE)
        guestLeaves(g);
    });
    /* Portions finish in whatever order they cook — ticket
       order never gates serving. The moment one is cooked it
       takes any open order for that food and scores at once,
       even if an earlier order is still not cooked and even
       if that guest has not arrived yet. Only a portion that
       finishes with no matching open order is crossed out
       and loses NO_ORDER_PENALTY, at that moment — not at
       tap or queue time. Either way the finished food is
       shown briefly (✓ served / ✕ wasted) before its burner
       frees up. */
    extras.forEach(function(p){
      if (p.status === "cooking" && elapsed >= p.readyAt){
        p.status = "ready";
        p.clearAt = elapsed + 1.0;
        var g = null;
        guests.forEach(function(x){
          if (x.dish === p.dish && x.status === "idle" &&
              (!g || x.arrive < g.arrive)) g = x;
        });
        if (g){
          p.servedTo = g;
          p.color = g.color;
          if (state === "playing") serve(g, p);
          else { g.status = "served"; g.hideAt = elapsed + 1.1; }
        } else if (state === "playing"){
          penalizeCookedNoOrder(p);
        }
      }
      if (p.status === "ready" && elapsed >= p.clearAt){
        p.status = "done";
        p.burner = -1;
      }
    });
    extras = extras.filter(function(p){ return p.status !== "done"; });
    promoteQueue();
  }

  function render(){
    guests.forEach(function(g){
      var d = DISHES[g.dish];
      var show = g.status !== "pending" &&
        !((g.status === "served" || g.status === "left") &&
          elapsed > g.hideAt);
      g.el.hidden = !show;
      if (!show) return;
      var cls = "ticket28", status = "", frac = 0;
      if (g.status === "idle"){
        var startIn = (g.arrive - d.cook) - elapsed;
        if (elapsed >= g.arrive){
          cls += " waiting";
          status = "!";
          frac = 1 - (elapsed - g.arrive) / PATIENCE;
        } else if (startIn <= 0){
          cls += " startnow";
          status = "▶";
          frac = 1;
        } else {
          if (startIn <= 3) cls += " soon";
          status = "";
          frac = 1 - startIn / (LEAD - d.cook);
        }
      } else if (g.status === "served"){
        cls += " done ready";
        status = "✓";
        frac = 1;
      } else if (g.status === "left"){
        cls += " done cold";
        status = "✕";
        frac = 0;
      }
      g.el.className = cls;
      g.statusEl.textContent = status;
      g.barEl.style.width = Math.max(0, Math.min(1, frac)) * 100 + "%";
    });
    burnerEls.forEach(function(el, i){
      var p = null;
      extras.forEach(function(x){
        if (x.burner === i &&
            (x.status === "cooking" || x.status === "ready")) p = x;
      });
      if (!p){
        if (el._sig !== "free"){
          el._sig = "free";
          el.className = "burner28";
          el.innerHTML =
            '<span class="b-ring" aria-hidden="true">' + BURNER_ICON + '</span>' +
            '<span class="b-bar" aria-hidden="true"><i></i></span>';
        }
        return;
      }
      var d = DISHES[p.dish];
      /* Cooked with an open order is a ✓ and scores at once,
         in any ticket order; cooked with no open order is a
         cross, never a ✓. */
      var phase = p.status === "cooking" ? "cooking"
        : p.servedTo ? "served" : "wasted";
      var sig = p.name + ":" + phase;
      var badge, frac;
      if (phase === "wasted"){
        badge = "✕";
        frac = 1;
      } else if (phase === "served"){
        badge = "✓";
        frac = 1;
      } else {
        badge = "";
        frac = 1 - (p.readyAt - elapsed) / d.cook;
      }
      if (el._sig !== sig){
        el._sig = sig;
        el.className = "burner28 " +
          (phase === "cooking" ? "cooking" : phase === "wasted" ? "wasted"
           : "ready serve");
        el.innerHTML =
          '<span class="b-dot" style="background:' + p.color + '" aria-hidden="true"></span>' +
          '<span class="b-food" aria-hidden="true">' + d.icon + '</span>' +
          (phase === "wasted"
            ? '<span class="b-cross" aria-hidden="true">✕</span>' : '') +
          '<span class="b-badge" aria-hidden="true"></span>' +
          '<span class="b-bar" aria-hidden="true"><i></i></span>';
        el._badge = el.querySelector(".b-badge");
        el._bar = el.querySelector(".b-bar i");
      }
      if (el._badge) el._badge.textContent = badge;
      if (el._bar) el._bar.style.width =
        Math.max(0, Math.min(1, frac)) * 100 + "%";
    });
    renderFoods();
  }
  function renderFoods(){
    ["soup","roast","stew"].forEach(function(k){
      var f = foodBtns[k];
      var startNow = false, arrived = false, active = 0, open = 0;
      guests.forEach(function(g){
        if (g.dish !== k || g.status !== "idle") return;
        open++;
        if (elapsed >= g.arrive - DISHES[k].cook) startNow = true;
        if (elapsed >= g.arrive) arrived = true;
      });
      /* Badge counts portions on the go — queued, cooking or
         just finished. It only grows as you tap; there is no
         maximum, and the button never dims or switches off.
         The ▶ / waiting highlight only shows while open orders
         outnumber portions already on the go, so it never
         invites a portion that would finish with no order. */
      extras.forEach(function(p){
        if (p.dish === k && (p.status === "queued" ||
            p.status === "cooking" || p.status === "ready")) active++;
      });
      var uncovered = open > active;
      f.el.classList.toggle("none", false);
      f.el.classList.toggle("startnow", startNow && uncovered && state === "playing");
      f.el.classList.toggle("waiting", arrived && uncovered && state === "playing");
      f.badge.textContent = active;
      f.badge.hidden = active === 0;
      f.el.setAttribute("aria-label", "Cook " + DISHES[k].name + ", " +
        DISHES[k].cook + " seconds. Tap as many times as you like — " +
        "no limit; portions queue for a free burner. When cooked, " +
        "a portion serves any open " + DISHES[k].name + " order and " +
        "scores at once — orders need not be served in order." +
        (state === "playing" && !uncovered
          ? " No uncovered open order for " + DISHES[k].name +
            " right now — a portion finishing with no open order " +
            "loses " + NO_ORDER_PENALTY + " points."
          : "") +
        (active ? " " + active + (active > 1 ? " portions" : " portion") +
          " on the go." : ""));
    });
  }

  function loop(ts){
    if (state !== "playing") return;
    if (!lastTs) lastTs = ts;
    elapsed += Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;
    /* Update first, so a portion finishing right at the limit
       still serves (or is penalised) before time is called.
       If every guest was already dealt with, that finish is
       already scheduled and the clock does not override it. */
    update();
    renderHud();
    render();
    if (state === "playing" && elapsed >= TIME_LIMIT && !finishScheduled)
      finish("time");
    if (state === "playing") raf = requestAnimationFrame(loop);
  }
  function startRun(){
    clearTimers();
    guests = freshGuests();
    extras = []; queue = [];
    buildTickets();
    score = 0; served = 0; perfect = 0; elapsed = 0; lastTs = 0;
    finishScheduled = false;
    state = "playing";
    dishKey.hidden = true;
    overlay.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    lesson.hidden = true;
    endScore.hidden = true;
    newBest.hidden = true;
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    note("▶");
    live.textContent = "Dinner service started. Eight guests, " +
      TIME_LIMIT + " seconds. Serve at least five. If a penalty " +
      "takes your score below zero, game over.";
    renderHud();
    update();
    render();
    setPrimary();
    raf = requestAnimationFrame(loop);
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
    overlayTitle.textContent = "Paused.";
    overlayText.textContent = "Served " + served + "/8 · Score " + score +
      " · " + Math.ceil(Math.max(0, TIME_LIMIT - elapsed)) +
      "s left. Paused — nothing cooks.";
    endScore.hidden = true;
    lesson.hidden = true;
    qrCard.hidden = true;
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    dishKey.hidden = true;
    overlayBtn.textContent = "Resume";
    overlay.hidden = false;
    setPrimary();
  }
  function resumeGame(){
    if (state !== "paused") return;
    state = "playing";
    lastTs = 0;
    overlay.hidden = true;
    setPrimary();
    checkEnd();
    raf = requestAnimationFrame(loop);
  }
  /* reason: undefined = every guest served or left; "time" =
     the 60 seconds ran out (still a win at five served);
     "negative" = a penalty took the score below zero, which
     is game over at once and never unlocks the next level. */
  function finish(reason){
    if (state !== "playing") return;
    state = "finished";
    if (raf !== null){ cancelAnimationFrame(raf); raf = null; }
    var won = reason !== "negative" && served >= TARGET;
    var result = window.Arcade
      ? window.Arcade.completeLevel28(score, won)
      : {record:false, newly:false};
    overlayTitle.textContent = reason === "negative" ? "Game over."
      : reason === "time" ? "Time's up."
      : won
        ? (perfect >= 4 ? "Perfect evening." : "Everyone fed.")
        : "Too many hungry.";
    endScoreVal.textContent = score;
    endScore.hidden = false;
    overlayText.textContent =
      (reason === "negative" ? "Score below 0. " : "") +
      "Served " + served + "/8 · " + perfect + " perfect." +
      (won ? "" : " Serve " + TARGET + " to unlock next.");
    lesson.hidden = false;
    newBest.hidden = !(result.record && score > 0);
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !result.newly;
    nextBtn.hidden = !(won || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(30) >= 0));
    dishKey.hidden = true;
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    note(reason === "negative" ? "Game over ✕"
      : reason === "time" ? "Time's up"
      : won ? "Well hosted ✓" : "Uneven evening");
    live.textContent =
      (reason === "negative"
        ? "Game over — your score fell below zero. "
        : reason === "time"
          ? "Time's up. " + (won ? "" : "Game over. ")
          : won ? "Finished. " : "Game over. ") +
      "Served " + served + " of 8, score " + score + ".";
    if (won){
      beep(784, 0.16, "sine", 0.035);
      later(function(){ beep(1047, 0.22, "sine", 0.035); }, 140);
    } else {
      beep(262, 0.2, "triangle", 0.03);
    }
    renderHud();
    render();
    setPrimary();
  }
  function resetIdle(){
    clearTimers();
    guests = freshGuests();
    extras = []; queue = [];
    buildTickets();
    score = 0; served = 0; perfect = 0; elapsed = 0; lastTs = 0;
    finishScheduled = false;
    state = "idle";
    overlayTitle.textContent = "Any order, any time.";
    overlayText.textContent = TIME_LIMIT +
      " seconds · tap food ▶ · ✓ any order · no order ✕ −50 · " +
      "score below 0 = game over · serve 5/8";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "Start · " + TIME_LIMIT + " seconds";
    dishKey.hidden = false;
    overlay.hidden = false;
    note("Table set");
    renderHud();
    update();
    render();
    setPrimary();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 28) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    else startRun();
  }
  overlayBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  primaryBtn.addEventListener("click", function(){ primaryAction(); this.blur(); });
  restartBtn.addEventListener("click", function(){ startRun(); this.blur(); });
  ["soup","roast","stew"].forEach(function(k){
    foodBtns[k].el.addEventListener("click", function(){
      cookDish(k);
      this.blur();
    });
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(30);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 28) return;
    if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R"){
      startRun();
    } else if (e.key === "1"){
      cookDish("soup");
    } else if (e.key === "2"){
      cookDish("roast");
    } else if (e.key === "3"){
      cookDish("stew");
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 28)
      pauseGame();
  });

  window.Level28 = {
    open: function(){ resetIdle(); },
    stop: function(){
      clearTimers();
      if (state === "playing" || state === "paused") state = "idle";
      setPrimary();
    }
  };
  resetIdle();
})();
/* Level 37 — Guessing What They Need (Chapter 37, basis risk).
   Ten rounds with the cat in her box. Each round she wants one
   thing — a pet, food, or the gift opened — and her thought
   bubble hints at it: purr arcs, an empty bowl, a bow. Guess
   right for hearts and +100 (streaks add a little more); guess
   wrong and lose 50 while she shows what she wanted. */
(function(){
  "use strict";
  var stage = document.getElementById("stage37");
  var overlay = document.getElementById("overlay37");
  var overlayTitle = document.getElementById("overlayTitle37");
  var overlayText = document.getElementById("overlayText37");
  var overlayBtn = document.getElementById("overlayBtn37");
  var primaryBtn = document.getElementById("primary37");
  var restartBtn = document.getElementById("restart37");
  var roundEl = document.getElementById("round37");
  var heartsEl = document.getElementById("hearts37");
  var scoreEl = document.getElementById("score37");
  var bestEl = document.getElementById("best37");
  var endScore = document.getElementById("endScore37");
  var endScoreVal = document.getElementById("endScoreVal37");
  var lesson = document.getElementById("lesson37");
  var newBest = document.getElementById("newBest37");
  var qrCard = document.getElementById("qrCard37");
  var unlockBanner = document.getElementById("unlockBanner37");
  var nextBtn = document.getElementById("nextBtn37");
  var bubble = document.getElementById("bubble37");
  var note = document.getElementById("note37");
  var heartsLayer = document.getElementById("heartsLayer37");
  var live = document.getElementById("live37");
  var cues = {
    pet: document.getElementById("cuePet37"),
    feed: document.getElementById("cueFeed37"),
    gift: document.getElementById("cueGift37")
  };
  var btns = {};
  Array.prototype.forEach.call(
    stage.querySelectorAll(".actbtn37"), function(b){
      btns[b.getAttribute("data-want")] = b;
    });

  /* Illustrated vignettes in the scene's own style — the same
     art in the thought bubble and on the guess buttons. */
  var ART = {
    pet: "./assets/chapter37-pet.webp",
    feed: "./assets/chapter37-feed.webp",
    gift: "./assets/chapter37-gift.webp"
  };
  var LABEL = {pet:"a pet", feed:"food", gift:"the gift opened"};
  Object.keys(btns).forEach(function(k){
    btns[k].querySelector(".a-icon").innerHTML =
      '<img decoding="async" src="' + ART[k] + '" alt="" aria-hidden="true" />';
  });

  var ROUNDS = 10;
  var state = "idle"; /* idle | playing | feedback | done */
  var round = 0, score = 0, hearts = 0, streak = 0, want = null;
  var queue = [], timers = [];

  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function clearTimers(){
    timers.forEach(clearTimeout); timers = [];
  }
  function best(){
    return window.Arcade ? (window.Arcade.store.best37 || 0) : 0;
  }
  function render(){
    roundEl.textContent = round > 0 ? String(Math.min(round, ROUNDS)) : "–";
    heartsEl.textContent = String(hearts);
    scoreEl.textContent = String(score);
    scoreEl.classList.toggle("neg", score < 0);
    bestEl.textContent = best() > 0 ? String(best()) : "—";
  }
  function setButtons(enabled){
    Object.keys(btns).forEach(function(k){ btns[k].disabled = !enabled; });
  }
  function clearMarks(){
    Object.keys(btns).forEach(function(k){
      btns[k].classList.remove("right", "wrong", "reveal");
    });
  }
  function hideCues(){
    Object.keys(cues).forEach(function(k){ cues[k].classList.remove("on"); });
  }
  function pop(text, good){
    var el = document.createElement("div");
    el.className = "pop" + (good ? " good" : " bad");
    el.textContent = text;
    el.style.left = "57%";
    el.style.top = "44%";
    stage.appendChild(el);
    later(function(){ el.remove(); }, 900);
  }
  function burstHearts(n){
    for (var i = 0; i < n; i++){
      var h = document.createElement("span");
      h.className = "heart37";
      h.innerHTML = '<svg viewBox="0 0 24 22" aria-hidden="true">' +
        '<path d="M12 20C5 14.5 2 10.8 2 7.2 2 3.9 4.4 1.6 7.2 1.6c2 0 3.8 1.2 4.8 3 1-1.8 2.8-3 4.8-3C19.6 1.6 22 3.9 22 7.2c0 3.6-3 7.3-10 12.8Z" fill="' +
        (i % 2 ? "#d99aab" : "#c94f6d") + '"/>' +
        '<ellipse cx="7.6" cy="6.4" rx="2.6" ry="1.7" fill="#fff" opacity=".38" transform="rotate(-24 7.6 6.4)"/></svg>';
      h.style.setProperty("--dx", ((i - (n - 1) / 2) * 7) + "cqw");
      h.style.setProperty("--rot", ((i - (n - 1) / 2) * 9) + "deg");
      h.style.animationDelay = (i * 0.09) + "s";
      heartsLayer.appendChild(h);
      (function(el){ later(function(){ el.remove(); }, 1600); })(h);
    }
  }
  var audioCtx = null;
  function tone(freq, dur, delay){
    try{
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + dur + 0.05);
    }catch(e){ /* sound is a nicety, never a blocker */ }
  }

  function makeQueue(){
    var bag = ["pet","pet","pet","pet","feed","feed","feed",
               "gift","gift","gift"];
    for (var tries = 0; tries < 60; tries++){
      for (var i = bag.length - 1; i > 0; i--){
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp;
      }
      var ok = true;
      for (var k = 2; k < bag.length; k++)
        if (bag[k] === bag[k - 1] && bag[k] === bag[k - 2]) ok = false;
      if (ok) break;
    }
    return bag;
  }

  function nextRound(){
    round++;
    if (round > ROUNDS){ finish(); return; }
    want = queue[round - 1];
    state = "playing";
    clearMarks(); hideCues();
    stage.classList.remove("react", "miss");
    note.hidden = true;
    bubble.innerHTML =
      '<img decoding="async" src="' + ART[want] + '" alt="" aria-hidden="true" />';
    bubble.hidden = false;
    bubble.classList.remove("in");
    void bubble.offsetWidth;
    bubble.classList.add("in");
    cues[want].classList.add("on");
    setButtons(true);
    primaryBtn.textContent = "Round " + round;
    primaryBtn.disabled = true;
    render();
    live.textContent = "Round " + round + " of " + ROUNDS +
      ". The cat is thinking. Guess: pet, feed, or gift.";
  }

  function guess(k){
    if (state !== "playing") return;
    state = "feedback";
    setButtons(false);
    if (k === want){
      streak++;
      var pts = 100 + Math.min(streak - 1, 4) * 20;
      score += pts;
      hearts++;
      btns[k].classList.add("right");
      stage.classList.add("react");
      burstHearts(5);
      pop("+" + pts, true);
      note.textContent = "♥ She wanted " + LABEL[want] + ".";
      note.classList.remove("bad");
      note.hidden = false;
      tone(660, 0.16, 0); tone(880, 0.22, 0.1);
      live.textContent = "Right — she wanted " + LABEL[want] +
        ". Plus " + pts + " points.";
    } else {
      streak = 0;
      score -= 50;
      btns[k].classList.add("wrong");
      stage.classList.add("miss");
      btns[want].classList.add("reveal");
      pop("−50", false);
      note.textContent = "She wanted " + LABEL[want] + ".";
      note.classList.add("bad");
      note.hidden = false;
      tone(220, 0.22, 0);
      live.textContent = "Wrong — she wanted " + LABEL[want] +
        ". Minus 50 points.";
    }
    render();
    later(function(){
      bubble.hidden = true;
      hideCues();
      nextRound();
    }, 1500);
  }

  function finish(){
    state = "done";
    want = null;
    bubble.hidden = true;
    stage.classList.remove("react", "miss");
    hideCues(); clearMarks(); setButtons(false);
    note.hidden = true;
    var res = window.Arcade
      ? window.Arcade.completeLevel37(score)
      : {record:false, newly:false};
    overlayTitle.textContent =
      hearts >= 8 ? "You read her well." :
      hearts >= 5 ? "Close, most of the time." :
                    "Cats keep their secrets.";
    endScoreVal.textContent = String(score);
    endScore.hidden = false;
    overlayText.textContent = "Hearts " + hearts + " / " + ROUNDS +
      " — the bubble pointed close; the cat decided.";
    lesson.hidden = false;
    newBest.hidden = !res.record;
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !res.newly;
    nextBtn.hidden = false;
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    primaryBtn.textContent = "Play again";
    primaryBtn.disabled = false;
    render();
    live.textContent = "Finished. Score " + score + ", hearts " +
      hearts + " of " + ROUNDS + ".";
  }

  function startRun(){
    clearTimers();
    round = 0; score = 0; hearts = 0; streak = 0;
    queue = makeQueue();
    overlay.hidden = true;
    qrCard.classList.remove("show");
    heartsLayer.innerHTML = "";
    nextRound();
  }
  function resetIdle(){
    clearTimers();
    state = "idle";
    round = 0; score = 0; hearts = 0; streak = 0; want = null;
    bubble.hidden = true;
    note.hidden = true;
    hideCues(); clearMarks(); setButtons(false);
    heartsLayer.innerHTML = "";
    overlayTitle.textContent = "What does she want?";
    overlayText.textContent =
      "Read the thought bubble, then tap Pet, Feed or Gift. " +
      "Right: hearts, +100. Wrong: −50.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "Start · Round 1";
    overlay.hidden = false;
    primaryBtn.textContent = "Start";
    primaryBtn.disabled = false;
    render();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 37) return;
    if (state === "playing" || state === "feedback") return;
    startRun();
  }
  overlayBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  primaryBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 37) return;
    startRun(); this.blur();
  });
  Object.keys(btns).forEach(function(k){
    btns[k].addEventListener("click", function(){
      guess(k); this.blur();
    });
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(38);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 37) return;
    if (e.key === "1") guess("pet");
    else if (e.key === "2") guess("feed");
    else if (e.key === "3") guess("gift");
    else if (e.key === "r" || e.key === "R") startRun();
  });

  window.Level37 = {
    open: function(){ resetIdle(); },
    stop: function(){
      clearTimers();
      if (state === "playing" || state === "feedback") state = "idle";
      setButtons(false);
    }
  };
  resetIdle();
})();
/* Level 38 — Speedometer and Dashboard Lights (Chapter 38,
   KPIs / KRIs). A dusk drive in the supplied illustration,
   with the road itself alive through the windscreen: dashes,
   posts and trees stream past in step with the speed, the
   painted needle reads the real speed, and the dashboard
   trembles and sways as the car goes. The car cruises on
   its own, holding Drive speeds it up.
   Fuel falls and the car wears down over bumps. The fuel
   light flashing means pull in for petrol; the breakdown
   light flashing means pull in for repairs. Act on a light
   promptly for a bonus; ignore it too long and the tank runs
   dry or the car breaks down and stops — game over. Reach
   60 km to finish. Score is distance, with a time bonus. */
(function(){
  "use strict";
  var stage = document.getElementById("stage38");
  var scene = document.getElementById("scene38");
  var overlay = document.getElementById("overlay38");
  var overlayTitle = document.getElementById("overlayTitle38");
  var overlayText = document.getElementById("overlayText38");
  var overlayBtn = document.getElementById("overlayBtn38");
  var primaryBtn = document.getElementById("primary38");
  var restartBtn = document.getElementById("restart38");
  var distEl = document.getElementById("dist38");
  var timeEl = document.getElementById("time38");
  var scoreEl = document.getElementById("score38");
  var bestEl = document.getElementById("best38");
  var speedEl = document.getElementById("speed38");
  var fuelFill = document.getElementById("fuelFill38");
  var condFill = document.getElementById("condFill38");
  var fuelLamp = document.getElementById("fuelLamp38");
  var condLamp = document.getElementById("condLamp38");
  var petrolBtn = document.getElementById("petrolBtn38");
  var driveBtn = document.getElementById("driveBtn38");
  var repairBtn = document.getElementById("repairBtn38");
  var note = document.getElementById("note38");
  var endScore = document.getElementById("endScore38");
  var endScoreVal = document.getElementById("endScoreVal38");
  var lesson = document.getElementById("lesson38");
  var newBest = document.getElementById("newBest38");
  var qrCard = document.getElementById("qrCard38");
  var unlockBanner = document.getElementById("unlockBanner38");
  var nextBtn = document.getElementById("nextBtn38");
  var live = document.getElementById("live38");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var GOAL = 60;            /* km to the destination */
  var CRUISE = 78, FAST = 112;
  var TIME_SCALE = 55;      /* one real second, 55 road seconds */
  var FUEL_WARN = 30, COND_WARN = 38;

  var state = "idle"; /* idle | driving | stopping | paused | done */
  var pausedFrom = "driving";
  var distance = 0, elapsed = 0, bonus = 0, stops = 0;
  var fuel = 58, condition = 92, speed = 0;
  var held = false, stopKind = null, stopLeft = 0;
  var wearIn = 6, fuelWarnAt = null, condWarnAt = null;
  var noteUntil = 0, rafId = null, lastTs = null, timers = [];
  /* The moving road. `travelled` is road distance in dash
     lengths, advanced only by the car's actual speed, so the
     markings, posts and trees stream past fast when holding
     Drive, ease off as the car pulls in, and freeze when it
     stops. `pull` shifts the road sideways as the car draws
     onto the shoulder at a station or in a breakdown. */
  var road = document.getElementById("road38");
  var rctx = road.getContext("2d");
  var travelled = 0, pull = 0, bumpAt = -99999;
  var signKind = null, signZ = 0, brokenEnd = false;
  var rollId = null, rollLast = null;

  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
  function best(){
    return window.Arcade ? (window.Arcade.store.best38 || 0) : 0;
  }
  function fmtClock(ms){
    var sec = Math.floor(ms / 1000);
    return Math.floor(sec / 60) + ":" +
      (sec % 60 < 10 ? "0" : "") + (sec % 60);
  }
  function scoreNow(finished){
    var sc = Math.round(distance * 10) + bonus - stops * 20;
    if (finished)
      sc += Math.max(0, Math.round((78 - elapsed / 1000) * 4));
    return Math.max(0, sc);
  }
  function fuelWarn(){ return fuel <= FUEL_WARN; }
  function condWarn(){ return condition <= COND_WARN; }

  /* ---- The road through the windscreen, redrawn each frame
     in the illustration's own coordinates. The supplied
     picture (756x1344) is cover-fitted at 50% / 58%, so a
     point (u, v) of the picture lands at a known pixel of
     the stage whatever its size; the sky, hills and distant
     tree line stay as painted, and everything from the
     horizon down — grass, road, dashes, posts, trees — is
     drawn moving. Depth z is dash lengths ahead of the car;
     q = 1/(1+0.8z) is its perspective scale, 1 at the
     dashboard, shrinking to the vanishing point. ---- */
  var VH = 0.378, VB = 0.514; /* horizon / windscreen foot, picture v.
     The painted foot and wiper band sit at v 0.50-0.515, so
     the drawn road runs right down under the wiper; ending
     it higher left a strip of painted road showing as a
     hard seam across the dashboard. */
  function rnd38(n){
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function qOf(z){ return 1 / (1 + 0.8 * Math.max(0, z)); }
  function steer38(){
    if (reducedMotion || speed <= 0) return 0;
    return Math.sin(elapsed / 2600) * 0.013 * (speed / FAST);
  }
  function drawRoad(){
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (road.width !== Math.round(w * dpr) ||
        road.height !== Math.round(h * dpr)){
      road.width = Math.round(w * dpr);
      road.height = Math.round(h * dpr);
    }
    var g = rctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    var s = Math.max(w / 756, h / 1344);
    var dw = 756 * s, dh = 1344 * s;
    var ox = (w - dw) / 2, oy = (h - dh) * 0.58;
    function X(u){ return ox + u * dw; }
    function Y(v){ return oy + v * dh; }
    var sway = steer38() + pull;
    function cx(q){ return 0.635 - 0.075 * q + sway * q; }
    function halfW(q){ return 0.055 + 0.385 * Math.pow(q, 1.1); }
    function yOf(q){ return VH + (VB - VH) * Math.pow(q, 1.35); }
    function poly(pts, fill){
      g.beginPath();
      pts.forEach(function(p, i){
        if (i) g.lineTo(X(p[0]), Y(p[1]));
        else g.moveTo(X(p[0]), Y(p[1]));
      });
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    /* Clip to the windscreen: pillar on the left, dashboard
       along the foot, so passing trees slide behind the
       pillar and under the dash like the real thing. */
    g.save();
    g.beginPath();
    [[0.10,0.078],[1.02,0.078],[1.02,0.504],[0.85,0.512],
     [0.60,0.516],[0.35,0.514],[0.19,0.502],[0.14,0.478],
     [0.085,0.42],[0.05,0.30],[0.035,0.18],[0.055,0.105]]
     .forEach(function(p, i){
      if (i) g.lineTo(X(p[0]), Y(p[1]));
      else g.moveTo(X(p[0]), Y(p[1]));
    });
    g.closePath();
    g.clip();

    /* Grass verges, with mown bands rolling toward the car. */
    var grass = g.createLinearGradient(0, Y(VH), 0, Y(VB));
    grass.addColorStop(0, "#5d6455");
    grass.addColorStop(1, "#4f554a");
    g.fillStyle = grass;
    g.fillRect(X(-0.05), Y(VH), dw * 1.1, (VB - VH) * dh + 2);
    for (var b = 0; b < 6; b++){
      var bz = b * 2 - (travelled % 2);
      if (bz < 0) continue;
      var bq1 = qOf(bz), bq2 = qOf(bz + 1);
      g.fillStyle = "rgba(38,46,34,.10)";
      g.fillRect(X(-0.05), Y(yOf(bq1)), dw * 1.1,
                 Y(yOf(bq2)) - Y(yOf(bq1)));
    }
    /* Grass tufts streaking past on both verges. */
    g.strokeStyle = "rgba(44,54,38,.55)";
    g.lineCap = "round";
    for (var t = 0; t < 22; t++){
      var tz = ((t * 0.83 - travelled) % 18 + 18) % 18;
      if (tz > 8) continue;
      var tq = qOf(tz), tside = rnd38(t * 7 + 2) > 0.5 ? 1 : -1;
      var tx = cx(tq) + tside * (halfW(tq) + 0.02 +
               rnd38(t * 7 + 5) * 0.16 * tq);
      var ty = yOf(tq), th = 0.012 * tq * dh;
      if (th < 1) continue;
      g.lineWidth = Math.max(1, tq * dw * 0.004);
      g.beginPath();
      for (var blade = -1; blade <= 1; blade++){
        g.moveTo(X(tx), Y(ty));
        g.lineTo(X(tx + blade * 0.006 * tq), Y(ty) - th);
      }
      g.stroke();
    }

    /* The road itself: gravel shoulder, then tarmac, both
       sampled down their length so the steering sway bends
       them gently instead of sliding them flat. */
    var steps = [0, 0.07, 0.15, 0.26, 0.42, 0.65, 1];
    function roadPoly(extra, fill){
      var pts = steps.map(function(q){
        return [cx(q) - halfW(q) - extra * q, yOf(q)];
      }).concat(steps.slice().reverse().map(function(q){
        return [cx(q) + halfW(q) + extra * q, yOf(q)];
      }));
      poly(pts, fill);
    }
    roadPoly(0.02, "#8a7d68");
    var tarmac = g.createLinearGradient(0, Y(VH), 0, Y(VB));
    tarmac.addColorStop(0, "#7d746c");
    tarmac.addColorStop(1, "#6e6462");
    roadPoly(0, tarmac);
    /* Faint transverse bands on the tarmac, same rhythm as
       the dashes, so the surface itself is seen to move. */
    for (var rb = 0; rb < 9; rb++){
      var rz = rb - (travelled % 1);
      if (rz <= 0) continue;
      var rq1 = qOf(rz), rq2 = qOf(rz + 0.5);
      poly([[cx(rq1) - halfW(rq1), yOf(rq1)],
            [cx(rq1) + halfW(rq1), yOf(rq1)],
            [cx(rq2) + halfW(rq2), yOf(rq2)],
            [cx(rq2) - halfW(rq2), yOf(rq2)]],
           "rgba(52,46,40,.07)");
    }
    /* Solid edge lines. */
    [-1, 1].forEach(function(side){
      var outer = steps.map(function(q){
        return [cx(q) + side * (halfW(q) - 0.006 * q), yOf(q)];
      });
      var inner = steps.slice().reverse().map(function(q){
        return [cx(q) + side * (halfW(q) - 0.016 * q), yOf(q)];
      });
      poly(outer.concat(inner), "rgba(226,216,194,.92)");
    });
    /* Centre dashes: each is born small at the vanishing
       point, grows, and rushes under the dashboard. */
    for (var d = 0; d < 10; d++){
      var dz = d + 1 - (travelled % 1);
      var dq1 = qOf(Math.max(0, dz - 0.42)), dq2 = qOf(dz);
      var dw1 = 0.003 + 0.007 * dq1, dw2 = 0.003 + 0.007 * dq2;
      poly([[cx(dq1) - dw1, yOf(dq1)], [cx(dq1) + dw1, yOf(dq1)],
            [cx(dq2) + dw2, yOf(dq2)], [cx(dq2) - dw2, yOf(dq2)]],
           "rgba(238,229,205,.95)");
    }

    /* Roadside things, far ones first: reflector posts close
       to the edge, trees and bushes further out, all placed
       by road distance so they pass exactly with the dashes. */
    var things = [];
    for (var p = 0; p < 10; p++){
      var pz = ((p * 2 - travelled) % 20 + 20) % 20;
      if (pz < 8.5) things.push({z: pz, kind: "post", side: -1});
      if (pz < 8.5) things.push({z: pz + 1, kind: "post", side: 1});
    }
    for (var i = 0; i < 12; i++){
      var iz = ((i * 1.5 - travelled) % 18 + 18) % 18;
      if (iz > 9) continue;
      things.push({z: iz, kind: rnd38(i * 3 + 1) < 0.62 ? "tree" : "bush",
                   side: i % 2 ? 1 : -1, seed: i});
    }
    if (signKind && signZ > 0.05 && signZ < 9)
      things.push({z: signZ, kind: "sign", side: 1});
    things.sort(function(a, b2){ return b2.z - a.z; });
    things.forEach(function(o){
      var q = qOf(o.z), baseY = Y(yOf(q));
      if (o.kind === "post"){
        var px = X(cx(q) + o.side * (halfW(q) + 0.018 * q));
        var ph = 0.038 * q * dh, pw = Math.max(1.2, 0.006 * q * dw);
        g.fillStyle = "#e6ddc9";
        g.fillRect(px - pw / 2, baseY - ph, pw, ph);
        g.fillStyle = "#e08a3c";
        g.beginPath();
        g.arc(px, baseY - ph * 0.82, Math.max(1, pw * 0.62), 0, 7);
        g.fill();
        return;
      }
      if (o.kind === "sign"){
        var sx = X(cx(q) + halfW(q) + 0.075 * q);
        var sw = 0.15 * q * dw, sh = sw * 0.62;
        var sy = baseY - 0.075 * q * dh;
        g.fillStyle = "#5c554b";
        g.fillRect(sx - Math.max(1, sw * 0.03), sy, Math.max(2, sw * 0.06),
                   baseY - sy);
        g.beginPath();
        if (g.roundRect) g.roundRect(sx - sw / 2, sy - sh, sw, sh, sw * 0.09);
        else g.rect(sx - sw / 2, sy - sh, sw, sh);
        g.fillStyle = "#f7efdd"; g.fill();
        g.strokeStyle = "#8a6a45"; g.lineWidth = Math.max(1, sw * 0.025);
        g.stroke();
        g.fillStyle = signKind === "fuel" ? "#e8a33d" : "#c9542e";
        g.fillRect(sx - sw / 2, sy - sh, sw, sh * 0.2);
        if (sw > 26){
          g.fillStyle = "#4c3d2a";
          g.font = "600 " + Math.round(sw * 0.17) +
                   "px -apple-system, 'Segoe UI', sans-serif";
          g.textAlign = "center"; g.textBaseline = "middle";
          g.fillText(signKind === "fuel" ? "PETROL" : "REPAIR",
                     sx, sy - sh * 0.38);
        }
        return;
      }
      var margin = 0.035 + rnd38(o.seed * 5 + 3) * 0.085;
      var tx2 = X(cx(q) + o.side * (halfW(q) + margin * Math.pow(q, 0.7)));
      if (o.kind === "bush"){
        var bh = 0.045 * q * dh;
        g.fillStyle = "#46543f";
        [[0, -0.45, 0.62], [-0.55, -0.3, 0.45], [0.55, -0.3, 0.45]]
          .forEach(function(c){
            g.beginPath();
            g.ellipse(tx2 + c[0] * bh, baseY + c[1] * bh,
                      c[2] * bh, c[2] * bh * 0.72, 0, 0, 7);
            g.fill();
          });
        return;
      }
      var th2 = (0.13 + rnd38(o.seed * 5 + 4) * 0.05) * q * dh;
      g.fillStyle = "#4a3d31";
      g.fillRect(tx2 - th2 * 0.035, baseY - th2 * 0.42,
                 th2 * 0.07, th2 * 0.42);
      g.fillStyle = rnd38(o.seed + 9) > 0.5 ? "#35443e" : "#3d4f42";
      [[0, -0.66, 0.34], [-0.27, -0.48, 0.26], [0.27, -0.48, 0.26],
       [0, -0.88, 0.25]].forEach(function(c){
        g.beginPath();
        g.arc(tx2 + c[0] * th2, baseY + c[1] * th2, c[2] * th2, 0, 7);
        g.fill();
      });
      g.fillStyle = "rgba(148,164,120,.20)";
      g.beginPath();
      g.arc(tx2 - th2 * 0.12, baseY - th2 * 0.78, th2 * 0.17, 0, 7);
      g.fill();
    });

    /* The wiper band and dashboard lip, redrawn over the
       road foot along the painted foot curve, so the drawn
       road tucks behind them with no seam showing. */
    var shade = g.createLinearGradient(0, Y(0.478), 0, Y(VB));
    shade.addColorStop(0, "rgba(28,36,44,0)");
    shade.addColorStop(1, "rgba(28,36,44,.34)");
    g.fillStyle = shade;
    g.fillRect(X(-0.05), Y(0.478), dw * 1.1, (VB - 0.478) * dh + 2);
    g.beginPath();
    g.moveTo(X(0.10), Y(0.494));
    g.quadraticCurveTo(X(0.45), Y(0.512), X(0.78), Y(0.508));
    g.quadraticCurveTo(X(0.93), Y(0.505), X(1.02), Y(0.498));
    g.lineTo(X(1.02), Y(0.516));
    g.quadraticCurveTo(X(0.6), Y(0.528), X(0.3), Y(0.524));
    g.quadraticCurveTo(X(0.16), Y(0.52), X(0.10), Y(0.51));
    g.closePath();
    g.fillStyle = "#232b33";
    g.fill();
    /* the wiper blade itself, resting along the band */
    g.strokeStyle = "rgba(16,20,25,.95)";
    g.lineCap = "round";
    g.lineWidth = Math.max(2, dh * 0.006);
    g.beginPath();
    g.moveTo(X(0.34), Y(0.51));
    g.quadraticCurveTo(X(0.62), Y(0.503), X(0.9), Y(0.499));
    g.stroke();
    g.lineWidth = Math.max(1.2, dh * 0.0035);
    g.beginPath();
    g.moveTo(X(0.62), Y(0.503));
    g.lineTo(X(0.66), Y(0.52));
    g.stroke();
    g.restore();

    /* The speedometer, redrawn over the painted dial so its
       needle is the car's real speed: rest at lower-left,
       sweeping clockwise, trembling a little at pace. */
    var dcx = X(0.225), dcy = Y(0.662), dr = 0.117 * dw;
    g.beginPath(); g.arc(dcx, dcy, dr, 0, 7);
    g.fillStyle = "#20272f"; g.fill();
    g.lineWidth = dr * 0.055; g.strokeStyle = "#8d8578"; g.stroke();
    g.strokeStyle = "#d8cfba"; g.lineCap = "round";
    for (var tick = 0; tick <= 12; tick++){
      var ta = (135 + tick * 22.5) * Math.PI / 180;
      var major = tick % 3 === 0;
      g.lineWidth = Math.max(1, dr * (major ? 0.045 : 0.028));
      g.beginPath();
      g.moveTo(dcx + Math.cos(ta) * dr * (major ? 0.76 : 0.81),
               dcy + Math.sin(ta) * dr * (major ? 0.76 : 0.81));
      g.lineTo(dcx + Math.cos(ta) * dr * 0.9,
               dcy + Math.sin(ta) * dr * 0.9);
      g.stroke();
    }
    var jitter = reducedMotion ? 0 :
      Math.sin(elapsed / 85) * 0.7 * (speed / FAST);
    var na = (135 + Math.min(120, speed) / 120 * 270 + jitter) *
             Math.PI / 180;
    g.strokeStyle = "#ece2cc";
    g.lineWidth = Math.max(1.4, dr * 0.045);
    g.beginPath();
    g.moveTo(dcx - Math.cos(na) * dr * 0.18,
             dcy - Math.sin(na) * dr * 0.18);
    g.lineTo(dcx + Math.cos(na) * dr * 0.78,
             dcy + Math.sin(na) * dr * 0.78);
    g.stroke();
    g.beginPath(); g.arc(dcx, dcy, dr * 0.13, 0, 7);
    g.fillStyle = "#4a525c"; g.fill();
    /* The painted amber light, breathing harder while a
       warning is being ignored. */
    if (state !== "idle" && (fuelWarn() || condWarn())){
      var pulse = 0.55 + 0.45 * Math.sin(elapsed / 160);
      var lx = X(0.44), ly = Y(0.685);
      var glow = g.createRadialGradient(lx, ly, 0, lx, ly, dr * 0.42);
      var col = condWarn() ? "228,87,61" : "242,165,65";
      glow.addColorStop(0, "rgba(" + col + "," + (0.85 * pulse) + ")");
      glow.addColorStop(1, "rgba(" + col + ",0)");
      g.fillStyle = glow;
      g.beginPath(); g.arc(lx, ly, dr * 0.42, 0, 7); g.fill();
    }
  }
  /* One transform for scene and road alike: a touch of zoom
     with speed, the slow bob and fine vibration of a car at
     pace, a small steering tilt against the road's sway,
     and a jolt over each rattle. All of it fades to nothing
     as the car stops. */
  function applyMotion(){
    if (reducedMotion){
      scene.style.transform = "";
      road.style.transform = "";
      return;
    }
    var pace = speed / FAST;
    var zoom = 1.03 + pace * 0.035;
    var bob = Math.sin(elapsed / 420) * 1.5 * pace;
    var vib = Math.sin(elapsed / 24) * 0.9 * pace;
    var age = (elapsed - bumpAt) / 450;
    var jolt = age >= 0 && age < 1 ?
      Math.sin(age * Math.PI * 3) * (1 - age) * 2.6 : 0;
    var tilt = -steer38() * 26;
    var tr = "scale(" + zoom.toFixed(4) + ") translateY(" +
      (bob + vib + jolt).toFixed(2) + "px) rotate(" +
      tilt.toFixed(3) + "deg)";
    scene.style.transform = tr;
    road.style.transform = tr;
  }
  function advanceRoad(dt){
    var step = (speed / CRUISE) * 2.2 * dt *
               (reducedMotion ? 0.35 : 1);
    travelled += step;
    if (signKind){
      signZ -= step;
      if (signZ < 0.02) signKind = null;
    }
    var target = (state === "stopping" ||
                  (state === "paused" && pausedFrom === "stopping") ||
                  (state === "done" && brokenEnd)) ? -0.045 : 0;
    pull += (target - pull) * Math.min(1, dt * 1.7);
  }

  function render(){
    distEl.textContent = String(Math.min(GOAL, Math.floor(distance)));
    timeEl.textContent = fmtClock(elapsed);
    scoreEl.textContent = String(scoreNow(false));
    bestEl.textContent = best() > 0 ? String(best()) : "—";
    speedEl.textContent = String(Math.round(speed));
    fuelFill.style.width = Math.max(0, Math.min(100, fuel)) + "%";
    condFill.style.width = Math.max(0, Math.min(100, condition)) + "%";
    fuelFill.classList.toggle("low", fuelWarn());
    condFill.classList.toggle("low", condWarn());
    fuelLamp.classList.toggle("on", fuelWarn() && state !== "idle");
    condLamp.classList.toggle("on", condWarn() && state !== "idle");
    petrolBtn.classList.toggle("urgent",
      fuelWarn() && state === "driving");
    repairBtn.classList.toggle("urgent",
      condWarn() && state === "driving");
  }
  function setButtons(){
    var driving = state === "driving";
    petrolBtn.disabled = !driving;
    repairBtn.disabled = !driving;
    driveBtn.disabled = !driving;
    driveBtn.classList.toggle("held", held && driving);
  }
  function showNote(text, bad, holdMs){
    note.textContent = text;
    note.classList.toggle("bad", !!bad);
    note.hidden = false;
    noteUntil = elapsed + (holdMs || 2600);
  }
  function pop(text){
    var el = document.createElement("div");
    el.className = "pop";
    el.textContent = text;
    el.style.left = "50%";
    el.style.top = "38%";
    stage.appendChild(el);
    later(function(){ el.remove(); }, 1000);
  }
  var audioCtx = null;
  function tone(freq, dur, delay, type){
    try{
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + dur + 0.05);
    }catch(e){ /* sound is a nicety, never a blocker */ }
  }

  function warnCheck(){
    if (fuelWarn() && fuelWarnAt === null){
      fuelWarnAt = elapsed;
      showNote("Fuel light — find a petrol station.", true, 3400);
      tone(880, 0.14, 0); tone(880, 0.14, 0.22);
      live.textContent = "Fuel light flashing. Pull in for petrol.";
    }
    if (!fuelWarn()) fuelWarnAt = null;
    if (condWarn() && condWarnAt === null){
      condWarnAt = elapsed;
      showNote("Breakdown light — find a repair shop.", true, 3400);
      tone(587, 0.16, 0); tone(587, 0.16, 0.24);
      live.textContent = "Breakdown light flashing. Pull in for repairs.";
    }
    if (!condWarn()) condWarnAt = null;
    if (fuelWarn() && condWarn() && elapsed > noteUntil)
      showNote("Both lights are on — petrol and repairs.", true, 3000);
  }

  function pullIn(kind){
    if (state !== "driving") return;
    if (kind === "fuel" && fuel >= 90){
      showNote("The tank is nearly full.", false, 2000); return;
    }
    if (kind === "cond" && condition >= 90){
      showNote("She is running smoothly.", false, 2000); return;
    }
    state = "stopping";
    stopKind = kind;
    stopLeft = 2.4;
    stops++;
    held = false;
    /* The station sign is placed up the road by exactly the
       distance the car will cover while braking, so it draws
       alongside and stops beside the window. */
    signKind = kind;
    signZ = 0.9 + (speed / 2 / CRUISE) * 2.2 * (speed / 58) *
            (reducedMotion ? 0.35 : 1);
    stage.classList.add("stopped");
    showNote(kind === "fuel" ? "Pulling in — refuelling…"
                             : "Pulling in — repairing…", false, 2600);
    live.textContent = kind === "fuel"
      ? "At the petrol station, refuelling."
      : "At the repair shop.";
    setButtons(); render();
  }
  function finishStop(){
    var warnAt = stopKind === "fuel" ? fuelWarnAt : condWarnAt;
    var pts = 15;
    if (warnAt !== null)
      pts = (elapsed - warnAt <= 6000) ? 60 : 25;
    bonus += pts;
    if (stopKind === "fuel") fuel = 100; else condition = 100;
    stopKind = null;
    state = "driving";
    stage.classList.remove("stopped");
    showNote(pts >= 60 ? "Acted on the light. Back on the road."
           : pts >= 25 ? "Sorted — but the light waited."
                       : "Topped up early. Back on the road.",
             false, 2600);
    pop("+" + pts);
    tone(660, 0.15, 0); tone(880, 0.2, 0.1);
    warnCheck();
    setButtons(); render();
  }

  /* However the run ends, the car does not stop dead: it
     rolls out — road, needle and vibration all easing down
     together, drifting to the shoulder if it broke down —
     behind the end panel. */
  function rollOut(){
    if (rollId !== null) return;
    rollLast = null;
    function stepRoll(ts){
      rollId = null;
      if (state !== "done") return;
      if (rollLast === null) rollLast = ts;
      var dt = Math.min(0.05, (ts - rollLast) / 1000);
      rollLast = ts;
      elapsed += dt * 1000;
      speed = Math.max(0, speed - (brokenEnd ? 34 : 24) * dt);
      advanceRoad(dt);
      applyMotion();
      drawRoad();
      speedEl.textContent = String(Math.round(speed));
      if (speed > 0) rollId = requestAnimationFrame(stepRoll);
    }
    rollId = requestAnimationFrame(stepRoll);
  }
  function endRun(finished, title, text){
    state = "done";
    brokenEnd = !finished;
    held = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null; lastTs = null;
    stage.classList.remove("stopped");
    stage.classList.toggle("broken", !finished);
    if (!finished && !reducedMotion){
      stage.classList.remove("shake");
      void stage.offsetWidth;
      stage.classList.add("shake");
    }
    var sc = scoreNow(finished);
    var res = window.Arcade
      ? window.Arcade.completeLevel38(sc, finished)
      : {record:false, newly:false};
    overlayTitle.textContent = title;
    endScoreVal.textContent = String(sc);
    endScore.hidden = false;
    overlayText.textContent = text;
    lesson.hidden = false;
    newBest.hidden = !res.record;
    /* The slide Reel QR is for the finish screen only. */
    qrCard.hidden = !finished;
    qrCard.classList.toggle("show", finished);
    unlockBanner.hidden = !res.newly;
    nextBtn.hidden = !(finished || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(43) >= 0));
    overlayBtn.textContent = finished ? "Drive again" : "Try again";
    overlay.hidden = false;
    primaryBtn.textContent = "Play again";
    primaryBtn.disabled = false;
    note.hidden = true;
    setButtons(); render();
    scoreEl.textContent = String(sc);
    live.textContent = title + " Score " + sc + ".";
    drawRoad();
    rollOut();
  }

  function frame(ts){
    rafId = null;
    if (state !== "driving" && state !== "stopping") return;
    if (lastTs === null) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    elapsed += dt * 1000;

    var target = state === "stopping" ? 0 : (held ? FAST : CRUISE);
    var rate = target > speed ? 30 : 58;
    speed += Math.max(-rate * dt, Math.min(rate * dt, target - speed));
    if (speed < 0) speed = 0;
    distance += speed / 3600 * TIME_SCALE * dt;

    if (state === "driving"){
      fuel -= (0.8 + speed / FAST * 0.8) * dt;
      condition -= (0.42 + speed / FAST * 0.3) * dt;
      /* Once the breakdown light is on, ignoring it makes
         things worse faster — it will not wait for you. */
      if (condWarn()) condition -= 1.1 * dt;
      wearIn -= dt;
      if (wearIn <= 0){
        wearIn = 4.5 + Math.random() * 3.5;
        bumpAt = elapsed; /* the rattle is felt, not just noted */
        condition -= 7.5 + Math.random() * 7;
        if (!condWarn() && condition > COND_WARN + 14)
          showNote("A rattle under the bonnet…", false, 1800);
      }
      /* A warning always gets a fair chance to be acted on:
         the car cannot actually break down in the first
         twelve seconds after its light comes on. */
      if (condition <= 0 && condWarnAt !== null &&
          elapsed - condWarnAt < 12000)
        condition = 2;
    } else {
      stopLeft -= dt;
      if (stopLeft <= 0) finishStop();
    }

    advanceRoad(dt);
    applyMotion();
    drawRoad();
    if (elapsed > noteUntil && !fuelWarn() && !condWarn())
      note.hidden = true;
    warnCheck();
    render();

    if (distance >= GOAL){
      distance = GOAL;
      tone(660, 0.18, 0); tone(880, 0.24, 0.14);
      endRun(true, "You made it.",
        GOAL + " km in " + fmtClock(elapsed) + ", " + stops +
        (stops === 1 ? " stop" : " stops") +
        ". The lights spoke, and you listened.");
      return;
    }
    if (fuel <= 0){
      fuel = 0; /* speed rolls out in endRun */
      tone(220, 0.35, 0, "triangle");
      endRun(false, "Out of fuel.",
        "The fuel light flashed, and flashed, and then the car " +
        "rolled to a stop at " + Math.floor(distance) + " km.");
      return;
    }
    if (condition <= 0){
      condition = 0; /* speed rolls out in endRun */
      tone(196, 0.4, 0, "triangle"); tone(147, 0.45, 0.2, "triangle");
      endRun(false, "The car stops.",
        "The breakdown light was ignored too long. It gave up " +
        "at " + Math.floor(distance) + " km, " +
        (GOAL - Math.floor(distance)) + " km short.");
      return;
    }
    rafId = requestAnimationFrame(frame);
  }
  function runLoop(){
    if (rafId === null){
      lastTs = null;
      rafId = requestAnimationFrame(frame);
    }
  }

  function startRun(){
    clearTimers();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null; lastTs = null;
    if (rollId) cancelAnimationFrame(rollId);
    rollId = null;
    distance = 0; elapsed = 0; bonus = 0; stops = 0;
    fuel = 58; condition = 92; speed = 0;
    held = false; stopKind = null; wearIn = 6;
    pull = 0; signKind = null; brokenEnd = false; bumpAt = -99999;
    fuelWarnAt = null; condWarnAt = null; noteUntil = 0;
    state = "driving";
    stage.classList.remove("stopped", "broken", "shake");
    overlay.hidden = true;
    qrCard.classList.remove("show");
    note.hidden = true;
    primaryBtn.textContent = "Pause";
    primaryBtn.disabled = false;
    showNote("60 km to go. Watch the lights.", false, 2600);
    live.textContent =
      "Driving. Reach 60 kilometres. Watch for the fuel and " +
      "breakdown lights.";
    setButtons(); render();
    runLoop();
  }
  function resetIdle(){
    clearTimers();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null; lastTs = null;
    if (rollId) cancelAnimationFrame(rollId);
    rollId = null;
    state = "idle";
    distance = 0; elapsed = 0; bonus = 0; stops = 0;
    fuel = 58; condition = 92; speed = 0;
    held = false; stopKind = null;
    fuelWarnAt = null; condWarnAt = null;
    pull = 0; signKind = null; brokenEnd = false;
    stage.classList.remove("stopped", "broken", "shake");
    scene.style.transform = "";
    road.style.transform = "";
    note.hidden = true;
    overlayTitle.textContent = "Watch the lights.";
    overlayText.textContent =
      "Hold Drive to speed up. Fuel light flashing? Pull in " +
      "for petrol. Breakdown light flashing? Pull in for " +
      "repairs. Ignore them, and the car stops.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "Start driving";
    overlay.hidden = false;
    primaryBtn.textContent = "Start";
    primaryBtn.disabled = false;
    setButtons(); render();
    drawRoad(); /* parked: still road, needle at rest */
  }
  function pauseToggle(){
    if (state === "driving" || state === "stopping"){
      pausedFrom = state;
      state = "paused";
      held = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null; lastTs = null;
      primaryBtn.textContent = "Resume";
      showNote("Paused at the roadside.", false, 999999);
      setButtons(); render();
    } else if (state === "paused"){
      state = pausedFrom;
      primaryBtn.textContent = "Pause";
      note.hidden = true;
      noteUntil = elapsed;
      setButtons(); render();
      runLoop();
    }
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 38) return;
    if (state === "driving" || state === "stopping" ||
        state === "paused") pauseToggle();
    else startRun();
  }
  overlayBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 38) return;
    startRun(); this.blur();
  });
  primaryBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 38) return;
    startRun(); this.blur();
  });
  petrolBtn.addEventListener("click", function(){
    pullIn("fuel"); this.blur();
  });
  repairBtn.addEventListener("click", function(){
    pullIn("cond"); this.blur();
  });
  function holdOn(e){
    if (state !== "driving") return;
    held = true;
    driveBtn.classList.add("held");
    if (e && e.preventDefault) e.preventDefault();
  }
  function holdOff(){
    held = false;
    driveBtn.classList.remove("held");
  }
  driveBtn.addEventListener("pointerdown", holdOn);
  driveBtn.addEventListener("pointerup", holdOff);
  driveBtn.addEventListener("pointerleave", holdOff);
  driveBtn.addEventListener("pointercancel", holdOff);
  driveBtn.addEventListener("contextmenu", function(e){
    e.preventDefault();
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(43);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 38) return;
    if (e.key === " " || e.key === "ArrowUp"){
      if (state === "driving"){ holdOn(e); }
      else if (!e.repeat && (state === "idle" || state === "done")){
        e.preventDefault(); startRun();
      }
    }
    else if (e.key === "1") pullIn("fuel");
    else if (e.key === "2") pullIn("cond");
    else if (e.key === "p" || e.key === "P") pauseToggle();
    else if (e.key === "r" || e.key === "R") startRun();
  });
  document.addEventListener("keyup", function(e){
    if (e.key === " " || e.key === "ArrowUp") holdOff();
  });

  window.addEventListener("resize", function(){
    if (state === "idle" || state === "done" ||
        state === "paused") drawRoad();
  });

  window.Level38 = {
    open: function(){ resetIdle(); },
    stop: function(){
      clearTimers();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null; lastTs = null;
      if (rollId) cancelAnimationFrame(rollId);
      rollId = null;
      held = false;
      if (state === "driving" || state === "stopping" ||
          state === "paused") state = "idle";
      setButtons();
    }
  };
  resetIdle();
})();
/* Level 46 — Thousands of Possible Paths (Chapter 46, Monte
   Carlo). Ten small boats sail up the branching channels of
   the supplied river-delta illustration, each following its
   channel's centreline bow-first, wake rippling behind.
   Each round the player guesses which exit — Left, Centre
   or Right — the boat will reach; the fork choices are
   random (centre a little likelier, as the widest channel),
   so no single boat can be called, but the little boats
   tallied under each exit build the distribution round by
   round. Right: +100, streaks a little more. Wrong: −50. */
(function(){
  "use strict";
  var stage = document.getElementById("stage46");
  var world = document.getElementById("world46");
  var overlay = document.getElementById("overlay46");
  var overlayTitle = document.getElementById("overlayTitle46");
  var overlayText = document.getElementById("overlayText46");
  var overlayBtn = document.getElementById("overlayBtn46");
  var primaryBtn = document.getElementById("primary46");
  var restartBtn = document.getElementById("restart46");
  var roundEl = document.getElementById("round46");
  var correctEl = document.getElementById("correct46");
  var streakEl = document.getElementById("streak46");
  var scoreEl = document.getElementById("score46");
  var endScore = document.getElementById("endScore46");
  var endScoreVal = document.getElementById("endScoreVal46");
  var lesson = document.getElementById("lesson46");
  var qrCard = document.getElementById("qrCard46");
  var unlockBanner = document.getElementById("unlockBanner46");
  var nextBtn = document.getElementById("nextBtn46");
  var note = document.getElementById("note46");
  var boat = document.getElementById("boat46");
  var live = document.getElementById("live46");
  var btns = {};
  Array.prototype.forEach.call(
    stage.querySelectorAll(".exit46"), function(b){
      btns[b.getAttribute("data-exit")] = b;
    });

  /* The boat from above, bow at the top of the viewBox; JS
     rotates the whole element to the channel's heading. */
  boat.innerHTML =
    '<svg viewBox="0 0 44 100" aria-hidden="true">' +
    '<ellipse cx="23" cy="55" rx="16.5" ry="43" fill="rgba(51,66,74,.26)"/>' +
    '<path d="M22 1.5C30 11 36 25 37 43l-1 35q-.8 14-8 17.5H16Q8.8 92 8 78L7 43C8 25 14 11 22 1.5Z" fill="#a85a36"/>' +
    '<path d="M22 1.5C30 11 36 25 37 43l-1 35q-.8 14-8 17.5h-3V1.5Z" fill="#96502f" opacity=".55"/>' +
    '<path d="M22 7.5C28.6 15.8 33.2 28.4 34 43l-.9 34.4q-.7 11.6-6.6 14.6h-9Q11.6 89 10.9 77.4L10 43C10.8 28.4 15.4 15.8 22 7.5Z" fill="#e9dcbf"/>' +
    '<path d="M22 12C27.4 19.4 31.2 30.4 31.9 43l-.8 33.4q-.6 9.8-5.4 12.6h-7.4q-4.8-2.8-5.4-12.6L12.1 43C12.8 30.4 16.6 19.4 22 12Z" fill="#8a6a4e"/>' +
    '<path d="M17.5 20v66M22 15v74M26.5 20v66" stroke="#75573d" stroke-width="1.1" opacity=".65"/>' +
    '<path d="M13.4 34q8.6-3.4 17.2 0l-.4 4.6q-8.2-3-16.4 0Z" fill="#c9b183"/>' +
    '<rect x="12.6" y="44" width="18.8" height="5.4" rx="2.2" fill="#f2e7d2"/>' +
    '<rect x="12.6" y="44" width="18.8" height="1.8" rx=".9" fill="#e2d0ac"/>' +
    '<ellipse cx="22" cy="58.5" rx="6.4" ry="5.2" fill="#c0734a"/>' +
    '<path d="M16.4 56.4q5.6 2.6 11.2 0M16.8 60q5.2 2.4 10.4 0" fill="none" stroke="#9c5a36" stroke-width="1.2"/>' +
    '<ellipse cx="22" cy="56.2" rx="4.6" ry="2.6" fill="#a9bda9"/>' +
    '<rect x="12.8" y="67" width="18.4" height="5.4" rx="2.2" fill="#f2e7d2"/>' +
    '<rect x="12.8" y="67" width="18.4" height="1.8" rx=".9" fill="#e2d0ac"/>' +
    '<circle cx="22" cy="81" r="4.6" fill="none" stroke="#d9c49a" stroke-width="1.7"/>' +
    '<circle cx="22" cy="81" r="2.1" fill="none" stroke="#d9c49a" stroke-width="1.3"/>' +
    '<circle cx="22" cy="90.5" r="3.1" fill="#f4d35e" stroke="#b98a2e" stroke-width="1"/>' +
    '<circle cx="22" cy="90.5" r="5.6" fill="#f4d35e" opacity=".28"/>' +
    '<circle cx="22" cy="5" r="1.9" fill="#e8c87a" stroke="#b98a2e" stroke-width=".8"/>' +
    '</svg>';
  var MINI_BOAT =
    '<svg viewBox="0 0 16 14" aria-hidden="true">' +
    '<path d="M8.6 1.2 13.4 8.6H8.6Z" fill="#f2e7d2"/>' +
    '<path d="M7.4 3 3.4 8.6h4Z" fill="#a9bda9"/>' +
    '<path d="M8 1v8.4" stroke="#8a6a4e" stroke-width="1.1"/>' +
    '<path d="M1.4 9.8h13.2l-2.1 3.2H3.9Z" fill="#b96f45"/></svg>';

  var LABEL = {left:"the left channel", centre:"the centre channel",
               right:"the right channel"};
  var NAME = {left:"Left", centre:"Centre", right:"Right"};
  /* Channel centrelines in illustration coordinates (percent),
     traced from the water in the supplied illustration itself:
     one shared trunk up the main river, forking left into the
     west channel, centre through the basin and its narrow
     northern inlet, right through the winding east channel —
     every point in open water, never across land. The third
     number is the boat's length there: it shrinks with
     perspective and with each channel's width, so the hull
     always fits between the banks. */
  var ROUTES = {
    left: [[56.2,94.9,10.35],[56.51,94.27,10.32],[57.26,93.04,10.25],[58.84,91.95,10.17],
      [60.87,91.21,10.09],[62.23,89.95,9.98],[62.66,88.45,9.88],[62.87,87.06,9.75],[62.92,85.51,9.63],
      [62.66,83.92,9.49],[61.94,82.49,9.35],[61.02,81.12,9.22],[60.1,79.84,9.09],[58.94,78.38,8.97],
      [57.01,77.47,8.87],[55.17,76.68,8.77],[53.24,75.83,8.68],[51.3,74.85,8.59],[49.47,73.94,8.5],
      [47.4,72.99,8.42],[45.38,72.31,8.34],[42.97,71.65,8.27],[40.85,71.13,8.21],[38.78,70.52,8.14],
      [36.46,69.63,8.06],[34.26,68.67,7.97],[32.41,67.8,7.87],[30.31,66.97,7.77],[28.94,65.7,7.66],
      [27.77,64.48,7.54],[26.6,63.09,7.41],[26.31,61.8,7.28],[27.26,60.42,7.15],[28.17,59.06,7.02],
      [29.66,57.89,6.89],[30.79,56.58,6.75],[30.74,55.14,6.62],[30.14,53.88,6.47],[29.09,52.56,6.28],
      [27.3,51.19,6.03],[25.36,50.5,5.78],[23.05,49.97,5.59],[20.77,49.56,5.52],[18.02,49.27,5.55],
      [15.32,48.87,5.58],[13.09,48.26,5.4],[11.66,47.1,4.86],[11.87,45.64,4.08],[13.36,44.27,3.33],
      [14.01,43.54,2.84],[14.79,43.01,2.63],[17.47,42.15,2.56],[19.67,41.47,2.53],[22,40.87,2.42],
      [22.65,39.73,2.27],[21.28,38.53,2.19],[21.47,37.11,2.25],[21.35,36.06,2.46],[21.43,35.37,3.19],
      [21.53,33.99,3.72],[21.49,32.79,3.91],[22.35,31.34,3.82],[24.38,30.35,3.63],[27.16,29.85,3.53],
      [30.17,29.32,3.59],[33.12,29.23,3.81],[35.35,29.68,4.11],[37.42,29.12,4.35],[39.89,28.09,4.46],
      [40.18,26.29,4.47],[40.03,24.73,4.43],[39.54,23.1,4.39],[38.66,21.65,4.35],[36.89,20.83,4.33],
      [34.49,20.76,4.31],[31.89,20.67,4.3],[29.89,20.39,4.3]],
    centre: [[56.2,94.9,10.35],[56.51,94.27,10.32],[57.26,93.04,10.25],[58.84,91.95,10.17],
      [60.87,91.21,10.09],[62.23,89.95,9.98],[62.66,88.45,9.88],[62.87,87.06,9.75],[62.92,85.51,9.63],
      [62.66,83.92,9.49],[61.94,82.49,9.35],[61.02,81.12,9.22],[60.1,79.84,9.09],[58.94,78.38,8.97],
      [57.01,77.47,8.87],[55.17,76.68,8.77],[53.24,75.83,8.68],[51.3,74.85,8.59],[49.47,73.94,8.5],
      [47.4,72.99,8.42],[45.38,72.31,8.34],[42.97,71.65,8.27],[40.85,71.13,8.21],[38.78,70.52,8.14],
      [36.46,69.63,8.06],[34.26,68.67,7.97],[32.41,67.8,7.87],[30.31,66.97,7.77],[28.94,65.7,7.66],
      [27.77,64.48,7.54],[26.6,63.09,7.41],[26.31,61.8,7.28],[27.26,60.42,7.15],[28.17,59.06,7.02],
      [29.66,57.89,6.9],[31.42,56.78,6.8],[33.39,55.74,6.7],[35.53,55.12,6.61],[37.64,54.38,6.53],
      [39.29,53.48,6.44],[41.14,52.48,6.35],[42.94,51.65,6.26],[44.71,50.61,6.16],[46.03,49.45,6.05],
      [47.72,48.51,5.95],[49.56,47.52,5.85],[51.02,46.43,5.75],[52.89,45.3,5.65],[54.57,44.14,5.54],
      [55.33,42.53,5.43],[54.81,41.13,5.33],[53.21,40.04,5.25],[50.83,39.42,5.17],[48.5,38.77,5.09],
      [46.43,38.17,4.93],[44.38,37.58,4.61],[42.07,37.05,4.1],[41.21,35.87,3.41],[40.59,34.17,2.61],
      [40.9,32.7,2.28],[38.22,32.1,2.2],[36.2,31.47,2.28],[35.61,30.74,2.98],[35.32,30.23,3.6],
      [37.07,29.17,4.06],[39.3,28.5,4.33],[41.14,27.16,4.44],[42.36,25.67,4.45],[43.26,24.35,4.42],
      [44.15,22.93,4.38],[45.25,21.66,4.35],[47.54,21.5,4.33],[49.99,21.39,4.32],[51.85,20.39,4.31]],
    right: [[56.2,94.9,10.35],[56.51,94.27,10.32],[57.26,93.04,10.25],[58.84,91.95,10.17],
      [60.87,91.21,10.09],[62.23,89.95,9.98],[62.66,88.45,9.88],[62.87,87.06,9.75],[62.92,85.51,9.63],
      [62.66,83.92,9.49],[61.94,82.49,9.35],[61.02,81.12,9.22],[60.1,79.84,9.08],[58.94,78.38,8.94],
      [60.38,76.87,8.79],[61.56,75.45,8.65],[62.52,74.21,8.51],[63.36,72.79,8.37],[64.15,71.21,8.23],
      [65.01,69.85,8.09],[66.79,68.6,7.96],[68.65,67.43,7.84],[69.81,66.31,7.72],[69.86,64.94,7.58],
      [68.67,63.57,7.37],[67.24,62.12,6.94],[66.28,60.8,6.22],[67.31,59.43,5.38],[69.42,58.62,4.78],
      [72.18,58.53,4.59],[75.03,57.96,4.73],[77.32,57.54,5.07],[79.79,56.89,5.41],[82.15,56.09,5.54],
      [83.98,55.07,5.3],[84.67,53.28,4.72],[84.78,52.51,4],[84.59,51.64,3.41],[82.69,50.44,3.17],
      [80.39,49.42,3.29],[78.23,48.12,3.7],[76.57,47.23,4.18],[74.15,46.45,4.46],[72.27,45.67,4.37],
      [71.41,44.29,3.99],[72.63,42.93,3.57],[74.7,42.26,3.3],[77.25,41.74,3.22],[79.52,41.43,3.3],
      [81.51,40.63,3.5],[80.99,39.03,3.78],[80.77,38.21,4.11],[80.73,37.58,4.43],[82.78,36.76,4.66],
      [85.02,35.74,4.77],[85.94,34.38,4.74],[85.05,33.09,4.56],[83.04,32.13,4.25],[80.48,31.26,3.86],
      [78,30.9,3.53],[75.14,30.64,3.42],[72.47,30.48,3.63],[70.33,30.34,4.03],[67.38,29.99,4.38],
      [65.08,29.65,4.54],[62.44,29,4.55],[61.86,27.44,4.52],[62.04,25.78,4.47],[62.44,24.34,4.42],
      [63.22,22.76,4.38],[64.46,21.46,4.35],[66.58,21.06,4.33],[68.96,20.97,4.32],[71.56,20.9,4.31],
      [73.81,20.39,4.31]],
  };
  var ROUNDS = 10;
  var state = "idle"; /* idle | guessing | rolling | feedback | done */
  var round = 0, score = 0, correct = 0, streak = 0;
  var tally = {left:0, centre:0, right:0};
  var queue = [], timers = [], raf = 0;

  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function clearTimers(){
    timers.forEach(clearTimeout); timers = [];
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  function render(){
    roundEl.textContent = round > 0 ? String(Math.min(round, ROUNDS)) : "–";
    correctEl.textContent = String(correct);
    streakEl.textContent = String(streak);
    scoreEl.textContent = String(score);
    scoreEl.classList.toggle("neg", score < 0);
    Object.keys(btns).forEach(function(k){
      var t = btns[k].querySelector("[data-tally]");
      var icons = "";
      if (tally[k] === 0)
        icons = '<span style="opacity:.28;display:contents">' +
                MINI_BOAT + "</span>";
      else
        for (var i = 0; i < tally[k]; i++) icons += MINI_BOAT;
      t.innerHTML = icons +
        '<span class="e-count">' + tally[k] + "</span>";
    });
  }
  function setButtons(enabled){
    Object.keys(btns).forEach(function(k){ btns[k].disabled = !enabled; });
  }
  function clearMarks(){
    Object.keys(btns).forEach(function(k){
      btns[k].classList.remove("picked", "dim", "arrived");
    });
  }
  /* size is the channel's boat length in cqw; the hull sails
     a touch larger than that (with a floor in the narrowest
     inlets, so it stays clearly visible) and its beam is
     0.44 of that length — in proportion to the river, never
     oversized. heading is degrees clockwise from straight
     up the illustration, so the bow points along the channel. */
  function boatLen(size){ return Math.max(size * 1.15, 3.8); }
  function placeBoat(x, y, size, heading){
    boat.style.left = x + "%";
    boat.style.top = y + "%";
    boat.style.width = (boatLen(size) * 0.44) + "cqw";
    boat.style.transform = "translate(-50%,-50%) rotate(" +
      heading + "deg)";
  }
  function pop(text, good, x, y){
    var el = document.createElement("div");
    el.className = "pop" + (good ? " good" : " bad");
    el.textContent = text;
    el.style.left = x + "%";
    el.style.top = y + "%";
    world.appendChild(el);
    later(function(){ el.remove(); }, 950);
  }
  var audioCtx = null;
  function tone(freq, dur, delay){
    try{
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + dur + 0.05);
    }catch(e){ /* sound is a nicety, never a blocker */ }
  }

  /* Ten exits drawn ahead: the centre channel is widest, so it
     takes four of ten, left and right three each — shuffled,
     never the same exit three rounds running. */
  function makeQueue(){
    var bag = ["left","left","left","centre","centre","centre",
               "centre","right","right","right"];
    for (var tries = 0; tries < 80; tries++){
      for (var i = bag.length - 1; i > 0; i--){
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp;
      }
      var ok = true;
      for (var k = 2; k < bag.length; k++)
        if (bag[k] === bag[k - 1] && bag[k] === bag[k - 2]) ok = false;
      if (ok) break;
    }
    return bag;
  }

  /* Smooth path through the centreline points (Catmull-Rom),
     sampled by arc length so the boat sails at an even pace.
     Each sample carries the boat's length there and its
     heading — the channel's direction, smoothed so the bow
     turns gradually through each bend. No random offsets:
     the boat stays on the centreline, in the water. */
  function buildPath(exit){
    var pts = ROUTES[exit];
    var samples = [];
    for (var i = 0; i < pts.length - 1; i++){
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i],
          p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var j = 0; j < 16; j++){
        var t = j / 16, t2 = t * t, t3 = t2 * t, row = [];
        for (var c = 0; c < 3; c++)
          row.push(0.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t +
                   (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 +
                   (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3));
        samples.push(row);
      }
    }
    samples.push(pts[pts.length - 1].slice());
    var yScale = world.clientWidth > 0
      ? world.clientHeight / world.clientWidth : 1.78;
    var total = 0, cum = [0];
    for (var m = 1; m < samples.length; m++){
      var dx = samples[m][0] - samples[m - 1][0];
      var dy = (samples[m][1] - samples[m - 1][1]) * yScale;
      total += Math.sqrt(dx * dx + dy * dy);
      cum.push(total);
    }
    /* Heading from the direction of travel a few samples
       either side, in display units (y percent is yScale x
       the pixels of x percent in the world box), then
       smoothed round the circle so bends turn the bow. */
    var head = [], n = samples.length;
    for (var a = 0; a < n; a++){
      var lo = samples[Math.max(0, a - 7)],
          hi = samples[Math.min(n - 1, a + 7)];
      head.push(Math.atan2(hi[0] - lo[0],
                           -(hi[1] - lo[1]) * yScale) * 180 / Math.PI);
    }
    for (var pass = 0; pass < 3; pass++){
      var sm = head.slice();
      for (var b = 0; b < n; b++){
        var sx = 0, sy = 0;
        for (var d = -6; d <= 6; d++){
          var ang = head[Math.max(0, Math.min(n - 1, b + d))] *
                    Math.PI / 180;
          sx += Math.sin(ang); sy += Math.cos(ang);
        }
        sm[b] = Math.atan2(sx, sy) * 180 / Math.PI;
      }
      head = sm;
    }
    return {samples:samples, cum:cum, total:total, head:head};
  }
  function pointAt(path, frac){
    var d = frac * path.total, lo = 0, hi = path.cum.length - 1;
    while (lo < hi){
      var mid = (lo + hi) >> 1;
      if (path.cum[mid] < d) lo = mid + 1; else hi = mid;
    }
    var i = Math.max(1, lo);
    var seg = path.cum[i] - path.cum[i - 1] || 1;
    var t = (d - path.cum[i - 1]) / seg;
    var a = path.samples[i - 1], b = path.samples[i];
    var dh = path.head[i] - path.head[i - 1];
    dh = ((dh + 540) % 360) - 180;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t, path.head[i - 1] + dh * t];
  }

  function nextRound(){
    round++;
    if (round > ROUNDS){ finish(); return; }
    state = "guessing";
    clearMarks();
    boat.hidden = false;
    placeBoat(56.2, 94.9, 10.4, 24);
    note.textContent = "Round " + round + " — where will it end?";
    note.classList.remove("bad");
    note.hidden = false;
    setButtons(true);
    primaryBtn.textContent = "Round " + round;
    primaryBtn.disabled = true;
    render();
    live.textContent = "Round " + round + " of " + ROUNDS +
      ". Guess the exit: left, centre, or right.";
  }

  function guess(k){
    if (state !== "guessing") return;
    state = "rolling";
    setButtons(false);
    Object.keys(btns).forEach(function(key){
      btns[key].classList.toggle("picked", key === k);
      btns[key].classList.toggle("dim", key !== k);
    });
    note.textContent = "You picked " + NAME[k] + "…";
    note.hidden = false;
    var exit = queue[round - 1];
    var path = buildPath(exit);
    var reduced = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dur = reduced ? 500 : 3900;
    var start = performance.now(), lastWake = 0, wakeBeat = false;
    function frame(now){
      if (state !== "rolling") return;
      var t = Math.min(1, (now - start) / dur);
      /* Ease away from the start, hesitate a touch at the
         forks, settle into the sea. */
      var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      var pos = pointAt(path, e);
      var bob = reduced ? 0 : Math.sin(now / 430) * 0.14;
      var sway = reduced ? 0 : Math.sin(now / 620) * 1.1;
      placeBoat(pos[0], pos[1] + bob, pos[2], pos[3] + sway);
      if (!reduced && now - lastWake > 150 && t > 0.02 && t < 0.985){
        lastWake = now;
        /* A ripple ring astern, stretched along the heading,
           plus a fainter ring round the hull every other beat. */
        var rad = pos[3] * Math.PI / 180;
        var blen = boatLen(pos[2]);
        var sternX = pos[0] - Math.sin(rad) * blen * 0.46;
        var sternY = pos[1] + Math.cos(rad) * blen * 0.46 *
            (world.clientHeight > 0
              ? world.clientWidth / world.clientHeight : 0.5625);
        var w = document.createElement("div");
        w.className = "wake46";
        w.style.left = sternX + "%";
        w.style.top = sternY + "%";
        w.style.width = (blen * 0.66) + "cqw";
        w.style.height = (blen * 0.40) + "cqw";
        w.style.transform = "translate(-50%,-50%) rotate(" +
          pos[3] + "deg)";
        world.appendChild(w);
        later(function(){ w.remove(); }, 1150);
        if ((wakeBeat = !wakeBeat)){
          var r2 = document.createElement("div");
          r2.className = "wake46";
          r2.style.left = pos[0] + "%";
          r2.style.top = pos[1] + "%";
          r2.style.width = (blen * 0.62) + "cqw";
          r2.style.height = (blen * 0.92) + "cqw";
          r2.style.transform = "translate(-50%,-50%) rotate(" +
            pos[3] + "deg)";
          r2.style.opacity = ".55";
          world.appendChild(r2);
          later(function(){ r2.remove(); }, 1150);
        }
      }
      if (t < 1){ raf = requestAnimationFrame(frame); return; }
      arrive(k, exit);
    }
    raf = requestAnimationFrame(frame);
  }

  function arrive(guessKey, exit){
    state = "feedback";
    tally[exit]++;
    btns[exit].classList.remove("dim");
    btns[exit].classList.add("arrived");
    var end = ROUTES[exit][ROUTES[exit].length - 1];
    if (guessKey === exit){
      streak++;
      correct++;
      var pts = 100 + Math.min(streak - 1, 4) * 20;
      score += pts;
      pop("+" + pts, true, end[0], end[1] + 7);
      note.textContent = "✓ It took " + LABEL[exit] + ".";
      note.classList.remove("bad");
      tone(660, 0.16, 0); tone(880, 0.22, 0.1);
      live.textContent = "Right — it took " + LABEL[exit] +
        ". Plus " + pts + " points.";
    } else {
      streak = 0;
      score -= 50;
      pop("−50", false, end[0], end[1] + 7);
      note.textContent = "It took " + LABEL[exit] + ".";
      note.classList.add("bad");
      tone(220, 0.22, 0);
      live.textContent = "Wrong — it took " + LABEL[exit] +
        ". Minus 50 points.";
    }
    note.hidden = false;
    render();
    later(nextRound, 1600);
  }

  function finish(){
    state = "done";
    clearMarks(); setButtons(false);
    note.hidden = true;
    var res = window.Arcade
      ? window.Arcade.completeLevel46()
      : {newly:false};
    overlayTitle.textContent =
      correct >= 7 ? "You read the river." :
      correct >= 4 ? "The pattern was forming." :
                     "Every boat surprised you.";
    endScoreVal.textContent = String(score);
    endScore.hidden = false;
    overlayText.textContent = "Correct " + correct + " / " + ROUNDS +
      " · Left " + tally.left + " · Centre " + tally.centre +
      " · Right " + tally.right +
      " — one boat is a guess; ten start to show the shape.";
    lesson.hidden = false;
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !res.newly;
    nextBtn.hidden = false;
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    primaryBtn.textContent = "Play again";
    primaryBtn.disabled = false;
    render();
    live.textContent = "Finished. Score " + score + ", correct " +
      correct + " of " + ROUNDS + ". Left " + tally.left +
      ", centre " + tally.centre + ", right " + tally.right + ".";
  }

  function startRun(){
    clearTimers();
    round = 0; score = 0; correct = 0; streak = 0;
    tally = {left:0, centre:0, right:0};
    queue = makeQueue();
    overlay.hidden = true;
    qrCard.classList.remove("show");
    Array.prototype.forEach.call(
      stage.querySelectorAll(".wake46, .pop"), function(el){ el.remove(); });
    nextRound();
  }
  function resetIdle(){
    clearTimers();
    state = "idle";
    round = 0; score = 0; correct = 0; streak = 0;
    tally = {left:0, centre:0, right:0};
    clearMarks(); setButtons(false);
    boat.hidden = false;
    placeBoat(56.2, 94.9, 10.4, 24);
    note.hidden = true;
    overlayTitle.textContent = "Where will it end?";
    overlayText.textContent =
      "Tap Left, Centre or Right, then watch the boat follow " +
      "the river to the sea. Right: +100. Wrong: −50.";
    endScore.hidden = true;
    lesson.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "Start · Round 1";
    overlay.hidden = false;
    primaryBtn.textContent = "Start";
    primaryBtn.disabled = false;
    render();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 46) return;
    if (state === "guessing" || state === "rolling" ||
        state === "feedback") return;
    startRun();
  }
  overlayBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  primaryBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 46) return;
    startRun(); this.blur();
  });
  Object.keys(btns).forEach(function(k){
    btns[k].addEventListener("click", function(){
      guess(k); this.blur();
    });
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(49);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 46) return;
    if (e.key === "1") guess("left");
    else if (e.key === "2") guess("centre");
    else if (e.key === "3") guess("right");
    else if (e.key === "r" || e.key === "R") startRun();
  });

  window.Level46 = {
    open: function(){ resetIdle(); },
    stop: function(){
      clearTimers();
      if (state === "guessing" || state === "rolling" ||
          state === "feedback") state = "idle";
      setButtons(false);
    }
  };
  resetIdle();
})();
/* Level 3 — A Hundred Dollars Today (Chapter 3, time value).
   A seedling on a sunny sill. The soil dries on its own; hold
   Water to pour. Keep the moisture in the green band and it
   grows and scores; drown it or let it dry and its health
   falls until it dies. Grow it to a flower to finish. */
(function(){
  "use strict";
  var stage = document.getElementById("stage3");
  var overlay = document.getElementById("overlay3");
  var overlayTitle = document.getElementById("overlayTitle3");
  var overlayText = document.getElementById("overlayText3");
  var overlayBtn = document.getElementById("overlayBtn3");
  var primaryBtn = document.getElementById("primary3");
  var restartBtn = document.getElementById("restart3");
  var pauseBtn = document.getElementById("pause3");
  var growthEl = document.getElementById("growth3");
  var healthEl = document.getElementById("health3");
  var scoreEl = document.getElementById("score3");
  var bestEl = document.getElementById("best3");
  var endScore = document.getElementById("endScore3");
  var endScoreVal = document.getElementById("endScoreVal3");
  var lesson = document.getElementById("lesson3");
  var newBest = document.getElementById("newBest3");
  var qrCard = document.getElementById("qrCard3");
  var unlockBanner = document.getElementById("unlockBanner3");
  var nextBtn = document.getElementById("nextBtn3");
  var meter = document.getElementById("meter3");
  var meterLabel = document.getElementById("meterLabel3");
  var needle = document.getElementById("needle3");
  var note = document.getElementById("note3");
  var moistureTint = document.getElementById("moisture3");
  var growLayer = document.getElementById("grow3");
  var bloomLayer = document.getElementById("bloom3");
  var wiltLayer = document.getElementById("wilt3");
  var drops = document.getElementById("drops3");
  var waterBtn = document.getElementById("waterBtn3");
  var live = document.getElementById("live3");

  var DROP = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 2.5c3.4 4.6 6 8.2 6 11.4a6 6 0 1 1-12 0c0-3.2 2.6-6.8 6-11.4Z" fill="#5f8fb4"/>' +
    '<path d="M9 13.5q-.5 3 1.8 4.6-3-.2-3.4-3.2-.1-2 1.6-1.4Z" fill="#a8c8de"/></svg>';
  needle.innerHTML = DROP;
  /* The Water button carries the jug from the illustration. */
  waterBtn.querySelector(".w-icon").innerHTML =
    '<img decoding="async" src="./assets/chapter3-jug.jpg" alt="" aria-hidden="true" />';
  var dropSvg = '<svg viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">';
  [22, 36, 50, 64, 78].forEach(function(x, i){
    dropSvg += '<g class="drop3" style="animation-delay:' + (i * 0.13) + 's">' +
      '<path d="M' + x + ' 8c2.2 3.2 3.9 5.7 3.9 7.9a3.9 3.9 0 1 1-7.8 0c0-2.2 1.7-4.7 3.9-7.9Z" fill="#7cabcc" opacity=".75"/>' +
      '<circle cx="' + (x - 1.3) + '" cy="17.4" r="1.1" fill="#eaf4fb" opacity=".9"/></g>';
  });
  drops.innerHTML = dropSvg + "</svg>";

  var state = "idle"; /* idle | playing | paused | done */
  var moisture = 50, growth = 0, health = 100, score = 0;
  var pouring = false, raf = 0, lastT = 0, stageMark = 0, warnAt = 0;

  function best(){
    return window.Arcade ? (window.Arcade.store.best3 || 0) : 0;
  }
  function zone(){
    if (moisture < 15) return "dry";
    if (moisture > 88) return "soaked";
    if (moisture >= 35 && moisture <= 70) return "green";
    return "near";
  }
  function render(){
    growthEl.textContent = String(Math.floor(growth));
    healthEl.textContent = String(Math.max(0, Math.ceil(health)));
    healthEl.classList.toggle("low", health <= 35);
    scoreEl.textContent = String(Math.floor(score));
    bestEl.textContent = best() > 0 ? String(best()) : "—";
    needle.style.left = moisture + "%";
    var z = zone();
    meter.classList.toggle("dry", z === "dry");
    meter.classList.toggle("wet", z === "soaked");
    meterLabel.textContent =
      z === "dry" ? "Too dry" :
      z === "soaked" ? "Drowning" :
      z === "green" ? "Growing" : "Soil";
    /* Cross-fade the illustrated scene versions: seedling to
       leafy plant to bloom as it grows; the wilted version
       fades in as health falls and back out if it recovers. */
    function ramp(v, a, b){
      return Math.max(0, Math.min(1, (v - a) / (b - a)));
    }
    growLayer.style.opacity = ramp(growth, 12, 52).toFixed(3);
    bloomLayer.style.opacity = ramp(growth, 58, 94).toFixed(3);
    wiltLayer.style.opacity =
      (health >= 60 ? 0 : ramp(60 - health, 0, 55)).toFixed(3);
    /* Feathered soil tint: dusty pale when dry, dark when soaked. */
    if (moisture < 32){
      moistureTint.style.background =
        "radial-gradient(ellipse at center, rgba(205,164,110,.85), rgba(205,164,110,0) 70%)";
      moistureTint.style.opacity = (ramp(32 - moisture, 0, 32) * 0.55).toFixed(3);
    } else if (moisture > 76){
      moistureTint.style.background =
        "radial-gradient(ellipse at center, rgba(52,64,74,.9), rgba(52,64,74,0) 70%)";
      moistureTint.style.opacity = (ramp(moisture - 76, 0, 24) * 0.6).toFixed(3);
    } else {
      moistureTint.style.opacity = "0";
    }
  }
  function pop(text, good){
    var el = document.createElement("div");
    el.className = "pop" + (good ? " good" : " bad");
    el.textContent = text;
    el.style.left = "49%";
    el.style.top = "38%";
    stage.appendChild(el);
    setTimeout(function(){ el.remove(); }, 900);
  }
  var audioCtx = null;
  function tone(freq, dur, delay){
    try{
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + dur + 0.05);
    }catch(e){ /* sound is a nicety, never a blocker */ }
  }

  function tick(t){
    if (state !== "playing") return;
    var dt = Math.min(0.05, (t - lastT) / 1000 || 0);
    lastT = t;
    /* Sun dries the soil a little faster as the plant grows. */
    moisture -= (2.1 + growth * 0.012) * dt;
    if (pouring) moisture += 21 * dt;
    moisture = Math.max(0, Math.min(100, moisture));
    var z = zone();
    if (z === "green"){
      growth += 2.7 * dt;
      score += 11 * dt;
      health = Math.min(100, health + 2.5 * dt);
    } else if (z === "near"){
      growth += 1.0 * dt;
      score += 4 * dt;
    } else if (z === "dry"){
      health -= 6.5 * dt;
    } else {
      health -= 8.5 * dt;
    }
    var mark = Math.floor(growth / 25);
    if (mark > stageMark && growth < 100){
      stageMark = mark;
      score += 50;
      pop("+50", true);
      tone(740, 0.18, 0);
    }
    if ((z === "dry" || z === "soaked") && t - warnAt > 2600){
      warnAt = t;
      note.textContent = z === "dry"
        ? "Too dry — water it." : "Too much — let it drain.";
      note.classList.add("bad");
      note.hidden = false;
      live.textContent = note.textContent;
    } else if (z === "green" && !note.hidden){
      note.hidden = true;
    }
    render();
    if (growth >= 100){ growth = 100; render(); finish(true); return; }
    if (health <= 0){ health = 0; render(); finish(false, z); return; }
    raf = requestAnimationFrame(tick);
  }
  function setPouring(on){
    pouring = !!on && state === "playing";
    waterBtn.classList.toggle("pouring", pouring);
    drops.classList.toggle("on", pouring);
  }
  function finish(won, cause){
    state = "done";
    setPouring(false);
    waterBtn.disabled = true;
    /* health is 0 here, so render() shows the wilted scene */
    render();
    var finalScore = Math.floor(score) + (won ? 200 : 0);
    score = finalScore;
    var res = window.Arcade
      ? window.Arcade.completeLevel3(finalScore, won)
      : {record:false, newly:false};
    overlayTitle.textContent = won
      ? "It bloomed."
      : cause === "soaked" ? "Drowned, with love." : "Dried out, waiting.";
    endScoreVal.textContent = String(finalScore);
    endScore.hidden = false;
    overlayText.textContent = won
      ? "A little water, often — and time did the rest. +200"
      : "Growth " + Math.floor(growth) + "% — " +
        (cause === "soaked"
          ? "more is not always better."
          : "tomorrow was too late.");
    lesson.hidden = false;
    newBest.hidden = !res.record;
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !res.newly;
    nextBtn.hidden = !(won || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(5) >= 0));
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    primaryBtn.textContent = "Play again";
    pauseBtn.querySelector("small").textContent = "Pause";
    render();
    tone(won ? 880 : 220, 0.3, 0);
    if (won) tone(1174, 0.35, 0.14);
    live.textContent = (won ? "It bloomed. " : "The plant died. ") +
      "Score " + finalScore + ".";
  }
  function startRun(){
    cancelAnimationFrame(raf);
    moisture = 50; growth = 0; health = 100; score = 0;
    stageMark = 0; warnAt = 0;
    note.hidden = true;
    overlay.hidden = true;
    qrCard.classList.remove("show");
    waterBtn.disabled = false;
    state = "playing";
    primaryBtn.textContent = "Growing…";
    pauseBtn.querySelector("small").textContent = "Pause";
    render();
    lastT = performance.now();
    raf = requestAnimationFrame(tick);
    live.textContent = "Growing. Hold Water to pour; keep the needle in the green.";
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    cancelAnimationFrame(raf);
    setPouring(false);
    overlayTitle.textContent = "Paused.";
    overlayText.textContent = "The sun waits with you.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "Keep growing";
    overlay.hidden = false;
    pauseBtn.querySelector("small").textContent = "Resume";
  }
  function resumeGame(){
    if (state !== "paused") return;
    state = "playing";
    overlay.hidden = true;
    pauseBtn.querySelector("small").textContent = "Pause";
    lastT = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function resetIdle(){
    cancelAnimationFrame(raf);
    state = "idle";
    moisture = 50; growth = 0; health = 100; score = 0; stageMark = 0;
    setPouring(false);
    waterBtn.disabled = true;
    note.hidden = true;
    overlayTitle.textContent = "A little, often.";
    overlayText.textContent =
      "Hold Water to pour. Keep the needle in the green — " +
      "too much drowns it, too little dries it out.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    qrCard.hidden = true;
    qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "Start growing";
    overlay.hidden = false;
    primaryBtn.textContent = "Start";
    pauseBtn.querySelector("small").textContent = "Pause";
    render();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 3) return;
    if (state === "paused") resumeGame();
    else if (state !== "playing") startRun();
  }
  overlayBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  primaryBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 3) return;
    startRun(); this.blur();
  });
  pauseBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 3) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    this.blur();
  });
  waterBtn.addEventListener("pointerdown", function(e){
    e.preventDefault();
    setPouring(true);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function(ev){
    waterBtn.addEventListener(ev, function(){ setPouring(false); });
  });
  waterBtn.addEventListener("contextmenu", function(e){
    e.preventDefault();
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(5);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 3) return;
    if (e.key === " "){
      e.preventDefault();
      if (!e.repeat) setPouring(true);
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R"){
      startRun();
    }
  });
  document.addEventListener("keyup", function(e){
    if (e.key === " ") setPouring(false);
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 3)
      pauseGame();
  });

  window.Level3 = {
    open: function(){ resetIdle(); },
    stop: function(){
      cancelAnimationFrame(raf);
      setPouring(false);
      if (state === "playing" || state === "paused") state = "idle";
    }
  };
  resetIdle();
})();
/* Level 32 — Not the Loudest Milestone (Chapter 32, Sharpe
   ratio). A candle on the windowsill in the supplied
   illustration, fireworks bursting outside. Gusts of wind
   sweep in from the left or the right, warned a breath
   ahead; hold or drag on the windward side of the flame to
   cup a hand around it. An unshielded gust bends the flame
   and drains it, between gusts it steadies and recovers,
   and at zero it goes out — game over. Keep the small
   flame lit for the whole thirty-second show. Score rewards
   steadiness: survival points scale with the flame's
   health, and a well-shielded gust earns a bonus. */
(function(){
  "use strict";
  var stage = document.getElementById("stage32");
  var fx = document.getElementById("fx32");
  var g = fx.getContext("2d");
  var overlay = document.getElementById("overlay32");
  var overlayTitle = document.getElementById("overlayTitle32");
  var overlayText = document.getElementById("overlayText32");
  var overlayBtn = document.getElementById("overlayBtn32");
  var primaryBtn = document.getElementById("primary32");
  var restartBtn = document.getElementById("restart32");
  var pauseBtn = document.getElementById("pause32");
  var timeEl = document.getElementById("time32");
  var flameEl = document.getElementById("flame32");
  var scoreEl = document.getElementById("score32");
  var bestEl = document.getElementById("best32");
  var flameFill = document.getElementById("flameFill32");
  var flameVal = document.getElementById("flameVal32");
  var note = document.getElementById("note32");
  var endScore = document.getElementById("endScore32");
  var endScoreVal = document.getElementById("endScoreVal32");
  var lesson = document.getElementById("lesson32");
  var newBest = document.getElementById("newBest32");
  var qrCard = document.getElementById("qrCard32");
  var unlockBanner = document.getElementById("unlockBanner32");
  var nextBtn = document.getElementById("nextBtn32");
  var live = document.getElementById("live32");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* The shielding hand is a refined flat illustration — the
     BACK of the hand to the viewer, nails and knuckles showing,
     palm toward the flame (long fingers, ribbed cuff, teal
     sleeve), keyed out and drawn
     as a sprite at the player's hold point, mirrored to
     whichever side of the flame they shield. */
  /* Loaded when the level opens (the gate has already cached
     it by then), not on the menu. */
  var handImg = new Image();

  var DURATION = 30;               /* seconds of fireworks */
  var PIC_W = 756, PIC_H = 1344;   /* supplied illustration */
  var FLAME_U = 0.40, FLAME_V = 0.605; /* flame centre in picture */

  var state = "idle"; /* idle | playing | paused | done */
  var elapsed = 0, health = 100, score = 0, scoreFrac = 0;
  var phase = "calm"; /* calm | warn | gust */
  var phaseLeft = 2.4, windDir = 1, strength = 0.6;
  var gustEff = 0, gustTime = 0, gustsShielded = 0, gustsTotal = 0;
  var pointer = null;              /* {x,y} in stage px, held */
  var keySide = 0;                 /* -1 left, 1 right, 0 none */
  /* Burnt fingers: hold the hand ON the flame and it recoils
     away — "Too hot!" — and shields nothing while it flinches.
     burnAmt 0..1 is how far the hand has sprung back; it stays
     sprung while the hold point remains in the flame, and only
     re-arms once the player moves clear of it. */
  var burnAmt = 0, burnHold = 0, burnSide = 1, burnArmed = true;
  var bursts = [], streaks = [], smoke = [], embers = [];
  var nextBurst = 0.6, finale = 0;
  var rafId = null, lastTs = null, clock = 0;
  var audioCtx = null;

  function best(){
    return window.Arcade ? (window.Arcade.store.best32 || 0) : 0;
  }
  function tone(freq, dur, type, gain){
    try{
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator(), gn = audioCtx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      gn.gain.setValueAtTime(gain || 0.035, audioCtx.currentTime);
      gn.gain.exponentialRampToValueAtTime(0.0001,
        audioCtx.currentTime + dur);
      o.connect(gn); gn.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    }catch(e){}
  }
  function pop(text, x, y){
    var el = document.createElement("div");
    el.className = "pop";
    el.textContent = text;
    el.style.left = x + "px"; el.style.top = y + "px";
    stage.appendChild(el);
    requestAnimationFrame(function(){ el.classList.add("go"); });
    setTimeout(function(){ el.remove(); }, 1150);
  }
  function showNote(text, bad){
    if (!text){ note.hidden = true; return; }
    note.textContent = text;
    note.classList.toggle("bad", !!bad);
    note.hidden = false;
  }
  /* Picture point -> stage px, matching object-fit:cover at
     50% / 56%, so the drawn flame sits on the painted one
     at every stage size. */
  function mapUV(u, v){
    var w = stage.clientWidth, h = stage.clientHeight;
    var s = Math.max(w / PIC_W, h / PIC_H);
    var dw = PIC_W * s, dh = PIC_H * s;
    return {x:(w - dw) * 0.5 + u * dw, y:(h - dh) * 0.56 + v * dh,
            s:s, w:w, h:h};
  }
  function flamePos(){ return mapUV(FLAME_U, FLAME_V); }
  function shieldPos(){
    var f = flamePos();
    if (pointer) return pointer;
    if (keySide) return {x:f.x + keySide * f.w * 0.14, y:f.y + f.h * 0.01};
    return null;
  }
  /* The flame itself: a hold point this close is touching it. */
  function inFlame(sh){
    var f = flamePos();
    var dx = (sh.x - f.x) / f.w, dy = (sh.y - f.y) / f.h;
    return Math.pow(dx / 0.072, 2) + Math.pow((dy + 0.01) / 0.11, 2) < 1;
  }
  /* Fingertips count too: the illustrated hand's four fingers
     reach well above and beyond the hold point, so poking
     them up into the flame burns just the same. Tip and
     near-tip points in sprite coordinates (u, v), mapped
     through the same size and anchor the draw uses, tested
     against the visible flame itself — tight enough that
     cupping beside it, fingertips clear above, never trips. */
  var FINGERTIPS = [[0.59, 0.10], [0.77, 0.035],
                    [0.89, 0.05], [0.96, 0.115]];
  var FINGER_BASES = [[0.47, 0.30], [0.58, 0.26],
                      [0.68, 0.27], [0.78, 0.32]];
  function fingerInFlame(sh){
    var f = flamePos();
    var side = sh.x <= f.x ? 1 : -1;
    var hh = f.w * 0.47, hw = hh * 651 / 900;
    for (var i = 0; i < FINGERTIPS.length; i++){
      for (var t = 0; t <= 1; t++){
        var u = FINGERTIPS[i][0] +
          (FINGER_BASES[i][0] - FINGERTIPS[i][0]) * t * 0.22;
        var v = FINGERTIPS[i][1] +
          (FINGER_BASES[i][1] - FINGERTIPS[i][1]) * t * 0.22;
        var px = sh.x + side * hw * (u - 0.42);
        var py = sh.y + hh * (v - 0.56);
        var dx = (px - f.x) / (f.w * 0.046);
        var dy = (py - (f.y - f.w * 0.006)) / (f.w * 0.054);
        if (dx * dx + dy * dy < 1) return true;
      }
    }
    return false;
  }
  /* How well the shield covers the flame against this gust:
     full cover on the windward side, close beside the flame;
     nothing at all with the hand in the flame (burnt, recoiled)
     or downwind. */
  function shieldEff(){
    var sh = shieldPos();
    if (!sh || burnAmt > 0.25 || inFlame(sh) ||
        fingerInFlame(sh)) return 0;
    var f = flamePos();
    var dx = (sh.x - f.x) / f.w, dy = (sh.y - f.y) / f.h;
    var windward = windDir > 0 ? dx < 0 : dx > 0;
    if (!windward) return 0.08;
    var dist = Math.sqrt(Math.pow(Math.abs(dx) - 0.11, 2) +
                         Math.pow(dy * 1.4, 2));
    return Math.max(0, Math.min(1, 1 - dist / 0.17));
  }

  function nextPhase(){
    if (phase === "calm"){
      phase = "warn"; phaseLeft = 0.95;
      windDir = Math.random() < 0.5 ? 1 : -1;
      var t = elapsed / DURATION;
      strength = 0.55 + t * 0.55 + Math.random() * 0.18;
      showNote(windDir > 0 ? "Wind rising from the left — shield the left"
                           : "Wind rising from the right — shield the right");
      live.textContent = windDir > 0
        ? "Wind coming from the left. Shield the left of the flame."
        : "Wind coming from the right. Shield the right of the flame.";
      tone(392, 0.16, "sine", 0.025);
    } else if (phase === "warn"){
      phase = "gust";
      phaseLeft = 1.7 + Math.random() * 0.9;
      gustEff = 0; gustTime = 0; gustsTotal++;
      showNote(windDir > 0 ? "Gust!  →" : "←  Gust!", true);
      tone(196, 0.3, "triangle", 0.03);
    } else {
      phase = "calm";
      var t2 = elapsed / DURATION;
      phaseLeft = Math.max(1.5, 3.4 - t2 * 1.7) + Math.random() * 0.8;
      var avg = gustTime > 0 ? gustEff / gustTime : 0;
      var f = flamePos();
      if (state === "playing" && avg >= 0.7){
        score += 50; gustsShielded++;
        pop("Shielded +50", f.x, f.y - f.h * 0.1);
        showNote("Held steady.");
      } else if (state === "playing" && avg >= 0.35){
        score += 20;
        pop("+20", f.x, f.y - f.h * 0.1);
        showNote("It bent, but held.");
      } else if (state === "playing"){
        showNote(health <= 35 ? "The flame is fading — shield it!"
                              : "That gust nearly took it.", health <= 35);
      }
    }
  }

  function update(dt){
    clock += dt;
    /* Fireworks outside the window, all through the show. */
    nextBurst -= dt;
    if (nextBurst <= 0){
      spawnBurst();
      nextBurst = finale > 0 ? 0.16 + Math.random() * 0.2
                             : 0.9 + Math.random() * 1.6;
    }
    if (finale > 0) finale -= dt;
    bursts.forEach(function(b){ b.t += dt; });
    bursts = bursts.filter(function(b){ return b.t < b.life; });
    smoke.forEach(function(p){
      p.t += dt; p.y -= dt * 26; p.x += Math.sin(p.t * 3 + p.seed) * dt * 9;
    });
    smoke = smoke.filter(function(p){ return p.t < 2.6; });
    embers.forEach(function(p){
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += 190 * dt; p.vx *= (1 - dt * 2.2);
    });
    embers = embers.filter(function(p){ return p.t < 0.65; });

    if (state !== "playing") return;
    elapsed += dt;
    /* Touch the flame, get burnt: the hand springs back and
       stays back until the hold point moves clear. */
    var shNow = shieldPos();
    var touching = !!(shNow &&
      (inFlame(shNow) || fingerInFlame(shNow)));
    if (touching && burnArmed){
      burnArmed = false; burnHold = 0.55;
      var bf = flamePos();
      burnSide = shNow.x >= bf.x ? 1 : -1;
      pop("Too hot!", bf.x, bf.y - bf.h * 0.1);
      showNote("Too hot! Shield beside the flame, not on it.", true);
      live.textContent = "Too hot! Your hand recoiled from the flame. " +
        "Shield beside it, not on it.";
      tone(1240, 0.08, "square", 0.018);
      setTimeout(function(){ tone(830, 0.12, "square", 0.016); }, 75);
      if (!reducedMotion)
        for (var ei = 0; ei < 16; ei++){
          var ea = Math.random() * Math.PI * 2;
          var ev = 55 + Math.random() * 130;
          embers.push({x:bf.x, y:bf.y, t:0,
            vx:Math.cos(ea) * ev + burnSide * 60,
            vy:Math.sin(ea) * ev - 70});
        }
    }
    if (!touching) burnArmed = true;
    if (burnHold > 0) burnHold -= dt;
    var burnTarget = (burnHold > 0 || (touching && !burnArmed)) ? 1 : 0;
    burnAmt += Math.max(-dt * 4.5,
                         Math.min(dt * 16, burnTarget - burnAmt));
    /* Steadiness score: a healthier flame earns more. */
    scoreFrac += dt * 10 * (0.35 + 0.65 * health / 100);
    if (scoreFrac >= 1){
      score += Math.floor(scoreFrac);
      scoreFrac -= Math.floor(scoreFrac);
    }
    phaseLeft -= dt;
    if (phaseLeft <= 0) nextPhase();
    if (phase === "gust"){
      var eff = shieldEff();
      gustEff += eff * dt; gustTime += dt;
      health -= (26 * strength * (1 - eff) + 1.6 * eff) * dt;
      if (Math.random() < dt * 26 && !reducedMotion)
        streaks.push({x:windDir > 0 ? -30 : stage.clientWidth + 30,
          y:Math.random() * stage.clientHeight * 0.85,
          v:(340 + Math.random() * 320) * strength, len:46 + Math.random() * 70});
    } else if (phase === "calm"){
      health = Math.min(100, health + 6.5 * dt);
    }
    streaks.forEach(function(s2){ s2.x += windDir * s2.v * dt; });
    streaks = streaks.filter(function(s2){
      return s2.x > -160 && s2.x < stage.clientWidth + 160;
    });
    if (health <= 0){ health = 0; endRun(false); return; }
    if (elapsed >= DURATION){ elapsed = DURATION; endRun(true); return; }
    renderHud();
  }

  function spawnBurst(){
    var u = 0.34 + Math.random() * 0.58;
    var v = 0.06 + Math.random() * 0.24;
    var cols = ["#f2c14e", "#e88ca0", "#9fd8c9", "#c9b8e8", "#f4ecdc"];
    bursts.push({u:u, v:v, t:0, life:1.5 + Math.random() * 0.7,
      r:0.05 + Math.random() * 0.055,
      col:cols[Math.floor(Math.random() * cols.length)],
      seed:Math.random() * 100});
  }

  function draw(){
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (fx.width !== Math.round(w * dpr) ||
        fx.height !== Math.round(h * dpr)){
      fx.width = Math.round(w * dpr);
      fx.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    var f = flamePos();

    /* Fireworks. */
    bursts.forEach(function(b){
      var c = mapUV(b.u, b.v);
      var p = b.t / b.life;
      var rad = b.r * c.s * PIC_W * (0.25 + 0.75 * (1 - Math.pow(1 - p, 2)));
      var alpha = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
      g.save();
      g.globalAlpha = Math.max(0, alpha) * 0.9;
      g.strokeStyle = b.col; g.lineCap = "round";
      var n = reducedMotion ? 10 : 18;
      for (var i = 0; i < n; i++){
        var a = (i / n) * Math.PI * 2 + b.seed;
        var r1 = rad * 0.45, r2 = rad * (0.85 + ((i * 37) % 10) / 40);
        g.lineWidth = Math.max(1, w * 0.004 * (1 - p * 0.6));
        g.beginPath();
        g.moveTo(c.x + Math.cos(a) * r1,
                 c.y + Math.sin(a) * r1 + p * p * h * 0.02);
        g.lineTo(c.x + Math.cos(a) * r2,
                 c.y + Math.sin(a) * r2 + p * p * h * 0.035);
        g.stroke();
      }
      g.restore();
    });

    /* Wind streaks. */
    if (streaks.length){
      g.save();
      g.strokeStyle = "rgba(214,226,240,.55)";
      g.lineCap = "round";
      streaks.forEach(function(s2){
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(s2.x, s2.y);
        g.quadraticCurveTo(s2.x - windDir * s2.len * 0.5, s2.y - 5,
                           s2.x - windDir * s2.len, s2.y);
        g.stroke();
      });
      g.restore();
    }

    var lit = !(state === "done" && health <= 0);
    if (lit){
      /* The living flame over the painted one: glow, outer
         and inner teardrop, leaning with the wind in
         proportion to how exposed it is. */
      var eff = phase === "gust" ? shieldEff() : 0;
      var lean = phase === "gust"
        ? windDir * strength * (1 - eff) : 0;
      var flick = reducedMotion ? 0
        : Math.sin(clock * 11) * 0.05 + Math.sin(clock * 23 + 1) * 0.035;
      var fh = h * 0.062 * (0.45 + 0.55 * health / 100) * (1 + flick);
      var fw = fh * 0.42 * (1 - Math.min(0.45, Math.abs(lean) * 0.3));
      var tipX = f.x + lean * w * 0.055 + flick * w * 0.1;
      var baseY = f.y + fh * 0.42;
      var glow = g.createRadialGradient(f.x, f.y, 0, f.x, f.y,
                                        w * 0.34 * (0.5 + health / 200));
      glow.addColorStop(0, "rgba(255,190,90," +
        (0.34 * health / 100 + 0.05) + ")");
      glow.addColorStop(1, "rgba(255,190,90,0)");
      g.fillStyle = glow;
      g.fillRect(f.x - w * 0.36, f.y - w * 0.36, w * 0.72, w * 0.72);
      function teardrop(scale, col){
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(tipX, baseY - fh * scale);
        g.bezierCurveTo(f.x + fw * scale, baseY - fh * scale * 0.45,
                        f.x + fw * scale * 0.8, baseY,
                        f.x, baseY);
        g.bezierCurveTo(f.x - fw * scale * 0.8, baseY,
                        f.x - fw * scale, baseY - fh * scale * 0.45,
                        tipX, baseY - fh * scale);
        g.fill();
      }
      teardrop(1, "rgba(244,164,60,.92)");
      teardrop(0.68, "rgba(255,205,110,.95)");
      teardrop(0.38, "rgba(255,240,200,.98)");
    } else {
      /* Out: cover the painted flame, smoke curling up. */
      g.save();
      g.fillStyle = "rgba(35,39,65,.88)";
      g.beginPath();
      g.ellipse(f.x, f.y, w * 0.045, h * 0.045, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(200,205,220,.6)";
      g.lineCap = "round";
      smoke.forEach(function(p){
        g.globalAlpha = Math.max(0, 0.55 * (1 - p.t / 2.6));
        g.lineWidth = 2.4 + p.t * 2.2;
        g.beginPath();
        g.moveTo(p.x, p.y + 14);
        g.quadraticCurveTo(p.x + 7, p.y + 6, p.x, p.y - 6);
        g.stroke();
      });
      g.restore();
    }

    /* Sparks off burnt fingers. */
    if (embers.length){
      g.save();
      embers.forEach(function(p){
        g.globalAlpha = Math.max(0, 0.95 * (1 - p.t / 0.65));
        g.fillStyle = p.t < 0.25 ? "#ffd98a" : "#f08a3c";
        g.beginPath();
        g.arc(p.x, p.y, Math.max(1, w * 0.005 * (1 - p.t)), 0,
              Math.PI * 2);
        g.fill();
      });
      g.restore();
    }

    /* The cupped shield, where the player holds — sprung back
       away from the flame, shaking, while burnt. */
    var sh = (state === "playing") ? shieldPos() : null;
    if (sh){
      var eff2 = phase === "gust" ? shieldEff() : 0.5;
      var r = w * 0.115;
      var shake = reducedMotion ? 0
        : Math.sin(clock * 65) * burnAmt * w * 0.007;
      g.save();
      g.translate(sh.x + burnSide * burnAmt * w * 0.17 + shake,
                  sh.y + burnAmt * h * 0.055);
      var side = sh.x <= f.x ? 1 : -1;
      g.scale(side, 1);
      g.rotate(burnAmt * 0.16);
      g.fillStyle = "rgba(255,214,150," + (0.16 + eff2 * 0.14) + ")";
      g.beginPath();
      g.arc(0, 0, r * 1.18, -1.25, 1.25);
      g.arc(0, 0, r * 0.82, 1.25, -1.25, true);
      g.closePath(); g.fill();
      /* The illustrated hand, back of the hand to the viewer,
         centred on the hold point, fingers curving up toward
         the flame. */
      if (handImg.complete && handImg.naturalWidth){
        var hh = w * 0.47, hw = hh * handImg.naturalWidth /
                 handImg.naturalHeight;
        g.save();
        g.shadowColor = "rgba(10,12,26,.45)";
        g.shadowBlur = w * 0.02;
        g.shadowOffsetY = w * 0.008;
        g.drawImage(handImg, -hw * 0.42, -hh * 0.56, hw, hh);
        g.restore();
      }
      /* The burn: a red heat flush on the flame side. */
      if (burnAmt > 0.03){
        var heat = g.createRadialGradient(r * 0.8, -r * 0.55, 0,
                                          r * 0.8, -r * 0.55, r * 1.5);
        heat.addColorStop(0, "rgba(240,90,50," + (0.5 * burnAmt) + ")");
        heat.addColorStop(1, "rgba(240,90,50,0)");
        g.fillStyle = heat;
        g.beginPath();
        g.arc(r * 0.8, -r * 0.55, r * 1.5, 0, Math.PI * 2);
        g.fill();
      }
      /* Candlelight warming the flame side of the hand. */
      var warm = g.createRadialGradient(r * 0.95, -r * 0.5, 0,
                                        r * 0.95, -r * 0.5, r * 1.7);
      warm.addColorStop(0, "rgba(255,196,110,.26)");
      warm.addColorStop(1, "rgba(255,196,110,0)");
      g.fillStyle = warm;
      g.beginPath();
      g.arc(r * 0.95, -r * 0.5, r * 1.7, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  function frame(ts){
    rafId = requestAnimationFrame(frame);
    if (lastTs === null) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (state !== "paused") update(dt);
    draw();
  }
  function ensureLoop(){
    if (rafId === null){ lastTs = null; rafId = requestAnimationFrame(frame); }
  }

  function renderHud(){
    timeEl.textContent = String(Math.max(0, Math.ceil(DURATION - elapsed)));
    flameEl.textContent = String(Math.round(health));
    scoreEl.textContent = String(score);
    bestEl.textContent = best() > 0 ? String(best()) : "—";
    flameFill.style.width = health + "%";
    flameFill.classList.toggle("low", health <= 35);
    flameVal.textContent = Math.round(health) + "%";
  }

  function startRun(){
    state = "playing";
    elapsed = 0; health = 100; score = 0; scoreFrac = 0;
    phase = "calm"; phaseLeft = 2.6;
    gustsShielded = 0; gustsTotal = 0;
    streaks = []; smoke = []; embers = []; finale = 0;
    burnAmt = 0; burnHold = 0; burnArmed = true;
    pointer = null; keySide = 0;
    stage.classList.remove("out");
    overlay.hidden = true;
    qrCard.hidden = true; qrCard.classList.remove("show");
    showNote("Shield the flame when the wind rises.");
    primaryBtn.textContent = "Playing…";
    primaryBtn.disabled = true;
    pauseBtn.textContent = "Pause";
    live.textContent = "The fireworks begin. Shield the flame from gusts.";
    tone(660, 0.18, "sine", 0.03);
    renderHud(); ensureLoop();
  }
  function endRun(finished){
    state = "done";
    pointer = null; keySide = 0; streaks = [];
    showNote("");
    if (finished){
      score += Math.round(health) * 2;
      finale = 3.2;
      for (var i = 0; i < 5; i++) spawnBurst();
      tone(880, 0.3, "sine", 0.04);
      setTimeout(function(){ tone(1174, 0.35, "sine", 0.035); }, 180);
    } else {
      stage.classList.add("out");
      var f = flamePos();
      for (var j = 0; j < 7; j++)
        smoke.push({x:f.x + (Math.random() - 0.5) * 8, y:f.y - j * 7,
                    t:j * 0.22, seed:Math.random() * 10});
      tone(220, 0.4, "triangle", 0.04);
    }
    var res = window.Arcade
      ? window.Arcade.completeLevel32(score, finished)
      : {record:false, newly:false};
    overlayTitle.textContent = finished
      ? (health >= 70 ? "Still lit, and steady." : "Still lit.")
      : "The flame went out.";
    endScoreVal.textContent = String(score);
    endScore.hidden = false;
    overlayText.textContent = finished
      ? "Thirty seconds of fireworks, and the small flame is still " +
        "burning at " + Math.round(health) + "%. You shielded " +
        gustsShielded + " of " + gustsTotal + " gusts well."
      : "The gust took it at " + Math.floor(elapsed) + " seconds. " +
        "Shield on the windward side, close beside the flame.";
    if (best() > 0 && !res.record)
      overlayText.textContent += " Best score: " + best() + ".";
    lesson.hidden = false;
    newBest.hidden = !res.record;
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !res.newly;
    nextBtn.hidden = !(finished || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(37) >= 0));
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    primaryBtn.textContent = "Play again";
    primaryBtn.disabled = false;
    live.textContent = (finished ? "Finished. The flame stayed lit."
                                 : "Game over. The flame went out.") +
      " Score " + score + ".";
    renderHud();
  }
  function resetIdle(){
    state = "idle";
    elapsed = 0; health = 100; score = 0; scoreFrac = 0;
    phase = "calm"; phaseLeft = 2.6;
    streaks = []; smoke = []; embers = []; pointer = null; keySide = 0;
    burnAmt = 0; burnHold = 0; burnArmed = true;
    stage.classList.remove("out");
    overlayTitle.textContent = "Keep the small flame.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Wind gusts sweep in from the left or " +
      "right. Hold or drag beside the flame on that side to shield " +
      "it — not on it, fingertips included, or you'll get burnt. " +
      "Survive the fireworks — thirty seconds." +
      (best() > 0 ? " Best score: " + best() + "." : "");
    qrCard.hidden = true; qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "Light the candle";
    overlay.hidden = false;
    primaryBtn.textContent = "Start";
    primaryBtn.disabled = false;
    pauseBtn.textContent = "Pause";
    showNote("");
    renderHud(); ensureLoop();
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    pauseBtn.textContent = "Resume";
    primaryBtn.textContent = "Playing…";
    primaryBtn.disabled = true;
    showNote("Paused — the flame waits.");
    live.textContent = "Paused.";
  }
  function resumeGame(){
    if (state !== "paused") return;
    state = "playing";
    pauseBtn.textContent = "Pause";
    primaryBtn.textContent = "Playing…";
    primaryBtn.disabled = true;
    showNote(phase === "warn"
      ? (windDir > 0 ? "Wind rising from the left — shield the left"
                     : "Wind rising from the right — shield the right")
      : phase === "gust" ? (windDir > 0 ? "Gust!  →" : "←  Gust!") : "");
    live.textContent = "Resumed.";
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 32) return;
    if (state === "paused"){ resumeGame(); return; }
    if (state === "playing") return;
    startRun();
  }

  function stagePoint(e){
    var r = stage.getBoundingClientRect();
    return {x:e.clientX - r.left, y:e.clientY - r.top};
  }
  stage.addEventListener("pointerdown", function(e){
    if (state !== "playing") return;
    e.preventDefault();
    pointer = stagePoint(e);
    try{ stage.setPointerCapture(e.pointerId); }catch(err){}
  });
  stage.addEventListener("pointermove", function(e){
    if (state !== "playing" || !pointer) return;
    e.preventDefault();
    pointer = stagePoint(e);
  });
  ["pointerup", "pointercancel"].forEach(function(ev){
    stage.addEventListener(ev, function(){ pointer = null; });
  });
  stage.addEventListener("contextmenu", function(e){ e.preventDefault(); });

  overlayBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  primaryBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 32) return;
    startRun(); this.blur();
  });
  pauseBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 32) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    this.blur();
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(37);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 32) return;
    if (e.key === "ArrowLeft"){ e.preventDefault(); keySide = -1; }
    else if (e.key === "ArrowRight"){ e.preventDefault(); keySide = 1; }
    else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R") startRun();
    else if (e.key === " " && state !== "playing"){
      e.preventDefault(); primaryAction();
    }
  });
  document.addEventListener("keyup", function(e){
    if (e.key === "ArrowLeft" && keySide === -1) keySide = 0;
    if (e.key === "ArrowRight" && keySide === 1) keySide = 0;
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 32)
      pauseGame();
  });

  window.Level32 = {
    open: function(){
      if (!handImg.src) handImg.src = "./assets/chapter32-hand.webp";
      resetIdle();
    },
    stop: function(){
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null; lastTs = null;
      pointer = null; keySide = 0;
      if (state === "playing" || state === "paused") state = "idle";
    }
  };
  resetIdle();
})();
/* Level 43 — Before Ruin, a Quiet Downgrade (Chapter 43,
   credit downgrade and impairment). A wooden bridge in
   the supplied illustration, cars queueing on the near
   bank. Each tap sends one car across, worth more points
   than the last. Every crossing cracks the planks further
   and quietly downgrades the bridge — AAA, AA, A, BBB,
   BB, B, CCC — and the chance that this crossing is the
   one that breaks it keeps rising. Leave at any time to
   bank the points and finish; if the bridge breaks, the
   car falls in the stream, every point at risk is lost,
   and it is game over. */
(function(){
  "use strict";
  var stage = document.getElementById("stage43");
  var fx = document.getElementById("fx43");
  var g = fx.getContext("2d");
  var overlay = document.getElementById("overlay43");
  var overlayTitle = document.getElementById("overlayTitle43");
  var overlayText = document.getElementById("overlayText43");
  var overlayBtn = document.getElementById("overlayBtn43");
  var primaryBtn = document.getElementById("primary43");
  var restartBtn = document.getElementById("restart43");
  var crossedEl = document.getElementById("crossed43");
  var ratingHudEl = document.getElementById("ratingHud43");
  var scoreEl = document.getElementById("score43");
  var bestEl = document.getElementById("best43");
  var ratingBox = document.getElementById("rating43");
  var ratingVal = document.getElementById("ratingVal43");
  var note = document.getElementById("note43");
  var sendBtn = document.getElementById("sendBtn43");
  var leaveBtn = document.getElementById("leaveBtn43");
  var sendSub = document.getElementById("sendSub43");
  var leaveSub = document.getElementById("leaveSub43");
  var endScore = document.getElementById("endScore43");
  var endScoreVal = document.getElementById("endScoreVal43");
  var lesson = document.getElementById("lesson43");
  var newBest = document.getElementById("newBest43");
  var qrCard = document.getElementById("qrCard43");
  var unlockBanner = document.getElementById("unlockBanner43");
  var nextBtn = document.getElementById("nextBtn43");
  var live = document.getElementById("live43");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PIC_W = 756, PIC_H = 1344;
  var RATINGS = ["AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C"];
  /* The cars are refined flat illustrations in the Reel
     style — muted paint, pale glass, cream hubcaps — drawn
     on the canvas so their wheels can truly turn as they
     drive. Three rooflines (saloon, hatchback, estate)
     cycle through the queue. */
  var PAINTS = [
    {body:"#c0734a", dark:"#9a5636", light:"#d99a6c"},
    {body:"#5d7a8c", dark:"#45606f", light:"#87a3b4"},
    {body:"#8fa876", dark:"#6f8a58", light:"#b3c69c"},
    {body:"#c9a24b", dark:"#a37f33", light:"#e0c078"},
    {body:"#9a6b8c", dark:"#7a4f6d", light:"#bb93ac"},
    {body:"#4f7a72", dark:"#3a5f58", light:"#77a298"},
    {body:"#b3543f", dark:"#8f3f2e", light:"#cd7f66"},
    {body:"#6b7fa3", dark:"#506384", light:"#93a5c2"}
  ];
  var CREAKS = [
    "Across. A faint creak, nothing more.",
    "Across. The planks sigh under its wheels.",
    "Across. A crack ticks along a plank.",
    "Across. The bridge sways a little now.",
    "Across. Cracks are spreading.",
    "Across. That creak was louder.",
    "Across. A plank bows in the middle.",
    "Across. The whole bridge shudders.",
    "Across. Splinters. It is barely holding.",
    "Across. Any crossing could be the last."
  ];

  var state = "idle"; /* idle | ready | crossing | falling | done */
  var crossed = 0, score = 0;
  var cracks = [];          /* {u, seed, born} on the deck */
  var car = null;           /* {t, paint, willBreak, rolled} */
  var fallen = null;        /* {t, paint} */
  var splash = [];
  var rafId = null, lastTs = null, clock = 0;
  var audioCtx = null;

  function best(){
    return window.Arcade ? (window.Arcade.store.best43 || 0) : 0;
  }
  function rating(){ return RATINGS[Math.min(RATINGS.length - 1, crossed)]; }
  function nextPoints(){ return 100 + crossed * 50; }
  function breakChance(n){ /* crossing number n, 1-based */
    if (n <= 2) return 0;
    return Math.min(0.65, (n - 2) * 0.055);
  }
  function tone(freq, dur, type, gain, slideTo){
    try{
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator(), gn = audioCtx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      if (slideTo)
        o.frequency.exponentialRampToValueAtTime(slideTo,
          audioCtx.currentTime + dur);
      gn.gain.setValueAtTime(gain || 0.035, audioCtx.currentTime);
      gn.gain.exponentialRampToValueAtTime(0.0001,
        audioCtx.currentTime + dur);
      o.connect(gn); gn.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    }catch(e){}
  }
  function pop(text, x, y){
    var el = document.createElement("div");
    el.className = "pop";
    el.textContent = text;
    el.style.left = x + "px"; el.style.top = y + "px";
    stage.appendChild(el);
    requestAnimationFrame(function(){ el.classList.add("go"); });
    setTimeout(function(){ el.remove(); }, 1150);
  }
  function showNote(text, bad){
    if (!text){ note.hidden = true; return; }
    note.textContent = text;
    note.classList.toggle("bad", !!bad);
    note.hidden = false;
  }
  function mapUV(u, v){
    var w = stage.clientWidth, h = stage.clientHeight;
    var s = Math.max(w / PIC_W, h / PIC_H);
    var dw = PIC_W * s, dh = PIC_H * s;
    return {x:(w - dw) * 0.5 + u * dw, y:(h - dh) * 0.56 + v * dh,
            s:s, w:w, h:h};
  }
  /* Wheel line along the deck, left bank to right bank,
     with a sag in the middle that deepens as the bridge
     weakens. t is the car's centre, from the queue's front
     slot to the far bank. */
  function deckPoint(t){
    var u = 0.055 + t * 0.885;
    var v = 0.678 - t * 0.056 +
      Math.sin(t * Math.PI) * 0.004 * Math.min(6, crossed);
    return mapUV(u, v);
  }
  function carPoint(t){
    var u = 0.135 + t * 0.745;
    var v = 0.682 - t * 0.050 +
      Math.sin(t * Math.PI) * 0.004 * Math.min(6, crossed);
    return mapUV(u, v);
  }
  /* Queue slots winding down the near bank (front first,
     plus the entry slot a new car rolls in from) and the
     far-bank parking column up the right meadow (nearest
     first). u/v are picture coordinates, w the
     car width as a fraction of the stage width. */
  var QUEUE = [
    {u:0.135, v:0.688, w:0.228},
    {u:0.124, v:0.748, w:0.238},
    {u:0.113, v:0.808, w:0.248},
    {u:0.102, v:0.868, w:0.258}
  ];
  var PARKED = [
    {u:0.885, v:0.685, w:0.188},
    {u:0.895, v:0.622, w:0.166},
    {u:0.902, v:0.565, w:0.146},
    {u:0.908, v:0.514, w:0.128}
  ];
  function ease(k){
    k = Math.max(0, Math.min(1, k));
    return k * k * (3 - 2 * k);
  }
  function slotAt(slots, i, shift){
    var a = slots[Math.min(i, slots.length - 1)];
    if (!shift) return a;
    var b = slots[Math.min(i + 1, slots.length - 1)];
    return {u:a.u + (b.u - a.u) * shift,
            v:a.v + (b.v - a.v) * shift,
            w:a.w + (b.w - a.w) * shift};
  }

  /* One car: a refined flat illustration in the same
     language as the Chapter 5 car — one smooth silhouette
     with no hard outline, soft tonal shading clipped inside
     the paint, pale glass with a diagonal sheen and the
     seats showing faintly through it, segmented pill lights,
     door seams, handles, a mirror with its own glass, and
     detailed wheels (tread, sidewall, spoked rim, lug nuts)
     that truly turn with the distance driven, so the car
     reads as rolling, not sliding. (x, wheelsY) is the
     centre of the wheel line; tilt follows the deck; seed
     picks paint and roofline. */
  function drawWheel(cx, cy, r, angle){
    g.save();
    g.translate(cx, cy);
    /* tyre, with a soft sheen on the upper-left shoulder */
    var tyre = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.2,
                                      0, 0, r);
    tyre.addColorStop(0, "#454d51");
    tyre.addColorStop(0.72, "#333a3e");
    tyre.addColorStop(1, "#262c2f");
    g.fillStyle = tyre;
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    /* tread blocks, turning with the wheel */
    g.save();
    g.rotate(angle);
    g.strokeStyle = "rgba(255,250,240,.16)";
    g.lineWidth = Math.max(1, r * 0.075);
    g.lineCap = "round";
    for (var ti = 0; ti < 18; ti++){
      var ta = ti / 18 * Math.PI * 2;
      g.beginPath();
      g.moveTo(Math.cos(ta) * r * 0.90, Math.sin(ta) * r * 0.90);
      g.lineTo(Math.cos(ta + 0.10) * r * 0.985,
               Math.sin(ta + 0.10) * r * 0.985);
      g.stroke();
    }
    g.restore();
    /* sidewall rings */
    g.strokeStyle = "rgba(255,250,240,.12)";
    g.lineWidth = Math.max(1, r * 0.09);
    g.beginPath(); g.arc(0, 0, r * 0.80, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(20,26,28,.35)";
    g.lineWidth = Math.max(1, r * 0.05);
    g.beginPath(); g.arc(0, 0, r * 0.70, 0, Math.PI * 2); g.stroke();
    /* dark well behind the spokes, cream rim lip over it */
    g.fillStyle = "#453d33";
    g.beginPath(); g.arc(0, 0, r * 0.62, 0, Math.PI * 2); g.fill();
    var rim = g.createLinearGradient(-r * 0.6, -r * 0.6,
                                     r * 0.6, r * 0.6);
    rim.addColorStop(0, "#f4ecd8");
    rim.addColorStop(0.55, "#e3d7ba");
    rim.addColorStop(1, "#c4b28e");
    g.strokeStyle = rim;
    g.lineWidth = Math.max(1.2, r * 0.13);
    g.beginPath(); g.arc(0, 0, r * 0.575, 0, Math.PI * 2); g.stroke();
    /* five twin spokes, turning */
    g.save();
    g.rotate(angle);
    g.strokeStyle = "#e9dec4";
    g.lineWidth = Math.max(1.1, r * 0.115);
    g.lineCap = "round";
    for (var si = 0; si < 5; si++){
      var sa = si / 5 * Math.PI * 2;
      [-0.13, 0.13].forEach(function(off){
        g.beginPath();
        g.moveTo(Math.cos(sa + off * 0.4) * r * 0.16,
                 Math.sin(sa + off * 0.4) * r * 0.16);
        g.lineTo(Math.cos(sa + off) * r * 0.53,
                 Math.sin(sa + off) * r * 0.53);
        g.stroke();
      });
    }
    /* lug nuts around the hub */
    g.fillStyle = "#6d5c43";
    for (var li = 0; li < 5; li++){
      var la = li / 5 * Math.PI * 2 + 0.31;
      g.beginPath();
      g.arc(Math.cos(la) * r * 0.185, Math.sin(la) * r * 0.185,
            Math.max(0.7, r * 0.045), 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    /* hub cap with its own little highlight */
    g.fillStyle = rim;
    g.beginPath(); g.arc(0, 0, r * 0.145, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(109,92,67,.65)";
    g.lineWidth = Math.max(0.8, r * 0.04);
    g.beginPath(); g.arc(0, 0, r * 0.145, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "rgba(255,252,244,.75)";
    g.beginPath();
    g.arc(-r * 0.045, -r * 0.05, r * 0.045, 0, Math.PI * 2);
    g.fill();
    /* a whisper of light along the tyre's top edge */
    g.strokeStyle = "rgba(255,250,240,.28)";
    g.lineWidth = Math.max(1, r * 0.07);
    g.beginPath();
    g.arc(0, 0, r * 0.94, Math.PI * 1.12, Math.PI * 1.58);
    g.stroke();
    g.restore();
  }
  function drawCar(x, wheelsY, width, seed, wheelAngle, tilt, alpha){
    var paint = PAINTS[Math.abs(seed) % PAINTS.length];
    var shape = Math.abs(seed) % 3; /* 0 saloon, 1 hatch, 2 estate */
    var W = width, r = W * 0.086;
    var rearX = -W * 0.32, frontX = W * 0.32;
    function rr(x0, y0, w0, h0, rad){
      rad = Math.min(rad, w0 / 2, h0 / 2);
      g.beginPath();
      g.moveTo(x0 + rad, y0);
      g.arcTo(x0 + w0, y0, x0 + w0, y0 + h0, rad);
      g.arcTo(x0 + w0, y0 + h0, x0, y0 + h0, rad);
      g.arcTo(x0, y0 + h0, x0, y0, rad);
      g.arcTo(x0, y0, x0 + w0, y0, rad);
      g.closePath();
    }
    g.save();
    if (alpha !== undefined) g.globalAlpha = alpha;
    g.translate(x, wheelsY);
    /* soft, layered ground shadow */
    g.fillStyle = "rgba(74,84,62,.16)";
    g.beginPath();
    g.ellipse(0, r * 0.20, W * 0.515, W * 0.042, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(63,74,54,.24)";
    g.beginPath();
    g.ellipse(0, r * 0.15, W * 0.475, W * 0.030, 0, 0, Math.PI * 2);
    g.fill();
    g.rotate(tilt || 0);
    var roofRear = shape === 0 ? -0.205 : shape === 1 ? -0.315 : -0.365;
    var roofFront = shape === 2 ? 0.055 : 0.095;
    /* one smooth silhouette, body and cabin together */
    var body = new Path2D();
    body.moveTo(-W * 0.468, -W * 0.122);
    body.quadraticCurveTo(-W * 0.490, -W * 0.185, -W * 0.458, -W * 0.208);
    if (shape === 0)
      body.quadraticCurveTo(-W * 0.368, -W * 0.220, -W * 0.302, -W * 0.230);
    body.quadraticCurveTo(W * (roofRear - 0.048), -W * 0.328,
                          W * roofRear, -W * 0.350);
    body.quadraticCurveTo(W * ((roofRear + roofFront) / 2), -W * 0.374,
                          W * roofFront, -W * 0.350);
    body.quadraticCurveTo(W * 0.208, -W * 0.270, W * 0.278, -W * 0.230);
    body.quadraticCurveTo(W * 0.418, -W * 0.216, W * 0.466, -W * 0.198);
    body.quadraticCurveTo(W * 0.500, -W * 0.182, W * 0.492, -W * 0.140);
    body.quadraticCurveTo(W * 0.486, -W * 0.098, W * 0.440, -W * 0.086);
    body.lineTo(frontX + r * 1.24, -W * 0.084);
    body.quadraticCurveTo(frontX, -W * 0.222, frontX - r * 1.24, -W * 0.084);
    body.lineTo(rearX + r * 1.24, -W * 0.080);
    body.quadraticCurveTo(rearX, -W * 0.222, rearX - r * 1.24, -W * 0.084);
    body.lineTo(-W * 0.446, -W * 0.090);
    body.quadraticCurveTo(-W * 0.472, -W * 0.096, -W * 0.468, -W * 0.122);
    body.closePath();
    var grad = g.createLinearGradient(0, -W * 0.375, 0, -W * 0.06);
    grad.addColorStop(0, paint.light);
    grad.addColorStop(0.34, paint.body);
    grad.addColorStop(0.78, paint.body);
    grad.addColorStop(1, paint.dark);
    g.fillStyle = grad;
    g.fill(body);
    /* gentle light and shade inside the paint, like the
       Chapter 5 car's flanks — never a hard outline */
    g.save();
    g.clip(body);
    g.fillStyle = "rgba(255,244,220,.20)";
    g.beginPath();
    g.ellipse(W * 0.01, -W * 0.245, W * 0.47, W * 0.034,
              -0.012, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,244,220,.13)";
    g.beginPath();
    g.ellipse(-W * 0.30, -W * 0.17, W * 0.20, W * 0.10,
              0.25, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(43,54,58,.16)";
    g.beginPath();
    g.ellipse(W * 0.34, -W * 0.115, W * 0.24, W * 0.075,
              -0.1, 0, Math.PI * 2);
    g.fill();
    var skirt = g.createLinearGradient(0, -W * 0.14, 0, -W * 0.06);
    skirt.addColorStop(0, "rgba(43,54,58,0)");
    skirt.addColorStop(1, "rgba(43,54,58,.26)");
    g.fillStyle = skirt;
    g.fillRect(-W * 0.5, -W * 0.14, W, W * 0.085);
    g.restore();
    g.strokeStyle = "rgba(51,66,74,.16)";
    g.lineWidth = Math.max(0.8, W * 0.005);
    g.stroke(body);
    /* little roof fin, as on the Chapter 5 car */
    g.fillStyle = paint.dark;
    g.beginPath();
    g.moveTo(W * (roofRear + 0.028), -W * 0.356);
    g.quadraticCurveTo(W * (roofRear + 0.052), -W * 0.392,
                       W * (roofRear + 0.082), -W * 0.362);
    g.quadraticCurveTo(W * (roofRear + 0.052), -W * 0.348,
                       W * (roofRear + 0.028), -W * 0.356);
    g.closePath();
    g.fill();
    /* glasshouse: one curved pane of pale glass following the
       roofline, seats and wheel faintly inside, a diagonal
       sheen across it, then the pillars painted back over */
    var glassRearBottom = Math.max(roofRear - 0.058, -0.402);
    var glass = new Path2D();
    glass.moveTo(W * (roofRear + 0.020), -W * 0.328);
    glass.quadraticCurveTo(W * ((roofRear + roofFront) / 2), -W * 0.350,
                           W * (roofFront - 0.008), -W * 0.326);
    glass.quadraticCurveTo(W * 0.170, -W * 0.272, W * 0.208, -W * 0.242);
    glass.lineTo(W * glassRearBottom, -W * 0.242);
    glass.quadraticCurveTo(W * (glassRearBottom + 0.012), -W * 0.292,
                           W * (roofRear + 0.020), -W * 0.328);
    glass.closePath();
    var glassGrad = g.createLinearGradient(0, -W * 0.35, 0, -W * 0.235);
    glassGrad.addColorStop(0, "#e9f1ec");
    glassGrad.addColorStop(0.6, "#c9dcd2");
    glassGrad.addColorStop(1, "#a9c2b8");
    g.fillStyle = glassGrad;
    g.fill(glass);
    g.save();
    g.clip(glass);
    /* interior: two headrests and seat backs, dashboard and
       the steering wheel, all soft silhouettes */
    g.fillStyle = "rgba(64,84,88,.34)";
    [-0.175, -0.005].forEach(function(sx){
      rr(W * sx, -W * 0.318, W * 0.052, W * 0.040, W * 0.016);
      g.fill();
      g.beginPath();
      g.moveTo(W * (sx - 0.006), -W * 0.242);
      g.quadraticCurveTo(W * (sx + 0.002), -W * 0.286,
                         W * (sx + 0.026), -W * 0.288);
      g.quadraticCurveTo(W * (sx + 0.054), -W * 0.286,
                         W * (sx + 0.058), -W * 0.242);
      g.closePath();
      g.fill();
    });
    g.fillStyle = "rgba(64,84,88,.26)";
    g.beginPath();
    g.moveTo(W * 0.120, -W * 0.242);
    g.quadraticCurveTo(W * 0.150, -W * 0.272, W * 0.208, -W * 0.262);
    g.lineTo(W * 0.208, -W * 0.242);
    g.closePath();
    g.fill();
    g.strokeStyle = "rgba(64,84,88,.42)";
    g.lineWidth = Math.max(1, W * 0.009);
    g.beginPath();
    g.arc(W * 0.128, -W * 0.268, W * 0.027,
          Math.PI * 0.55, Math.PI * 1.95);
    g.stroke();
    g.beginPath();
    g.moveTo(W * 0.140, -W * 0.252);
    g.lineTo(W * 0.162, -W * 0.242);
    g.stroke();
    /* diagonal sheen, two soft bands */
    g.fillStyle = "rgba(255,252,244,.42)";
    g.beginPath();
    g.moveTo(W * -0.150, -W * 0.355);
    g.lineTo(W * -0.055, -W * 0.355);
    g.lineTo(W * -0.185, -W * 0.230);
    g.lineTo(W * -0.265, -W * 0.230);
    g.closePath();
    g.fill();
    g.fillStyle = "rgba(255,252,244,.24)";
    g.beginPath();
    g.moveTo(W * 0.045, -W * 0.355);
    g.lineTo(W * 0.085, -W * 0.355);
    g.lineTo(W * -0.045, -W * 0.230);
    g.lineTo(W * -0.080, -W * 0.230);
    g.closePath();
    g.fill();
    g.restore();
    /* pillars over the glass: B-pillar always, a slim quarter
       divider on the hatch and estate */
    g.fillStyle = paint.dark;
    g.beginPath();
    g.moveTo(W * -0.052, -W * 0.346);
    g.lineTo(W * -0.030, -W * 0.346);
    g.lineTo(W * -0.030, -W * 0.240);
    g.lineTo(W * -0.052, -W * 0.240);
    g.closePath();
    g.fill();
    if (shape !== 0){
      var qx = roofRear + 0.105;
      g.beginPath();
      g.moveTo(W * qx, -W * 0.342);
      g.lineTo(W * (qx + 0.016), -W * 0.342);
      g.lineTo(W * (qx + 0.016), -W * 0.240);
      g.lineTo(W * qx, -W * 0.240);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = "rgba(51,66,74,.28)";
    g.lineWidth = Math.max(0.8, W * 0.005);
    g.stroke(glass);
    /* cream beltline trim under the glass */
    g.strokeStyle = "rgba(255,248,232,.55)";
    g.lineWidth = Math.max(1, W * 0.008);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(W * (glassRearBottom + 0.004), -W * 0.236);
    g.lineTo(W * 0.206, -W * 0.236);
    g.stroke();
    /* roof highlight */
    g.strokeStyle = "rgba(255,248,232,.45)";
    g.lineWidth = Math.max(1, W * 0.009);
    g.beginPath();
    g.moveTo(W * (roofRear + 0.03), -W * 0.352);
    g.quadraticCurveTo(W * ((roofRear + roofFront) / 2), -W * 0.370,
                       W * (roofFront - 0.02), -W * 0.350);
    g.stroke();
    /* door seams, soft, with pill handles and their highlight */
    g.strokeStyle = "rgba(51,66,74,.26)";
    g.lineWidth = Math.max(0.9, W * 0.006);
    [[-0.252, -0.064], [-0.042, 0.188]].forEach(function(d){
      g.beginPath();
      g.moveTo(W * d[0], -W * 0.232);
      g.lineTo(W * d[0], -W * 0.102);
      g.quadraticCurveTo(W * d[0], -W * 0.088, W * (d[0] + 0.016), -W * 0.088);
      g.lineTo(W * (d[1] - 0.016), -W * 0.088);
      g.quadraticCurveTo(W * d[1], -W * 0.088, W * d[1], -W * 0.102);
      g.lineTo(W * d[1], -W * 0.232);
      g.stroke();
      g.fillStyle = "rgba(51,66,74,.5)";
      rr(W * (d[1] - 0.056), -W * 0.214, W * 0.038, W * 0.011, W * 0.006);
      g.fill();
      g.fillStyle = "rgba(255,248,232,.6)";
      rr(W * (d[1] - 0.056), -W * 0.214, W * 0.038, W * 0.004, W * 0.002);
      g.fill();
    });
    /* shoulder crease: a light line with its soft shadow */
    g.strokeStyle = "rgba(43,54,58,.18)";
    g.lineWidth = Math.max(1, W * 0.008);
    g.beginPath();
    g.moveTo(W * -0.448, -W * 0.168);
    g.quadraticCurveTo(W * 0.0, -W * 0.192, W * 0.448, -W * 0.176);
    g.stroke();
    g.strokeStyle = "rgba(255,248,232,.38)";
    g.beginPath();
    g.moveTo(W * -0.448, -W * 0.176);
    g.quadraticCurveTo(W * 0.0, -W * 0.200, W * 0.448, -W * 0.184);
    g.stroke();
    /* fuel flap on the rear wing */
    g.strokeStyle = "rgba(51,66,74,.28)";
    g.lineWidth = Math.max(0.8, W * 0.005);
    g.beginPath();
    g.arc(W * -0.402, -W * 0.198, W * 0.012, 0, Math.PI * 2);
    g.stroke();
    /* side indicator on the front wing */
    g.fillStyle = "#e9c46a";
    rr(W * 0.246, -W * 0.212, W * 0.026, W * 0.010, W * 0.005);
    g.fill();
    /* mirror: stem, painted housing, pale glass */
    g.strokeStyle = paint.dark;
    g.lineWidth = Math.max(1.2, W * 0.011);
    g.beginPath();
    g.moveTo(W * 0.200, -W * 0.236);
    g.quadraticCurveTo(W * 0.218, -W * 0.244, W * 0.226, -W * 0.252);
    g.stroke();
    g.fillStyle = paint.dark;
    g.beginPath();
    g.ellipse(W * 0.238, -W * 0.258, W * 0.023, W * 0.015,
              -0.22, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#d9e6dd";
    g.beginPath();
    g.ellipse(W * 0.244, -W * 0.259, W * 0.014, W * 0.0095,
              -0.22, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,252,244,.65)";
    g.beginPath();
    g.ellipse(W * 0.240, -W * 0.263, W * 0.006, W * 0.0035,
              -0.22, 0, Math.PI * 2);
    g.fill();
    /* headlight: a swept pill housing with cream and amber
       segments and a top highlight, after the Chapter 5
       tail lights */
    g.save();
    g.translate(W * 0.442, -W * 0.190);
    g.rotate(-0.16);
    g.fillStyle = "rgba(51,66,74,.34)";
    rr(-W * 0.040, -W * 0.017, W * 0.080, W * 0.034, W * 0.017);
    g.fill();
    g.fillStyle = "#f6e3ae";
    rr(-W * 0.034, -W * 0.012, W * 0.040, W * 0.024, W * 0.012);
    g.fill();
    g.fillStyle = "#fff6da";
    g.beginPath();
    g.arc(W * 0.020, 0, W * 0.0105, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e9c46a";
    rr(W * 0.030, -W * 0.010, W * 0.008, W * 0.020, W * 0.004);
    g.fill();
    g.fillStyle = "rgba(255,252,244,.55)";
    rr(-W * 0.030, -W * 0.012, W * 0.062, W * 0.006, W * 0.003);
    g.fill();
    g.restore();
    /* tail light: stacked red, amber and cream segments in
       one soft housing */
    g.fillStyle = "rgba(51,66,74,.34)";
    rr(-W * 0.472, -W * 0.200, W * 0.028, W * 0.048, W * 0.012);
    g.fill();
    [["#c95f4a", -0.195], ["#e9c46a", -0.180], ["#f2e3c2", -0.165]]
      .forEach(function(seg){
        g.fillStyle = seg[0];
        rr(-W * 0.467, W * seg[1], W * 0.018, W * 0.011, W * 0.005);
        g.fill();
      });
    g.fillStyle = "rgba(255,252,244,.5)";
    rr(-W * 0.467, -W * 0.195, W * 0.018, W * 0.004, W * 0.002);
    g.fill();
    /* front intake and fog light, bumper creases, rear
       reflector and a small exhaust tip */
    g.fillStyle = "rgba(43,54,58,.42)";
    rr(W * 0.420, -W * 0.122, W * 0.058, W * 0.020, W * 0.010);
    g.fill();
    g.fillStyle = "#f6e3ae";
    g.beginPath();
    g.arc(W * 0.436, -W * 0.112, W * 0.006, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(51,66,74,.30)";
    g.lineWidth = Math.max(1, W * 0.007);
    g.beginPath();
    g.moveTo(W * 0.428, -W * 0.098);
    g.quadraticCurveTo(W * 0.468, -W * 0.094, W * 0.488, -W * 0.104);
    g.moveTo(W * -0.488, -W * 0.106);
    g.quadraticCurveTo(W * -0.466, -W * 0.096, W * -0.440, -W * 0.098);
    g.stroke();
    g.fillStyle = "#c95f4a";
    rr(-W * 0.484, -W * 0.140, W * 0.026, W * 0.010, W * 0.005);
    g.fill();
    g.fillStyle = "#6b6259";
    rr(-W * 0.470, -W * 0.080, W * 0.034, W * 0.016, W * 0.007);
    g.fill();
    g.fillStyle = "#3f3a35";
    g.beginPath();
    g.ellipse(-W * 0.462, -W * 0.072, W * 0.008, W * 0.0055,
              0, 0, Math.PI * 2);
    g.fill();
    /* sill trim between the arches */
    g.fillStyle = "rgba(255,248,232,.30)";
    rr(rearX + r * 1.30, -W * 0.092, (frontX - rearX) - r * 2.60,
       W * 0.008, W * 0.004);
    g.fill();
    /* dark wheel wells, arch trim curving over each wheel
       as on the Chapter 5 car, then the wheels themselves */
    [rearX, frontX].forEach(function(wx){
      var well = g.createRadialGradient(wx, -r, r * 0.4,
                                        wx, -r, r * 1.12);
      well.addColorStop(0, "#3a4145");
      well.addColorStop(1, "#22282b");
      g.fillStyle = well;
      g.beginPath(); g.arc(wx, -r, r * 1.10, 0, Math.PI * 2); g.fill();
    });
    drawWheel(rearX, -r, r, wheelAngle);
    drawWheel(frontX, -r, r, wheelAngle);
    g.strokeStyle = "rgba(51,66,74,.34)";
    g.lineWidth = Math.max(1, W * 0.009);
    g.lineCap = "round";
    [rearX, frontX].forEach(function(wx){
      g.beginPath();
      g.arc(wx, -r, r * 1.13, Math.PI * 1.04, Math.PI * 1.96);
      g.stroke();
    });
    g.restore();
  }

  function draw(){
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (fx.width !== Math.round(w * dpr) ||
        fx.height !== Math.round(h * dpr)){
      fx.width = Math.round(w * dpr);
      fx.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    /* Cracks across the planks, longer the more crossings.
       Hairline strokes, so they read as splits in the wood
       rather than dark ropes laid over it. */
    g.save();
    g.strokeStyle = "rgba(52,38,26,.62)";
    g.lineCap = "round";
    cracks.forEach(function(c){
      var age = Math.min(1, (clock - c.born) * 2);
      var grow = 0.5 + Math.min(1.6, crossed * 0.14);
      var p0 = deckPoint(c.t);
      var len = w * 0.045 * grow * age;
      g.lineWidth = Math.max(0.7, w * 0.0021);
      g.beginPath();
      var x = p0.x, y = p0.y - h * 0.004;
      g.moveTo(x, y);
      for (var i = 1; i <= 4; i++){
        x += len / 4;
        y += Math.sin(c.seed * 10 + i * 2.4) * h * 0.006;
        g.lineTo(x, y);
      }
      g.stroke();
      g.beginPath();
      g.moveTo(p0.x + len * 0.4, p0.y - h * 0.004);
      g.lineTo(p0.x + len * 0.55, p0.y + h * 0.014 * grow);
      g.stroke();
    });
    g.restore();

    /* Broken plank gap once it has snapped. */
    if (state === "falling" || (state === "done" && fallen)){
      var c = deckPoint(0.52);
      g.save();
      g.fillStyle = "rgba(70,84,92,.95)";
      g.beginPath();
      g.moveTo(c.x - w * 0.055, c.y - h * 0.012);
      g.lineTo(c.x + w * 0.055, c.y - h * 0.02);
      g.lineTo(c.x + w * 0.04, c.y + h * 0.03);
      g.lineTo(c.x - w * 0.03, c.y + h * 0.036);
      g.closePath(); g.fill();
      g.strokeStyle = "#8a6f52";
      g.lineWidth = Math.max(2, w * 0.008);
      g.beginPath();
      g.moveTo(c.x - w * 0.055, c.y - h * 0.01);
      g.lineTo(c.x - w * 0.005, c.y + h * 0.045);
      g.moveTo(c.x + w * 0.055, c.y - h * 0.018);
      g.lineTo(c.x + w * 0.015, c.y + h * 0.04);
      g.stroke();
      g.restore();
    }

    /* Dirt track winding down the near bank under the queue. */
    g.save();
    g.strokeStyle = "rgba(216,192,154,.50)";
    g.lineCap = "round";
    g.lineWidth = w * 0.155;
    g.beginPath();
    QUEUE.forEach(function(q, i){
      var p = mapUV(q.u, q.v);
      if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
    });
    g.stroke();
    g.restore();

    /* Cars already across, parked in a column up the far
       meadow, the most recent nearest the bridge. While a
       car crosses they shuffle one space further up to
       make room for it. */
    g.save();
    g.strokeStyle = "rgba(216,192,154,.42)";
    g.lineCap = "round";
    g.lineWidth = w * 0.15;
    g.beginPath();
    PARKED.forEach(function(q, i){
      var p = mapUV(q.u, q.v);
      if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
    });
    g.stroke();
    g.restore();
    var parkShift = (state === "crossing" && car)
      ? ease((car.t - 0.55) / 0.45) : 0;
    for (var pk = Math.min(crossed, 3) - 1; pk >= 0; pk--){
      var slot = slotAt(PARKED, pk, parkShift);
      var cp = mapUV(slot.u, slot.v);
      var parkedSeed = crossed - 1 - pk;
      drawCar(cp.x, cp.y, w * slot.w, parkedSeed,
              parkedSeed * 1.37 + parkShift * 5, 0.01);
    }

    /* The queue on the near bank. The front car is the next
       to cross; while one drives over, the rest roll one
       slot forward and a new car joins at the back. */
    var qBase = (state === "crossing" || state === "falling" ||
                 (state === "done" && fallen)) ? crossed + 1 : crossed;
    var qShift = (state === "crossing" && car)
      ? ease(car.t * 1.8) : 0;
    for (var qi = 2; qi >= 0; qi--){
      var qs = qShift > 0 ? slotAt(QUEUE, qi + 1, 0) : QUEUE[qi];
      if (qShift > 0){
        var qTo = QUEUE[qi];
        qs = {u:qs.u + (qTo.u - qs.u) * qShift,
              v:qs.v + (qTo.v - qs.v) * qShift,
              w:qs.w + (qTo.w - qs.w) * qShift};
      }
      var qp = mapUV(qs.u, qs.v);
      var idle = reducedMotion ? 0
        : Math.sin(clock * 9 + qi * 2.1) * h * 0.0006;
      drawCar(qp.x, qp.y + idle, w * qs.w, qBase + qi,
              (qBase + qi) * 1.37 + qShift * 6, 0.01);
    }

    /* The car crossing now, wheels turning with the deck,
       body settling over the planks. */
    if (car){
      var wp = carPoint(car.t);
      /* Grow from the queue slot onto the deck, then settle
         down into the nearest parking space at the end, so
         the car never jumps between poses. */
      var grow = ease(car.t / 0.15);
      var parkK = ease((car.t - 0.85) / 0.15);
      var carW = w * (0.228 + grow * 0.034 - parkK * 0.074);
      var parkPos = mapUV(PARKED[0].u, PARKED[0].v);
      var carX = wp.x + (parkPos.x - wp.x) * parkK;
      var carY = wp.y + (parkPos.y - wp.y) * parkK;
      var bump = reducedMotion ? 0
        : Math.sin(car.t * Math.PI * 16) * h * 0.0016 * (1 - parkK);
      var tilt = -0.055 * (1 - parkK) + 0.01 * parkK +
        (reducedMotion ? 0
          : Math.sin(car.t * Math.PI * 16 + 0.7) * 0.008 * (1 - parkK));
      drawCar(carX, carY + bump, carW, crossed,
              car.t * (w * 0.745) / (w * 0.262 * 0.086), tilt);
    }
    /* The car that fell, and the splash. */
    if (fallen){
      var fp = carPoint(0.52);
      var fallY = fp.y + Math.min(1, fallen.t * 1.6) * h * 0.13;
      if (fallen.t < 0.75)
        drawCar(fp.x, fallY, w * 0.262, crossed,
                fallen.t * 9, -0.06 - Math.min(1, fallen.t * 1.8) * 0.34);
      g.save();
      g.strokeStyle = "rgba(240,248,250,.9)";
      splash.forEach(function(r){
        g.globalAlpha = Math.max(0, 0.9 - r.t * 0.8);
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(fp.x, fp.y + h * 0.145, w * 0.03 + r.t * w * 0.09,
                  h * 0.008 + r.t * h * 0.02, 0, 0, Math.PI * 2);
        g.stroke();
      });
      g.restore();
    }
  }

  function update(dt){
    clock += dt;
    splash.forEach(function(r){ r.t += dt; });
    splash = splash.filter(function(r){ return r.t < 1.2; });
    if (state === "crossing" && car){
      car.t += dt / 2.6;
      if (!car.rolled && car.t >= 0.5){
        car.rolled = true;
        if (car.willBreak){ snap(); return; }
        tone(140 + crossed * 12, 0.22, "triangle", 0.03, 90);
        if (crossed >= 3 && !reducedMotion){
          stage.classList.remove("shake");
          void stage.offsetWidth;
          stage.classList.add("shake");
        }
      }
      if (car.t >= 1) arrive();
    } else if (state === "falling" && fallen){
      fallen.t += dt;
      if (fallen.t > 0.55 && splash.length < 3 &&
          Math.random() < dt * 8)
        splash.push({t:0});
      if (fallen.t >= 1.25) endRun(false);
    }
  }
  function frame(ts){
    rafId = requestAnimationFrame(frame);
    if (lastTs === null) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    draw();
  }
  function ensureLoop(){
    if (rafId === null){ lastTs = null; rafId = requestAnimationFrame(frame); }
  }

  function renderHud(){
    crossedEl.textContent = String(crossed);
    ratingHudEl.textContent = rating();
    ratingVal.textContent = rating();
    ratingBox.classList.toggle("low", crossed >= 5);
    scoreEl.textContent = String(score);
    bestEl.textContent = best() > 0 ? String(best()) : "—";
    sendSub.textContent = "next crossing +" + nextPoints();
    leaveSub.textContent = "bank " + score + " points";
    leaveBtn.classList.toggle("safe", crossed >= 4);
    var busy = state !== "ready";
    sendBtn.disabled = busy;
    leaveBtn.disabled = busy;
  }

  function sendOne(){
    if (window.Arcade && window.Arcade.active !== 43) return;
    if (state !== "ready") return;
    state = "crossing";
    var n = crossed + 1;
    car = {t:0, paint:crossed,
              willBreak:Math.random() < breakChance(n), rolled:false};
    showNote("Crossing…");
    renderHud();
  }
  function arrive(){
    var pts = nextPoints();
    crossed++;
    score += pts;
    car = null;
    state = "ready";
    for (var i = 0; i < 2; i++)
      cracks.push({t:0.22 + Math.random() * 0.6,
                   seed:Math.random() * 10, born:clock});
    var end = deckPoint(0.94);
    pop("+" + pts, end.x, end.y - stage.clientHeight * 0.13);
    var msg = CREAKS[Math.min(CREAKS.length - 1, crossed - 1)] +
      " Downgraded to " + rating() + ".";
    showNote(msg, crossed >= 6);
    live.textContent = crossed + (crossed === 1 ? " car" : " cars") +
      " across. Bridge rating " + rating() +
      ". " + score + " points at risk. Send another car, or leave and bank them.";
    tone(523, 0.16, "sine", 0.03);
    renderHud();
  }
  function snap(){
    state = "falling";
    fallen = {t:0, paint:car.paint};
    car = null;
    splash = [];
    stage.classList.add("broken");
    showNote("It broke!", true);
    live.textContent = "The bridge broke.";
    tone(320, 0.5, "sawtooth", 0.035, 70);
    setTimeout(function(){ tone(180, 0.35, "sine", 0.04, 90); }, 420);
    renderHud();
  }
  function leave(){
    if (window.Arcade && window.Arcade.active !== 43) return;
    if (state !== "ready") return;
    if (crossed === 0){
      showNote("Send at least one car across first.");
      return;
    }
    endRun(true);
  }
  function endRun(banked){
    state = "done";
    showNote("");
    var finalScore = banked ? score : 0;
    var res = window.Arcade
      ? window.Arcade.completeLevel43(finalScore, banked)
      : {record:false, newly:false};
    overlayTitle.textContent = banked
      ? (crossed >= 8 ? "You left just in time." : "Banked, and safe.")
      : "The bridge broke.";
    endScoreVal.textContent = String(finalScore);
    endScore.hidden = false;
    overlayText.textContent = banked
      ? crossed + (crossed === 1 ? " car" : " cars") +
        " across, rating down to " + rating() +
        " — and you drove away with " + score + " points."
      : "Crossing number " + (crossed + 1) + " was one too many. " +
        score + " points at risk, gone with the planks. " +
        "The rating had been warning you: " + rating() + ".";
    if (best() > 0 && !res.record)
      overlayText.textContent += " Best banked: " + best() + ".";
    lesson.hidden = false;
    newBest.hidden = !res.record;
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !res.newly;
    nextBtn.hidden = !(banked || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(46) >= 0));
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    primaryBtn.textContent = "Play again";
    primaryBtn.disabled = false;
    live.textContent = (banked ? "You left and banked " + score + " points."
                               : "Game over. The bridge broke.") +
      " Score " + finalScore + ".";
    renderHud();
  }
  function startRun(){
    state = "ready";
    crossed = 0; score = 0;
    cracks = []; car = null; fallen = null; splash = [];
    stage.classList.remove("broken", "shake");
    overlay.hidden = true;
    qrCard.hidden = true; qrCard.classList.remove("show");
    showNote("The bridge is rated AAA. Send a car across.");
    primaryBtn.textContent = "Crossing…";
    primaryBtn.disabled = true;
    live.textContent = "A new bridge, rated AAA. Send one car across, " +
      "or leave later to bank your points.";
    renderHud(); ensureLoop();
  }
  function resetIdle(){
    state = "idle";
    crossed = 0; score = 0;
    cracks = []; car = null; fallen = null; splash = [];
    stage.classList.remove("broken", "shake");
    overlayTitle.textContent = "The bridge looks fine.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Each tap sends one car across, for " +
      "more points every time. But every crossing cracks the planks " +
      "and downgrades the bridge — and one day it breaks. Leave and " +
      "bank your points before that day." +
      (best() > 0 ? " Best banked: " + best() + "." : "");
    qrCard.hidden = true; qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "Start crossing";
    overlay.hidden = false;
    primaryBtn.textContent = "Start";
    primaryBtn.disabled = false;
    showNote("");
    renderHud(); ensureLoop();
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 43) return;
    if (state === "ready" || state === "crossing" ||
        state === "falling") return;
    startRun();
  }

  sendBtn.addEventListener("click", function(){ sendOne(); this.blur(); });
  leaveBtn.addEventListener("click", function(){ leave(); this.blur(); });
  overlayBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  primaryBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 43) return;
    startRun(); this.blur();
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(46);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 43) return;
    if (e.key === " " || e.key === "Enter"){
      if (state === "ready"){ e.preventDefault(); sendOne(); }
      else if (state === "idle" || state === "done"){
        e.preventDefault(); primaryAction();
      }
    } else if (e.key === "l" || e.key === "L") leave();
    else if (e.key === "r" || e.key === "R") startRun();
  });

  window.Level43 = {
    open: function(){ resetIdle(); },
    stop: function(){
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null; lastTs = null;
      if (state === "ready" || state === "crossing" ||
          state === "falling") state = "idle";
    }
  };
  resetIdle();
})();
/* Level 25 — Winter Always Arrives (Chapter 25, stress
   testing). The supplied snow-covered cabin, snow falling,
   smoke curling from the chimney. A snowman in a teal beanie
   and a rust scarf waddles back and forth across the
   snowfield; tap to throw a snowball from the mitten at the
   bottom of the screen — it takes a moment to land, so lead
   him a little. Hit +100, head hit +150, streaks add a
   little more. As the forty-five seconds pass the snow
   thickens, he moves faster and starts to dart: the stress
   test deepens. Ten hits before winter is fully here
   finishes the level. */
(function(){
  "use strict";
  var stage = document.getElementById("stage25");
  var fx = document.getElementById("fx25");
  var g = fx.getContext("2d");
  var overlay = document.getElementById("overlay25");
  var overlayTitle = document.getElementById("overlayTitle25");
  var overlayText = document.getElementById("overlayText25");
  var overlayBtn = document.getElementById("overlayBtn25");
  var primaryBtn = document.getElementById("primary25");
  var restartBtn = document.getElementById("restart25");
  var pauseBtn = document.getElementById("pause25");
  var timeEl = document.getElementById("time25");
  var hitsEl = document.getElementById("hits25");
  var scoreEl = document.getElementById("score25");
  var bestEl = document.getElementById("best25");
  var winterFill = document.getElementById("winterFill25");
  var winterVal = document.getElementById("winterVal25");
  var note = document.getElementById("note25");
  var endScore = document.getElementById("endScore25");
  var endScoreVal = document.getElementById("endScoreVal25");
  var lesson = document.getElementById("lesson25");
  var newBest = document.getElementById("newBest25");
  var qrCard = document.getElementById("qrCard25");
  var unlockBanner = document.getElementById("unlockBanner25");
  var nextBtn = document.getElementById("nextBtn25");
  var live = document.getElementById("live25");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* The snowman and the throwing mitten are refined flat
     illustrations drawn as sprites — the mitten shows its BACK
     to the viewer (snowflake on the back, thumb to the left),
     a hit swaps the snowman
     to his dizzy, arms-up pose, and a throw swaps the mitten
     from holding a snowball to empty. */
  /* Loaded when the level opens (the gate has already cached
     them by then), not on the menu. */
  var snowmanImg = new Image();
  var snowmanHitImg = new Image();
  var mittenImg = new Image();
  var mittenEmptyImg = new Image();

  var DURATION = 45;
  var TARGET = 10;
  var PIC_W = 756, PIC_H = 1344;
  var PHASES = ["First snow", "Snow thickens", "Deep winter"];

  var state = "idle"; /* idle | playing | paused | done */
  var elapsed = 0, score = 0, hits = 0, throws = 0;
  var streak = 0, bestStreak = 0, phaseIdx = 0, targetAnnounced = false;
  var man = {x:0.5, dir:1, wob:0, flinch:0, dart:0, dartIn:5, turnIn:6};
  var balls = [], splats = [], puffs = [], prints = [], smoke = [];
  var flakes = [];
  var pending = null;      /* {tx,ty,t} waiting for the hand flick */
  var throwAnim = 0;       /* 0 idle, counts up through a throw */
  var cooldown = 0;
  var aim = {x:0.5, y:0.68, shown:false};
  var printIn = 0, printSide = 1, smokeIn = 0;
  var rafId = null, lastTs = null, clock = 0;
  var audioCtx = null;

  for (var i = 0; i < 150; i++)
    flakes.push({x:Math.random(), y:Math.random(),
                 r:0.8 + Math.random() * 2.4,
                 v:0.028 + Math.random() * 0.05,
                 ph:Math.random() * 6.28});

  function best(){
    return window.Arcade ? (window.Arcade.store.best25 || 0) : 0;
  }
  function tone(freq, dur, type, gain, slideTo){
    try{
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var o = audioCtx.createOscillator(), gn = audioCtx.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      if (slideTo)
        o.frequency.exponentialRampToValueAtTime(slideTo,
          audioCtx.currentTime + dur);
      gn.gain.setValueAtTime(gain || 0.035, audioCtx.currentTime);
      gn.gain.exponentialRampToValueAtTime(0.0001,
        audioCtx.currentTime + dur);
      o.connect(gn); gn.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    }catch(e){}
  }
  function pop(text, x, y){
    var el = document.createElement("div");
    el.className = "pop";
    el.textContent = text;
    el.style.left = x + "px"; el.style.top = y + "px";
    stage.appendChild(el);
    requestAnimationFrame(function(){ el.classList.add("go"); });
    setTimeout(function(){ el.remove(); }, 1150);
  }
  function showNote(text){
    if (!text){ note.hidden = true; return; }
    note.textContent = text;
    note.hidden = false;
  }
  /* Picture point -> stage px, matching object-fit:cover at
     50% / 72%, so the ground line and chimney sit on the
     painted ones at every stage size. */
  function mapUV(u, v){
    var w = stage.clientWidth, h = stage.clientHeight;
    var s = Math.max(w / PIC_W, h / PIC_H);
    var dw = PIC_W * s, dh = PIC_H * s;
    return {x:(w - dw) * 0.5 + u * dw, y:(h - dh) * 0.72 + v * dh,
            s:s, w:w, h:h};
  }
  /* His feet stand on the painted foreground snow (picture
     v = 0.80, below the cabin base at 0.72) at every stage
     shape, so he never floats when the stage gets shorter;
     the cap only keeps his base clear of the winter bar on a
     very short stage. */
  function groundY(){
    var h = stage.clientHeight;
    return Math.min(h * 0.875, mapUV(0.5, 0.80).y);
  }
  /* Snowman geometry in stage px. */
  function manGeom(){
    var w = stage.clientWidth;
    var bodyR = w * 0.098, headR = w * 0.064;
    var gy = groundY();
    var bob = reducedMotion ? 0 : Math.abs(Math.sin(man.wob)) * w * 0.008;
    var squash = man.flinch > 0 ? Math.sin(Math.min(1, man.flinch / 0.45) * Math.PI) * 0.07 : 0;
    return {x:man.x * w, gy:gy, bodyR:bodyR, headR:headR,
            bodyY:gy - w * 0.118 - bob,
            headY:gy - w * 0.252 - bob,
            bob:bob, squash:squash, w:w, h:stage.clientHeight};
  }
  function handPos(){
    var w = stage.clientWidth, h = stage.clientHeight;
    var t = throwAnim;
    var dip = 0, lift = 0, tilt = 0;
    if (t > 0 && t < 0.14){ dip = Math.sin(t / 0.14 * Math.PI * 0.5); }
    else if (t >= 0.14 && t < 0.3){
      var k = (t - 0.14) / 0.16;
      dip = 1 - k; lift = Math.sin(k * Math.PI) * 1;
      tilt = -Math.sin(k * Math.PI) * 0.5;
    } else if (t >= 0.3 && t < 0.55){
      var k2 = (t - 0.3) / 0.25;
      lift = (1 - k2) * 0.35; tilt = -(1 - k2) * 0.18;
    }
    var idleBob = reducedMotion ? 0 : Math.sin(clock * 1.8) * h * 0.004;
    return {x:w * 0.5, y:h * 0.878 + idleBob + dip * h * 0.022 - lift * h * 0.03,
            tilt:tilt + dip * 0.22, w:w, h:h};
  }

  function throwAt(tx, ty){
    if (state !== "playing" || cooldown > 0 || pending) return;
    cooldown = 0.42;
    throws++;
    pending = {tx:tx, ty:ty, t:0.14};
    throwAnim = 0.0001;
    tone(520, 0.14, "sine", 0.018, 760);
  }
  function launchBall(tx, ty){
    var hp = handPos();
    var sx = hp.x + hp.w * 0.065, sy = hp.y - hp.h * 0.08;
    var dist = Math.hypot(tx - sx, ty - sy);
    balls.push({sx:sx, sy:sy, tx:tx, ty:ty, t:0,
                dur:0.3 + dist / stage.clientWidth * 0.22});
  }
  function resolveBall(b){
    var m = manGeom();
    var dx = b.tx - m.x;
    var headHit = Math.hypot(dx, b.ty - m.headY) < m.headR * 1.28;
    var bodyHit = !headHit &&
      Math.pow(dx / (m.bodyR * 1.12), 2) +
      Math.pow((b.ty - m.bodyY) / (m.bodyR * 1.05), 2) < 1;
    puffs.push({x:b.tx, y:b.ty, t:0, n:headHit || bodyHit ? 16 : 9,
                seed:Math.random() * 10});
    if (headHit || bodyHit){
      hits++; streak++;
      if (streak > bestStreak) bestStreak = streak;
      var pts = (headHit ? 150 : 100) + Math.min(50, (streak - 1) * 10);
      score += pts;
      man.flinch = 0.45;
      splats.push({dx:dx / m.w, dy:(b.ty - (headHit ? m.headY : m.bodyY)) / m.w,
                   head:headHit, t:0});
      pop((headHit ? "Head hit +" : "+") + pts, b.tx, b.ty - m.h * 0.045);
      tone(headHit ? 880 : 660, 0.16, "sine", 0.04);
      setTimeout(function(){ tone(headHit ? 1318 : 990, 0.18, "sine", 0.03); }, 70);
      live.textContent = (headHit ? "Head hit. " : "Hit. ") +
        hits + " of " + TARGET + ". Score " + score + ".";
      if (hits >= TARGET && !targetAnnounced){
        targetAnnounced = true;
        showNote("Ten hits — now pile up the score.");
      }
    } else {
      streak = 0;
      tone(240, 0.16, "triangle", 0.022, 170);
      live.textContent = "Missed. " + hits + " of " + TARGET + " hits.";
    }
    renderHud();
  }

  function update(dt){
    clock += dt;
    /* Snowfall, heavier as winter deepens. */
    var flakeCount = reducedMotion ? 36 : 46 + phaseIdx * 48;
    flakes.forEach(function(f, idx){
      if (idx >= flakeCount) return;
      f.y += f.v * dt * (1 + phaseIdx * 0.35);
      f.x += Math.sin(clock * 0.9 + f.ph) * dt * 0.012 +
             dt * 0.006 * phaseIdx;
      if (f.y > 1.02){ f.y = -0.02; f.x = Math.random(); }
      if (f.x > 1.02) f.x = -0.02;
    });
    /* Chimney smoke. */
    smokeIn -= dt;
    if (smokeIn <= 0){
      smokeIn = 0.55;
      smoke.push({t:0, seed:Math.random() * 10});
    }
    smoke.forEach(function(p){ p.t += dt; });
    smoke = smoke.filter(function(p){ return p.t < 3.4; });
    puffs.forEach(function(p){ p.t += dt; });
    puffs = puffs.filter(function(p){ return p.t < 0.7; });
    splats.forEach(function(p){ p.t += dt; });
    splats = splats.filter(function(p){ return p.t < 1.4; });
    prints.forEach(function(p){ p.t += dt; });
    prints = prints.filter(function(p){ return p.t < 4.5; });
    if (man.flinch > 0) man.flinch -= dt;
    if (cooldown > 0) cooldown -= dt;
    if (throwAnim > 0){
      throwAnim += dt;
      if (throwAnim > 0.55) throwAnim = 0;
    }
    if (pending){
      pending.t -= dt;
      if (pending.t <= 0){ launchBall(pending.tx, pending.ty); pending = null; }
    }
    balls.forEach(function(b){ b.t += dt / b.dur; });
    var landed = balls.filter(function(b){ return b.t >= 1; });
    balls = balls.filter(function(b){ return b.t < 1; });
    if (state === "playing") landed.forEach(resolveBall);

    /* The snowman strolls in every state; in play he hurries. */
    var speed;
    if (state === "playing"){
      elapsed += dt;
      var newPhase = elapsed < 15 ? 0 : elapsed < 30 ? 1 : 2;
      if (newPhase !== phaseIdx){
        phaseIdx = newPhase;
        showNote(phaseIdx === 1
          ? "The snow thickens — he moves faster."
          : "Deep winter. He darts now — lead him more.");
        live.textContent = PHASES[phaseIdx] + ". The snowman moves faster.";
        tone(392, 0.2, "sine", 0.028);
      }
      man.dartIn -= dt;
      if (man.dartIn <= 0){
        man.dart = phaseIdx === 0 ? 0.35 : 0.65;
        man.dartIn = (phaseIdx === 2 ? 2.6 : 4.2) + Math.random() * 2.4;
        if (Math.random() < 0.4) man.dir *= -1;
      }
      if (man.dart > 0) man.dart -= dt;
      man.turnIn -= dt;
      if (man.turnIn <= 0){
        man.turnIn = 3.5 + Math.random() * 3.5;
        if (Math.random() < 0.45) man.dir *= -1;
      }
      speed = (0.125 + phaseIdx * 0.048 + elapsed * 0.0007) *
              (man.dart > 0 ? 2.15 : 1) *
              (man.flinch > 0.2 ? 0.35 : 1);
      if (elapsed >= DURATION){
        elapsed = DURATION;
        endRun(hits >= TARGET);
        return;
      }
      renderHud();
    } else {
      speed = 0.055;
    }
    if (!reducedMotion || state === "playing"){
      man.x += man.dir * speed * dt;
      man.wob += dt * (state === "playing" ? 7 + phaseIdx * 2.2 : 4.5);
      if (man.x < 0.13){ man.x = 0.13; man.dir = 1; }
      if (man.x > 0.87){ man.x = 0.87; man.dir = -1; }
      printIn -= dt;
      if (printIn <= 0){
        printIn = 0.3;
        printSide *= -1;
        prints.push({x:man.x, side:printSide, dir:man.dir, t:0});
      }
    }
  }

  function drawSnowman(m){
    var w = m.w, u = w / 100;
    g.save();
    /* contact shadow on the snow, firm enough to anchor him */
    g.fillStyle = "rgba(84,106,132,.42)";
    g.beginPath();
    g.ellipse(m.x, m.gy + u * 0.55, m.bodyR * 1.22, u * 1.6, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(70,92,118,.35)";
    g.beginPath();
    g.ellipse(m.x, m.gy + u * 0.35, m.bodyR * 0.82, u * 1.05, 0, 0, Math.PI * 2);
    g.fill();
    g.translate(m.x, m.gy - m.bob);
    var lean = (reducedMotion ? 0 : Math.sin(man.wob) * 0.045) +
               man.dir * (man.dart > 0 ? 0.09 : 0.02);
    g.rotate(lean);
    g.scale(1 + m.squash, 1 - m.squash);
    var img = man.flinch > 0.12 ? snowmanHitImg : snowmanImg;
    if (img.complete && img.naturalWidth){
      var sh = w * 0.365, sw = sh * img.naturalWidth / img.naturalHeight;
      g.save();
      g.scale(man.dir, 1);
      g.shadowColor = "rgba(70,92,116,.35)";
      g.shadowBlur = w * 0.012;
      g.shadowOffsetY = w * 0.006;
      /* base sunk a touch into the snow, over the shadow */
      g.drawImage(img, -sw * 0.54, -sh + u * 1.2, sw, sh);
      g.restore();
    }
    /* fresh splat marks where snowballs landed */
    splats.forEach(function(sp){
      var cy = (sp.head ? -w * 0.252 : -w * 0.118) + sp.dy * w;
      g.fillStyle = "rgba(255,255,255," + (0.85 * (1 - sp.t / 1.4)) + ")";
      g.beginPath();
      g.ellipse(sp.dx * w, cy, u * 2.5, u * 2.0, 0.3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(170,196,220," + (0.5 * (1 - sp.t / 1.4)) + ")";
      g.beginPath();
      g.ellipse(sp.dx * w + u * 0.6, cy + u * 0.8, u * 1.7, u * 1.2,
                0.3, 0, Math.PI * 2);
      g.fill();
    });
    g.restore();
  }

  /* The player's mitten, bottom centre: a refined knitted
     mitten with a ribbed cream cuff and a stitched snowflake,
     holding the next snowball. It dips and flicks on a throw. */
  function drawHand(){
    var hp = handPos(), w = hp.w, h = hp.h, u = w / 100;
    /* a small pile of spare snowballs either side */
    [[-13.5, 0], [-10.6, 0.4], [-12.1, -1.9], [11.2, 0.2], [13.9, -0.2]]
      .forEach(function(p){
        var px = hp.x + p[0] * u, py = h * 0.9 + p[1] * u;
        var grad = g.createRadialGradient(px - u * 0.7, py - u * 0.8, u * 0.3,
                                          px, py, u * 2.3);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(1, "#c9d9e8");
        g.fillStyle = grad;
        g.strokeStyle = "rgba(110,134,158,.4)";
        g.lineWidth = Math.max(1, u * 0.2);
        g.beginPath();
        g.arc(px, py, u * 2.15, 0, Math.PI * 2);
        g.fill(); g.stroke();
      });
    var holding = !(state === "playing" && (cooldown > 0 || pending));
    var img = holding ? mittenImg : mittenEmptyImg;
    if (img.complete && img.naturalWidth){
      var mh = w * 0.315, mw = mh * img.naturalWidth / img.naturalHeight;
      g.save();
      g.translate(hp.x, hp.y);
      g.rotate(hp.tilt);
      g.shadowColor = "rgba(62,80,96,.35)";
      g.shadowBlur = w * 0.014;
      g.shadowOffsetY = w * 0.006;
      /* wrist at the hold point, sleeve running off the
         bottom behind the winter bar */
      g.drawImage(img, -mw * 0.46, -mh * 0.82, mw, mh);
      g.restore();
    }
  }

  function draw(){
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (fx.width !== Math.round(w * dpr) ||
        fx.height !== Math.round(h * dpr)){
      fx.width = Math.round(w * dpr);
      fx.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    var u = w / 100;
    /* chimney smoke */
    var chim = mapUV(0.475, 0.582);
    smoke.forEach(function(p){
      var k = p.t / 3.4;
      g.fillStyle = "rgba(238,242,246," + (0.4 * (1 - k)) + ")";
      g.beginPath();
      g.arc(chim.x + Math.sin(p.t * 1.4 + p.seed) * u * 1.6 + k * u * 3.4,
            chim.y - p.t * h * 0.032,
            u * (1.1 + k * 3.2), 0, Math.PI * 2);
      g.fill();
    });
    /* footprints trailing behind him */
    var gy = groundY();
    prints.forEach(function(p){
      g.fillStyle = "rgba(120,146,170," + (0.32 * (1 - p.t / 4.5)) + ")";
      g.beginPath();
      g.ellipse(p.x * w, gy + u * 1.1 + p.side * u * 0.55,
                u * 1.5, u * 0.62, p.dir * 0.25, 0, Math.PI * 2);
      g.fill();
    });
    drawSnowman(manGeom());
    /* snowball puffs where they landed */
    puffs.forEach(function(p){
      var k = p.t / 0.7;
      for (var i = 0; i < p.n; i++){
        var a = (i / p.n) * Math.PI * 2 + p.seed;
        var dist = (0.25 + ((i * 37) % 10) / 14) * u * 4.6 * (1 - Math.pow(1 - k, 2));
        g.fillStyle = "rgba(255,255,255," + (0.9 * (1 - k)) + ")";
        g.beginPath();
        g.arc(p.x + Math.cos(a) * dist,
              p.y + Math.sin(a) * dist * 0.72 + k * u * 1.6,
              u * (0.85 - k * 0.4), 0, Math.PI * 2);
        g.fill();
      }
    });
    /* snowballs in flight, arcing from the mitten */
    balls.forEach(function(b){
      var t = Math.min(1, b.t);
      var cx = (b.sx + b.tx) / 2;
      var cy = Math.min(b.sy, b.ty) - Math.hypot(b.tx - b.sx, b.ty - b.sy) * 0.3;
      var x = (1 - t) * (1 - t) * b.sx + 2 * (1 - t) * t * cx + t * t * b.tx;
      var y = (1 - t) * (1 - t) * b.sy + 2 * (1 - t) * t * cy + t * t * b.ty;
      g.fillStyle = "rgba(110,134,158,.3)";
      g.beginPath();
      g.ellipse(x, b.ty + u * 1.2, u * 1.7, u * 0.55, 0, 0, Math.PI * 2);
      g.fill();
      var br = u * (3.0 - t * 0.9);
      var grad = g.createRadialGradient(x - br * 0.35, y - br * 0.4, br * 0.2,
                                        x, y, br * 1.1);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, "#bfd3e4");
      g.fillStyle = grad;
      g.strokeStyle = "rgba(110,134,158,.5)";
      g.lineWidth = Math.max(1, u * 0.24);
      g.beginPath();
      g.arc(x, y, br, 0, Math.PI * 2);
      g.fill(); g.stroke();
    });
    /* keyboard aim ring */
    if (aim.shown && state === "playing"){
      var ax = aim.x * w, ay = aim.y * h;
      g.strokeStyle = "rgba(46,74,94,.85)";
      g.lineWidth = Math.max(1.6, u * 0.4);
      g.beginPath();
      g.arc(ax, ay, u * 3.4, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(ax - u * 5, ay); g.lineTo(ax - u * 1.6, ay);
      g.moveTo(ax + u * 1.6, ay); g.lineTo(ax + u * 5, ay);
      g.moveTo(ax, ay - u * 5); g.lineTo(ax, ay - u * 1.6);
      g.moveTo(ax, ay + u * 1.6); g.lineTo(ax, ay + u * 5);
      g.stroke();
    }
    drawHand();
    /* falling snow over everything */
    var flakeCount = reducedMotion ? 36 : 46 + phaseIdx * 48;
    g.fillStyle = "rgba(255,255,255,.88)";
    flakes.forEach(function(f, idx){
      if (idx >= flakeCount) return;
      g.globalAlpha = 0.35 + (idx % 5) * 0.13;
      g.beginPath();
      g.arc(f.x * w, f.y * h, f.r * (w / 380), 0, Math.PI * 2);
      g.fill();
    });
    g.globalAlpha = 1;
  }

  function frame(ts){
    rafId = requestAnimationFrame(frame);
    if (lastTs === null) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (state !== "paused") update(dt);
    draw();
  }
  function ensureLoop(){
    if (rafId === null){ lastTs = null; rafId = requestAnimationFrame(frame); }
  }

  function renderHud(){
    timeEl.textContent = String(Math.max(0, Math.ceil(DURATION - elapsed)));
    hitsEl.textContent = String(hits);
    scoreEl.textContent = String(score);
    bestEl.textContent = best() > 0 ? String(best()) : "—";
    winterFill.style.width = (elapsed / DURATION * 100) + "%";
    winterVal.textContent = PHASES[phaseIdx];
  }

  function startRun(){
    state = "playing";
    elapsed = 0; score = 0; hits = 0; throws = 0;
    streak = 0; bestStreak = 0; phaseIdx = 0; targetAnnounced = false;
    man.x = 0.5; man.dir = Math.random() < 0.5 ? 1 : -1;
    man.flinch = 0; man.dart = 0; man.dartIn = 5; man.turnIn = 6;
    balls = []; splats = []; puffs = []; prints = [];
    pending = null; throwAnim = 0; cooldown = 0;
    aim.shown = false;
    overlay.hidden = true;
    qrCard.hidden = true; qrCard.classList.remove("show");
    showNote("Tap to throw — lead him a little.");
    primaryBtn.textContent = "Playing…";
    primaryBtn.disabled = true;
    pauseBtn.textContent = "Pause";
    live.textContent = "Winter is coming. Throw snowballs at the snowman — " +
      "ten hits in forty-five seconds.";
    tone(660, 0.18, "sine", 0.03);
    renderHud(); ensureLoop();
  }
  function endRun(finished){
    state = "done";
    pending = null; balls = [];
    showNote("");
    var res = window.Arcade
      ? window.Arcade.completeLevel25(score, finished)
      : {record:false, newly:false};
    overlayTitle.textContent = finished
      ? (hits >= 16 ? "Winter came. You were ready." : "Ten hits, and then some.")
      : "Winter came anyway.";
    endScoreVal.textContent = String(score);
    endScore.hidden = false;
    var acc = throws > 0 ? Math.round(hits / throws * 100) : 0;
    overlayText.textContent = hits + " hits from " + throws +
      " snowballs (" + acc + "%), best streak " + bestStreak + ". " +
      (finished
        ? "The snow thickened, he sped up — and you kept landing them."
        : "He needed ten hits before deep winter. Lead him a little more, " +
          "and throw where he will be, not where he is.");
    if (best() > 0 && !res.record)
      overlayText.textContent += " Best score: " + best() + ".";
    lesson.hidden = false;
    newBest.hidden = !res.record;
    qrCard.hidden = false;
    qrCard.classList.add("show");
    unlockBanner.hidden = !res.newly;
    nextBtn.hidden = !(finished || (window.Arcade &&
      window.Arcade.store.unlocked.indexOf(28) >= 0));
    overlayBtn.textContent = "Play again";
    overlay.hidden = false;
    primaryBtn.textContent = "Play again";
    primaryBtn.disabled = false;
    live.textContent = (finished ? "Finished. " : "Time up. ") +
      hits + " hits. Score " + score + ".";
    tone(finished ? 880 : 330, 0.3, "sine", 0.04);
    if (finished)
      setTimeout(function(){ tone(1174, 0.35, "sine", 0.035); }, 180);
    renderHud();
  }
  function resetIdle(){
    state = "idle";
    elapsed = 0; score = 0; hits = 0; throws = 0;
    streak = 0; bestStreak = 0; phaseIdx = 0;
    balls = []; splats = []; puffs = [];
    pending = null; throwAnim = 0; cooldown = 0;
    overlayTitle.textContent = "Winter always arrives.";
    endScore.hidden = true;
    lesson.hidden = true;
    newBest.hidden = true;
    overlayText.textContent = "Tap to throw a snowball — lead him a " +
      "little, it takes a moment to land. Hit: +100. Head hit: +150. " +
      "Ten hits in forty-five seconds, while the snow thickens and " +
      "he speeds up." +
      (best() > 0 ? " Best score: " + best() + "." : "");
    qrCard.hidden = true; qrCard.classList.remove("show");
    unlockBanner.hidden = true;
    nextBtn.hidden = true;
    overlayBtn.textContent = "First snowball";
    overlay.hidden = false;
    primaryBtn.textContent = "Start";
    primaryBtn.disabled = false;
    pauseBtn.textContent = "Pause";
    showNote("");
    renderHud(); ensureLoop();
  }
  function pauseGame(){
    if (state !== "playing") return;
    state = "paused";
    pauseBtn.textContent = "Resume";
    primaryBtn.textContent = "Playing…";
    primaryBtn.disabled = true;
    showNote("Paused — winter waits.");
    live.textContent = "Paused.";
  }
  function resumeGame(){
    if (state !== "paused") return;
    state = "playing";
    pauseBtn.textContent = "Pause";
    primaryBtn.textContent = "Playing…";
    primaryBtn.disabled = true;
    showNote("");
    live.textContent = "Resumed.";
  }
  function primaryAction(){
    if (window.Arcade && window.Arcade.active !== 25) return;
    if (state === "paused"){ resumeGame(); return; }
    if (state === "playing") return;
    startRun();
  }

  stage.addEventListener("pointerdown", function(e){
    if (state !== "playing") return;
    e.preventDefault();
    var r = stage.getBoundingClientRect();
    aim.shown = false;
    throwAt(e.clientX - r.left, e.clientY - r.top);
  });
  stage.addEventListener("contextmenu", function(e){ e.preventDefault(); });

  overlayBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  primaryBtn.addEventListener("click", function(){
    primaryAction(); this.blur();
  });
  restartBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 25) return;
    startRun(); this.blur();
  });
  pauseBtn.addEventListener("click", function(){
    if (window.Arcade && window.Arcade.active !== 25) return;
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    this.blur();
  });
  nextBtn.addEventListener("click", function(){
    if (window.Arcade) window.Arcade.openLevel(28);
  });
  document.addEventListener("keydown", function(e){
    if (window.Arcade && window.Arcade.active !== 25) return;
    var step = 0.055;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" ||
        e.key === "ArrowUp" || e.key === "ArrowDown"){
      e.preventDefault();
      if (!aim.shown){
        var m = manGeom();
        aim.x = m.x / stage.clientWidth;
        aim.y = m.bodyY / stage.clientHeight;
        aim.shown = true;
      }
      if (e.key === "ArrowLeft") aim.x = Math.max(0.03, aim.x - step);
      if (e.key === "ArrowRight") aim.x = Math.min(0.97, aim.x + step);
      if (e.key === "ArrowUp") aim.y = Math.max(0.05, aim.y - step);
      if (e.key === "ArrowDown") aim.y = Math.min(0.92, aim.y + step);
    } else if (e.key === "p" || e.key === "P" || e.key === "Escape"){
      if (state === "playing") pauseGame();
      else if (state === "paused") resumeGame();
    } else if (e.key === "r" || e.key === "R") startRun();
    else if (e.key === " "){
      e.preventDefault();
      if (state === "playing" && aim.shown)
        throwAt(aim.x * stage.clientWidth, aim.y * stage.clientHeight);
      else if (state !== "playing") primaryAction();
    }
  });
  document.addEventListener("visibilitychange", function(){
    if (document.hidden && window.Arcade && window.Arcade.active === 25)
      pauseGame();
  });

  window.Level25 = {
    open: function(){
      if (!snowmanImg.src){
        snowmanImg.src = "./assets/chapter25-snowman.webp";
        snowmanHitImg.src = "./assets/chapter25-snowman-hit.webp";
        mittenImg.src = "./assets/chapter25-mitten.webp";
        mittenEmptyImg.src = "./assets/chapter25-mitten-empty.webp";
      }
      resetIdle();
    },
    stop: function(){
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null; lastTs = null;
      pending = null;
      if (state === "playing" || state === "paused") state = "idle";
    }
  };
  resetIdle();
})();
/* Portrait lock, phones only. Browsers only honour
   screen.orientation.lock in fullscreen or an installed app,
   so ask once on the first tap and swallow the refusal
   everywhere else; the CSS .rotate-lock cover is what
   actually holds the line on a phone turned sideways.
   Turning a phone sideways mid-level also presses the
   level's own Pause button, so the clock does not run on
   behind the cover. A tablet turned sideways gets the wide
   desktop layout instead, so it is never asked to stay
   upright and never auto-paused: the smaller screen edge
   tells them apart (~430px phone, 744px+ tablet). */
(function(){
  "use strict";
  document.addEventListener("pointerdown", function askLock(){
    document.removeEventListener("pointerdown", askLock);
    var sw = (window.screen && screen.width) || window.innerWidth;
    var sh = (window.screen && screen.height) || window.innerHeight;
    if (Math.min(sw, sh) >= 600) return;
    try{
      var o = window.screen && screen.orientation;
      if (o && o.lock){
        var p = o.lock("portrait");
        if (p && p.catch) p.catch(function(){});
      }
    }catch(e){}
  });
  var sideways = window.matchMedia(
    "(orientation: landscape) and (pointer: coarse)" +
    " and (max-width: 899px)," +
    "(orientation: landscape) and (pointer: coarse)" +
    " and (max-height: 599px)");
  function onSideways(){
    if (!sideways.matches) return;
    var btns = document.querySelectorAll(".screen.active button");
    for (var i = 0; i < btns.length; i++){
      if (btns[i].textContent.trim() === "Pause"){
        btns[i].click();
        break;
      }
    }
  }
  if (sideways.addEventListener)
    sideways.addEventListener("change", onSideways);
  else if (sideways.addListener) sideways.addListener(onSideways);
})();
