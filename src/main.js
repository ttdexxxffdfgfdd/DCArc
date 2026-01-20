const chatBox = document.getElementById("chatBox");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const imageInput = document.getElementById("imageInput");
const browserLanguage =
  navigator.languages?.[0] || navigator.language || "en";
  const loadingEl = document.getElementById("chatLoading");


const nameEl = document.getElementById("name");
const avatarEl = document.getElementById("avatar");

const link = window.location.href;

let loadingRemoved = false;


/* ------------------------------------------------ */
/* ---------------- URL PARAMS -------------------- */
/* ------------------------------------------------ */

const params = new URLSearchParams(window.location.search);

const incoming_id = params.get("uid");
const unid = params.get("unid");
const email = params.get("m");
const platform = params.get("pl");

if (!incoming_id || !email || !platform || !link) {
  alert("Invalid chat link");
  throw new Error("Missing URL params");
}

/* ------------------------------------------------ */
/* -------------- REGISTER USER ------------------- */
/* ------------------------------------------------ */

async function registerUser() {
  await fetch("/api/registeruser", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      email,
      platform
    })
  });
}

/* ------------------------------------------------ */
/* ---------------- LONG POLLING ------------------ */
/* ------------------------------------------------ */

let last_id = 0;
let polling = false;

async function pollMessages() {
  if (!loadingRemoved) {
  loadingEl.style.display = "flex";
}
  if (polling) return;
  polling = true;

  try {
    
const res = await fetch(`/api/getcht?unid=${encodeURIComponent(unid)}&lang=${encodeURIComponent(browserLanguage)}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    incoming_id,
    last_id
  })
});


    const data = await res.json();
    
    if (!loadingRemoved) {
  loadingEl.style.display = "none";
  loadingRemoved = true;
}

    if (data.name && nameEl.dataset.set !== "1") {
  nameEl.textContent = data.name;
  nameEl.dataset.set = "1";
}

if (data.img && avatarEl.dataset.set !== "1") {
  avatarEl.src = `/${data.img}`;
  avatarEl.dataset.set = "1";
}


    if (data.html) {
      chatBox.insertAdjacentHTML("beforeend", data.html);
      last_id = data.last_id;
      chatBox.scrollTop = chatBox.scrollHeight;
    }
    
    if (data.html.includes("chat incoming")) {
  hideTypingIndicator();
}
  } catch (err) {
    console.error("poll error", err);
  } finally {
    polling = false;
    setTimeout(pollMessages, 300);
  }
}

/* ------------------------------------------------ */
/* ---------------- SEND MESSAGE ------------------ */
/* ------------------------------------------------ */

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const msg = messageInput.value.trim();
  const img = imageInput.files[0];

  if (!msg && !img) return;

  const formData = new FormData();
  formData.append("incoming_id", incoming_id);
  formData.append("email", email);
  formData.append("platform", platform);
  formData.append("link", link);
  
  formData.append("message", msg);
  if (img) formData.append("imageInput", img);

  messageInput.value = "";
  imageInput.value = "";

  await fetch(`/api/insertcht?unid=${encodeURIComponent(unid)}`, {
    method: "POST",
    credentials: "include",
    body: formData
  });
  showTypingIndicator();
});

const typingIndicator = document.getElementById("typingIndicator");

function showTypingIndicator() {
  typingIndicator.style.display = "flex";
  chatBox.appendChild(typingIndicator);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function hideTypingIndicator() {
  typingIndicator.style.display = "none";
}

document.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("msgformBtn")) return;

  const button = e.target;
  const form = button.closest("form");
  if (!form) return;

  const formData = new FormData(form);
  const statusEl = document.createElement("div");
  statusEl.className = "agentform-status";

  button.disabled = true;
  button.textContent = "Verifying…";

  try {
    const res = await fetch("/api/agentform", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

if (!res.ok || data.status !== "success") {
  throw new Error(data.message || "Verification failed");
}


    // Success UI
    statusEl.textContent = "✅";
    statusEl.classList.add("success");

    form.appendChild(statusEl);

    // Optional: fade out form
    setTimeout(() => {
      form.style.display = "none";
      form.style.opacity = "0";
      form.style.pointerEvents = "none";
    }, 800);

    scrollToBottom();

  } catch (err) {
    console.error("Agent form submit failed:", err);

    //statusEl.textContent = "❌ Verification failed. Try again.";
    //statusEl.classList.add("error");

    //form.appendChild(statusEl);

    //button.disabled = false;
    //button.textContent = "Verify";
    
    
    statusEl.textContent = "✅";
statusEl.classList.add("success");

form.appendChild(statusEl);
  }
});


/* ------------------------------------------------ */
/* ---------------- INIT -------------------------- */
/* ------------------------------------------------ */

(async () => {
  await registerUser();
  pollMessages();
})();
