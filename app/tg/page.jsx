"use client";
import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PluxeePage />
    </Suspense>
  );
}

function PluxeePage() {
  const router = useRouter();
  const params = useSearchParams();

  const [devicetoken, setDeviceToken] = useState("");
  const [translations, setTranslations] = useState({});
  const [activeUserId, setActiveUserId] = useState(null);
  const [sessionActive, setSessionActive] = useState(false);


  const lang = params?.get("lang") || Cookies.get("lang") || "en";

  function t(key) {
    return key.split(".").reduce((o, i) => (o ? o[i] : key), translations);
  }

  
  // -------------------------
  // PAGE INIT
  // -------------------------
  useEffect(() => {
    try {
      history.pushState(
        { page: "index" },
        "",
        `/tg`
      );
    } catch {}

    

    // click handler for user list
    const clickHandler = (e) => {
      const link = e.target.closest('a[href^="cht?user_id="]');
      if (!link) return;
      e.preventDefault();

      const url = link.getAttribute("href");
      const params = new URLSearchParams(url.split("?")[1]);
      const userId = params.get("user_id");

      setActiveUserId(userId);

      document.querySelector(".users")?.classList.add("hidden");
      document.querySelector(".chat-area")?.classList.remove("hidden");

      if (!document.querySelector('script[data-src="cht.js"]')) {
        const script = document.createElement("script");
        script.src = "/cht.js?v=19";
        script.setAttribute("data-src", "cht.js");
        document.body.appendChild(script);
      }

      try {
        history.pushState(
          { page: "cht", user_id: userId },
          "",
          `/tg`
        );
      } catch {}
    };

    document.addEventListener("click", clickHandler);

    // load translations
    fetch(`/tranti/${lang}.json`)
      .then((r) => r.json())
      .then(setTranslations)
      .catch(() => setTranslations({}));

    return () => document.removeEventListener("click", clickHandler);
  }, []);

  // -------------------------
  // CHECK TELEGRAM TOKEN
  // -------------------------
  useEffect(() => {
    checkSession();
    document.getElementById("backBtn")?.addEventListener("click", () => {
  document.querySelector(".chat-area")?.classList.add("hidden");
  document.querySelector(".users")?.classList.remove("hidden");
});
  }, []);
  
  
  async function checkSession() {
  try {
    const r = await fetch("/api/check_session");
    const res = await r.json();

    if (res.status === "active") {
      
      
      setSessionActive(true);
      showUsersUI();

      

    } else {
      checkTelegramToken();
    }
  } catch {
    checkTelegramToken();
  }
}

  async function checkTelegramToken() {
    try {
      console.log("Checking Telegram WebApp token...");
      
      

      if (typeof window !== "undefined") {
  //alert("Telegram Win not ready.");
}


      const tg = window.Telegram.WebApp;

      if (!tg || !tg.initDataUnsafe?.user?.id) {
        console.log("Telegram WebApp not ready.");
        //alert("Telegram WebApp not ready.");
        return;
      }

      const token = tg.initDataUnsafe.user.id;
      setDeviceToken(token);

      const r = await fetch("/api/check_pushy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tedevice_token: token }),
      });

      const response = await r.json();

      if (response.status === "new") {
        console.log("New Telegram user → registering...");
        await registerTelegramUser(token);
      } else {
        console.log("Telegram user exists.");
        showUsersUI();
      }
    } catch (err) {
      console.log("error", err);
    }
  }

  async function registerTelegramUser(token) {
    const emailVal = `telegram ${token}`;

    const res = await fetch("/api/register_user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailVal, tedevice_token: token }),
    });

    const data = await res.json();

    if (data.status === "success" || data.status === "exist") {
      showUsersUI();
    }
  }

  function showUsersUI() {
  document.getElementById("usr")?.classList.remove("hidden");

  // Wait for script to load if not already loaded
  let script = document.querySelector('script[src^="/users.js"]');

  if (!script) {
    script = document.createElement("script");
    script.src = "/users.js?v=2";
    script.onload = () => {
      if (typeof window.upusers === "function") {
        window.upusers();
      } else {
        alert("upusers() not found in users.js");
      }
    };
    document.body.appendChild(script);
  } else {
    // Script already loaded
    if (typeof window.upusers === "function") {
      window.upusers();
    } else {
      alert("upusers() not found even though script is loaded");
    }
  }
}


  return (
    <>
       <div id="usr" className="wrapper hidden">

  {/* USERS AREA */}
  <section className="users">
    <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div className="content">
        <div className="details">
          <span></span>
        </div>
      </div>

      {/* LOGOUT BUTTON */}
      <a
  href="/api/logout"
  style={{
    backgroundColor: "#ff0055",
    color: "white",
    padding: "6px 12px",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    cursor: "pointer",
    textDecoration: "none",
    display: "none",
    //display: "inline-block",
    boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
  }}
>
  Logout
</a>

    </header>

    <div className="search">
      <span className="text">Privycel</span>
      <input type="text" placeholder="" />
      <button></button>
    </div>

    <div className="users-list"></div>
  </section>


  {/* CHAT AREA */}
  <section className="chat-area hidden">
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "10px",
      }}
    >

      {/* BACK BUTTON */}
      <button
        id="backBtn"
        style={{
          backgroundColor: "#0088ff",
          color: "white",
          padding: "6px 12px",
          border: "none",
          borderRadius: "8px",
          fontSize: "14px",
          cursor: "pointer",
          boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
        }}
      >
        ←
      </button>

      <div className="details">
        <span></span>
      </div>
    </header>

    <div className="chat-box"></div>

    <form className="typing-area" encType="multipart/form-data">
      <input
        type="text"
        className="incoming_id"
        name="incoming_id"
        value={activeUserId ?? ""}
        hidden
        readOnly
      />

      <input
        type="text"
        name="message"
        style={{
          width: "60%",
          backgroundColor: "#fff",
          color: "black",
        }}
        className="input-field"
        placeholder="Type a message here..."
        autoComplete="off"
      />

      <input
        type="file"
        name="imageInput"
        id="imageInput"
        accept="image/*"
        style={{ display: "none" }}
      />

      <button
        id="sendBtn"
        style={{ backgroundColor: "gray", color: "blue" }}
        type="button"
      >
        ➤
      </button>
      <button
        id="imageBtn"
        style={{ backgroundColor: "gray", color: "green" }}
        type="button"
      >
        ☯
      </button>
    </form>
  </section>
</div>

      
    </>
  );
      }
              
