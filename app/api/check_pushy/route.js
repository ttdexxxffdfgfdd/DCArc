import { NextResponse } from "next/server";
import { tursoQuery } from "../config/route.js";

export async function POST(req) {
  try {
    const data = await req.json();

    const pushyToken = (data.device_token || "").trim();
    const telegramToken = data.tedevice_token || "";

    // ----------- VALIDATION -----------
    if (!pushyToken && !telegramToken) {
      return NextResponse.json({
        status: "error",
        message: "No device token provided",
      });
    }

    // Determine which token is being used
    const token = pushyToken || telegramToken;
    const app = process.env.NEXT_PUBLIC_APPNAME;

    // ----------- CHECK IF EXISTS IN DB -----------
    const result = await tursoQuery(
      "SELECT user_id, unique_id FROM users WHERE noti = ? AND plateform = ?",
      [token, app]
    );

    // ----------- IF TOKEN EXISTS -----------
    if (Array.isArray(result) && result.length > 0) {
      const row = result[0];

      const res = NextResponse.json({
        status: "exist",
        message: "Token already registered",
      });

      // Set session cookie for BOTH pushy + telegram users
      res.cookies.set("unique_id", row.unique_id.toString(), {
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });

      return res;
    }

    // ----------- TOKEN NOT FOUND IN DB -----------
    return NextResponse.json({
      status: "new",
      message: "Token not registered",
    });
  } catch (err) {
    console.error("check_pushy error:", err);

    return NextResponse.json({
      status: "error",
      message: err.message || "Unknown error",
    });
  }
}
