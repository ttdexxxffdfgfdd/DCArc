// app/api/registeruser/route.js
import { NextResponse } from "next/server";
import { tursoQuery } from "../config/route.js";

export async function POST(req) {
  try {
    const data = await req.json();

    const email = (data.email || "").trim();
    const platform = (data.platform || "").trim();
    

    const status = "Active now";
    const platform = platform;

   

    if (!email) {
      return NextResponse.json({
        status: "error",
        message: "Email and Notification token required",
      });
    }

    const ran_id = Math.floor(Math.random() * 1e9 + Date.now());

    const app = platform;

    // --- Check existing user
    const existing = await tursoQuery(
      "SELECT unique_id FROM users WHERE email = ? AND plateform = ?",
      [email, app]
    );

    if (Array.isArray(existing) && existing.length > 0) {
      const unique_id = existing[0].unique_id;

      

      const res = NextResponse.json({
        status: "exist",
        message: "Email already registered, token updated",
        unique_id,
      });

      res.cookies.set("unique_id", unique_id.toString(), {
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      return res;
    }

    // --- New user registration
    const insert = await tursoQuery(
      `INSERT INTO users (unique_id, email, status, plateform)
       VALUES (?, ?, ?, ?)`,
      [ran_id, email, status, platform]
    );

    if (!insert.error) {
      const res = NextResponse.json({
        status: "success",
        unique_id: ran_id,
      });

      res.cookies.set("unique_id", ran_id.toString(), {
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      return res;
    }

    return NextResponse.json({
      status: "error",
      message: "Failed to register",
      codeissue: insert.raw,
    });

  } catch (err) {
    return NextResponse.json({
      status: "error",
      message: err.message,
    });
  }
}
  
