// Keep the joke counters and visitor notes in this browser only.
const DISCOVERY_KEY = "secretBunkerDiscoveryCount";
const LEDGER_KEY = "secretBunkerGuestbook";

const discoveryCount = document.querySelector("#discovery-count");
const countdownMessage = document.querySelector("#countdown-message");
const selfDestructButton = document.querySelector("#self-destruct");
const ledgerForm = document.querySelector("#ledger-form");
const ledgerEntries = document.querySelector("#ledger-entries");
const ledgerStatus = document.querySelector("#ledger-status");

const sampleEntries = [
  { note: "Just checking for bugs. Found a whole bunker.", author: "Anonymous", reaction: "🕵️" },
  { note: "10/10 would click your name again.", author: "Totally Not A Recruiter", reaction: "👀" },
  { note: "I came for the portfolio. I stayed for the dramatic lighting.", author: "Definitely A Human", reaction: "🫡" }
];

let storageAvailable = true;

// Show 42 on the first visit, then add one each time this browser returns.
try {
  const savedCount = localStorage.getItem(DISCOVERY_KEY);
  const nextCount = savedCount === null ? 42 : Number(savedCount) + 1;

  if (!Number.isSafeInteger(nextCount) || nextCount < 1) {
    throw new Error("The saved discovery count was not a valid number.");
  }

  discoveryCount.textContent = String(nextCount);
  localStorage.setItem(DISCOVERY_KEY, String(nextCount));
} catch (error) {
  console.warn("The discovery counter could not use local storage.", error);
  discoveryCount.textContent = "42+";
  discoveryCount.title = "Local storage is unavailable in this browser.";
}

function loadEntries() {
  try {
    // Future backend hook: replace this localStorage read with a Supabase/Firebase query.
    const savedEntries = localStorage.getItem(LEDGER_KEY);
    if (savedEntries === null) {
      localStorage.setItem(LEDGER_KEY, JSON.stringify(sampleEntries));
      return sampleEntries.slice();
    }

    const parsedEntries = JSON.parse(savedEntries);
    if (!Array.isArray(parsedEntries)) {
      throw new Error("The saved guestbook was not a list.");
    }
    return parsedEntries.filter(function (entry) {
      return entry && typeof entry.note === "string" && typeof entry.author === "string";
    });
  } catch (error) {
    storageAvailable = false;
    console.warn("The guestbook could not load from local storage.", error);
    ledgerStatus.textContent = "Local storage is unavailable; new notes will only last for this visit.";
    return sampleEntries.slice();
  }
}

function saveEntry(entry) {
  guestbook.push(entry);
  if (!storageAvailable) {
    return false;
  }

  try {
    // Future backend hook: replace this localStorage write with a Supabase/Firebase insert.
    localStorage.setItem(LEDGER_KEY, JSON.stringify(guestbook));
    return true;
  } catch (error) {
    storageAvailable = false;
    console.warn("This note could not be saved to local storage.", error);
    return false;
  }
}

let guestbook = loadEntries();

function renderGuestbook() {
  ledgerEntries.replaceChildren();

  guestbook.slice().reverse().forEach(function (entry) {
    const item = document.createElement("li");
    item.className = "ledger-entry";

    const note = document.createElement("p");
    note.className = "entry-note";
    note.textContent = entry.note;
    item.appendChild(note);

    const author = document.createElement("span");
    author.className = "entry-author";
    author.textContent = "— " + entry.author;
    item.appendChild(author);

    if (entry.reaction) {
      const reaction = document.createElement("span");
      reaction.className = "entry-reaction";
      reaction.textContent = entry.reaction;
      item.appendChild(reaction);
    }

    ledgerEntries.appendChild(item);
  });
}

renderGuestbook();

// The countdown gives the visitor time to enjoy their own dramatic exit.
selfDestructButton.addEventListener("click", function () {
  selfDestructButton.disabled = true;
  document.body.classList.add("is-purging");
  countdownMessage.textContent = "3...";

  window.setTimeout(function () {
    countdownMessage.textContent = "2...";
  }, 1000);

  window.setTimeout(function () {
    countdownMessage.textContent = "1... PURGING EVIDENCE";
  }, 2000);

  window.setTimeout(function () {
    window.location.href = "index.html";
  }, 3000);
});

ledgerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const noteInput = document.querySelector("#visitor-note");
  const reactionInput = document.querySelector("#visitor-reaction");
  const noteText = noteInput.value.trim();
  const reaction = reactionInput.value;

  if (!noteText && !reaction) {
    ledgerStatus.textContent = "Add a note or pick a reaction before signing.";
    noteInput.focus();
    return;
  }

  const saved = saveEntry({
    note: noteText || "Left a reaction and vanished.",
    author: "Anonymous",
    reaction: reaction
  });

  renderGuestbook();
  ledgerForm.reset();
  if (saved) {
    ledgerStatus.textContent = "Ledger signed. Your cover identity remains intact.";
  } else {
    ledgerStatus.textContent = "Added for this visit, but this browser could not save it for next time.";
  }
});
