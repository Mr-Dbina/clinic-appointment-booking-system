/* eslint-disable @next/next/no-img-element -- index.css sizes these images, as in the legacy page */
import "@/styles/nav.css";
import "@/styles/index.css";
import "@/styles/footer.css";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import UserNav from "@/components/user-nav";

export const metadata = { title: "Home | Happy Care Clinic" };

// Photos and card copy are not in the database; they are keyed by the seeded names (004_seed.sql).
// shortcut: a doctor or department added later shows the logo / no card until it gets an entry here.
const DOCTOR_PHOTOS: Record<string, string> = {
  "Dr. Puma": "/images/puma.png",
  "Dr. Luca": "/images/luca.png",
  "Dra. Babu": "/images/babu.png",
  "Dra. Coli": "/images/coli.png",
};

const DEPARTMENT_CARDS = [
  {
    name: "OB-GYN",
    bg: "bg-1",
    img: "/images/parental.png",
    alt: "Prenatal Check-up",
    href: "/users/ob_service",
    text: "Your body is always changing, and therefore it's important to consider your reproductive well-being. Routine visits to your OB-GYN will allow you to know your body and take action on any health problems that may arise.",
  },
  {
    name: "General Medicine",
    bg: "bg-2",
    img: "/images/ultrasound.png",
    alt: "Ultrasound",
    href: "/users/gen_service",
    text: "Your health can deteriorate overnight, so you need to consider the possibility of surgery when necessary. Surgery is important for treating diseases, preventing problems, and returning you to a healthy state, because acting now may improve your future.",
  },
  {
    name: "Pediatrics",
    bg: "bg-3",
    img: "/images/fam_plan.png",
    alt: "Family Planning",
    href: "/users/pedia_service",
    text: "Children's health is constantly evolving, making regular pediatric checkups essential. They help track development, catch issues early, and ensure your child reaches key milestones—because a healthy future starts now.",
  },
  {
    name: "Dermatology",
    bg: "bg-4",
    img: "/images/menstra.png",
    alt: "Menstrual Problems",
    href: "/users/derma_service",
    text: "The condition of your skin represents your general health status. Dermatology examinations enable you to identify any problems that may occur, ensure good skin condition, and feel confident, as proper care of your skin today will benefit you in the future.",
  },
];

export default async function MainPage() {
  const supabase = await createClient();
  const [{ data: doctors }, { data: departments }, user] = await Promise.all([
    supabase.from("doctors").select("id, name, specialty").eq("status", "active").order("created_at"),
    supabase.from("departments").select("name, services(id)").eq("services.status", "active"),
    getCurrentUser(),
  ]);

  const serviceCount = new Map((departments ?? []).map((d) => [d.name, d.services.length]));
  const cards = DEPARTMENT_CARDS.filter((c) => serviceCount.has(c.name));

  return (
    <>
      <UserNav loggedIn={user !== null} />

      <div className="hero">
        <div className="hero-text">
          <h1>Compassionate care, precise medicine — every patient, every time.</h1>
          <p>
            Your health is not just our priority — it is our purpose. We deliver trusted medical care with warmth,
            expertise, and a commitment to your well-being at every step
          </p>
          <div className="hero-btns">
            <a href="/users/service" className="btn-outline">
              <i className="fa-solid fa-briefcase-medical"></i>
              Clinic Services
            </a>
            <a href="/users/appointment" className="btn-pink">
              <i className="fa-solid fa-calendar-check"></i>
              Book Appointment
            </a>
          </div>
        </div>
        <div className="hero-image-wrap">
          <img src="/images/checkk.png" alt="Doctor with patient" className="hero-img" />
          <div className="hero-stats">
            <div className="stat-card">
              <div className="num">400+</div>
              <div className="label">Recover Patient</div>
            </div>
            <div className="stat-card">
              <div className="num">98%</div>
              <div className="label">Satisfied Patient</div>
            </div>
          </div>
        </div>
      </div>

      <section className="doctors" id="doctors">
        <div className="section-header">
          <h2>Meet Our Expert Doctors</h2>
          <p>Finest Industry Experts</p>
        </div>
        <div className="doctors-grid">
          {(doctors ?? []).map((doc) => (
            <div className="doctor-card" key={doc.id}>
              <img src={DOCTOR_PHOTOS[doc.name] ?? "/images/logo.png"} alt={doc.name} />
              <div className="doctor-info">
                <div className="name">{doc.name}</div>
                <div className="spec">{doc.specialty}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="services" id="services">
        <div className="section-header">
          <h2>Our Service</h2>
          <p>
            Whether it&apos;s a routine check-up or an unexpected concern, our general medicine team is here to listen,
            diagnose, and provide compassionate care—prioritizing your comfort and peace of mind every step of the way.
          </p>
        </div>
        <a className="back-btn" href="/users/service">
          View Services ⮞
        </a>
        <div className="services-grid">
          {cards.map((c) => (
            <div className={`service-card ${c.bg}`} key={c.name}>
              <div className="card-img-wrap">
                <img src={c.img} alt={c.alt} />
                <div className="card-overlay">
                  <h3>{c.name}</h3>
                  <p>{c.text}</p>
                  <a href={c.href} className="btn-learn">
                    View {serviceCount.get(c.name)} Services
                  </a>
                </div>
              </div>
              <div className="card-label">{c.name}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="story" id="about">
        <img src="/images/clinic.png" alt="Clinic" className="story-img" />
        <div className="story-content">
          <h2>Our Story</h2>
          <p>
            Happy Care was established to resolve a persistent imbalance in healthcare, where patients are often forced
            to choose between advanced medical treatment and affordability; the clinic is founded on the principle that
            quality care must be accessible, evidence-based, and reliable, integrating modern medical technology with
            patient-centered practices to deliver consistent and safe outcomes, from general consultations and
            preventive screenings to skin, body, and non-invasive wellness treatments, all under transparent pricing and
            standardized clinical protocols, ensuring that every service provides measurable value, maintains
            professional integrity, and upholds the core commitment of Happy Care—to deliver modern, efficient, and
            compassionate healthcare without compromise.
          </p>
          <a href="/users/aboutus" className="btn-story">
            Read More
          </a>
        </div>
      </div>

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
    </>
  );
}
