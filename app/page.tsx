import { redirect } from "next/navigation";

// The original index.php sent everyone to the login page.
export default function Home() {
  redirect("/auth/login");
}
