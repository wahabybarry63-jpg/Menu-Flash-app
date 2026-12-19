const $ = (id) => document.getElementById(id);
const sb = supabase.createClient(MF_CONFIG.SUPABASE_URL, MF_CONFIG.SUPABASE_KEY);
let signup = false;

function show(session) {
  $("auth").classList.toggle("hidden", !!session);
  $("home").classList.toggle("hidden", !session);
  if (session) $("who").textContent = session.user.email;
}

function mode(isSignup) {
  signup = isSignup;
  $("auth-title").textContent = signup ? "Créer un compte" : "Connexion";
  $("auth-btn").textContent = signup ? "Créer mon compte" : "Se connecter";
  $("switch").textContent = signup ? "J'ai déjà un compte" : "Pas de compte ? Créer un compte";
  $("pwd").autocomplete = signup ? "new-password" : "current-password";
  $("msg").textContent = "";
}

$("switch").onclick = () => mode(!signup);

$("auth-form").onsubmit = async (e) => {
  e.preventDefault();
  const email = $("email").value.trim();
  const password = $("pwd").value;
  $("auth-btn").disabled = true;
  $("msg").className = "msg";
  $("msg").textContent = "";
  const res = signup
    ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } })
    : await sb.auth.signInWithPassword({ email, password });
  $("auth-btn").disabled = false;
  if (res.error) {
    $("msg").textContent = signup ? "Création impossible : " + res.error.message : "E-mail ou mot de passe incorrect.";
    return;
  }
  if (signup && !res.data.session) {
    $("msg").className = "msg ok";
    $("msg").textContent = "Compte créé. Vérifie ta boîte mail pour confirmer, puis connecte-toi.";
  }
};

$("logout").onclick = () => sb.auth.signOut();
sb.auth.onAuthStateChange((_event, session) => show(session));
sb.auth.getSession().then(({ data }) => show(data.session));

if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
