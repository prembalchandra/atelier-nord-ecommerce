'use client';

import { useState, type FormEvent } from 'react';

export function ContactFormClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Order Support');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  if (sent) {
    return (
      <div className="notice-banner notice-banner-success" role="status">
        Thank you for reaching out. Our studio concierge will respond within one business day.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <div className="form-field">
        <label className="form-label" htmlFor="contact-name">
          Full Name
        </label>
        <input
          id="contact-name"
          type="text"
          required
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="form-field">
        <label className="form-label" htmlFor="contact-email">
          Email Address
        </label>
        <input
          id="contact-email"
          type="email"
          required
          className="form-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="form-field">
        <label className="form-label" htmlFor="contact-topic">
          Topic
        </label>
        <select
          id="contact-topic"
          className="form-select"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          <option>Order Support</option>
          <option>Product &amp; Specifications</option>
          <option>Trade &amp; Architectural Inquiries</option>
          <option>Returns &amp; Warranty</option>
        </select>
      </div>
      <div className="form-field">
        <label className="form-label" htmlFor="contact-message">
          Message
        </label>
        <textarea
          id="contact-message"
          required
          className="form-textarea"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary">
        Send Message
      </button>
    </form>
  );
}
