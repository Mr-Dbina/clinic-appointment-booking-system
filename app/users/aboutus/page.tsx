/* eslint-disable @next/next/no-img-element -- aboutus.css sizes these images, as in the legacy page */
import "@/styles/nav.css";
import "@/styles/aboutus.css";
import { getCurrentUser } from "@/lib/supabase/server";
import UserNav from "@/components/user-nav";
import UserFooter from "@/components/user-footer";

export const metadata = { title: "About Us | Happy Care Clinic" };

const CARDS = [
  {
    icon: "user-doctor",
    title: "General Consultation",
    text: "Your first step toward wellness. We provide thorough physical examinations and health screenings to monitor your well-being and identify potential concerns early.",
  },
  {
    icon: "heart-pulse",
    title: "Chronic Disease Management",
    text: "Specialized care for long-term health. We create personalized management plans for conditions like hypertension, diabetes, and asthma to help you maintain a high quality of life.",
  },
  {
    icon: "baby",
    title: "Pediatric Care",
    text: "Compassionate healthcare for your little ones. From newborn check-ups to childhood immunizations, we ensure your children grow up healthy and strong in a friendly environment.",
  },
  {
    icon: "shield-heart",
    title: "Preventive Medicine",
    text: "Staying healthy is easier than getting healthy. We offer vaccinations, nutritional counseling, and lifestyle screenings designed to prevent illness before it starts.",
  },
  {
    icon: "people-roof",
    title: "Family Medicine",
    text: "Comprehensive care for every member of the family. We pride ourselves on being your long-term health partner, understanding your family medical history to provide better care.",
  },
];

function Card({ icon, title, text }: (typeof CARDS)[number]) {
  return (
    <div className="service-card">
      <div className="icon">
        <i className={`fa-solid fa-${icon}`}></i>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

// Port of legacy/users/aboutus.php.
export default async function AboutUsPage() {
  const user = await getCurrentUser();

  return (
    <>
      <UserNav loggedIn={user !== null} />

      <div className="hero-banner">
        <div className="brand">
          <img src="/images/logo.png" alt="" />
          <span>Happy Care Clinic</span>
        </div>
        <h1>
          At Happy Care Clinic, we believe that medical excellence shouldn&apos;t feel clinical. We combine cutting-edge
          &quot;precise medicine&quot; with a &quot;compassionate care&quot; philosophy to ensure every visit is
          personal, effective, and stress-free.
        </h1>
      </div>

      <section className="mission">
        <div className="mission-text">
          <h2>Our Mission</h2>
          <p>
            At Happy Care Clinic, we believe that healthcare should be as unique as the patients we serve. Our mission
            is to bridge the gap between advanced medical science and genuine human connection. We are dedicated to
            providing personalized healthcare solutions that empower you to live your healthiest, most vibrant life.
          </p>
          <p>
            Beyond our state-of-the-art diagnostic tools, Happy Care Clinic is built on a foundation of clinical
            excellence. Our medical protocols are overseen by our lead specialists, ensuring that every treatment plan
            from routine check-ups to complex chronic care is backed by the latest evidence-based research and a deep
            commitment to patient safety.
          </p>
        </div>
        <div className="mission-img">
          <img src="/images/missions.png" alt="Doctor with patient" />
        </div>
      </section>

      <section className="why">
        <div className="why-img">
          <img src="/images/choose.png" alt="Medical professionals" />
        </div>
        <div className="why-text">
          <h2>Why Choose Us</h2>
          <p>
            At Happy Care Clinic, we prioritize precision, empathy, and transparency above all else. We understand that
            navigating healthcare can be overwhelming, which is why we&apos;ve designed our facilities to be a sanctuary
            of modern medicine.
          </p>
          <p>
            Our team of board-certified professionals utilizes cutting-edge technology to ensure your diagnosis is
            accurate and your treatment is effective. Plus, our commitment to &quot;compassionate care&quot; means we
            take the time to listen, explain, and support you at every step of your wellness journey. With Happy Care,
            you aren&apos;t just a patient; you&apos;re a partner in health.
          </p>
        </div>
      </section>

      <div className="services-section">
        <div className="cards-grid">
          {CARDS.slice(0, 3).map((c) => (
            <Card key={c.title} {...c} />
          ))}
        </div>
        <div className="cards-row2">
          {CARDS.slice(3).map((c) => (
            <Card key={c.title} {...c} />
          ))}
        </div>
      </div>

      <UserFooter />
    </>
  );
}
