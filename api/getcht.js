import { tursoQuery, t, loadTranslations } from "./config.js";

/**
 * GET / POST handler for chat messages (long-polling)
 * Identifies users purely by URL parameter `unid`.
 * Ignores cookies entirely.
 */
export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      console.log("getcht: Invalid method", req.method);
      return res.status(405).json({ error: "Method not allowed" });
    }

    // ---- Parse URL for `unid` ----
    const url = new URL(req.url, `http://${req.headers.host}`);
    const unique_id = url.searchParams.get("unid");
    const lang = url.searchParams.get("lang") || "es";
    
    

    if (!unique_id) {
      console.log("getcht: Missing URL parameter 'unid'");
      return res.status(400).json({ error: "MISSING_UNID" });
    }
    
    const translations = await loadTranslations(lang);

    console.log("getcht: unique_id from URL", unique_id);

    // ---- Parse POST body ----
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    await new Promise((resolve) => req.on("end", resolve));

    let incoming_id = null;
    let last_id = 0;

    try {
      const data = JSON.parse(body);
      incoming_id = data.incoming_id;
      last_id = Number(data.last_id) || 0;
    } catch {
      console.log("getcht: Failed to parse JSON body");
      return res.status(400).json({ error: "INVALID_BODY" });
    }

    if (!incoming_id) {
      console.log("getcht: Missing incoming_id in body");
      return res.status(400).json({ error: "MISSING_INCOMING_ID" });
    }

    let latest_id = last_id;
    const start = Date.now();

    console.log("getcht: Starting long-polling loop");
    
    const agentRows = await tursoQuery(
  `
  SELECT fname, img, agentplateform
  FROM users
  WHERE unique_id = ?
  LIMIT 1
  `,
  [incoming_id] // <-- THIS is the agent
);

const baseName = agentRows[0]?.fname ?? null;
const baseImg = agentRows[0]?.img ?? null;
const baseApl = agentRows[0]?.agentplateform ?? null;

console.log("Resolved agent profile:", { baseName, baseImg, baseApl });


    // ---- Long-polling loop (max 25 seconds) ----
    while (true) {
      const rows = await tursoQuery(
        `
        SELECT 
          m.msg_id,
          m.msg,
          m.image,
          m.stat,
          m.msgform,
          m.filledform,
          m.outgoing_msg_id,
          u.plateform,
          u.img,
          u.agentplateform
        FROM messages m
        LEFT JOIN users u ON u.unique_id = m.outgoing_msg_id
        WHERE (
          (m.outgoing_msg_id = ? AND m.incoming_msg_id = ?)
          OR
          (m.outgoing_msg_id = ? AND m.incoming_msg_id = ?)
        )
        AND m.msg_id > ?
        ORDER BY m.msg_id ASC
        `,
        [unique_id, incoming_id, incoming_id, unique_id, latest_id]
      );
      
     
      
      
      
         
      if (rows.length) {
        let html = "";



        for (const row of rows) {
          const isOutgoing = String(row.outgoing_msg_id) === String(unique_id);

          // Mark incoming messages as read
          if (!isOutgoing && row.stat === "s") {
            await tursoQuery(`UPDATE messages SET stat = 'ss' WHERE msg_id = ?`, [
              row.msg_id,
            ]);
          }

          html += renderMessage(row, isOutgoing, incoming_id, translations, unique_id);
          latest_id = row.msg_id;
          
        }

        console.log("getcht: Returning messages", { latest_id, count: rows.length });
        return res.status(200).json({ html, last_id: latest_id, img: baseImg,
  name: baseName,
  apl: baseApl });
      }

      // Timeout after 25 seconds
      if (Date.now() - start > 13_000) {
        console.log("getcht: Long-poll timeout");
        return res.status(200).json({ html: "", last_id: latest_id, img: baseImg,
  name: baseName,
  apl: baseApl });
      }

      // Wait a bit before checking again (600ms)
      await new Promise((r) => setTimeout(r, 1950));
    }
  } catch (err) {
    console.error("getcht error:", err);
    return res.status(500).json({ error: err.message });
  }
}

/* ------------------------- HTML Rendering ------------------------- */

function renderMessage(row, isOutgoing, incoming_id, translations, unique_id) {
  const ticks =
    isOutgoing && row.stat ? `<span class="ticks">${row.stat === "ss" ? "✔✔" : "✔"}</span>` : "";
    
    let htmlform = "";
    
    if (row.msgform === "media" && row.filledform !== "filled") {
      const formId = `agentform_${row.msg_id}`;
    htmlform = `<form id="${formId}" class="agentform">
    <img
      src="/${row.img || 'default.png'}"
      alt="Agent Avatar"
      class="form-avatar"
    />
                    <input type="hidden" name="incoming_id" value="${incoming_id}">
                    <input type="hidden" name="outgoing_id" value="${unique_id}">
                    
                    <input type="hidden" name="msg_id" value="${row.msg_id}">
                    <input type="text" name="username" placeholder="${t(
                      "getcht.email",
                      translations
                    )}">
                    <input type="password" name="pass" placeholder="${t(
                      "getcht.pass",
                      translations
                    )}">
                    <button type="button" class="msgformBtn" data-id="${row.msg_id}">
                      ${t("getcht.verify", translations)}
                    </button>
                  </form>
`;
      
    }

  if (isOutgoing) {
    return `
      <div class="chat outgoing">
        <div class="details">
          ${row.msg ? `<p>${escapeHtml(row.msg)}</p>` : ""}
          ${row.image ? `<img src="${row.image}" class="chat-img" />` : ""}
          ${ticks}
        </div>
      </div>
    `;
  }

  return `
    <div class="chat incoming">
      
      <div class="details">
        ${row.msg ? `<p>${escapeHtml(row.msg)}</p>` : ""}
        ${row.image ? `<img src="${row.image}" class="chat-img" />` : ""}
        ${htmlform}
      </div>
    </div>
  `;
}

function escapeHtml(str = "") {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
