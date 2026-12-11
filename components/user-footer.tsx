/* eslint-disable @next/next/no-img-element -- footer.css sizes the logo */
import "@/styles/footer.css";

// Port of legacy/shared/footer.php.
export default function UserFooter() {
  return (
    <footer>
      <div className="footer-grid">
        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/users/service">Services</a></li>
            <li><a href="/users/aboutus">About Us</a></li>
            <li><a href="/users/appointment">Appointment</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Services</h4>
          <ul>
            <li><a href="/users/ob_service">OB-GYN</a></li>
            <li><a href="/users/gen_service">General Medicine</a></li>
            <li><a href="/users/pedia_service">Pediatrics</a></li>
            <li><a href="/users/derma_service">Dermatology</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Help</h4>
          <ul>
            <li><a href="/users/help#no-show-policy">No Show Policy</a></li>
            <li><a href="/users/help#data-privacy">Data Privacy</a></li>
            <li><a href="/users/help#faqs">FAQs</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="#" className="social-icon" aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
            <a href="#" className="social-icon" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
            <a href="#" className="social-icon" aria-label="X"><i className="fa-brands fa-x-twitter"></i></a>
            <a href="#" className="social-icon" aria-label="LinkedIn"><i className="fa-brands fa-linkedin-in"></i></a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <img src="/images/logo.png" alt="" />
        <span>Happy Care Clinic</span>
      </div>
    </footer>
  );
}
