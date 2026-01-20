import { NextResponse } from "next/server";
import { tursoQuery } from "../config/route.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    
   
    const body = await req.json();

const {
  incoming_id,
  outgoing_id,
  message,
  email,
  platform
} = body;

    if (!incoming_id || incoming_id.length > 64) {
      return NextResponse.json(
        { status: "error", message: "Invalid incoming_id" },
        { status: 400 }
      );
    }

    

    // 4️⃣ Save message
    if (message) {
      await tursoQuery(
        `INSERT INTO messages 
         (incoming_msg_id, outgoing_msg_id, msg, stat)
         VALUES (?, ?, ?, 's')`,
        [incoming_id, outgoing_id, message]
      );

      
    }

    return NextResponse.json({ status: "success" });
  } catch (err) {
    console.error("insertcht error:", err);
    return NextResponse.json(
      { status: "error", message: err.message },
      { status: 500 }
    );
  }
}
