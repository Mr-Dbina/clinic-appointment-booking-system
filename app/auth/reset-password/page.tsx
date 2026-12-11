import "@/styles/login.css";
import "@/styles/forgot.css";
import "@/styles/reset-password.css";
import AuthHero from "@/components/auth-hero";
import ResetForm from "./reset-form";

export const metadata = { title: "Reset Password | Happy Care Clinic" };

export default function ResetPasswordPage() {
  return (
    <div className="page">
      <div className="left">
        <div className="card">
          <div className="steps">
            <div className="step-dot active"></div>
            <div className="step-line"></div>
            <div className="step-dot active"></div>
            <div className="step-line"></div>
            <div className="step-dot active"></div>
          </div>

          <p className="welcome">Step 3 of 3</p>
          <h1>
            Set a new
            <br />
            password
          </h1>
          <p className="sub">Choose a strong password for your account.</p>

          <ResetForm />

          <div className="divider"></div>

          <p className="register">
            Back to <a href="/auth/login">Sign in</a>
          </p>
        </div>
      </div>

      <AuthHero
        lines={["ALMOST", "THERE,", "NEW", "PASSWORD"]}
        sub="Create a strong password to keep your patient account secure."
      />
    </div>
  );
}
