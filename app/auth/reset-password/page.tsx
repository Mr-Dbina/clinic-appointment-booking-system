import "@/styles/login.css";
import "@/styles/forgot.css";
import "@/styles/reset-password.css";
import AuthBrand from "@/components/auth-brand";
import ResetForm from "./reset-form";

export const metadata = { title: "Reset Password | Happy Care Clinic" };

export default function ResetPasswordPage() {
  return (
    <div className="page">
      <div className="card">
        <AuthBrand />
        <div className="steps">
          <div className="step-dot active"></div>
          <div className="step-dot active"></div>
          <div className="step-dot active"></div>
        </div>

        <p className="eyebrow">Step 3 of 3</p>
        <h1>Set a new password</h1>
        <p className="sub">At least 8 characters. You will log in again afterwards.</p>

        <ResetForm />

        <div className="divider"></div>

        <p className="register">
          Back to <a href="/auth/login">Log in</a>
        </p>
      </div>
    </div>
  );
}
