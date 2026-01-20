"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import Script from "next/script";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PluxeePage />
    </Suspense>
  );
}

function PluxeePage() {
  const params = useSearchParams();

  // --------------------
  // State
  // --------------------
  const [sessionActive, setSessionActive] = useState(false);
  const [translations, setTranslations] = useState<Record<string, any>>({});
  const [activeUserId, setActiveUserId] = useState<string>("");
  const [lang, setLang] = useState("en");

  // --------------------
  // Params / Cookies
  // --------------------
  const uidParam = params?.get("uid") || "";
  const emailParam = params?.get("m") || Cookies.get("m") || "";
  const platformParam = params?.get("pl") || Cookies.get("pl") || "";

  // --------------------
  // Translator helper
  // --------------------
  function t(key: string) {
    return key
      .split(".")
      .reduce((o: any, i) => (o ? o[i] : key), translations);
  }

  // --------------------
  // Init (language + user + session)
  // --------------------
  useEffect(() => {
    // 1️⃣ Active user ID (from URL)
    if (uidParam) {
      setActiveUserId(uidParam);
    }

    // 2️⃣ Language detection
    const urlLang = params?.get("lang");
    const cookieLang = Cookies.get("lang");

    let detectedLang = "en";

    if (urlLang) {
      detectedLang = urlLang;
    } else if (cookieLang) {
      detectedLang = cookieLang;
    } else if (typeof navigator !== "undefined") {
      detectedLang = navigator.language?.split("-")[0] || "en";
    }

    setLang(detectedLang);
    Cookies.set("lang", detectedLang, { path: "/", expires: 30 });

    fetch(`/tranti/${detectedLang}.json`)
      .then((r) => r.json())
      .then(setTranslations)
      .catch(() => setTranslations({}));

    // 3️⃣ Session check
    checkSession();
  }, []);

  // --------------------
  // Register user
  // --------------------
  async function registerUser() {
    try {
      const r = await fetch("/api/register_user");
      const res = await r.json();

      if (res.status === "success" || res.status === "exist") {
        document.getElementById("usr")?.classList.remove("hidden");
        document.getElementById("langopt")?.style.setProperty("display", "none");
        setSessionActive(true);
      }
    } catch (e) {
      console.error("Register error:", e);
    }
  }

  // --------------------
  // Session check
  // --------------------
  async function checkSession() {
    try {
      const r = await fetch("/api/check_session");
      const res = await r.json();

      if (res.status === "active") {
        document.getElementById("usr")?.classList.remove("hidden");
        document.getElementById("langopt")?.style.setProperty("display", "none");
        setSessionActive(true);
      } else {
        registerUser();
      }
    } catch (e) {
      console.error("Session error:", e);
    }
  }

  // --------------------
  // Render
  // --------------------
  return (
    <>
      <div id="usr" className="wrapper hidden">
        <section className="chat-area">
          <header>
            <div className="details">
              <span></span>
            </div>
          </header>

          <div className="chat-box">
            <div id="typingIndicator" class="chat incoming typing" style="display:none;">
  <div class="details">
    <p>typing<span class="dots">...</span></p>
  </div>
</div>

          </div>

          <form className="typing-area" encType="multipart/form-data">
            {/* REQUIRED for cht.js */}
            <input
              type="text"
              name="incoming_id"
              className="incoming_id"
              value={activeUserId}
              hidden
              readOnly
            />

            <input
              type="text"
              name="email"
              value={emailParam}
              hidden
              readOnly
            />

            <input
              type="text"
              name="plateform"
              value={platformParam}
              hidden
              readOnly
            />

            <input
              type="text"
              name="message"
              className="input-field"
              placeholder="Type a message here..."
              autoComplete="off"
              style={{
                width: "60%",
                backgroundColor: "#fff",
                color: "black",
              }}
            />

            <input type="file" id="imageInput" accept="image/*" hidden />

            <button type="button" id="sendBtn">➤</button>
            <button type="button" id="imageBtn">☯</button>
          </form>
        </section>
      </div>

      {/* Language selector */}
      <div id="langopt" style={{ position: "fixed", top: 9, right: 9 }}>
        <select
          value={lang}
          onChange={async (e) => {
            const v = e.target.value;
            setLang(v);
            Cookies.set("lang", v, { path: "/", expires: 30 });

            const res = await fetch(`/tranti/${v}.json`);
            setTranslations(await res.json());
          }}
        >
          <option value="en">EN</option>
          <option value="es">ES</option>
          <option value="fr">FR</option>
          <option value="de">DE</option>
          <option value="it">IT</option>
          <option value="pt">PT</option>
        </select>
      </div>

      {/* Load chat logic AFTER DOM is ready */}
      <Script src="/cht.js?v=19" strategy="afterInteractive" />
    </>
  );
}
