/* =========================================================
   Swastik-bot landing page — interactions
   ========================================================= */

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Year in footer ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Theme toggle (saved in localStorage) ---------- */
  const root = document.documentElement;
  const themeIcon = $(".theme-icon");
  const applyTheme = (t) => {
    root.dataset.theme = t;
    themeIcon.textContent = t === "dark" ? "☾" : "☀";
  };
  applyTheme(localStorage.getItem("sb-theme") || "dark");
  $("#themeToggle").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("sb-theme", next);
  });

  /* ---------- Sticky nav border + mobile menu ---------- */
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $("#burger");
  const links = $("#navLinks");
  const setMenu = (open) => {
    links.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  };
  burger.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
  $$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    }),
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    io.observe(el);
  });

  /* ---------- Pricing toggle ---------- */
  $$(".billing__opt").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$(".billing__opt").forEach((b) => b.classList.toggle("is-active", b === btn));
      const period = btn.dataset.period;
      $$(".amount").forEach((el) => {
        const v = Number(el.dataset[period]);
        el.textContent = "$" + (Number.isInteger(v) ? v : v.toFixed(2));
      });
    })
  );

  /* ---------- Chat demo (scripted, no API) ---------- */
  const body = $("#chatBody");
  const form = $("#chatForm");
  const input = $("#chatInput");

  const replies = [
    { match: /\b(hi|hello|hey|namaste)\b/i, text: "Hey there! 👋 I'm Swastik-bot. How can I help you today?" },
    { match: /what can you do|help|features?/i, text: "I can:\n• Answer questions instantly\n• Draft emails & messages\n• Plan your day\n• Brainstorm ideas\n…and remember context while we chat!" },
    { match: /joke|funny/i, text: "Why did the chatbot go to therapy? 🤖\nIt had too many unresolved issues… in its queue! 😄" },
    { match: /price|pricing|cost|plan/i, text: "There's a Free plan (50 msgs/day), Pro at $12/mo and Team at $29/user/mo. Scroll down to Pricing for details 💜" },
    { match: /name|who are you/i, text: "I'm Swastik-bot, your friendly AI assistant ✨" },
    { match: /thank/i, text: "You're welcome! Anything else I can do? 😊" },
    { match: /weather/i, text: "In the full app I can check the live weather for you. This is just a demo, so imagine sunshine ☀️" },
  ];
  const fallback = [
    "Great question! In the full version I'd give you a detailed answer. This is a demo preview 🙂",
    "Interesting! Try asking me \"What can you do?\" or \"Tell me a joke\".",
    "I'm a demo right now, but the real Swastik-bot would handle that in a second ⚡",
  ];
  let fallbackIdx = 0;

  const scrollDown = () => { body.scrollTop = body.scrollHeight; };

  const addMsg = (text, who) => {
    const el = document.createElement("div");
    el.className = `msg msg--${who}`;
    el.textContent = text;
    body.appendChild(el);
    scrollDown();
  };

  const showTyping = () => {
    const el = document.createElement("div");
    el.className = "msg msg--bot typing";
    el.innerHTML = "<span></span><span></span><span></span>";
    body.appendChild(el);
    scrollDown();
    return el;
  };

  const getReply = (text) => {
    const hit = replies.find((r) => r.match.test(text));
    if (hit) return hit.text;
    return fallback[fallbackIdx++ % fallback.length];
  };

  let busy = false;
  const botSay = (text, delay = 900) => new Promise((resolve) => {
    const t = showTyping();
    setTimeout(() => { t.remove(); addMsg(text, "bot"); resolve(); }, delay);
  });

  const send = async (text) => {
    text = text.trim();
    if (!text || busy) return;
    busy = true;
    addMsg(text, "user");
    input.value = "";
    await botSay(getReply(text), 700 + Math.min(text.length * 15, 900));
    busy = false;
    input.focus({ preventScroll: true });
  };

  form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
  $$("#chatSuggestions button").forEach((b) => b.addEventListener("click", () => send(b.textContent)));

  // Greeting on load
  botSay("Hi! I'm Swastik-bot 🤖 Ask me anything, or tap a suggestion below.", 800);

  /* ---------- Waitlist form (front-end only) ---------- */
  const ctaForm = $("#ctaForm");
  const ctaEmail = $("#ctaEmail");
  const ctaMsg = $("#ctaMsg");
  ctaForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ctaEmail.value.trim());
    ctaMsg.textContent = ok
      ? "🎉 You're on the list! We'll be in touch soon."
      : "Please enter a valid email address.";
    if (ok) ctaForm.reset();
  });
})();
