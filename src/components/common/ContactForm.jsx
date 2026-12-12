import { useState } from "react";

const CONTACT_EMAIL = "ugvdtu@dtu.ac.in";

export default function ContactForm() {
  const [status, setStatus] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name");
    const email = formData.get("email");
    const subject = formData.get("subject");
    const message = formData.get("message");
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setStatus("Opening your email app. Review the message and send it to complete delivery.");
    window.location.href = mailto;
  }

  return (
    <div className="contact-panel contact-form-panel">
      <div className="contact-form-heading">
        <h3>Send the team a message</h3>
        <p>Share a few details and we’ll be in touch.</p>
      </div>
      <form className="contact-form" onSubmit={handleSubmit}>
        <label>
          <span>Name</span>
          <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
        </label>
        <label>
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </label>
        <label className="contact-form-wide">
          <span>Subject</span>
          <input name="subject" type="text" placeholder="What would you like to discuss?" required />
        </label>
        <label className="contact-form-wide">
          <span>Message</span>
          <textarea name="message" rows="5" placeholder="Write your message..." required />
        </label>
        <div className="contact-form-actions contact-form-wide">
          <button className="btn p" type="submit">Send message <span aria-hidden="true">↗</span></button>
          <p className="contact-form-note" role="status" aria-live="polite">
            {status || "Your email app will open with the message ready to send."}
          </p>
        </div>
      </form>
    </div>
  );
}
