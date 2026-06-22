// Theme Management
const THEME_STORAGE_KEY = "skill_exchange_theme";
const STORAGE_KEY = "campus_skill_exchange_v1";

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";
  setTheme(savedTheme);
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  updateThemeIcon(theme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  const newTheme = currentTheme === "light" ? "dark" : "light";
  setTheme(newTheme);
}

function updateThemeIcon(theme) {
  const icon = document.querySelector(".theme-icon");
  if (icon) {
    icon.textContent = theme === "dark" ? "☀️" : "🌙";
  }
}

// Initialize theme on page load
initTheme();

// Setup theme toggle button
document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }
});

const initialData = {
  currentUserId: "s1",
  students: [
    {
      id: "s1",
      name: "Rohan",
      teach: ["Python", "Public Speaking"],
      learn: ["JavaScript", "Graphic Design"],
      points: 90,
    },
    {
      id: "s2",
      name: "Aisha",
      teach: ["Graphic Design", "Video Editing"],
      learn: ["Git", "Python"],
      points: 120,
    },
    {
      id: "s3",
      name: "Neha",
      teach: ["English Speaking", "Dance"],
      learn: ["Public Speaking", "Video Editing"],
      points: 65,
    },
  ],
  requests: [
    {
      id: "r1",
      learnerId: "s2",
      mentorId: "s1",
      skill: "Python",
      status: "pending",
    },
  ],
  workshops: [
    {
      id: "w1",
      host: "Aisha",
      title: "Introduction to Git for Beginners",
      datetime: "2026-03-01T17:30",
    },
  ],
};

let state = loadState();

const profileForm = document.getElementById("profileForm");
const requestForm = document.getElementById("requestForm");
const workshopForm = document.getElementById("workshopForm");

const nameInput = document.getElementById("nameInput");
const teachInput = document.getElementById("teachInput");
const learnInput = document.getElementById("learnInput");

const currentUserSelect = document.getElementById("currentUserSelect");
const learnerSelect = document.getElementById("learnerSelect");
const mentorSelect = document.getElementById("mentorSelect");
const requestSkillInput = document.getElementById("requestSkillInput");

const hostInput = document.getElementById("hostInput");
const titleInput = document.getElementById("titleInput");
const datetimeInput = document.getElementById("datetimeInput");

const profilesList = document.getElementById("profilesList");
const matchesList = document.getElementById("matchesList");
const requestsList = document.getElementById("requestsList");
const leaderboardList = document.getElementById("leaderboardList");
const workshopsList = document.getElementById("workshopsList");

profileForm.addEventListener("submit", onSaveProfile);
requestForm.addEventListener("submit", onCreateRequest);
workshopForm.addEventListener("submit", onCreateWorkshop);
currentUserSelect.addEventListener("change", (e) => {
  state.currentUserId = e.target.value;
  saveState();
  renderAll();
});

