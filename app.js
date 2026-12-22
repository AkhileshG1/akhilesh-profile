"use strict";
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

// The report, replayed in real time. Both bars share one scale: full width is 5 s.
const BEFORE = 5, AFTER = 0.8;
let raceId = 0;
function race() {
  const id = ++raceId, start = performance.now();
  const draw = now => {
    if (id !== raceId) return;
    const t = Math.max(0, (now - start) / 1000);
    for (const [name, end] of [["slow", BEFORE], ["fast", AFTER]]) {
      const at = Math.min(t, end);
      $("bar-" + name).style.transform = `scaleX(${at / BEFORE})`;
      $("t-" + name).textContent = at.toFixed(2) + " s";
    }
    if (t < BEFORE) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
$("again").addEventListener("click", race);
if (!still) new IntersectionObserver((seen, watch) => { if (seen[0].isIntersecting) { watch.disconnect(); race(); } }, { threshold: .6 }).observe(document.querySelector(".race"));

// The town's labels and cards. town.js draws the picture and listens to these events.
const say = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));
function visit(key) {
  document.querySelectorAll("#labels button").forEach(b => b.setAttribute("aria-pressed", b.dataset.place === key));
  document.querySelectorAll(".card").forEach(c => c.hidden = c.dataset.card !== (key || "start"));
  say("place", key);
}
$("labels").addEventListener("click", e => {
  const b = e.target.closest("[data-place]");
  if (b) visit(b.getAttribute("aria-pressed") === "true" ? null : b.dataset.place);
});
$("indexes").addEventListener("click", () => {
  const removed = $("indexes").getAttribute("aria-pressed") !== "true";
  $("indexes").setAttribute("aria-pressed", removed);
  $("indexes").textContent = removed ? "Put the indexes back" : "Remove the two indexes";
  $("answer-time").textContent = removed ? "Each answer takes 5 s" : "Each answer takes 0.8 s";
  say("indexes", !removed);
});

// The interview request: one email, written as they type, sent from their own account.
const TO = "akhileshtech2024@gmail.com";
const titles = { java: "Java Developer", fullstack: "Full Stack Developer", ai: "AI Engineer", support: "Application Support Engineer" };
let roleTyped = false, textTyped = false;
const val = id => $(id).value.trim();
function compose() {
  const role = val("f-role") || "a role", company = val("f-company"), name = val("f-name"), when = val("f-when");
  const want = [...document.querySelectorAll("[name=want]:checked")].map(x => x.value);
  const list = want.length > 1 ? want.slice(0, -1).join(", ") + " and " + want.at(-1) : want[0] || "to talk";
  if (!textTyped) {
    $("f-text").value = `Hi Akhilesh,\n\nWe're hiring for this role: ${role}${company ? " at " + company : ""}. I'd like ${list}.` +
      (when ? `\n\nTimes that suit me: ${when}.` : "") + (name ? `\n\n${name}${company ? "\n" + company : ""}` : "");
  }
  const subject = encodeURIComponent(`Interview: ${role}${company ? ", " + company : ""}`);
  const body = encodeURIComponent($("f-text").value.replace(/\n/g, "\r\n"));
  $("send").href = `mailto:${TO}?subject=${subject}&body=${body}`;
  $("gmail").href = `https://mail.google.com/mail/?view=cm&to=${TO}&su=${subject}&body=${body}`;
}
$("f-role").addEventListener("input", () => roleTyped = true);
$("f-text").addEventListener("input", () => textTyped = true);
$("invite").addEventListener("input", compose);
$("invite").addEventListener("submit", e => e.preventDefault());
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("f-text").value);
    $("said").textContent = "Copied. Send it to " + TO;
  } catch {
    $("f-text").select();
    $("said").textContent = "Your browser blocked copying. The text is selected, so press Ctrl+C.";
  }
});

// What the visitor is hiring for. A link can choose it: ?for=ai
function show(kind) {
  if (!Object.hasOwn(titles, kind)) kind = "java";
  document.querySelectorAll(".role").forEach(r => r.hidden = r.dataset.role !== kind);
  document.querySelectorAll("#pick button").forEach(b => b.setAttribute("aria-pressed", b.dataset.for === kind));
  if (!roleTyped) $("f-role").value = titles[kind];
  compose();
}
$("pick").addEventListener("click", e => {
  const kind = e.target.dataset.for;
  if (!kind) return;
  show(kind);
  history.replaceState(null, "", "?for=" + kind + location.hash);
});
show(new URLSearchParams(location.search).get("for") || "java");

// Spring-Guard's own rules: a bucket of 20 calls refilled at 20 per 10 s, and its redaction patterns in its order.
const CAPACITY = 20, PER_MS = 20 / 10000;
let tokens = CAPACITY, last = performance.now();
function refill() {
  const now = performance.now();
  tokens = Math.min(CAPACITY, tokens + (now - last) * PER_MS);
  last = now;
}
const PATTERNS = [
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[EMAIL_REDACTED]"],
  [/\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g, "[IBAN_REDACTED]"],
  [/\b(?:\d[ -]?){13,19}\b/g, "[CARD_REDACTED]"],
  [/\b\d{7}[A-Za-z]{1,2}\b/g, "[PPSN_REDACTED]"],
  [/\+?\d[\d\s().-]{7,}\d/g, "[PHONE_REDACTED]"],
];
const redact = text => PATTERNS.reduce((t, [find, put]) => t.replace(find, put), text);

function call() {
  if (!$("key").checked) return { code: 401, outcome: "UNAUTHORISED", stop: "auth", text: "A valid X-API-Key header is required." };
  refill();
  if (tokens < 1) {
    const wait = Math.max(1, Math.ceil((1 - tokens) / PER_MS / 1000));
    return { code: 429, outcome: "RATE_LIMITED", stop: "limit", text: `Rate limit exceeded for this API key.\nRetry-After: ${wait}` };
  }
  tokens -= 1;
  return { code: 200, outcome: "SUCCESS", text: redact($("payload").value) };
}
function left() {
  refill();
  $("tokens").textContent = `${Math.floor(tokens)} of ${CAPACITY} left`;
}
function report(result, before = "") {
  left();
  const order = ["auth", "limit", "service", "redact"];
  const at = result.stop ? order.indexOf(result.stop) : order.length;
  document.querySelectorAll("#steps li").forEach(li => {
    const i = order.indexOf(li.dataset.step);
    li.className = i === -1 || i < at ? "ok" : i === at ? "stop" : "";
  });
  const box = $("answer");
  box.textContent = before + result.code + "  ";
  for (const part of result.text.split(/(\[[A-Z]+_REDACTED\])/)) {
    if (/^\[[A-Z]+_REDACTED\]$/.test(part)) {
      const m = document.createElement("mark");
      m.textContent = part;
      box.append(m);
    } else box.append(part);
  }
}
function audit(result) {
  const li = document.createElement("li"), b = document.createElement("b");
  li.className = result.code === 200 ? "yes" : "no";
  b.textContent = result.outcome;
  li.append(new Date().toLocaleTimeString("en-GB") + "  ", b);
  $("log").prepend(li);
  while ($("log").children.length > 6) $("log").lastChild.remove();
}
$("one").addEventListener("click", () => { const r = call(); audit(r); report(r); });
$("many").addEventListener("click", () => {
  const results = Array.from({ length: 25 }, call);
  results.forEach(audit);
  const ok = results.filter(r => r.code === 200).length;
  report(results.at(-1), `${ok} of 25 calls got through, ${25 - ok} refused. The last one:\n\n`);
});
setInterval(left, 200);
