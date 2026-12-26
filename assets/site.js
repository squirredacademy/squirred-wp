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