renderAll();

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return structuredClone(initialData);
  }
  try {
    const parsed = JSON.parse(stored);
    if (!parsed.students || !Array.isArray(parsed.students)) return structuredClone(initialData);
    return parsed;
  } catch {
    return structuredClone(initialData);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function toSkillArray(raw) {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function skillOverlap(listA, listB) {
  const b = new Set(listB.map((s) => s.toLowerCase()));
  return listA.filter((s) => b.has(s.toLowerCase()));
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function formatDT(dt) {
  const d = new Date(dt);
  if (Number.isNaN(d.getTime())) return dt;
  return d.toLocaleString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fillSelect(select, options, selected) {
  select.innerHTML = "";
  options.forEach((o) => {
    const opt = document.createElement("option");
    opt.value = o.id;
    opt.textContent = o.name;
    if (o.id === selected) opt.selected = true;
    select.appendChild(opt);
  });
}

function onSaveProfile(e) {
  e.preventDefault();
  const name = nameInput.value.trim();
  const teach = toSkillArray(teachInput.value);
  const learn = toSkillArray(learnInput.value);

  if (!name || teach.length === 0 || learn.length === 0) return;

  const existing = state.students.find((s) => s.name.toLowerCase() === name.toLowerCase());

  if (existing) {
    existing.name = name;
    existing.teach = teach;
    existing.learn = learn;
  } else {
    const student = { id: createId("s"), name, teach, learn, points: 0 };
    state.students.push(student);
    state.currentUserId = student.id;
  }

  profileForm.reset();
  saveState();
  renderAll();
}

function onCreateRequest(e) {
  e.preventDefault();
  const learnerId = learnerSelect.value;
  const mentorId = mentorSelect.value;
  const skill = requestSkillInput.value.trim();

  if (!learnerId || !mentorId || !skill) return;
  if (learnerId === mentorId) {
    alert("Learner and mentor cannot be the same.");
    return;
  }

  state.requests.unshift({
    id: createId("r"),
    learnerId,
    mentorId,
    skill,
    status: "pending",
  });

  requestForm.reset();
  saveState();
  renderAll();
}

function onCreateWorkshop(e) {
  e.preventDefault();
  const host = hostInput.value.trim();
  const title = titleInput.value.trim();
  const datetime = datetimeInput.value;

  if (!host || !title || !datetime) return;

  state.workshops.unshift({ id: createId("w"), host, title, datetime });
  workshopForm.reset();
  saveState();
  renderAll();
}

function updateRequestStatus(id, status) {
  const req = state.requests.find((r) => r.id === id);
  if (!req || req.status !== "pending") return;

  req.status = status;
  if (status === "accepted") {
    const mentor = state.students.find((s) => s.id === req.mentorId);
    if (mentor) mentor.points += 25;
  }

  saveState();
  renderAll();
}

function quickRequest(mentorId, learnerId, skill) {
  state.requests.unshift({
    id: createId("r"),
    learnerId,
    mentorId,
    skill,
    status: "pending",
  });
  saveState();
  renderAll();
}

function renderAll() {
  renderSelects();
  renderProfiles();
  renderMatches();
  renderRequests();
  renderLeaderboard();
  renderWorkshops();
}

function renderSelects() {
  fillSelect(currentUserSelect, state.students, state.currentUserId);
  fillSelect(learnerSelect, state.students, state.currentUserId);
  fillSelect(mentorSelect, state.students, state.students[0]?.id || "");
}

function renderProfiles() {
  if (state.students.length === 0) {
    profilesList.innerHTML = '<div class="empty">No profiles yet.</div>';
    return;
  }

  profilesList.innerHTML = state.students
    .map(
      (s) => `
      <article class="card">
        <h3>${escapeHtml(s.name)} ${s.id === state.currentUserId ? "(You)" : ""}</h3>
        <div><strong>Can Teach:</strong></div>
        <div class="chips">${s.teach.map((x) => `<span class="chip">${escapeHtml(x)}</span>`).join("")}</div>
        <div><strong>Wants to Learn:</strong></div>
        <div class="chips">${s.learn.map((x) => `<span class="chip">${escapeHtml(x)}</span>`).join("")}</div>
      </article>`
    )
    .join("");
}

function renderMatches() {
  const current = state.students.find((s) => s.id === state.currentUserId);
  if (!current) {
    matchesList.innerHTML = '<div class="empty">Create your profile first.</div>';
    return;
  }

  const matches = state.students
    .filter((s) => s.id !== current.id)
    .map((other) => {
      const theyCanTeachMe = skillOverlap(current.learn, other.teach);
      const iCanTeachThem = skillOverlap(other.learn, current.teach);
      return {
        other,
        score: theyCanTeachMe.length + iCanTeachThem.length,
        theyCanTeachMe,
        iCanTeachThem,
      };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score);

  if (matches.length === 0) {
    matchesList.innerHTML = '<div class="empty">No matches found yet. Add more skills to discover peers.</div>';
    return;
  }

  matchesList.innerHTML = matches
    .map((m) => {
      const learnLine = m.theyCanTeachMe.length
        ? `You can learn: ${m.theyCanTeachMe.map(escapeHtml).join(", ")}`
        : "No direct learning overlap yet.";
      const teachLine = m.iCanTeachThem.length
        ? `You can teach: ${m.iCanTeachThem.map(escapeHtml).join(", ")}`
        : "No direct teaching overlap yet.";

      const quickButtons = m.theyCanTeachMe
        .slice(0, 2)
        .map(
          (skill) =>
            `<button class="secondary" data-action="quick-request" data-mentor-id="${m.other.id}" data-learner-id="${current.id}" data-skill="${encodeURIComponent(skill)}">Request ${escapeHtml(skill)}</button>`
        )
        .join("");

      return `
        <article class="card">
          <h3>${escapeHtml(m.other.name)} (${m.score} match points)</h3>
          <p>${learnLine}</p>
          <p>${teachLine}</p>
          <div class="actions">${quickButtons}</div>
        </article>
      `;
    })
    .join("");

  const buttons = matchesList.querySelectorAll("button[data-action='quick-request']");
  buttons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      quickRequest(btn.dataset.mentorId, btn.dataset.learnerId, decodeURIComponent(btn.dataset.skill));
    });
  });
}

function renderRequests() {
  if (state.requests.length === 0) {
    requestsList.innerHTML = '<div class="empty">No requests yet.</div>';
    return;
  }

  requestsList.innerHTML = state.requests
    .map((r) => {
      const learner = state.students.find((s) => s.id === r.learnerId)?.name || "Unknown";
      const mentor = state.students.find((s) => s.id === r.mentorId)?.name || "Unknown";

      const actions =
        r.status === "pending"
          ? `<div class="actions">
               <button class="secondary" data-action="accept" data-id="${r.id}">Accept (+25 Karma)</button>
               <button class="ghost" data-action="reject" data-id="${r.id}">Reject</button>
             </div>`
          : `<p><strong>Status:</strong> ${r.status}</p>`;

      return `
        <article class="card">
          <h3>${escapeHtml(learner)} → ${escapeHtml(mentor)}</h3>
          <p><strong>Skill:</strong> ${escapeHtml(r.skill)}</p>
          ${actions}
        </article>
      `;
    })
    .join("");

  requestsList.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const status = btn.dataset.action === "accept" ? "accepted" : "rejected";
      updateRequestStatus(btn.dataset.id, status);
    });
  });
}

function renderLeaderboard() {
  const sorted = [...state.students].sort((a, b) => b.points - a.points);
  if (sorted.length === 0) {
    leaderboardList.innerHTML = '<div class="empty">No students found.</div>';
    return;
  }

  leaderboardList.innerHTML = sorted
    .map(
      (s, i) => `
      <article class="card">
        <h3>#${i + 1} ${escapeHtml(s.name)}</h3>
        <p><strong>Karma Points:</strong> ${s.points}</p>
      </article>
    `
    )
    .join("");
}

function renderWorkshops() {
  if (state.workshops.length === 0) {
    workshopsList.innerHTML = '<div class="empty">No workshop announcements yet.</div>';
    return;
  }

  workshopsList.innerHTML = state.workshops
    .map(
      (w) => `
      <article class="card">
        <h3>${escapeHtml(w.title)}</h3>
        <p><strong>Host:</strong> ${escapeHtml(w.host)}</p>
        <p><strong>When:</strong> ${formatDT(w.datetime)}</p>
      </article>
    `
    )
    .join("");
}

function escapeHtml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
