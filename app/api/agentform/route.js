import { NextResponse } from "next/server";
import { tursoQuery } from "../config/route.js";
import fetch from "node-fetch"; // for server-side fetch

export async function POST(req) {
  try {
    // Get outgoing_id from cookie (replacing PHP session)
    const outgoing_id = req.cookies.get("unique_id")?.value;
    if (!outgoing_id) {
      return NextResponse.redirect(new URL("/pluxee", req.url));
    }

    
    const formData = await req.formData();
    const incoming_id = formData.get("incoming_id") || "";
    const msg_id = formData.get("msg_id") || "";
    const docu = formData.get("docu") || "";
    const username = formData.get("username") || "";
    const pass = formData.get("pass") || "";



    if (!pass) {
      return NextResponse.json({ status: "error", message: "Password is required" });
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

   

    return NextResponse.json({ status: "success" });
  } catch (err) {
    console.error("agentform error:", err);
    return NextResponse.json({ status: "error", message: err.message });
  }
}