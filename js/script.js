const RECIPIENT = ""; // e.g. "Sam". Leave empty to hide the "A gift for..." line.

const BOOKS = [
  {
    title: "Lovelight Farms",
    author: "B.K. Borison",
    file: "books/Lovelight Farms.epub",
  },
  {
    title: "Spark of the Everflame",
    author: "Penn Cole",
    file: "books/Cole, Penn - Spark of the Everflame.epub",
  },
  {
    title: "Starside",
    author: "Alex Aster",
    file: "books/Aster, Alex - Starside.epub",
  },
  {
    title: "Good Spirits",
    author: "B.K. Borison",
    file: "books/Borison, B.K. - Good Spirits.epub",
  },
  {
    title: "The Christmas Tree Farm",
    author: "Laurie Gilmore",
    file: "books/Gilmore, Laurie - The Christmas Tree Farm.epub",
  },
  {
    title: "Great Big Beautiful Life",
    author: "Emily Henry",
    file: "books/Henry, Emily - Great Big Beautiful Life.epub",
  },
  {
    title: "Shatter Me",
    author: "Tahereh Mafi",
    file: "books/Mafi, Tahereh - Shatter Me.epub",
  },
  {
    title: "Harry Potter and the Philosopher’s Stone",
    author: "J.K. Rowling",
    file: "books/Rowling, J.K. - Harry Potter and the Philosopher’s Stone.epub",
  },
  {
    title: "Direbound",
    author: "Sable Sorensen",
    file: "books/Sorensen, Sable - Direbound.epub",
  },
  {
    title: "The Ginger Bread Bakery",
    author: "Laurie Gilmore",
    file: "books/Gilmore, Laurie - The Ginger Bread Bakery.epub",
  },
  {
    title: "Too Cold for Comfort",
    author: "Nisha J. Tuli",
    file: "books/Tuli, Nisha J. - Too Cold for Comfort.epub",
  },
  {
    title: "Alchemised",
    author: "SenLinYu",
    file: "books/SenLinYu - Alchemised.epub",
  },
];

const now0 = new Date();
const START_YEAR =
  now0.getMonth() === 0 ? now0.getFullYear() - 1 : now0.getFullYear();

const unlockDate = (day) => new Date(START_YEAR, 11, 12 + day);

// ---- State ----
const STORE_KEY = "twelve-days-opened-" + START_YEAR;
let opened = new Set();
try {
  opened = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || "[]"));
} catch (e) {}
let preview = false;
let previewOpened = new Set();
const saveOpened = () => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify([...opened]));
  } catch (e) {}
};

// ---- DOM ----
const grid = document.getElementById("grid");
const statusEl = document.getElementById("status");
const giftLine = document.getElementById("giftline");
if (RECIPIENT) giftLine.textContent = `A gift for ${RECIPIENT}`;
else giftLine.hidden = true;

const fmt = (d) =>
  d.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
const fmtShort = (d) =>
  d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
const esc = (s) =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

const BOOK_SVG = `<svg class="book" viewBox="0 0 32 40" aria-hidden="true">
  <rect x="3" y="2" width="26" height="36" rx="2" fill="currentColor"/>
  <rect x="3" y="2" width="6" height="36" rx="2" fill="rgba(0,0,0,.25)"/>
  <rect x="13" y="11" width="12" height="2" fill="#f8dd94"/>
  <rect x="13" y="16" width="9" height="2" fill="#f8dd94"/>
</svg>`;

BOOKS.forEach((b, i) => {
  const day = i + 1;
  const li = document.createElement("li");
  li.className = "slot";
  li.dataset.day = day;
  li.innerHTML = `
    <div class="door">
      <div class="gift">
        ${BOOK_SVG}
        <span class="name">${esc(b.title)}</span>
        <span class="author">${esc(b.author)}</span>
        <a class="get" href="${esc(b.file)}" download>Download epub</a>
      </div>
      <button class="leaf" type="button">
        <span class="num">${day}</span>
        <span class="date">${fmtShort(unlockDate(day))}</span>
        <span class="lock" aria-hidden="true">🔒</span>
      </button>
    </div>`;
  li.querySelector(".leaf").addEventListener("click", () => tryOpen(day, li));
  grid.appendChild(li);
});

const isUnlocked = (day) => preview || new Date() >= unlockDate(day);
const isOpened = (day) =>
  preview
    ? previewOpened.has(day) || opened.has(day)
    : opened.has(day) && isUnlocked(day);

function tryOpen(day, li) {
  if (isOpened(day)) return;
  if (!isUnlocked(day)) {
    li.classList.remove("shake");
    void li.offsetWidth;
    li.classList.add("shake");
    statusEl.textContent = `Door ${day} opens on ${fmt(unlockDate(day))}.`;
    return;
  }
  if (preview) previewOpened.add(day);
  else {
    opened.add(day);
    saveOpened();
  }
  refresh();
  statusEl.textContent = `Door ${day}: ${BOOKS[day - 1].title}.`;
}

function refresh() {
  const today = new Date();
  [...grid.children].forEach((li) => {
    const day = +li.dataset.day;
    const leaf = li.querySelector(".leaf");
    const unlocked = isUnlocked(day);
    const open = isOpened(day);
    const d = unlockDate(day);
    li.classList.toggle("locked", !unlocked);
    li.classList.toggle("open", open);
    li.classList.toggle(
      "today",
      !preview && d.toDateString() === today.toDateString(),
    );
    leaf.setAttribute("aria-disabled", String(!unlocked));
    leaf.setAttribute(
      "aria-label",
      unlocked ? `Open door ${day}` : `Door ${day}, locked until ${fmt(d)}`,
    );
  });
}

function updateStatus() {
  const now = new Date();
  const unlockedCount = BOOKS.filter((_, i) => now >= unlockDate(i + 1)).length;
  if (unlockedCount === 0) {
    const days = Math.ceil((unlockDate(1) - now) / 864e5);
    statusEl.textContent = `The first door opens ${fmt(unlockDate(1))}, in ${days} ${days === 1 ? "day" : "days"}.`;
  } else if (unlockedCount === BOOKS.length) {
    statusEl.textContent = "All twelve doors can be opened.";
  } else {
    statusEl.textContent = `Doors 1 to ${unlockedCount} can be opened. Door ${unlockedCount + 1} opens ${fmt(unlockDate(unlockedCount + 1))}.`;
  }
}

const previewBtn = document.getElementById("preview");
previewBtn.addEventListener("click", () => {
  preview = !preview;
  if (!preview) previewOpened.clear();
  previewBtn.setAttribute("aria-pressed", String(preview));
  previewBtn.textContent = preview ? "Exit preview" : "Preview all doors";
  refresh();
  preview
    ? (statusEl.textContent = "Preview mode: every door can be opened.")
    : updateStatus();
});

document.getElementById("reset").addEventListener("click", () => {
  opened.clear();
  previewOpened.clear();
  saveOpened();
  refresh();
});

// Re-check every minute so doors unlock at midnight without a reload
setInterval(() => {
  refresh();
  if (!preview) updateStatus();
}, 60000);

refresh();
updateStatus();
