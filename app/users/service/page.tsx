/* eslint-disable @next/next/no-img-element -- services.css sizes these images, as in the legacy page */
import "@/styles/nav.css";
import "@/styles/services.css";
import { getCurrentUser } from "@/lib/supabase/server";
import UserNav from "@/components/user-nav";
import UserFooter from "@/components/user-footer";

export const metadata = { title: "Services | Happy Care Clinic" };

// Port of legacy/users/service.php.
const DEPARTMENTS = [
  {
    bg: "bg-obgyn",
    img: "/images/obygyn_service.png",
    name: "OB-GYN",
    title: "OBY-GYN",
    href: "/users/ob_service",
    text: "An OB-GYN consultation provides care for women's reproductive health, including check-ups, pregnancy care, family planning, and screenings. It also diagnoses and treats menstrual issues, infections, and hormonal concerns while promoting preventive care and overall well-being.",
  },
  {
    bg: "bg-general",
    img: "/images/gm_service.png",
    name: "General Medicine",
    title: "General Medicine",
    href: "/users/gen_service",
    text: "The general medicine visit is concerned with the wellbeing of the individual as a whole. The general medicine visit involves regular health checks for adults, the diagnosis of common diseases, and treatment. Early detection of illness, symptom management, and proper medication usage and care are ensured by a general medicine visit.",
  },
  {
    bg: "bg-pediatrics",
    img: "/images/pedia_service.png",
    name: "Pediatrics",
    title: "Pediatrics",
    href: "/users/pedia_service",
    text: "A pediatric consultation focuses on a child's overall health and development, including routine check-ups, growth monitoring, vaccinations, and early detection of illnesses. It helps address common childhood conditions, developmental concerns, and provides guidance on nutrition and care. Overall, it ensures children grow healthy, strong, and on track developmentally.",
  },
  {
    bg: "bg-derma",
    img: "/images/derma_service.png",
    name: "Dermatology",
    title: "Dermatology",
    href: "/users/derma_service",
    text: "A dermatology consultation focuses on skin, hair, and nail health, providing diagnosis and treatment for conditions like acne, rashes, infections, and other skin concerns. It also includes preventive care, skin assessments, and personalized treatment plans. Overall, it helps maintain healthy, clear, and confident skin.",
  },
];

export default async function ServicePage() {
  const user = await getCurrentUser();

  return (
    <>
      <UserNav loggedIn={user !== null} />

      <div className="hero-banner">
        <h1>Our Services</h1>
        <p>
          It doesn&apos;t matter if you&apos;re getting your usual physical or if you have some issue that you need help
          with – our general medical doctors are always there, ready to listen, diagnose and help. Our mission is early
          diagnosis and treatment so we can make sure you remain in peak condition.
        </p>
      </div>

      <div className="services-list">
        {DEPARTMENTS.map((d) => (
          <div className={`service-card ${d.bg}`} key={d.name}>
            <img src={d.img} alt={d.name} />
            <div className="service-overlay"></div>
            <div className="service-body">
              <h2>{d.title}</h2>
              <p>{d.text}</p>
              <a href={d.href} className="btn-book">
                Explore Now
              </a>
            </div>
          </div>
        ))}
      </div>

      <UserFooter />
    </>
  );
}
