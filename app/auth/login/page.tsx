import "@/styles/login.css";
import AuthBrand from "@/components/auth-brand";
import LoginForm from "./login-form";

export const metadata = { title: "Log in | Happy Care Clinic" };

export default function LoginPage() {
  return (
    <div className="page">
      <div className="card">
        <AuthBrand />
        <h1>Welcome back to Happy Care Clinic</h1>
        <p className="sub">Log in with the email and password you registered with to book and manage your visits.</p>

        <LoginForm />

        <div className="divider"></div>

        <p className="register">
          No account yet? <a href="/auth/register">Register as a patient</a>
        </p>
      </div>
    </div>
  );
}
