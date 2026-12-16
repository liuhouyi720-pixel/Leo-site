'use client';

export function ContactForm() {
  return (
    <form
      className="contact-grid"
      action="mailto:liuhy0720@outlook.com"
      method="post"
      encType="text/plain"
    >
      <div className="input-wrap">
        <label htmlFor="first-name">First name</label>
        <input id="first-name" name="firstName" type="text" placeholder="Jane" />
      </div>
      <div className="input-wrap">
        <label htmlFor="last-name">Last name</label>
        <input id="last-name" name="lastName" type="text" placeholder="Smitherton" />
      </div>
      <div className="input-wrap input-full">
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" placeholder="email@example.com" />
      </div>
      <div className="input-wrap input-full">
        <label htmlFor="message">Your message</label>
        <textarea id="message" name="message" placeholder="Enter your question or message" />
      </div>
      <button className="submit-btn" type="submit">
        Submit
      </button>
    </form>
  );
}
