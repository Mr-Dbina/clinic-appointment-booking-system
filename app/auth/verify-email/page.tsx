import "@/styles/login.css";
import "@/styles/forgot.css";
import "@/styles/verify-email.css";
import AuthHero from "@/components/auth-hero";
import VerifyForm from "./verify-form";

export const metadata = { title: "Verify Email | Happy Care Clinic" };

// Reached two ways: from /auth/register with ?email=, or from the confirmation link in the email (with ?code=).
export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ email?: string | string[] }> }) {
  const { email } = await searchParams;

  return (
    <div className="page">
      <div className="left">
        <div className="card">
          <a href="/auth/register" className="back-link">
            <i className="fa-solid fa-arrow-left"></i> Back
          </a>

          <p className="welcome">Verify Email</p>
          <h1>
            Confirm your
            <br />
            email address
          </h1>

          <VerifyForm email={typeof email === "string" ? email : ""} />

          <div className="divider"></div>

          <p className="register">
            Already confirmed? <a href="/auth/login">Sign in</a>
          </p>
        </div>
      </div>

      <AuthHero
        lines={["CHECK", "YOUR", "EMAIL", "INBOX"]}
        sub="Open the confirmation link we sent you, or enter the 6-digit code from the same email."
      />
    </div>
  );
}
