// Each form sends to the Formspree address in its "action" attribute.
const EMAIL = "admin@squirred.com";

document.querySelectorAll("form.web").forEach((form) => {
  const status = form.querySelector(".status");
  const checks = [...form.querySelectorAll("[data-need-one] input")];
  const checkOne = () => checks[0]?.setCustomValidity(
    checks.some((c) => c.checked) ? "" : "Choose at least one option.");
  checks.forEach((c) => c.addEventListener("change", checkOne));
  checkOne();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (data.get("_gotcha")) return;
    // Send several ticked boxes as one answer.
    for (const name of new Set(checks.map((c) => c.name))) data.set(name, data.getAll(name).join(", "));
    data.set("_replyto", data.get("Email"));
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const reply = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!reply.ok) throw new Error(reply.status);
      form.reset();
      checkOne();
      status.textContent = "Message sent. We'll reply using the contact details you gave.";
    } catch {
      status.textContent = `Your message wasn't sent. Try again, or email ${EMAIL}.`;
    }
    button.disabled = false;
  });
});

// "Enquire" links choose that course in the enquiry form.
document.querySelectorAll("[data-course]").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector('[name="Course type"]').value = link.dataset.course;
  });
});

const pause = document.querySelector(".pause");
pause?.addEventListener("click", () => {
  const paused = document.querySelector(".hero").classList.toggle("paused");
  pause.textContent = paused ? "Play motion" : "Pause motion";
});

// Visitor statistics. Paste the Google Analytics Measurement ID here, e.g. "G-ABC1234567".
// While this is empty, there is no Analytics and no cookie banner.
// Before adding it, describe Google Analytics and its cookies in the privacy policy.
const ANALYTICS_ID = "";

if (ANALYTICS_ID) {
  const KEY = "analytics-choice";
  const SIX_MONTHS = 180 * 24 * 60 * 60;
  const privacyPage = document.currentScript.dataset.privacy;

  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return saved && Date.now() - saved.time < SIX_MONTHS * 1000 ? saved.choice : null;
    } catch { return null; }
  };
  const save = (choice) => {
    try { localStorage.setItem(KEY, JSON.stringify({ choice, time: Date.now() })); } catch {}
  };

  let running = false;
  const start = () => {
    if (running) return;
    running = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", ANALYTICS_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: SIX_MONTHS,
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`;
    document.head.append(tag);
  };
  const clearCookies = () => {
    const parts = location.hostname.split(".");
    const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
    document.cookie.split("; ").map((c) => c.split("=")[0]).filter((n) => n.startsWith("_ga"))
      .forEach((n) => domains.forEach((d) => { document.cookie = `${n}=; max-age=0; path=/${d}`; }));
  };

  const banner = document.createElement("section");
  banner.className = "cookies";
  banner.setAttribute("aria-label", "Cookie choice");
  banner.innerHTML = `<p>Can we use Google Analytics cookies to count visits and improve this site? <a href="${privacyPage}">Privacy policy</a></p>
    <div><button class="btn light" type="button" value="yes">Accept</button><button class="btn light" type="button" value="no">Reject</button></div>`;
  banner.addEventListener("click", (event) => {
    const choice = event.target.value;
    if (!choice) return;
    save(choice);
    banner.remove();
    if (choice === "yes") return start();
    clearCookies();
    if (running) location.reload();
  });

  const item = document.createElement("li");
  item.innerHTML = '<button class="linkish" type="button">Cookie settings</button>';
  item.firstChild.addEventListener("click", () => {
    document.body.append(banner);
    banner.querySelector("button").focus();
  });
  document.querySelector(".foot ul").append(item);

  const choice = read();
  if (choice === "yes") start();
  else if (!choice) document.body.append(banner);
}
