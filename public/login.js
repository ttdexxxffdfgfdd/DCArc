(function () {
  const form = document.querySelector(".login form");
  if (!form) return;

  const continueBtn = form.querySelector(".button input");
  const errorText = form.querySelector(".error-text");

  form.onsubmit = (e) => e.preventDefault();

  continueBtn.onclick = async () => {
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        body: formData,
      });

      const data = await res.text();

      if (data === "success") {
        // Redirect to users page
        window.location.href = "/userad"; // replace with your Next.js route
      } else {
        // Show error message
        errorText.style.display = "block";
        errorText.textContent = data;
      }
    } catch (err) {
      console.error("Login failed:", err);
      errorText.style.display = "block";
      errorText.textContent = "Network error. Please try again.";
    }
  };
})();
