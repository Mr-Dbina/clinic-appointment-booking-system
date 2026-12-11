import "@/styles/login.css";
import "@/styles/forgot.css";
import AuthHero from "@/components/auth-hero";
import ForgotForm from "./forgot-form";

export const metadata = { title: "Forgot Password | Happy Care Clinic" };

export default function ForgotPasswordPage() {
  return (
    <div className="page">
      <div className="left">
        <div className="card">
          <a href="/auth/login" className="back-link">
            <i className="fa-solid fa-arrow-left"></i> Back to Login
          </a>

          <ForgotForm />

          <div className="divider"></div>

          <p className="register">
            Remembered it? <a href="/auth/login">Sign in</a>
          </p>
        </div>
      </div>

      <AuthHero
        lines={["SECURE", "ACCOUNT", "RECOVERY", "MADE EASY"]}
        sub="We'll send a secure reset link to your registered email so you can regain access safely."
      />
    </div>
  );
}
