import "@/styles/login.css";
import "@/styles/forgot.css";
import AuthBrand from "@/components/auth-brand";
import ForgotForm from "./forgot-form";

export const metadata = { title: "Forgot Password | Happy Care Clinic" };

export default function ForgotPasswordPage() {
  return (
    <div className="page">
      <div className="card">
        <AuthBrand />
        <a href="/auth/login" className="back-link">
          <i className="fa-solid fa-arrow-left"></i> Back to log in
        </a>

        <ForgotForm />

        <div className="divider"></div>

        <p className="register">
          Remembered it? <a href="/auth/login">Log in</a>
        </p>
      </div>
    </div>
  );
}
