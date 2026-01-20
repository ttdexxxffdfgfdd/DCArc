import { NextResponse } from "next/server";
import { tursoQuery } from "../config/route.js";

export async function POST(req) {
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
      const params = [incoming_id, outgoing_id, message];

      await tursoQuery(sql, params);
    }

    return NextResponse.json({ status: "success" });
  } catch (err) {
    console.error("agentcht error:", err);
    return NextResponse.json({ status: "error", message: err.message });
  }
}


                              
