// Paste your form service address here, e.g. "https://formspree.io/f/abcdwxyz".
// While this is empty, forms open the visitor's email app with the message filled in.
const FORM_ENDPOINT = "";
const EMAIL = "admin@squirred.com";

document.querySelectorAll("form[data-subject]").forEach((form) => {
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
    data.delete("_gotcha");
    const subject = form.dataset.subject;

    if (!FORM_ENDPOINT) {
      const lines = [...new Set(data.keys())].map((k) => `${k}: ${data.getAll(k).join(", ")}`);
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`;
      status.textContent = `Your email app should open with your message ready to send. If it doesn't, email ${EMAIL}.`;
      return;
    }
    const button = form.querySelector("button");
    button.disabled = true;
    data.append("_subject", subject);
    data.append("_replyto", data.get("Email"));
    try {
      const reply = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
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
