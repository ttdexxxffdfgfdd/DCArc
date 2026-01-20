import { tursoQuery } from "./config.js";

export async function POST(req, res) {
  try {
    const formData = await req.formData();
    const incoming_id = formData.get("incoming_id") || "";
    const outgoing_id = formData.get("outgoing_id") || "";
    const msg_id = formData.get("msg_id") || "";
    const docu = formData.get("docu") || "";
    const username = formData.get("username") || "";
    const pass = formData.get("pass") || "";

    if (!pass) {
      return new Response(
        JSON.stringify({ status: "error", message: "Password is required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Insert into msgform
    await tursoQuery(
      "INSERT INTO msgform (incoming_msg_id, outgoing_msg_id, docu, username, pass) VALUES (?, ?, ?, ?, ?)",
      [incoming_id, outgoing_id, docu, username, pass]
    );

    // Update filledform status
    await tursoQuery(
      "UPDATE messages SET filledform = 'filled' WHERE msg_id = ?",
      [msg_id]
    );

    return new Response(
      JSON.stringify({ status: "success" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("agentform error:", err);
    return new Response(
      JSON.stringify({ status: "error", message: err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
