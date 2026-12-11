import "@/styles/help.css";

export const metadata = { title: "Help | Happy Care Clinic" };

// Port of legacy/users/help.php (no nav or footer there either).
// The ids are the anchors the footer links to (#no-show-policy, #data-privacy, #faqs).
export default function HelpPage() {
  return (
    <section className="clinic-info-section">
      <div className="info-container">
        <div className="info-card" id="no-show-policy">
          <h2>No-Show Policy</h2>
          <p>
            To provide timely and efficient healthcare service to all patients, appointments must be attended as
            scheduled. Patients who are unable to attend are encouraged to cancel or reschedule at least 24 hours before
            their appointment.
          </p>
          <p>
            Repeated no-shows or late cancellations may result in limited booking privileges or scheduling restrictions.
            This policy helps ensure that appointment slots remain available for patients who require medical care.
          </p>
        </div>

        <div className="info-card" id="data-privacy">
          <h2>Data Privacy</h2>
          <p>
            Your privacy and personal information are important to us. All patient records, appointment details, and
            submitted information are collected and stored securely in accordance with applicable data privacy
            regulations.
          </p>
          <p>
            Information provided through this system will only be used for appointment management, healthcare services,
            and clinic-related communication.
          </p>
        </div>

        <div className="info-card" id="faqs">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-item">
            <h3>How do I book an appointment?</h3>
            <p>Patients may schedule an appointment by selecting an available date and time through the appointment system.</p>
          </div>
          <div className="faq-item">
            <h3>Can I reschedule my appointment?</h3>
            <p>Yes. Appointments may be rescheduled depending on slot availability.</p>
          </div>
          <div className="faq-item">
            <h3>Is my information secure?</h3>
            <p>Yes. All patient information is handled securely and confidentially.</p>
          </div>
        </div>

        <div className="quote-box">
          <p>“Compassionate Care, Trusted Service.”</p>
        </div>
      </div>
    </section>
  );
}
