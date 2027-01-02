const bakery = document.querySelector(".window");
const basket = document.querySelector(".basket");
const tray = document.querySelector(".tray");
const again = document.querySelector(".again");
const hint = document.querySelector("#hint");
const breeds = ["corgi", "dalmatian", "dachshund"];
let breed = breeds[0];

function setBed(asleep) {
  const pups = breed === "dalmatian" ? "Dalmatians" : breed + "s";
  basket.querySelectorAll("img").forEach(img => {
    img.src = "media/" + breed + (asleep ? "-nap" : "") + ".webp";
  });
  basket.classList.toggle("asleep", asleep);
  bakery.setAttribute("aria-label", asleep
    ? "Four " + pups + " curled up asleep in the basket."
    : "Three " + pups + " in the basket. One spot is empty.");
  hint.textContent = asleep ? "Shh… four sleepy " + pups + "!" : "Which pup makes four " + pups + "?";
  tray.hidden = asleep;
  again.hidden = !asleep;
  (asleep ? again : tray).querySelector("button").focus({ preventScroll: true });
}

tray.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.value === breed) {
      setBed(true);
    } else {
      hint.textContent = "Try the " + (breed === "dalmatian" ? "Dalmatian" : breed) + " to match the others.";
    }
  });
});
again.querySelector("button").addEventListener("click", () => {
  breed = breeds[(breeds.indexOf(breed) + 1) % breeds.length];
  setBed(false);
});
document.querySelector(".counter").hidden = false;

const music = document.querySelector("#music");
const listen = document.querySelector("#listen");
const message = document.querySelector("#music-error");
function updatePlayer() {
  listen.classList.toggle("playing", !music.paused);
  listen.querySelector("span").textContent = music.paused ? "Play Moonlight" : "Pause Moonlight";
}
music.addEventListener("play", updatePlayer);
music.addEventListener("pause", updatePlayer);
listen.addEventListener("click", async () => {
  message.textContent = "";
  if (!music.paused) {
    music.pause();
    return;
  }
  try {
    await music.play();
  } catch (error) {
    if (error.name !== "AbortError") message.textContent = "Moonlight couldn’t play. Try again.";
    updatePlayer();
  }
});
listen.hidden = false;
