import { useState } from "react";

function getMessage(form) {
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

export default function ContactPage() {
  const [status, setStatus] = useState("");

  const validate = (form) => {
    let valid = true;
    form.querySelectorAll("[required]").forEach((field) => {
      const fieldValid = field.checkValidity() && String(field.value).trim() !== "";
      field.classList.toggle("is-invalid", !fieldValid);
      field.setAttribute("aria-invalid", String(!fieldValid));
      if (!fieldValid) valid = false;
    });
    return valid;
  };

  const submit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!validate(form)) {
      setStatus("Please complete the required fields.");
      form.querySelector(".is-invalid")?.focus();
      return;
    }
    const data = new FormData(form);
    const subject = encodeURIComponent(`Project inquiry: ${data.get("subject")}`);
    const body = encodeURIComponent(getMessage(form));
    setStatus("Opening your email application…");
    window.location.href = `mailto:niccowibowo0@gmail.com?subject=${subject}&body=${body}`;
  };

  const copy = async (event) => {
    const form = event.currentTarget.form;
    if (!validate(form)) {
      setStatus("Complete the required fields before copying.");
      return;
    }
    try {
      await navigator.clipboard.writeText(getMessage(form));
      setStatus("Message copied to clipboard.");
    } catch (error) {
      setStatus("Copy failed. Please select and copy the form text manually.");
    }
  };

  const clearInvalid = (event) => {
    if (!event.target.matches("input, textarea, select")) return;
    event.target.classList.remove("is-invalid");
    event.target.setAttribute("aria-invalid", "false");
  };

  return <section className="contact-page" aria-labelledby="contactTitle">
    <div className="contact-shell">
      <header className="contact-page-head">
        <p className="contact-eyebrow">Available for freelance / 2026</p>
        <a className="contact-email" href="mailto:niccowibowo0@gmail.com">niccowibowo0@gmail.com ↗</a>
      </header>
      <div className="contact-layout">
        <div className="contact-intro">
          <h1 id="contactTitle">Let&apos;s make<br /><em>it happen.</em></h1>
          <p>Have a project, collaboration, or question? Send a short brief and I’ll get back to you.</p>
          <dl className="contact-details">
            <div><dt>Location</dt><dd>Indonesia / Remote</dd></div>
            <div><dt>Response</dt><dd>Usually within 1–2 days</dd></div>
          </dl>
        </div>
        <form className="contact-form" id="contactForm" noValidate onSubmit={submit} onInput={clearInvalid}>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="contactName">Name</label>
              <input id="contactName" name="name" type="text" autoComplete="name" placeholder="Your name" required />
            </div>
            <div className="form-field">
              <label htmlFor="contactEmail">Email</label>
              <input id="contactEmail" name="email" type="email" autoComplete="email" placeholder="you@email.com" required />
            </div>
          </div>
          <div className="form-field">
            <label htmlFor="contactSubject">Project type</label>
            <select id="contactSubject" name="subject" required defaultValue="">
              <option value="" disabled>Choose a service</option>
              <option>Visual Identity &amp; Branding</option><option>UI/UX Design</option><option>Website Design &amp; Development</option><option>Graphic Design</option><option>Creative Digital Solution</option><option>Other</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="contactBudget">Budget range</label>
            <select id="contactBudget" name="budget" defaultValue="Not specified">
              <option>Not specified</option><option>Below IDR 5 million</option><option>IDR 5–15 million</option><option>IDR 15–30 million</option><option>Above IDR 30 million</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="contactMessage">Tell me about the project</label>
            <textarea id="contactMessage" name="message" rows="6" placeholder="Project goals, timeline, deliverables…" required />
          </div>
          <div className="form-actions">
            <button className="contact-submit" type="submit"><span>Send Message</span><span aria-hidden="true">↗</span></button>
            <button className="contact-copy" type="button" onClick={copy}>Copy message</button>
          </div>
          <p className="form-status" role="status" aria-live="polite">{status}</p>
        </form>
      </div>
    </div>
  </section>;
}
