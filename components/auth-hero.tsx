import Image from "next/image";

// Right-hand panel shared by the auth pages (login.css / register.css style it).
// `lines` alternate pink, cyan, pink, white, as in the legacy pages.
const COLORS = ["line-pink", "line-cyan", "line-pink", "line-white"];

export default function AuthHero({ lines, sub }: { lines: string[]; sub: string }) {
  return (
    <div className="right">
      <Image className="bg" src="/images/background_login.png" alt="Medical background" fill priority />
      <div className="overlay"></div>
      <div className="content">
        <div className="brand">
          <div className="brand-text">
            <h2>Happy Care Clinic</h2>
            <span>TRUSTED MEDICAL CARE</span>
          </div>
          <Image src="/images/logo.png" alt="Logo" width={58} height={58} />
        </div>
        <div className="hero-text">
          {lines.map((line, i) => (
            <span key={i} className={`line ${COLORS[i % COLORS.length]}`}>
              {line}
            </span>
          ))}
          <p className="hero-sub">{sub}</p>
        </div>
      </div>
    </div>
  );
}
