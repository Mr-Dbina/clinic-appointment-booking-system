import "@/styles/register.css";
import AuthHero from "@/components/auth-hero";
import RegisterForm from "./register-form";

export const metadata = { title: "Register | Happy Care Clinic" };

export default function RegisterPage() {
  return (
    <div className="page">
      <div className="left">
        <div className="card">
          <p className="welcome">Create Account</p>
          <h1>Patient Registration</h1>
          <p className="sub">Fill in your details to get started</p>

          <RegisterForm />

          <p className="signin">
            Already have account? <a href="/auth/login">Sign in here</a>
          </p>
        </div>
      </div>

      <AuthHero
        lines={["HEALING WITH", "PRECISION,", "CARING", "WITH HEART"]}
        sub="Your health is our highest priority. Expert care delivered with warmth, compassion, and precision."
      />
    </div>
  );
}
