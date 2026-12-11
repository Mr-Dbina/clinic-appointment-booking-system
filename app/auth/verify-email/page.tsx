import "@/styles/login.css";
import "@/styles/forgot.css";
import "@/styles/verify-email.css";
import AuthBrand from "@/components/auth-brand";
import VerifyForm from "./verify-form";

export const metadata = { title: "Verify Email | Happy Care Clinic" };

// Reached two ways: from /auth/register with ?email=, or from the confirmation link in the email (with ?code=).
export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ email?: string | string[] }> }) {
  const { email } = await searchParams;

  return (
    <div className="page">
      <div className="card">
        <AuthBrand />
        <a href="/auth/register" className="back-link">
          <i className="fa-solid fa-arrow-left"></i> Back to registration
        </a>

        <h1>Confirm your email address</h1>

        <VerifyForm email={typeof email === "string" ? email : ""} />

        <div className="divider"></div>

        <p className="register">
          Already confirmed? <a href="/auth/login">Log in</a>
        </p>
      </div>
    </div>
  );
}
