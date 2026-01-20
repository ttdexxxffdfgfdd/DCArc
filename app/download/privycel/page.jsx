"use client";

import { useEffect, useState } from "react";
import en from "../../tranti/en.json";
import es from "../../tranti/es.json";
import fr from "../../tranti/fr.json";
import de from "../../tranti/de.json";
import it from "../../tranti/it.json";
import pt from "../../tranti/pt.json";

const translations = { en, es, fr, de, it, pt };

export default function DownloadPage() {
  const [lang, setLang] = useState("en");
  const [chromeIntent, setChromeIntent] = useState("");

  const [t, setT] = useState(en.download);
  const [modal, setModal] = useState(null);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  // Detect user/browser language initially
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get("lang");
    const supported = Object.keys(translations);
    const userLang =
      supported.includes(qLang)
        ? qLang
        : supported.find((l) => navigator.language.startsWith(l)) || "en";
    setLang(userLang);
    setT(translations[userLang].download);
    document.cookie = `lang=${userLang}; path=/; max-age=${60 * 60 * 24 * 365}`;


    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: `/${process.env.NEXT_PUBLIC_APPNAME}` })
        .then(() => console.log("✅ Download SW registered"))
        .catch((err) => console.error("❌ SW registration failed:", err));
    }
    
    const url = `intent://${window.location.host}${window.location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
    setChromeIntent(url);
  }, []);

  // Instant switch when user selects new language
  const handleLangChange = (newLang) => {
    setLang(newLang);
    setT(translations[newLang].download);
    document.cookie = `lang=${newLang}; path=/; max-age=${60 * 60 * 24 * 365}`;
  };

  const isiOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isAndroid = () => /android/i.test(navigator.userAgent);

  // Capture native PWA install event
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(outcome === "accepted" ? "✅ User installed app" : "❌ Dismissed");
    setDeferredPrompt(null);
  };

  // Detect platform for modal
  useEffect(() => {
    if (isiOS()) setModal("ios");
    else if (isAndroid()) setModal("android");
  }, []);

  return (
    <div className="page">
      {/* Language Switcher */}
      <div
        style={{
          position: "fixed",
          top: 10,
          right: 10,
          zIndex: 100,
          background: "rgba(0,0,0,0.6)",
          padding: "4px 6px",
          borderRadius: "4px",
          border: "1px solid #ff007a",
          boxShadow: "0 0 2px rgba(255,0,122,0.4)",
          backdropFilter: "blur(2px)",
        }}
      >
        <select
          value={lang}
          onChange={(e) => handleLangChange(e.target.value)}
          style={{
            backgroundColor: "rgba(20,20,20,0.9)",
            color: "#fff",
            border: "1px solid #ff007a",
            borderRadius: "3px",
            padding: "2px 4px",
            fontSize: "10px",
            cursor: "pointer",
          }}
        >
          {Object.keys(translations).map((key) => (
            <option key={key} value={key}>
              {key.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* iOS Modal */}
      {modal === "ios" && (
        <div className="modal">
          <div className="modal-content">
            <h2>{t.install_ios}</h2>
            <p>{t.ensure_safari}</p>
            <p>1. {t.tap_share}</p>
            <img src="/saf.png" alt="Safari share" />
            <p>2. {t.add_to_home}</p>
            <img src="/home.png" alt="Add to home" />
            <p>3. {t.tap_add}</p>
            <img src="/add.png" alt="Add confirm" />
            <button onClick={() => setModal(null)}>{t.got_it}</button>
            <p>{t.report_text}</p>
            <a
              href="mailto:contactregteam@gmail.com?subject=App%20issue"
              style={{ color: "blue" }}
            >
              {t.report_issue}
            </a>
          </div>
        </div>
      )}

      {/* Android Modal */}
      {modal === "android" && (
        <div className="modal">
          <div className="modal-content">
            <h2>{t.install_android}</h2>
            <p>{t.ensure_chrome}</p>
            <img src="/chrm.png" alt="Chrome" />
            
        {deferredPrompt ? (
            <button
              onClick={handleInstallClick}
              disabled={!deferredPrompt}
              style={{
                opacity: deferredPrompt ? 1 : 0.5,
                cursor: deferredPrompt ? "pointer" : "not-allowed",
              }}
            >
              {t.install_btn}


            </button>
          ) : (
          <a
          href={chromeIntent}
            style={{ color: "blue" }}
          className="text-blue-500 underline block mt-3"
        >
          {t.open_in_chrome}
        </a>
          )}
            
        

            
            <p>{t.report_text}</p>
            <a
              href="mailto:contactregteam@gmail.com?subject=App%20issue"
              style={{ color: "blue" }}
            >
              {t.report_issue}
            </a>
          </div>
        </div>
      )}

      <style jsx>{`
        .page {
          font-family: "Roboto", sans-serif;
          background-color: black;
          color: white;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
        }
        .modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 99;
          padding: 1rem;
          overflow-y: auto;
        }
        .modal-content {
          background: white;
          color: black;
          padding: 1.5rem;
          border-radius: 1rem;
          width: 100%;
          max-width: 400px;
          text-align: center;
        }
        .modal-content img {
          max-width: 100%;
          border-radius: 16px;
          margin-bottom: 1rem;
        }
      `}</style>
    </div>
  );
    }
