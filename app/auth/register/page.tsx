import "@/styles/login.css";
import "@/styles/register.css";
import AuthBrand from "@/components/auth-brand";
import RegisterForm from "./register-form";

export const metadata = { title: "Register | Happy Care Clinic" };

export default function RegisterPage() {
  return (
    <div className="page">
      <div className="card wide">
        <AuthBrand />
        <h1>Patient registration</h1>
        <p className="sub">We use these details for your patient record and appointment bookings.</p>

        <RegisterForm />

        <div className="divider"></div>

        <p className="signin">
          Already registered? <a href="/auth/login">Log in</a>
        </p>
      </div>
    </div>
  );
}
