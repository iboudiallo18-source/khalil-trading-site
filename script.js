// ── COUNTDOWN (24h renouvelable) ────────────────────────────
(function(){
  const KEY = "kt_deadline";
  const consent = localStorage.getItem("kt_cookie_consent");
  let dl;
  if(consent === "accepted"){
    dl = localStorage.getItem(KEY);
    if(!dl || Date.now() > parseInt(dl)){
      dl = Date.now() + 24*60*60*1000;
      localStorage.setItem(KEY, dl);
    }
  } else {
    // No consent yet / declined: use a session-only deadline, no persistence
    dl = Date.now() + 24*60*60*1000;
  }
  function tick(){
    const diff = parseInt(dl) - Date.now();
    if(diff <= 0){ document.getElementById("countdown").textContent = "00:00:00"; return; }
    const h = String(Math.floor(diff/3600000)).padStart(2,"0");
    const m = String(Math.floor((diff%3600000)/60000)).padStart(2,"0");
    const s = String(Math.floor((diff%60000)/1000)).padStart(2,"0");
    document.getElementById("countdown").textContent = `${h}:${m}:${s}`;
  }
  tick(); setInterval(tick, 1000);
})();

// ── FAQ ─────────────────────────────────────────────────────
function toggleFaq(btn){
  const item = btn.closest(".faq-item");
  const isOpen = item.classList.contains("open");
  document.querySelectorAll(".faq-item.open").forEach(i => {
    i.classList.remove("open");
    i.querySelector(".faq-btn").setAttribute("aria-expanded","false");
  });
  if(!isOpen){
    item.classList.add("open");
    btn.setAttribute("aria-expanded","true");
  }
}
document.querySelectorAll(".faq-btn").forEach(btn => {
  btn.addEventListener("click", () => toggleFaq(btn));
});

// ── SCROLL REVEAL ────────────────────────────────────────────
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add("vis"); io.unobserve(e.target); }
  });
}, { threshold: 0.08 });
document.querySelectorAll(".rev").forEach(el => io.observe(el));

// ── SMOOTH SCROLL ────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const href = a.getAttribute("href");
    if(href.length <= 1) return; // skip bare "#" links
    const t = document.querySelector(href);
    if(t){ e.preventDefault(); t.scrollIntoView({ behavior:"smooth", block:"start" }); }
  });
});

// ── TOPBAR DUPLICATE for seamless loop ──────────────────────
// Already duplicated inline above

// ── SEARCH FORM (prevent default submit) ────────────────────
const navSearchForm = document.getElementById("nav-search-form");
if(navSearchForm){
  navSearchForm.addEventListener("submit", e => e.preventDefault());
}

// ── BUY BUTTONS (data-buy-link) ──────────────────────────────
document.querySelectorAll("[data-buy-link]").forEach(btn => {
  btn.addEventListener("click", () => {
    window.open(btn.getAttribute("data-buy-link"), "_blank", "noopener,noreferrer");
  });
});

// ── ACTIVE NAV ───────────────────────────────────────────────
const sections = document.querySelectorAll("section[id], div[id]");
const navLinks = document.querySelectorAll(".nav-links a:not(.nav-btn)");
window.addEventListener("scroll", () => {
  let cur = "";
  sections.forEach(s => {
    if(window.scrollY >= s.offsetTop - 120) cur = s.id;
  });
  navLinks.forEach(a => {
    a.style.color = a.getAttribute("href") === `#${cur}` ? "var(--navy)" : "";
  });
}, { passive: true });

// ── CONTACT FORM (Web3Forms) ──────────────────────────────────
const contactForm = document.getElementById("contact-form");
if(contactForm){
  const formLoadTime = Date.now();

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("contact-status");
    const btn = contactForm.querySelector(".contact-submit");

    // Anti-bot: reject submissions made too fast (< 3s) — typical of automated bots
    if(Date.now() - formLoadTime < 3000){
      status.className = "contact-status error";
      status.textContent = "❌ Veuillez patienter quelques secondes avant d'envoyer.";
      return;
    }

    // Anti-bot: honeypot field should remain empty
    const honeypot = contactForm.querySelector('[name="botcheck"]');
    if(honeypot && honeypot.checked){
      return; // silently drop, likely a bot
    }

    status.className = "contact-status sending";
    status.textContent = "Envoi en cours...";
    btn.disabled = true;

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(contactForm)))
      });
      const data = await res.json();
      if(data.success){
        status.className = "contact-status success";
        status.textContent = "✅ Message envoyé ! Nous vous répondrons sous 24h.";
        contactForm.reset();
      } else {
        status.className = "contact-status error";
        status.textContent = "❌ Une erreur est survenue. Réessayez ou contactez-nous sur WhatsApp.";
      }
    } catch(err){
      status.className = "contact-status error";
      status.textContent = "❌ Une erreur est survenue. Réessayez ou contactez-nous sur WhatsApp.";
    } finally {
      btn.disabled = false;
    }
  });
}

// ── COOKIE CONSENT BANNER ──────────────────────────────────────
(function(){
  const banner = document.getElementById("cookie-banner");
  const consent = localStorage.getItem("kt_cookie_consent");
  if(!consent && banner){
    setTimeout(() => banner.classList.add("show"), 600);
  }
})();

function setCookieConsent(accepted){
  localStorage.setItem("kt_cookie_consent", accepted ? "accepted" : "declined");
  if(!accepted){
    // Clean up any previously stored non-essential data
    localStorage.removeItem("kt_deadline");
  }
  document.getElementById("cookie-banner").classList.remove("show");
}
document.querySelectorAll("[data-consent]").forEach(btn => {
  btn.addEventListener("click", () => {
    setCookieConsent(btn.getAttribute("data-consent") === "true");
  });
});

// ── LEGAL MODALS ────────────────────────────────────────────────
const legalTitles = {
  privacy: "Politique de confidentialité",
  terms: "Mentions légales & CGV",
  cookies: "Gestion des cookies"
};
function openLegal(key){
  const veil = document.getElementById("legal-veil");
  const tpl = document.getElementById("legal-" + key);
  document.getElementById("legal-title").textContent = legalTitles[key] || "Informations légales";
  document.getElementById("legal-body").innerHTML = tpl ? tpl.innerHTML : "";
  veil.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeLegal(){
  document.getElementById("legal-veil").classList.remove("open");
  document.body.style.overflow = "";
}
function closeLegalBg(e){
  if(e.target === document.getElementById("legal-veil")) closeLegal();
}
document.addEventListener("keydown", e => { if(e.key === "Escape") closeLegal(); });

document.querySelectorAll("[data-legal]").forEach(el => {
  const key = el.getAttribute("data-legal");
  el.addEventListener("click", () => openLegal(key));
  el.addEventListener("keydown", e => {
    if(e.key === "Enter" || e.key === " "){ e.preventDefault(); openLegal(key); }
  });
});
const legalVeilEl = document.getElementById("legal-veil");
if(legalVeilEl) legalVeilEl.addEventListener("click", closeLegalBg);
const legalCloseBtn = document.getElementById("legal-close");
if(legalCloseBtn) legalCloseBtn.addEventListener("click", closeLegal);
