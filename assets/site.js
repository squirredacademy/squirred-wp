// Each form sends to the Formspree address in its "action" attribute.
const EMAIL = "admin@squirred.com";

// Messages this script shows, in the language of the page.
const TEXT = {
  en: {
    chooseOne: "Choose at least one option.",
    sent: "Message sent. We'll reply using the contact details you gave.",
    failed: `Your message wasn't sent. Try again, or email ${EMAIL}.`,
    cookieChoice: "Cookie choice",
    cookieQuestion: "Can we use Google Analytics cookies to count visits and improve this site?",
    privacy: "Privacy policy",
    accept: "Accept",
    reject: "Reject",
    cookieSettings: "Cookie settings",
    instagramPost: "Instagram post",
  },
  zh: {
    chooseOne: "请至少选择一项。",
    sent: "留言已发送。我们会通过您提供的联系方式回复您。",
    failed: `留言未能发送。请重试，或发送电子邮件至 ${EMAIL}。`,
    cookieChoice: "Cookie 选择",
    cookieQuestion: "我们可以使用 Google Analytics Cookie 来统计访问量并改进本网站吗？",
    privacy: "隐私政策",
    accept: "接受",
    reject: "拒绝",
    cookieSettings: "Cookie 设置",
    instagramPost: "Instagram 帖子",
  },
  ar: {
    chooseOne: "اختر خيارًا واحدًا على الأقل.",
    sent: "تم إرسال الرسالة. سنرد عليك عبر بيانات التواصل التي قدمتها.",
    failed: `لم يتم إرسال رسالتك. حاول مرة أخرى أو راسلنا على ${EMAIL}.`,
    cookieChoice: "خيار ملفات تعريف الارتباط",
    cookieQuestion: "هل يمكننا استخدام ملفات تعريف الارتباط من Google Analytics لإحصاء الزيارات وتحسين هذا الموقع؟",
    privacy: "سياسة الخصوصية",
    accept: "موافقة",
    reject: "رفض",
    cookieSettings: "إعدادات ملفات تعريف الارتباط",
    instagramPost: "منشور على Instagram",
  },
}[document.documentElement.lang.slice(0, 2)];

document.querySelectorAll("form.web").forEach((form) => {
  const status = form.querySelector(".status");
  // Groups of tick boxes where at least one must be ticked.
  const groups = [...form.querySelectorAll("[data-need-one]")].map((group) => [...group.querySelectorAll("input")]);
  const checkGroups = () => groups.forEach((boxes) => boxes[0].setCustomValidity(
    boxes.some((c) => c.checked) ? "" : TEXT.chooseOne));
  form.addEventListener("change", checkGroups);
  checkGroups();

  // Start dates can't be in the past.
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  form.querySelectorAll("[type=date]").forEach((d) => { d.min = today.toISOString().slice(0, 10); });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (data.get("_gotcha")) return;
    // Send several ticked boxes as one answer.
    for (const [{ name }] of groups) data.set(name, data.getAll(name).join(", "));
    data.set("_replyto", data.get("Email"));
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const reply = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!reply.ok) throw new Error(reply.status);
      form.reset();
      checkGroups();
      status.textContent = TEXT.sent;
    } catch {
      status.textContent = TEXT.failed;
    }
    button.disabled = false;
  });
});

const course = document.querySelector('[name="Course type"]');
if (course) {
  // Under-18s and English for Kids need parental consent, so that tick box appears and must be ticked.
  // Adults can't choose English for Kids.
  const age = document.querySelector('[name="Student age"]');
  const consent = document.querySelector("[data-parent]");
  const wrong = document.querySelector(".wrong");
  const checkStudent = () => {
    const forKids = course.value === "English for Kids";
    const adult = Number(age.value) >= 18;
    const needsParent = !adult && (forKids || age.value !== "");
    consent.hidden = !needsParent;
    consent.querySelector("input").disabled = !needsParent;
    wrong.hidden = !(adult && forKids);
    course.setCustomValidity(wrong.hidden ? "" : wrong.textContent);
  };
  course.addEventListener("change", checkStudent);
  age.addEventListener("change", checkStudent);
  course.form.addEventListener("reset", () => setTimeout(checkStudent));
  window.addEventListener("pageshow", checkStudent);

  // "Enquire" links choose that course in the enquiry form.
  document.querySelectorAll("[data-course]").forEach((link) => {
    link.addEventListener("click", () => {
      course.value = link.dataset.course;
      checkStudent();
    });
  });
}

// Instagram posts on the home page. tools/update-instagram.py saves them once a day.
// The section stays hidden if there are none.
const instagram = document.querySelector("#instagram");
if (instagram) {
  const folder = new URL("instagram/", document.currentScript.src);
  fetch(new URL("posts.json", folder)).then((reply) => reply.json()).then((posts) => {
    for (const post of posts) {
      const link = document.createElement("a");
      link.href = post.link;
      const picture = new Image(post.width, post.height);
      picture.loading = "lazy";
      picture.alt = post.alt || (post.caption ? "" : TEXT.instagramPost);
      picture.src = new URL(post.picture, folder);
      link.append(picture);
      if (post.caption) {
        const caption = document.createElement("p");
        caption.dir = "auto";
        caption.textContent = post.caption;
        link.append(caption);
      }
      const item = document.createElement("li");
      item.append(link);
      instagram.querySelector("ul").append(item);
    }
    instagram.hidden = !posts.length;
  }).catch(() => {});
}

// Visitor statistics: the Google Analytics Measurement ID.
// Analytics loads only after a visitor accepts. Empty this to remove Analytics and the banner,
// and update the privacy policy to match.
const ANALYTICS_ID = "G-ZSYK592QXR";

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
  banner.setAttribute("aria-label", TEXT.cookieChoice);
  banner.innerHTML = `<p>${TEXT.cookieQuestion} <a href="${privacyPage}">${TEXT.privacy}</a></p>
    <div><button class="btn light" type="button" value="yes">${TEXT.accept}</button><button class="btn light" type="button" value="no">${TEXT.reject}</button></div>`;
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
  item.innerHTML = `<button class="linkish" type="button">${TEXT.cookieSettings}</button>`;
  item.firstChild.addEventListener("click", () => {
    document.body.append(banner);
    banner.querySelector("button").focus();
  });
  document.querySelector(".foot ul").append(item);

  const choice = read();
  if (choice === "yes") start();
  else if (!choice) document.body.append(banner);
}
