"use client";

import { createClient } from "@/lib/supabase/client";

// Full page load, not router.push: each page's CSS is global and would leak into the login page.
export default function LogoutButton({ className, children }: { className: string; children: React.ReactNode }) {
  async function logout() {
    await createClient().auth.signOut();
    window.location.replace("/auth/login");
  }

  return (
    <button type="button" className={className} onClick={logout}>
      {children}
    </button>
  );
}
