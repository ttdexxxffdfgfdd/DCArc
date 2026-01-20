// app/api/config.js
import fs from "fs";
import path from "path";

export const supportedLangs = ["en", "es", "fr", "de", "it", "pt"];

export async function getLang(req) {
  let lang = "en";

  // Priority 1: ?lang= parameter
  const url = new URL(req.url);
  const paramLang = url.searchParams.get("lang");
  if (paramLang && supportedLangs.includes(paramLang)) {
    lang = paramLang;
    cookies.set("lang", lang, {
        httpOnly: false,
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
  } else {
    // Priority 2: browser header
    const browserLang = (req.headers.get("accept-language") || "en").substring(0, 2);
    if (supportedLangs.includes(browserLang)) lang = browserLang;
  }

  return lang;
}

export async function loadTranslations(lang) {
  const langFile = path.join(process.cwd(), "public", "tranti", `${lang}.json`);
  const fallbackFile = path.join(process.cwd(), "public", "tranti", `en.json`);
  try {
    const data = fs.readFileSync(langFile, "utf-8");
    return JSON.parse(data);
  } catch {
    const fallback = fs.readFileSync(fallbackFile, "utf-8");
    return JSON.parse(fallback);
  }
}

//export function t(key, translations) {
  //return key.split(".").reduce((o, i) => (o ? o[i] : key), translations);
//}

export function t(key, translations = {}) {
  try {
    return key.split(".").reduce((o, i) => (o ? o[i] : key), translations) || key;
  } catch {
    return key;
  }
}


// --- Turso Query Function ---
export async function tursoQuery(query, params = []) {
  const db_url = "https://capp-yung.aws-us-east-1.turso.io/v2/pipeline";
  const auth_token = "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NjE0Mjc5MjgsImlkIjoiNDExMWY1Y2EtODkxNC00MTE5LTljZWQtZmM4ODI5ZjAwZTI5IiwicmlkIjoiOGE2YWM5ZTUtMmE3NS00YmIwLWIxMWItOTBkMGJhM2M1Y2U2In0.nSL-kw4pL3A-zEGvKTLOXLlAIqeZi3Xazh0vvwId8jP96xzVeBiCu6c70jzlAtC_qJMlcvx889pz1D0ooT9WBg";

  const payload = {
    requests: [
      {
        type: "execute",
        stmt: { sql: query, args: params.map((v) => ({ type: "text", value: String(v) })) },
      },
    ],
  };

  const res = await fetch(db_url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${auth_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const decoded = await res.json();
  const result = decoded?.results?.[0]?.response?.result;
  if (!result) return { error: "Unknown result", raw: decoded };

  // SELECT
  if (result.cols && result.rows) {
    const cols = result.cols.map((c) => c.name);
    return result.rows.map((row) => {
      const obj = {};
      cols.forEach((col, i) => (obj[col] = row[i]?.value ?? null));
      return obj;
    });
  }

  // Non-select
  if (result.affected_row_count !== undefined || result.last_insert_rowid !== undefined) {
    return {
      success: true,
      rows_affected: result.affected_row_count ?? 0,
      last_insert_id: result.last_insert_rowid ?? null,
    };
  }

  return { error: "Unknown query type", raw: decoded };
}


  
