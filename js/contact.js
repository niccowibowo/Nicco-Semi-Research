export function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const status = document.getElementById("formStatus");
  const copyButton = document.getElementById("copyMessage");

  function getMessage() {
    const data = new FormData(form);
    return [
      `Name: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      `Project: ${data.get("subject")}`,
      `Budget: ${data.get("budget") || "Not specified"}`,
      "",
      String(data.get("message") || "")
    ].join("\n");
  }

  function validate() {
    let valid = true;
    form.querySelectorAll("[required]").forEach((field) => {
      const isValid = field.checkValidity() && String(field.value).trim() !== "";
      field.classList.toggle("is-invalid", !isValid);
      field.setAttribute("aria-invalid", isValid ? "false" : "true");
      if (!isValid) valid = false;
    });
    return valid;
  }

  form.querySelectorAll("input, textarea, select").forEach((field) => {
    field.addEventListener("input", () => {
      field.classList.remove("is-invalid");
      field.setAttribute("aria-invalid", "false");
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validate()) {
      status.textContent = "Please complete the required fields.";
      form.querySelector(".is-invalid")?.focus();
      return;
    }

    const data = new FormData(form);
    const subject = encodeURIComponent(`Project inquiry: ${data.get("subject")}`);
    const body = encodeURIComponent(getMessage());
    status.textContent = "Opening your email application…";
    window.location.href = `mailto:niccowibowo0@gmail.com?subject=${subject}&body=${body}`;
  });

  copyButton?.addEventListener("click", async () => {
    if (!validate()) {
      status.textContent = "Complete the required fields before copying.";
      return;
    }
    try {
      await navigator.clipboard.writeText(getMessage());
      status.textContent = "Message copied to clipboard.";
    } catch (_) {
      status.textContent = "Copy failed. Please select and copy the form text manually.";
    }
  });
}
