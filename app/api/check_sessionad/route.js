// app/api/checksession/route.js
import { NextResponse } from "next/server";
import { tursoQuery } from "../config/route.js";

export async function GET(req) {
  try {
    // Get cookies
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader
        .split(";")
        .map(c => c.trim().split("="))
        .filter(([k, v]) => k && v)
    );

    const unique_id = cookies["unique_id"] ? parseInt(cookies["unique_id"], 10) : null;

    if (!unique_id) {
      return NextResponse.json({ status: "none" });
    }

    // 🔍 Query Turso
    const rows = await tursoQuery("SELECT agent FROM users WHERE unique_id = ? LIMIT 1", [unique_id]);

    if (Array.isArray(rows) && rows.length > 0) {
      const row = rows[0];
      if (row.agent == "yes") {
        return NextResponse.json({
        status: "agent",
        unique_id,
        agent: row.agent || null,
        
      });
      } else {
      return new NextResponse(
        JSON.stringify({
          status: "active",
          unique_id,
          agent: row.agent,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Set-Cookie": "unique_id=; Path=/; Max-Age=0; HttpOnly",
          },
        }
      );
      }
    }

    return NextResponse.json({ status: "none" });
  } catch (err) {
    console.error("checksession error:", err);
    return NextResponse.json({ status: "error", message: err.message });
  }
}


                                

