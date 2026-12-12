import Image from "next/image";

// Logo and clinic name at the top of every auth card (styled by .auth-brand in login.css).
export default function AuthBrand() {
  return (
    <div className="auth-brand">
      <Image src="/images/logo.png" alt="" width={28} height={28} priority />
      <span>Happy Care Clinic</span>
    </div>
  );
}
