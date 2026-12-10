<?php
require_once __DIR__ . '/../config.php';
$projectRef = "alvgmydqyffyegcbtsyg";


$cookieName = "sb-{$projectRef}-auth-token";
setcookie($cookieName, "", [
    "expires"  => time() - 3600,
    "path"     => "/",
    "httponly" => true,
    "samesite" => "Lax",
]);


setcookie("sb-{$projectRef}-auth-token-code-verifier", "", [
    "expires"  => time() - 3600,
    "path"     => "/",
    "httponly" => true,
    "samesite" => "Lax",
]);
?>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
  const { createClient } = supabase;
  const db = createClient(
    "https://alvgmydqyffyegcbtsyg.supabase.co",
    "REPLACE_WITH_SUPABASE_KEY"
  );

  db.auth.signOut().finally(() => {
    window.location.replace("<?= BASE_URL ?>/auth/login.php");
  });
</script>