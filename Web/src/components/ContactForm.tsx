export function ContactForm({ email }: { email: string }) {
  return (
    <form className="contact-grid" action={'mailto:' + email} method="post" encType="text/plain">
      <div className="input-wrap">
        <label htmlFor="first-name">First name</label>
        <input id="first-name" name="firstName" type="text" />
      </div>
      <div className="input-wrap">
        <label htmlFor="last-name">Last name</label>
        <input id="last-name" name="lastName" type="text" />
      </div>
      <div className="input-wrap input-full">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
      </div>
      <div className="input-wrap input-full">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" required />
      </div>
      <button className="button" type="submit">
        Send message
      </button>
    </form>
  );
}
