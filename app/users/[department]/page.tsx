/* eslint-disable @next/next/no-img-element -- service_service.css sizes these images, as in the legacy pages */
import "@/styles/nav.css";
import "@/styles/service_service.css";
import { notFound } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import UserNav from "@/components/user-nav";
import UserFooter from "@/components/user-footer";
import Carousel from "./carousel";

// Ports of legacy/users/{gen,ob,pedia,derma}_service.php. The slug keeps the legacy file names,
// which /users/main and the footer link to.
// Photos and card copy are not in the database; they are keyed by the seeded service names (004_seed.sql).
// shortcut: a service added later shows the logo and its DB description until it gets an entry here.
type Card = { name: string; img: string; text: string };
type Department = { name: string; heroImg: string; intro: string; cards: Card[] };

const DEPARTMENTS: Record<string, Department> = {
  gen_service: {
    name: "General Medicine",
    heroImg: "/images/gm_service.png",
    intro:
      "Our General Medicine services focus on your overall health and well-being. From routine check-ups and preventive care to the diagnosis and treatment of common conditions, our experienced doctors provide personalized care for you and your family.",
    cards: [
      { name: "General Check-up", img: "/images/gen_checkup.jpg", text: "Routine health assessments and medical consultations to help monitor and maintain your overall well-being." },
      { name: "Vaccination / Immunization", img: "/images/vacine.jpg", text: "Up-to-date vaccination and immunization services to protect you and your family from preventable diseases." },
      { name: "Fever / Flu Consultation", img: "/images/flu.jpg", text: "Professional consultation for fever and flu symptoms to ensure proper diagnosis and treatment." },
      { name: "Blood Pressure Monitoring", img: "/images/blood.jpg", text: "Regular monitoring of blood pressure to assess cardiovascular health and manage hypertension." },
      { name: "Diabetes Screening", img: "/images/diabetes.jpg", text: "Comprehensive diabetes screening to detect and manage blood sugar levels effectively." },
      { name: "Medical Certificate", img: "/images/med_cert.jpg", text: "Issuance of medical certificates for various purposes, including sick leave, academic requirements, and legal documentation." },
      { name: "Follow-up Consultation", img: "/images/follow.jpg", text: "Follow-up consultations for ongoing health management and treatment adjustments." },
    ],
  },
  ob_service: {
    name: "OB-GYN",
    heroImg: "/images/obygyn_service.png",
    intro:
      "Our OB-GYN services focus on your reproductive health and well-being. From routine check-ups and preventive care to the diagnosis and treatment of common conditions, our experienced doctors provide personalized care for you and your family.",
    cards: [
      { name: "Prenatal Check-up", img: "/images/parental.png", text: "Comprehensive prenatal care and regular check-ups to monitor the health of both mother and baby throughout pregnancy." },
      { name: "Ultrasound", img: "/images/ultrasound.png", text: "Accurate ultrasound services for pregnancy monitoring, diagnosis, and overall reproductive health assessment." },
      { name: "Family Planning", img: "/images/fam_plan.png", text: "Professional family planning consultations and guidance to help you make informed reproductive health decisions." },
      { name: "Menstrual Problems Consultation", img: "/images/menstra.png", text: "Expert consultations for irregular periods, menstrual pain, hormonal concerns, and reproductive wellness." },
      { name: "Pregnancy Test & Monitoring", img: "/images/parents.png", text: "Reliable pregnancy testing and continuous monitoring to ensure a healthy and safe pregnancy journey." },
      { name: "Pap Smear / Cervical Screening", img: "/images/cervics.png", text: "Preventive cervical screening services designed to detect abnormalities early and protect women's health." },
    ],
  },
  pedia_service: {
    name: "Pediatrics",
    heroImg: "/images/pedia_service.png",
    intro:
      "Our pediatrics services focus on the health and well-being of children from infancy through adolescence. From routine check-ups and preventive care to the diagnosis and treatment of common conditions, our experienced doctors provide personalized care for you and your family.",
    cards: [
      { name: "Growth & Development Monitoring", img: "/images/development.jpg", text: "Regular check-ups to monitor a child’s growth, development, and overall health at every stage." },
      { name: "Nutrition Consultation", img: "/images/nutrition.jpg", text: "Personalized nutrition advice and guidance to support healthy growth and development." },
      { name: "Newborn Care", img: "/images/new_born.jpg", text: "Comprehensive care and guidance for new parents to ensure the health and well-being of their newborns." },
      { name: "Fever / Cough Consultation", img: "/images/fever.jpg", text: "Expert consultations for fever and cough symptoms in children." },
    ],
  },
  derma_service: {
    name: "Dermatology",
    heroImg: "/images/derma_service.png",
    intro:
      "Our Derma services focus on your skin health and well-being. From routine check-ups and preventive care to the diagnosis and treatment of common conditions, our experienced doctors provide personalized care for you and your family.",
    cards: [
      { name: "Acne Treatment", img: "/images/pimple.jpg", text: "Effective treatment for various types of acne, including mild, moderate, and severe cases." },
      { name: "Skin Consultation", img: "/images/skin_consult.jpg", text: "Professional skin assessments and consultations to help diagnose and treat common skin concerns." },
      { name: "Allergy / Rash Treatment", img: "/images/rash.jpg", text: "Professional treatment for various skin allergies and rashes to provide relief and promote healing." },
      { name: "Eczema & Psoriasis Care", img: "/images/psoriasis.jpg", text: "Specialized care and treatment to help manage eczema, psoriasis, and other chronic skin conditions." },
      { name: "Wart / Mole Removal", img: "/images/wart.jpg", text: "Effective removal of warts and moles for cosmetic and health reasons." },
      { name: "Chemical Peel / Facial Treatments", img: "/images/cehemical_peel.jpg", text: "Enhance your skin's appearance with our professional chemical peel and facial treatment options." },
      { name: "Hair Loss Treatment", img: "/images/hair.jpg", text: "Specialized treatment for hair loss to help restore and maintain healthy hair." },
    ],
  },
};

