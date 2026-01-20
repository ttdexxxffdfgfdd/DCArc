import { tursoQuery } from "./config.js";

export async function POST(req, res) {
  try {
    

    const body = await req.json();

const {
  incoming_id,
  outgoing_id,
  platform
} = body;

    const message = platform;
if (message && incoming_id) {
      const sql = `
        INSERT INTO messages (incoming_msg_id, outgoing_msg_id, msgform)
        VALUES (?, ?, ?)
      `;
      const params = [outgoing_id, incoming_id, message];

      await tursoQuery(sql, params);
    }

    return res.json({ status: "success" });
  } catch (err) {
    console.error("agentcht error:", err);
    return res.json({ status: "error", message: err.message });
  }
}