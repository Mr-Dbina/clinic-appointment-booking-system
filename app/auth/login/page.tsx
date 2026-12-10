import Image from "next/image";
import "@/styles/login.css";
import LoginForm from "./login-form";

export const metadata = { title: "Log in | Happy Care Clinic" };

export default function LoginPage() {
  return (
    <div className="page">
      <div className="left">
        <div className="card">
          <p className="welcome">Welcome Back</p>
          <h1>
            Sign in to your
            <br />
            patient portal
          </h1>
          <p className="sub">Access records, appointment &amp; more</p>

          <LoginForm />

          <div className="divider"></div>

          <p className="register">
            Not Registered Yet? <a href="/auth/register">Create an account</a>
          </p>
        </div>
      </div>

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
            <span className="line line-pink">HEALING WITH</span>
            <span className="line line-cyan">PRECISION,</span>
            <span className="line line-pink">CARING</span>
            <span className="line line-white">WITH HEART</span>
            <p className="hero-sub">
              Your health is our highest priority. Expert care delivered with warmth, compassion, and precision.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
