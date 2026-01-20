// app/api/get_cht/route.js
import { NextResponse } from "next/server";
import { tursoQuery, t, loadTranslations } from "../config/route.js";

export async function POST(req) {
  try {
    const cookies = req.cookies;
    const unique_id = cookies.get("unique_id")?.value;
    const lang = cookies.get("lang")?.value || "en";

    if (!unique_id) {
      return NextResponse.json({ error: "NOT LOGGED IN" }, { status: 401 });
    }

    // ✅ Read body once as text
    const raw = await req.text();
    let incoming_id = "";
    let last_id = 0;

    try {
      // Try parse as JSON
      const data = JSON.parse(raw);
      incoming_id = data.incoming_id || "";
      last_id = parseInt(data.last_id) || 0;
    } catch {
      // Fallback: parse as form-encoded
      const params = new URLSearchParams(raw);
      incoming_id = params.get("incoming_id") || "";
      last_id = parseInt(params.get("last_id")) || 0;
    }

    const translations = await loadTranslations(lang);
    let latest_id = last_id;
    const start = Date.now();
    let output = "";

    

    // --- Long-polling loop (25 seconds) ---
    while (true) {
      const rows = await tursoQuery(
        `
        SELECT messages.*, users.*
        FROM messages
        LEFT JOIN users ON users.unique_id = messages.outgoing_msg_id
        WHERE (
          (outgoing_msg_id = ? AND incoming_msg_id = ?)
          OR (outgoing_msg_id = ? AND incoming_msg_id = ?)
        )
        AND msg_id > ?
        ORDER BY msg_id ASC
        `,
        [unique_id, incoming_id, incoming_id, unique_id, latest_id]
      );

      if (rows?.length) {
        for (const row of rows) {
          const tick =
            row.outgoing_msg_id === unique_id
              ? row.stat === "s"
                ? "<span style='color:green'>✔</span>"
                : "<span style='color:green'>✔✔</span>"
              : "";
          if (row.outgoing_msg_id !== unique_id) {
            await tursoQuery(
        "UPDATE messages SET stat = ? WHERE msg_id = ? and stat = ?",
        ['ss', row.msg_id, 's']
      );
          }

          if (row.outgoing_msg_id === unique_id) {
            
            // Outgoing
            output += `<div class="chat outgoing"><div class="details">`;

            if (row.msg) output += `<p>${row.msg}</p>`;

            if (row.msgform) {
              const formId = `agentform_${row.msg_id}`;
              if (row.agentplateform === "media" && row.filledform !== "filled") {
                output += lockedcardshow;
              } 
              }
            }

            if (row.image) {
              output += `<img src="${row.image}" style="width:175px;height:175px;border-radius:8px;margin-top:5px;">`;
            }

            output += `<span class="ticks">${tick}</span></div></div>`;
          } else {
            // Incoming
let lockedcardshow = "";
            let cardshw = "";
const formId = `agentform_${row.msg_id}`;

if (row.msgform) {
  if (row.agentplateform === "media" && row.filledform !== "filled") {
    lockedcardshow = `
      <form id="${formId}" class="agentform">
        <input type="hidden" name="incoming_id" value="${incoming_id}">
        <input type="hidden" name="msg_id" value="${row.msg_id}">
        <input type="text" name="username" placeholder="${t("getcht.username", translations)}">
        <input type="text" name="pass" placeholder="${t("getcht.pass", translations)}">
        <button type="button" class="msgformBtn" data-id="${row.msg_id}">
          ${t("getcht.verify", translations)}
        </button>
      </form>
    `;
    
  }
}

output += `
  <div class="chat incoming">
    <img src="/${row.img ?? ""}" alt="">
    <div class="details">
      ${row.msg ? `<p>${row.msg}</p>` : ""}
      ${row.image ? `<img src="${row.image}" style="width:175px;height:175px;border-radius:8px;margin-top:5px;">` : ""}
      ${lockedcardshow}
    </div>
  </div>
`;


          }

          latest_id = row.msg_id;
        }

      


        // Return immediately when new messages found
        return NextResponse.json({ html: output, last_id: latest_id });
  
      }

      // Timeout (25s)
      if (Date.now() - start > 25_000) {
        return NextResponse.json({ html: "", last_id: latest_id });
      }

      // Wait before next poll
      await new Promise((r) => setTimeout(r, 500));
    }
  } catch (err) {
    console.error("get_cht API error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
                                                                }
                                  
