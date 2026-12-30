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
        "Корги и хаски на одной квадратной фигуре. На поле семь рядов по семь клеток."]
    },
    dance: {
      en: ["The garden disco", "Fill all five paw prints and the disco ball drops. Each pack you clear while the pups dance earns double points.",
        "Puppies in caps and sunglasses dance under the disco ball."],
      ru: ["Дискотека в саду", "Заполни все пять лапок, и над полем появится диско-шар. Пока щенки танцуют, каждая стая приносит вдвое больше очков.",
        "Щенки в кепках и солнечных очках танцуют под диско-шаром."]
    },
    album: {
      en: ["Who’s in the pack?", "Meet 20 breeds as you play. Open the album to see which pups you’ve found and who’s still missing.",
        "The breed album shows twelve of the twenty puppies."],
      ru: ["Кто уже в стае?", "В игре 20 пород. Загляни в альбом, чтобы узнать, кто уже с тобой, а кого ещё предстоит встретить.",
        "В альбоме видны двенадцать из двадцати пород."]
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
    if (announce) $(".sr").textContent = heading + " " + text;
  };
  const play = event => {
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
      $(".sr").textContent = $("#caption").textContent;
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
  window.addEventListener("pagehide", () => video.pause());
  all("[data-lang]").forEach(node => node.addEventListener("click", () => changeLanguage(node.dataset.lang)));
  all("[data-screen]").forEach(node => node.addEventListener("click", () => show(node.dataset.screen)));
  $(".locales").hidden = false;
  $(".views").hidden = false;
  if (navigator.language.toLowerCase().startsWith("ru")) changeLanguage("ru");
})();