export async function generateMetadata({ params }: PageProps<"/users/[department]">) {
  const dept = DEPARTMENTS[(await params).department];
  return { title: `${dept?.name ?? "Services"} | Happy Care Clinic` };
}

export default async function DepartmentPage({ params }: PageProps<"/users/[department]">) {
  const dept = DEPARTMENTS[(await params).department];
  if (!dept) notFound();

  const supabase = await createClient();
  const [{ data: services }, user] = await Promise.all([
    supabase
      .from("services")
      .select("id, name, description, price, departments!inner(name)")
      .eq("departments.name", dept.name)
      .eq("status", "active"),
    getCurrentUser(),
  ]);

  // Active services only, in the legacy page order; services not in the list go last.
  const order = (name: string) => {
    const i = dept.cards.findIndex((c) => c.name === name);
    return i === -1 ? dept.cards.length : i;
  };
  const rows = [...(services ?? [])].sort((a, b) => order(a.name) - order(b.name));

  const cards = rows.map((s) => {
    const card = dept.cards.find((c) => c.name === s.name);
    return (
      <div className="service-card" key={s.id}>
        <div className="card-img-wrap">
          <img src={card?.img ?? "/images/logo.png"} alt={s.name} draggable={false} />
          <div className="card-overlay">
            <h3>{s.name}</h3>
            <p>{card?.text ?? s.description}</p>
            <span className="card-price">₱{Number(s.price).toLocaleString("en-PH")}</span>
            <a href={`/users/appointment?service=${encodeURIComponent(s.name)}`} className="btn-learn">
              Book Appointment
            </a>
          </div>
        </div>
        <div className="card-label">{s.name}</div>
      </div>
    );
  });

  return (
    <>
      <UserNav loggedIn={user !== null} />

      <a className="back-btn" href="/users/service">
        ⮜ Back
      </a>
      <section className="hero" style={{ background: `url('${dept.heroImg}') center/cover no-repeat` }}>
        <div className="hero-content">
          <h1>{dept.name}</h1>
          <p>{dept.intro}</p>
        </div>
      </section>

      <section className="services-section">
        <h2>Services</h2>
        <Carousel cards={cards} />
      </section>

      <UserFooter />
    </>
  );
}
