/* =========================================================
   SIOM AI Assistant: scripted conversational demo
   ========================================================= */
(function () {
  "use strict";

  const COMPANY = {
    name: "SIOM AI Solutions",
    fullName: "Systems Integration, Optimization & Modeling AI Solutions",
    mission: "Our mission is to guide businesses and institutions in adopting AI tools that simplify work, enhance efficiency, and unlock new opportunities.",
    vision: "To become the trusted AI partner for growth, innovation, and empowerment across industries.",
    values: ["Nurture Innovation", "Impact-Driven Solutions", "Key Partnerships", "Integrity"],
    email: "xandranicoleg@gmail.com",
    altEmail: "xheniorjruz@gmail.com",
    location: "GMA, Cavite, Philippines",
    social: "Facebook: fb.com/siomaisolutions · Instagram: @siom.aisolutions"
  };

  const SERVICES = [
    { id: "ai-consulting", name: "AI Consulting" },
    { id: "ai-readiness", name: "AI Readiness Assessment" },
    { id: "ai-adoption-strategy", name: "AI Adoption Strategy" },
    { id: "ai-integration", name: "AI Integration Services" },
    { id: "workflow-automation", name: "Workflow Automation" },
    { id: "process-optimization", name: "Process Optimization" },
    { id: "business-automation", name: "Business Automation" },
    { id: "prompt-engineering", name: "Prompt Engineering" },
    { id: "data-analytics", name: "Data Analytics" },
    { id: "ai-training", name: "AI Training Programs" },
    { id: "custom-ai-solutions", name: "Custom AI Solutions" },
    { id: "chatbot-development", name: "Chatbot Development" }
  ];

  const INDUSTRIES = ["Manufacturing", "Engineering", "Healthcare", "Education", "Retail", "Small Businesses", "Professional Services", "Government Agencies"];

  const RECOMMENDATIONS = [
    { keywords: /repetitive|manual|data entry|copy.?paste/, serviceId: "workflow-automation", note: "it directly targets repetitive, manual work." },
    { keywords: /customer service|support ticket|faq|inquir(y|ies)|scheduling|booking/, serviceId: "chatbot-development", note: "a conversational assistant can handle that volume automatically." },
    { keywords: /report|dashboard|data|analytics|insight/, serviceId: "data-analytics", note: "it turns your raw data into decision-ready insight." },
    { keywords: /new to ai|don'?t know where to start|just starting|beginner|not sure/, serviceId: "ai-readiness", note: "it's the best first step to understand where you stand before investing further." },
    { keywords: /train|teach|upskill|learn ai/, serviceId: "ai-training", note: "it builds lasting AI fluency across your team." },
    { keywords: /integrat|connect|existing system|software/, serviceId: "ai-integration", note: "it connects AI tools into the systems you already use." },
    { keywords: /process|workflow|bottleneck|slow/, serviceId: "process-optimization", note: "it's designed to remove exactly that kind of bottleneck." },
    { keywords: /custom|specific|unique|tailor/, serviceId: "custom-ai-solutions", note: "it's built around your exact use case rather than a generic tool." }
  ];

  const STORAGE_KEY = "siom_leads_v1";
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/mvkaeero";
  function loadLeads() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (e) { return []; } }
  function saveLeads(list) { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
  async function submitLeadToFormspree(lead) {
    const fd = new FormData();
    fd.append("_subject", "New consultation request - SIOM AI Assistant");
    fd.append("reference", lead.reference);
    fd.append("name", lead.name);
    fd.append("email", lead.email);
    fd.append("phone", lead.phone || "Not provided");
    fd.append("company", lead.company || "Not provided");
    fd.append("service", lead.serviceName);
    fd.append("message", lead.message || "Not provided");
    fd.append("source", "SIOM AI Assistant chat widget");
    fd.append("_gotcha", "");
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      body: fd,
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error("Formspree submission failed");
  }
  function genReference() {
    const now = new Date();
    const ymd = now.getFullYear().toString().slice(2) + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0");
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `SIOM-LEAD-${ymd}-${rand}`;
  }

  /* ---------------- UI helpers ---------------- */
  const messagesEl = document.getElementById("messages");
  const inputEl = document.getElementById("userInput");
  const sendBtn = document.getElementById("sendBtn");
  const resetBtn = document.getElementById("resetBtn");

  function scrollToBottom() { messagesEl.scrollTop = messagesEl.scrollHeight; }
  function timeNow() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }

  function addMessage(text, sender) {
    const row = document.createElement("div");
    row.className = "row " + (sender === "user" ? "user" : "bot");
    const avatar = document.createElement("div");
    avatar.className = "avatar-sm";
    avatar.innerHTML = sender === "user"
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.6 8.6 0 0 1-3.7-.8L3 21l1.9-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg>';
    const col = document.createElement("div");
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;
    const stamp = document.createElement("div");
    stamp.className = "timestamp";
    stamp.textContent = timeNow();
    col.appendChild(bubble); col.appendChild(stamp);
    row.appendChild(avatar); row.appendChild(col);
    messagesEl.appendChild(row);
    scrollToBottom();
  }

  function addQuickReplies(options) {
    const wrap = document.createElement("div");
    wrap.className = "quick-replies";
    options.forEach((opt) => {
      const chip = document.createElement("button");
      chip.className = "chip";
      chip.textContent = opt;
      chip.onclick = () => { wrap.remove(); handleUserSubmit(opt); };
      wrap.appendChild(chip);
    });
    messagesEl.appendChild(wrap);
    scrollToBottom();
  }

  let typingRow = null;
  function showTyping() {
    typingRow = document.createElement("div");
    typingRow.className = "typing-row";
    typingRow.innerHTML = '<div class="avatar-sm"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.6 8.6 0 0 1-3.7-.8L3 21l1.9-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg></div><div class="typing-bubble"><span></span><span></span><span></span></div>';
    messagesEl.appendChild(typingRow);
    scrollToBottom();
  }
  function hideTyping() { if (typingRow) { typingRow.remove(); typingRow = null; } }
  function botSay(text, delay) {
    return new Promise((resolve) => {
      showTyping();
      setTimeout(() => { hideTyping(); addMessage(text, "bot"); resolve(); }, delay || 500 + Math.random() * 400);
    });
  }

  /* ---------------- Validation ---------------- */
  function isValidName(s) { return /^[a-zA-Z.\-' ]{2,60}$/.test(s.trim()); }
  function isValidEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim()); }
  function isValidPhone(s) { return /^[+]?[\d\s\-().]{7,18}$/.test(s.trim()); }
  function isSkip(s) { return /^(skip|n\/?a|none|no)$/i.test(s.trim()); }

  function serviceList() { return SERVICES.map((s, i) => `${i + 1}. ${s.name}`).join("\n"); }
  function findService(input) {
    const q = input.trim().toLowerCase();
    if (/not sure|don'?t know|unsure/.test(q)) return { id: "", name: "Not sure yet" };
    return SERVICES.find((s, i) => q.includes(s.name.toLowerCase()) || q === String(i + 1));
  }

  /* ---------------- State machine ---------------- */
  const STATE = {
    IDLE: "IDLE",
    REC_CHALLENGE: "REC_CHALLENGE",
    LEAD_NAME: "LEAD_NAME", LEAD_EMAIL: "LEAD_EMAIL", LEAD_PHONE: "LEAD_PHONE",
    LEAD_COMPANY: "LEAD_COMPANY", LEAD_SERVICE: "LEAD_SERVICE", LEAD_MESSAGE: "LEAD_MESSAGE", LEAD_CONFIRM: "LEAD_CONFIRM"
  };
  let session = { state: STATE.IDLE, draft: {} };
  let profile = { name: null };
  function resetSession() { session = { state: STATE.IDLE, draft: {} }; }
  function firstName() { return profile.name ? profile.name.split(" ")[0] : null; }
  function greetSuffix() { const n = firstName(); return n ? `, ${n}` : ""; }

  function detectIntent(text) {
    const q = text.toLowerCase();
    if (/\b(hi|hello|hey|good (morning|afternoon|evening))\b/.test(q)) return "greet";
    if (/(book|consult|schedule|talk to (someone|a human|sales|sales rep))/.test(q)) return "book";
    if (/(what services|list.*services|services do you offer|service menu)/.test(q)) return "services";
    if (/(industr(y|ies)|sector)/.test(q)) return "industries";
    if (/(ai solutions|conversational ai|generative ai|document intelligence|knowledge management|decision support)/.test(q)) return "ai_solutions";
    if (/(mission|vision|core values|about siom|who are you|what is siom|what does siom)/.test(q)) return "company";
    if (/(recommend|which service|what should i (use|start)|suggest|best (service|fit))/.test(q)) return "recommend";
    if (/(price|cost|how much|rate|pricing)/.test(q)) return "pricing";
    if (/(remote|on.?site|international|where.*based|location|address)/.test(q)) return "location";
    if (/(how long|timeline|duration)/.test(q)) return "timeline";
    if (/(confidential|nda|privacy)/.test(q)) return "confidentiality";
    if (/(contact|email|phone number|social|facebook|instagram)/.test(q)) return "contact";
    if (/(thank)/.test(q)) return "thanks";
    if (/(bye|goodbye|see you)/.test(q)) return "bye";
    return "unknown";
  }

  async function handleUserSubmit(rawText) {
    const text = rawText.trim();
    if (!text) return;
    addMessage(text, "user");
    setComposerEnabled(false);
    try { await routeMessage(text); } finally { setComposerEnabled(true); inputEl.focus(); }
  }
  function setComposerEnabled(enabled) { inputEl.disabled = !enabled; sendBtn.disabled = !enabled; }

  async function routeMessage(text) {
    switch (session.state) {
      case STATE.IDLE: return handleIdle(text);
      case STATE.REC_CHALLENGE: return handleRecChallenge(text);
      case STATE.LEAD_NAME: return handleLeadName(text);
      case STATE.LEAD_EMAIL: return handleLeadEmail(text);
      case STATE.LEAD_PHONE: return handleLeadPhone(text);
      case STATE.LEAD_COMPANY: return handleLeadCompany(text);
      case STATE.LEAD_SERVICE: return handleLeadService(text);
      case STATE.LEAD_MESSAGE: return handleLeadMessage(text);
      case STATE.LEAD_CONFIRM: return handleLeadConfirm(text);
      default: resetSession(); return handleIdle(text);
    }
  }

  async function handleIdle(text) {
    const intent = detectIntent(text);
    switch (intent) {
      case "greet":
        await botSay(`Hello${greetSuffix()}! I'm the SIOM AI Assistant. I can explain our services, recommend a starting point, or help you book a consultation. What would you like to do?`);
        addQuickReplies(["What services do you offer?", "Get a recommendation", "Book a Consultation", "About SIOM AI"]);
        return;
      case "book":
        session.state = STATE.LEAD_NAME; session.draft = {};
        await botSay("I'd be happy to help you book a consultation. May I have your name, please?");
        return;
      case "services":
        await botSay(`Here's what we offer:\n${serviceList()}\n\nWant a recommendation based on your specific challenge?`);
        addQuickReplies(["Get a recommendation", "Book a Consultation"]);
        return;
      case "industries":
        await botSay(`We work across these industries:\n• ${INDUSTRIES.join("\n• ")}\n\nDon't see yours? We tailor our approach to fit any sector.`);
        return;
      case "ai_solutions":
        await botSay("Our AI solution categories include Conversational AI, Intelligent Assistants, Knowledge Management, Document Intelligence, Workflow Automation, Decision Support Systems, AI-Powered Reporting, and Generative AI Applications. You can see details on our AI Solutions page.");
        return;
      case "company":
        await botSay(`${COMPANY.fullName}\n\nMission: ${COMPANY.mission}\nVision: ${COMPANY.vision}\nCore Values: ${COMPANY.values.join(", ")}`);
        return;
      case "recommend":
        session.state = STATE.REC_CHALLENGE;
        await botSay("Happy to help! In a sentence or two, what's the biggest challenge you're trying to solve right now?");
        return;
      case "pricing":
        await botSay("Pricing depends on the scope of the engagement. We tailor proposals after an initial consultation, so you only pay for what you actually need. Want to book a free consultation to get specifics?");
        addQuickReplies(["Book a Consultation"]);
        return;
      case "location":
        await botSay(`We're based in ${COMPANY.location}, but most of our engagements happen remotely, so we work with organizations anywhere.`);
        return;
      case "timeline":
        await botSay("It depends on scope: an AI Readiness Assessment usually takes 1–2 weeks, while a full adoption roadmap or integration project can span several weeks to a few months.");
        return;
      case "confidentiality":
        await botSay("We take confidentiality seriously and can sign an NDA before any detailed discovery work begins.");
        return;
      case "contact":
        await botSay(`You can reach us at ${COMPANY.email} or ${COMPANY.altEmail}.\n${COMPANY.social}`);
        return;
      case "thanks":
        await botSay("You're very welcome! Anything else I can help with?");
        return;
      case "bye":
        await botSay("Thanks for chatting with SIOM AI. Have a great day!");
        return;
      default:
        await botSay("I'm not sure I caught that. Here's what I can help with:");
        addQuickReplies(["What services do you offer?", "Get a recommendation", "Book a Consultation", "About SIOM AI"]);
        return;
    }
  }

  async function handleRecChallenge(text) {
    const q = text.toLowerCase();
    const match = RECOMMENDATIONS.find((r) => r.keywords.test(q));
    resetSession();
    if (!match) {
      await botSay("Thanks for sharing that. Based on what you've described, I'd suggest starting with an AI Consulting session. It's the best way to pinpoint the right next step for your specific situation.");
      addQuickReplies(["Book a Consultation", "What services do you offer?"]);
      return;
    }
    const service = SERVICES.find((s) => s.id === match.serviceId);
    await botSay(`Based on that, I'd recommend our ${service.name} service. ${match.note} Want to book a consultation for it?`);
    addQuickReplies(["Book a Consultation", "What services do you offer?"]);
  }

  /* ---------------- Lead capture (book a consultation) ---------------- */
  async function handleLeadName(text) {
    if (!isValidName(text)) { await botSay("Could you type your full name using letters only (e.g. Nikki Garcia)?"); return; }
    session.draft.name = text.trim();
    profile.name = session.draft.name;
    session.state = STATE.LEAD_EMAIL;
    await botSay(`Thanks${greetSuffix()}! What's the best email to reach you at?`);
  }
  async function handleLeadEmail(text) {
    if (!isValidEmail(text)) { await botSay("That doesn't look like a valid email. Could you re-enter it (e.g. name@example.com)?"); return; }
    session.draft.email = text.trim();
    session.state = STATE.LEAD_PHONE;
    await botSay("Great. What's a good contact number? (You can type \"skip\" if you'd rather not share one.)");
  }
  async function handleLeadPhone(text) {
    if (!isSkip(text) && !isValidPhone(text)) { await botSay('Please enter a valid phone number, or type "skip".'); return; }
    session.draft.phone = isSkip(text) ? "" : text.trim();
    session.state = STATE.LEAD_COMPANY;
    await botSay('What company or organization are you with? (Type "skip" if not applicable.)');
  }
  async function handleLeadCompany(text) {
    session.draft.company = isSkip(text) ? "" : text.trim();
    session.state = STATE.LEAD_SERVICE;
    await botSay(`Which service are you most interested in?\n${serviceList()}\n\n(Or just say "not sure yet".)`);
  }
  async function handleLeadService(text) {
    const svc = findService(text);
    if (!svc) { await botSay("I couldn't match that to a service. Please type a name, number, or \"not sure yet\":\n" + serviceList()); return; }
    session.draft.service = svc;
    session.state = STATE.LEAD_MESSAGE;
    await botSay('Lastly, anything specific you\'d like us to know? (Type "skip" if not.)');
  }
  async function handleLeadMessage(text) {
    session.draft.message = isSkip(text) ? "" : text.trim();
    session.state = STATE.LEAD_CONFIRM;
    const d = session.draft;
    await botSay(
      `Please confirm your consultation request:\n\n` +
      `• Name: ${d.name}\n` +
      `• Email: ${d.email}\n` +
      `• Phone: ${d.phone || "Not provided"}\n` +
      `• Company: ${d.company || "Not provided"}\n` +
      `• Service: ${d.service.name}\n` +
      `• Message: ${d.message || "Not provided"}\n\n` +
      `Shall I submit this request?`
    );
    addQuickReplies(["Yes, submit", "No, start over"]);
  }
  async function handleLeadConfirm(text) {
    const yes = /^(y|yes|confirm|submit|yep|sure|ok(ay)?)/i.test(text.trim());
    const no = /^(n|no|cancel|start over)/i.test(text.trim());
    if (!yes && !no) { await botSay('Please reply "Yes" to submit or "No" to start over.'); return; }
    if (no) { resetSession(); await botSay("No problem, I've discarded that request. Anything else I can help with?"); addQuickReplies(["What services do you offer?", "Get a recommendation"]); return; }
    const d = session.draft;
    const reference = genReference();
    const lead = {
      reference, name: d.name, email: d.email, phone: d.phone, company: d.company,
      serviceId: d.service.id, serviceName: d.service.name, message: d.message,
      createdAt: new Date().toISOString()
    };
    const all = loadLeads(); all.push(lead); saveLeads(all);
    resetSession();
    showTyping();
    try {
      await submitLeadToFormspree(lead);
      hideTyping();
      addMessage(
        `Thank you${greetSuffix()}. Your consultation request has been submitted.\n\n` +
        `Reference: ${reference}\n\n` +
        `Our team will reach out within 1–2 business days at ${lead.email}. You can also email us directly at ${COMPANY.email}.`,
        "bot"
      );
    } catch (err) {
      hideTyping();
      addMessage(
        `I saved your request (reference: ${reference}), but couldn't send it through just now.\n\n` +
        `To make sure we see it, please email us directly at ${COMPANY.email} with the reference above.`,
        "bot"
      );
    }
    addQuickReplies(["Ask another question", "Anything else"]);
  }

  /* ---------------- Wiring ---------------- */
  sendBtn.addEventListener("click", () => { const t = inputEl.value; inputEl.value = ""; handleUserSubmit(t); });
  inputEl.addEventListener("keydown", (e) => { if (e.key === "Enter" && !inputEl.disabled) { const t = inputEl.value; inputEl.value = ""; handleUserSubmit(t); } });
  if (resetBtn) resetBtn.addEventListener("click", () => { resetSession(); messagesEl.innerHTML = ""; boot(); });

  async function boot() {
    await botSay("Welcome to SIOM AI Solutions.\n\nI'm the SIOM AI Assistant. I can answer questions about our company and services, recommend a solution for your challenge, or help you book a consultation.");
    addQuickReplies(["What services do you offer?", "Get a recommendation", "Book a Consultation", "About SIOM AI"]);
    inputEl.focus();
  }

  boot();
})();
