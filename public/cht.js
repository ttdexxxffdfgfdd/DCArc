(function () {
  const form = document.querySelector(".typing-area");
  if (!form) return;

  const incoming_id = form.querySelector(".incoming_id").value;
  const inputField = form.querySelector(".input-field");
  const sendBtn = form.querySelector("#sendBtn");
  const imageBtn = form.querySelector("#imageBtn");
  const agentBtn = document.querySelector("#agentBtn") || null;
  const chatBox = document.querySelector(".chat-box");

  imageBtn?.classList.add("active");
  agentBtn?.classList.add("active");

  form.onsubmit = (e) => e.preventDefault();

  inputField.focus();
  inputField.onkeyup = () => {
    if (inputField.value !== "") {
      sendBtn.classList.add("active");
    } else {
      sendBtn.classList.remove("active");
    }
  };

  sendBtn.onclick = async () => {
    const formData = new FormData(form);
const typing = document.getElementById("typingIndicator");
typing.style.display = "block";
    try {
      await fetch("/api/insertcht", {
        method: "POST",
        body: formData,
      });

      inputField.value = "";
      document.getElementById("imageInput").value = "";
      scrollToBottom();
      
    } catch (err) {
      console.error("Send message failed:", err);
    }
  };
  
  

  
 

  if (agentBtn) {
    agentBtn.onclick = async () => {
      const formData = new FormData(form);

      try {
        await fetch("/api/agentcht", {
          method: "POST",
          body: formData,
          //body: JSON.stringify({ formData }),

        });
        
        scrollToBottom();
      } catch (err) {
        console.error("Agent message failed:", err);
      }
    };
  }

  // Agent forms
  document.addEventListener("click", async function (e) {
    if (e.target.classList.contains("msgformBtn")) {
      const form = e.target.closest("form");
      const formData = new FormData(form);

      try {
        const res = await fetch("/api/agentform", {
          method: "POST",
          body: formData,
        });

        const text = await res.text();
        console.log("Form submitted:", text);

        // Hide form
        form.style.display = "none";

        // Show confirmation
        const msg = document.createElement("div");
        msg.textContent = "✅";
        msg.style.color = "green";
        form.parentNode.insertBefore(msg, form);

        scrollToBottom();
      } catch (err) {
        console.error("Agent form submit failed:", err);
      }
    }
  });

  chatBox.onmouseenter = () => chatBox.classList.add("active");
  chatBox.onmouseleave = () => chatBox.classList.remove("active");

  let last_id = 0;

  async function fetchMessages() {
  try {
    const res = await fetch("/api/getcht", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `incoming_id=${incoming_id}&last_id=${last_id}`,
    });

    const data = await res.json();
    if (data.html) {
      chatBox.innerHTML += data.html;
      
      if (data.html.includes('class="chat incoming"')) {
  const typing = document.getElementById("typingIndicator");
  if (typing) typing.style.display = "none";
}
      if (!chatBox.classList.contains("active")) scrollToBottom();
    }
    last_id = data.last_id;

    // wait 100ms then poll again
    setTimeout(fetchMessages, 100);
  } catch (err) {
    console.error("Polling error:", err);
    // small delay before retry
    setTimeout(fetchMessages, 1000);
  }
}

  fetchMessages();

  function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  // Image upload
  imageBtn.addEventListener("click", () => document.getElementById("imageInput").click());
  document.getElementById("imageInput").addEventListener("change", function () {
    if (this.files[0]) sendBtn.click();
  });
})();
