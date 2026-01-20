"use client";

import { useEffect, useState } from "react";
import en from "./tranti/en.json";
import es from "./tranti/es.json";
import fr from "./tranti/fr.json";
import de from "./tranti/de.json";
import it from "./tranti/it.json";
import pt from "./tranti/pt.json";

const translations = { en, es, fr, de, it, pt };

export default function DownloadPage() {
  const [lang, setLang] = useState("en");
  const [t, setT] = useState(en["404"]);

  // Detect user/browser language
  useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const qLang = params.get("lang") || "";
  const supported = Object.keys(translations) as Array<keyof typeof translations>;

  const userLang =
    supported.includes(qLang as keyof typeof translations)
      ? (qLang as keyof typeof translations)
      : (supported.find((l) => navigator.language.startsWith(l)) ||
         "en");

  setLang(userLang);
    setT(translations[userLang]["404"]);
    
  //setT(translations[userLang].download);
  document.cookie = `lang=${userLang}; path=/; max-age=${60 * 60 * 24 * 365}`;
}, []);


  return (
    <main
      style={{
        display: "grid",
        placeItems: "center",
        height: "100vh",
        padding: "28px",
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial',
        background:
          "radial-gradient(1200px 600px at 10% -10%, rgba(122,162,255,.25), transparent 60%), radial-gradient(1000px 500px at 110% 10%, rgba(110,243,214,.2), transparent 65%), linear-gradient(180deg, #0f1226, #0f1226)",
        color: "#e9ecf1",
      }}
    >
      <div
        style={{
          width: "min(880px, 100%)",
          background: "rgba(255,255,255,0.08)",
          borderRadius: "22px",
          boxShadow: "0 10px 30px rgba(0,0,0,.35)",
          padding: "36px 40px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "8px 12px",
            borderRadius: "999px",
            background:
              "linear-gradient(90deg, rgba(122,162,255,.18), rgba(110,243,214,.18))",
            border: "1px solid rgba(255,255,255,0.12)",
            fontSize: "14px",
            color: "#b7c0d5",
          }}
        >
          <div
            style={{
              display: "inline-grid",
              placeItems: "center",
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.12)",
              background:
                "linear-gradient(135deg, rgba(122,162,255,.25), rgba(110,243,214,.25))",
              fontWeight: "700",
              color: "#e9ecf1",
            }}
          >
            404
          </div>
          <span>{t["status_badge"] || "Page not found"}</span>
        </div>

        <h1 style={{ fontSize: "clamp(36px, 5vw, 56px)", margin: "18px 0 12px" }}>
          {t["title"] || "Wrong Path / Invalid Request"}
        </h1>
        <p style={{ fontSize: "18px", color: "#b7c0d5" }}>
          {t["description"] || "The page you requested does not exist."}
        </p>

        <div
          style={{
            marginTop: "22px",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 16px",
            background:
              "linear-gradient(90deg, rgba(122,162,255,.10), rgba(110,243,214,.10))",
            borderRadius: "14px",
            border: "1px dashed rgba(255,255,255,0.12)",
            fontSize: "14px",
            color: "#b7c0d5",
          }}
        >
          <span>{t["hint"] || "Please check the URL or go back to home."}</span>
        </div>

        <div style={{ marginTop: "28px" }}>
          <a
            href="mailto:contactregteam@gmail.com?subject=404%20on%20your%20site"
            style={{
              textDecoration: "none",
              color: "#fff",
              padding: "12px 18px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #7aa2ff, #6ef3d6)",
              fontWeight: "600",
            }}
          >
            {t["report_issue"] || "Report this issue"}
          </a>
        </div>

        <div
          style={{
            marginTop: "28px",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "14px",
            fontSize: "12.5px",
            color: "#b7c0d5",
          }}
        >
          <span>{t["footer_left"] || "© All rights reserved"}</span> •{" "}
          <span>{t["footer_right"] || "Return to homepage"}</span>
        </div>
      </div>
    </main>
  );
          }
      
