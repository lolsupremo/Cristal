const pageIds = ["home", "amorzinho", "bilhetinho", "contador"];
const progressKey = "cristal-secret-hearts-v1";
const storageNote = document.querySelector("#storage-note");
let foundPages = new Set();

function showStorageError(error) {
  console.error("Não foi possível salvar o progresso dos corações neste navegador.", error);
  if (storageNote) {
    storageNote.hidden = false;
    storageNote.textContent = "Seu navegador bloqueou o salvamento dos corações. Você ainda pode explorar todas as páginas, mas o progresso não ficará guardado.";
  }
}

try {
  const saved = localStorage.getItem(progressKey);
  const parsed = saved ? JSON.parse(saved) : [];
  if (!Array.isArray(parsed)) throw new TypeError("O progresso salvo não está no formato esperado.");
  foundPages = new Set(parsed.filter((pageId) => pageIds.includes(pageId)));
} catch (error) {
  showStorageError(error);
}

function updateProgress() {
  const count = foundPages.size;
  const countLabel = document.querySelector("#found-count");
  const progressBar = document.querySelector("#progress-fill");
  const progressTrack = document.querySelector(".progress-track");
  const completeMessage = document.querySelector("#all-found");

  if (countLabel) countLabel.textContent = `${count} de ${pageIds.length} corações encontrados`;
  if (progressBar) {
    progressBar.style.width = `${(count / pageIds.length) * 100}%`;
    progressTrack.setAttribute("aria-valuenow", String(count));
  }
  if (completeMessage) completeMessage.hidden = count !== pageIds.length;
}

function spreadHearts(amount, source) {
  const decorations = ["💗", "💖", "💕", "✨"];
  const bounds = source.getBoundingClientRect();
  const originX = bounds.left + bounds.width / 2;
  const originY = bounds.top + bounds.height / 2;

  for (let index = 0; index < amount; index += 1) {
    const heart = document.createElement("span");
    const angle = Math.random() * Math.PI * 2;
    const distance = 90 + Math.random() * 190;
    heart.className = "floating-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = decorations[Math.floor(Math.random() * decorations.length)];
    heart.style.left = `${originX}px`;
    heart.style.top = `${originY}px`;
    heart.style.fontSize = `${18 + Math.random() * 18}px`;
    heart.style.setProperty("--drift-x", `${Math.cos(angle) * distance}px`);
    heart.style.setProperty("--drift-y", `${Math.sin(angle) * distance}px`);
    heart.style.setProperty("--rotation", `${Math.random() * 100 - 50}deg`);
    heart.style.animationDelay = `${Math.random() * .25}s`;
    document.body.append(heart);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
  }
}

const currentPage = document.body.dataset.page;
const secretHeart = document.querySelector(".secret-heart");
const secretReveal = document.querySelector("[data-secret]");

function markHeartFound() {
  secretHeart.classList.add("found");
  secretHeart.textContent = "💖";
  secretHeart.disabled = true;
  secretReveal.hidden = false;
}

if (secretHeart && secretReveal) {
  if (foundPages.has(currentPage)) markHeartFound();

  secretHeart.addEventListener("click", () => {
    if (foundPages.has(currentPage)) return;
    foundPages.add(currentPage);
    try {
      localStorage.setItem(progressKey, JSON.stringify([...foundPages]));
    } catch (error) {
      showStorageError(error);
    }
    markHeartFound();
    spreadHearts(10, secretHeart);
    updateProgress();
  });
}

const complimentButton = document.querySelector("#compliment-button");
if (complimentButton) {
  const compliments = [
    "Seu sorriso deixa qualquer dia mais bonito. ☀️",
    "Você é meu lugar favorito no mundo. 🌷",
    "Seu jeitinho é uma das minhas coisas preferidas. 💕",
    "A sorte é minha por ter você na minha vida. ✨",
    "Você merece um abraço apertado e um docinho. 🍓"
  ];
  let previousCompliment = -1;

  complimentButton.addEventListener("click", () => {
    let next = Math.floor(Math.random() * compliments.length);
    if (next === previousCompliment) next = (next + 1) % compliments.length;
    previousCompliment = next;
    const message = document.querySelector("#compliment");
    message.textContent = compliments[next];
    message.classList.remove("pop");
    requestAnimationFrame(() => message.classList.add("pop"));
    spreadHearts(5, complimentButton);
  });
}

const letterButton = document.querySelector("#open-letter");
if (letterButton) {
  letterButton.addEventListener("click", () => {
    document.querySelector("#letter-paper").hidden = false;
    letterButton.textContent = "Bilhetinho aberto 💌";
    letterButton.disabled = true;
    spreadHearts(6, letterButton);
  });
}

const timerGrid = document.querySelector("#timer-grid");
if (timerGrid) {
  const firstMessage = new Date("2026-08-06T14:02:00-03:00").getTime();

  function updateTimer() {
    const elapsed = Math.max(0, Date.now() - firstMessage);
    const totalSeconds = Math.floor(elapsed / 1000);
    const units = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };

    for (const [unit, value] of Object.entries(units)) {
      const element = timerGrid.querySelector(`[data-unit="${unit}"]`);
      element.textContent = unit === "days"
        ? new Intl.NumberFormat("pt-BR").format(value)
        : String(value).padStart(2, "0");
    }
  }

  updateTimer();
  window.setInterval(updateTimer, 1000);
}

updateProgress();
