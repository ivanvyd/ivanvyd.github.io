(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const screen = $("#screen");
  const video = $("#gameplay");
  const videoCopy = {
    en: ["From puzzle to party", "A single piece clears two packs and starts the disco. Watch the next match score double, then see what’s in the gift."],
    ru: ["Сразу две стаи", "Один ход запускает дискотеку. Следующая стая приносит двойные очки. А что в подарке?"]
  };
  const shots = {
    pair: {
      en: [$("#album-title").textContent, $("#caption").textContent, screen.alt],
      ru: [$("#album-title").dataset.ru, $("#caption").dataset.ru,
        "Подсветка на поле показывает, как собрать две стаи одной фигурой с корги и хаски."]
    },
    dance: {
      en: ["The garden disco", "Fill all five paw prints and the disco ball drops. Each pack you clear while the pups dance earns double points.",
        "Puppies in caps and sunglasses dance under the disco ball."],
      ru: ["Дискотека в саду", "Заполни все пять лапок, и над полем появится диско-шар. Пока щенки танцуют, каждая стая приносит вдвое больше очков.",
        "Щенки в кепках и солнечных очках танцуют под диско-шаром."]
    },
    album: {
      en: ["Who’s in the pack?", "Meet 20 breeds as you play. Open the album to see which pups you’ve found and who’s still missing.",
        "The first page of the album shows twelve of the twenty breeds and a photo button."],
      ru: ["Кто уже в стае?", "В игре 20 пород. Загляни в альбом, чтобы узнать, кто уже с тобой, а кого ещё предстоит встретить.",
        "На первой странице альбома видны двенадцать из двадцати пород и кнопка с фотографиями."]
    },
    wardrobe: {
      en: ["A frog hat for a spaniel", "Spend the paws you earn on gifts. Each one adds something new to your wardrobe. Any pup can wear all 50 accessories.",
        "A spaniel tries on a green frog hat in the wardrobe."],
      ru: ["Спаниель в шапке-лягушке", "Открывай подарки за заработанные лапки. В каждом новая вещь. Любой из 50 аксессуаров подойдёт каждому щенку.",
        "Спаниель в зелёной шапке-лягушке в гардеробе."]
    }
  };
  const staticCopy = all("[data-ru]").map(node => [node, node.textContent]);
  const labels = all("[data-ru-label]").map(node => [node, node.getAttribute("aria-label")]);
  let language = "en";
  let selected = "pair";
  const stage = $("#disco");
  const preview = $("#preview");
  const stamps = all("[data-beat]");
  const remaining = $("#remaining");
  const soundStatus = $("#sound-status");
  const danceStart = 7.6;
  const danceEnd = 18.1;
  let frame;
  const syncStage = () => {
    const t = preview.ended ? 0 : preview.currentTime;
    const dancing = t >= danceStart && t < danceEnd;
    const left = stamps.length * (danceEnd - t) / (danceEnd - danceStart);
    stamps.forEach((paw, index) => {
      const filled = t < danceStart ? t >= Number(paw.dataset.beat) : index < left;
      paw.classList.toggle("filled", filled);
    });
    stage.classList.toggle("dancing", dancing);
    const seconds = Math.ceil((preview.duration || 24) - t);
    const clock = "0:" + String(seconds).padStart(2, "0");
    if (remaining.textContent !== clock) remaining.textContent = clock;
  };
  const animate = () => {
    syncStage();
    if (!preview.paused && preview.currentTime < danceEnd && stage.classList.contains("in-view")) {
      frame = requestAnimationFrame(animate);
    }
  };
  const playbackChanged = () => {
    cancelAnimationFrame(frame);
    stage.classList.toggle("playing", !preview.paused);
    animate();
  };
  const useFile = () => {
    preview.pause();
    $(".player").hidden = true;
    $("#listen-file").hidden = false;
    soundStatus.textContent = language === "ru" ? "Открой запись отдельно." : "Open the audio file to listen.";
  };
  const listen = from => {
    video.pause();
    stage.classList.add("started");
    if (from !== undefined) preview.currentTime = from;
    preview.play()?.catch(error => {
      if (error.name !== "AbortError") useFile();
    });
  };
  if (preview.canPlayType("audio/mpeg")) {
    $("#listen-file").hidden = true;
    $(".player").hidden = false;
    $("#listen").addEventListener("click", () => preview.paused ? listen() : preview.pause());
    // Start just before the attack so tapping a paw keeps that combo audible.
    stamps.forEach(paw => paw.addEventListener("click", () => listen(Number(paw.dataset.beat) - .09)));
    preview.addEventListener("play", playbackChanged);
    preview.addEventListener("pause", playbackChanged);
    preview.addEventListener("ended", playbackChanged);
    preview.addEventListener("timeupdate", syncStage);
    preview.addEventListener("seeked", playbackChanged);
    preview.addEventListener("error", useFile);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        stage.classList.toggle("in-view", entry.isIntersecting);
        playbackChanged();
      }).observe(stage);
    } else {
      stage.classList.add("in-view");
    }
  }
  video.addEventListener("play", () => preview.pause());
  const isVideo = visible => {
    video.hidden = !visible;
    $("#zoom").hidden = visible;
    $(".views .watch").hidden = visible;
    $("#direct").hidden = !visible;
    if (!visible && !video.paused) video.pause();
  };
  const show = (id, announce = true) => {
    isVideo(false);
    selected = id;
    const [heading, text, alt] = shots[id][language];
    const src = "media/" + language + "-" + id + ".webp";
    $("#album-title").textContent = heading;
    $("#caption").textContent = text;
    screen.alt = alt;
    screen.src = src;
    $("#zoom").href = src;
    all("[data-screen]").forEach(node => node.setAttribute("aria-pressed", node.dataset.screen === id));
    if (announce) $(".story .sr").textContent = heading + " " + text;
  };
  const play = event => {
    preview.pause();
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || !video.canPlayType("video/mp4")) return;
    event.preventDefault();
    const url = event.currentTarget.href;
    if (video.src !== url) {
      video.replaceChildren();
      const captions = document.createElement("track");
      captions.kind = "captions";
      captions.srclang = language;
      captions.label = language === "en" ? "English" : "Русский";
      captions.src = "media/" + language + "-gameplay.vtt";
      video.append(captions);
      video.src = url;
    } else {
      video.currentTime = 0;
    }
    const [heading, text] = videoCopy[language];
    $("#album-title").textContent = heading;
    $("#caption").textContent = text;
    all("[data-screen]").forEach(node => node.setAttribute("aria-pressed", "false"));
    isVideo(true);
    video.focus({preventScroll: true});
    video.scrollIntoView({block: "center", behavior: "instant"});
    // Keep native controls and the direct file link available if inline playback is blocked.
    video.play()?.catch(() => {});
  };
  video.addEventListener("error", () => {
    if (!video.hidden) {
      $("#caption").textContent = language === "ru"
        ? "Не удалось запустить ролик. Попробуй открыть его отдельно."
        : "The clip couldn’t play here. Try opening it separately.";
      $(".story .sr").textContent = $("#caption").textContent;
    }
  });
  const changeLanguage = lang => {
    language = lang;
    document.documentElement.lang = lang;
    document.title = lang === "ru" ? "PUP PACK · Головоломка со щенками от ivanvyd" : "PUP PACK · A puppy puzzle by ivanvyd";
    staticCopy.forEach(([node, en]) => { node.textContent = lang === "ru" ? node.dataset.ru : en; });
    labels.forEach(([node, en]) => node.setAttribute("aria-label", lang === "ru" ? node.dataset.ruLabel : en));
    all("[data-lang]").forEach(node => node.setAttribute("aria-pressed", node.dataset.lang === lang));
    $("#policy").href = "privacy.html#" + lang;
    all(".watch, #direct").forEach(node => { node.href = "media/" + lang + "-gameplay.mp4"; });
    show(selected, false);
  };
  all(".watch").forEach(node => node.addEventListener("click", play));
  $(".explore").addEventListener("click", () => show("pair", false));
  const quiet = () => {
    video.pause();
    preview.pause();
  };
  window.addEventListener("pagehide", quiet);
  document.addEventListener("visibilitychange", () => { if (document.hidden) quiet(); });
  all("[data-lang]").forEach(node => node.addEventListener("click", () => changeLanguage(node.dataset.lang)));
  all("[data-screen]").forEach(node => node.addEventListener("click", () => show(node.dataset.screen)));
  $(".locales").hidden = false;
  $(".views").hidden = false;
  if (navigator.language.toLowerCase().startsWith("ru")) changeLanguage("ru");
})();
