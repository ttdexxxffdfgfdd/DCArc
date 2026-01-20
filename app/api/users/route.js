import { NextResponse } from "next/server";
import { tursoQuery, t, loadTranslations } from "../config/route.js";

export async function GET(req) {
  try {
    const outgoing_id = req.cookies.get("unique_id")?.value;
    const lang = req.cookies.get("lang")?.value;


    if (!outgoing_id) {
      return NextResponse.json({ error: "NOT LOGGED IN" }, { status: 401 });
    }

    // Get current user info
    const userRows = await tursoQuery(
      "SELECT plateform, agent, agentplateform FROM users WHERE unique_id = ? LIMIT 1",
      [outgoing_id]
    );

    if (!userRows.length) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const translations = await loadTranslations(lang);
    const currentUser = userRows[0];
    const isAgent = currentUser.agent === "yes";
    let sql, params;

    if (isAgent) {
      // Agent → show all users assigned to their platform
      const currentPlateform = currentUser.agentplateform;
      sql = `SELECT * FROM users 
             WHERE unique_id != ? AND plateform = ? 
             ORDER BY user_id DESC`;
      params = [outgoing_id, currentPlateform];
    } else {
      // Normal user → show agents for their platform
      const currentPlateform = currentUser.plateform;
      sql = `SELECT * FROM users 
             WHERE unique_id != ? AND agent = 'yes' AND agentplateform = ? 
             ORDER BY user_id DESC`;
      params = [outgoing_id, currentPlateform];
    }

    const rows = await tursoQuery(sql, params);

    if (!rows.length) {
      return NextResponse.json({ html: t("index.no_matches", {}) });
    }

    let output = "";

    for (const row of rows) {
      // Fetch last message between logged-in user and this user
      const messages = await tursoQuery(
        `SELECT * FROM messages 
         WHERE (incoming_msg_id = ? OR outgoing_msg_id = ?) 
           AND (outgoing_msg_id = ? OR incoming_msg_id = ?) 
         ORDER BY msg_id DESC LIMIT 1`,
        [row.unique_id, row.unique_id, outgoing_id, outgoing_id]
      );

      const row2 = messages[0] || null;
      let result = row2?.msg ?? t("index.msg", translations);
      result = String(result);

      // Truncate long messages
      const msg = result.length > 28 ? result.slice(0, 28) + "..." : result;

      // Determine if message is from current user
      const you = row2?.outgoing_msg_id === outgoing_id ? t("index.you", translations) + ":" : "";

      // Status & hide classes
      const offline = row.status === "Offline now" ? "offline" : "";
      const hid_me = outgoing_id === row.unique_id ? "hide" : "";

      output += `<a href="cht?user_id=${row.unique_id}">
                  <div class="content">
                    <img src="/${row.img ?? ""}" alt="">
                    <div class="details">
                      <span>${row.fname ?? ""} ${row.lname ?? ""}</span>
                      <p>${you}${msg}</p>
                    </div>
                  </div>
                  <div class="status-dot ${offline}"><i class="fas fa-circle"></i></div>
                </a>`;
    }

    return new NextResponse(output, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
  } catch (err) {
    console.error("users API error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
        }
