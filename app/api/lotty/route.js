import { NextResponse } from "next/server";
import { tursoQuery } from "../config/route.js";

export async function POST(req) {
  try {
    const data = await req.json();

    const action = data.action || "";
    const tg = data.tedevice_token || "";
    const tnum = data.tnum || "";

    if (!action)
      return NextResponse.json({ status: "error", message: "No action" });

    // ------------------------------------------
    // GET USER TICKETS
    // ------------------------------------------
    if (action === "ticket") {
      const existing = await tursoQuery(
        "SELECT lot FROM users WHERE noti = ?",
        [tg]
      );

      if (existing.length === 0) {
        return NextResponse.json({
          status: "active",
          type: "ticket",
          list: [],
        });
      }

      const raw = existing[0].lot || "";

      // Format:  "1111P,2222V,3333P"
      const split = raw.split(",").filter(Boolean);

      const list = split.map((item) => {
        const status = item.endsWith("P") ? "P" : "V";
        const numbers = item.slice(0, -1); // remove last letter
        return { numbers, status };
      });

      return NextResponse.json({
        status: "active",
        type: "ticket",
        list,
      });
    }

    // ------------------------------------------
    // BUY TICKET
    // ------------------------------------------
    if (action === "buy") {
      const newValue = `${tnum}P`;

      await tursoQuery(
        "UPDATE users SET lot = COALESCE(lot || ?, ?) WHERE noti = ?",
        [`,` + newValue, newValue, tg]
      );

      return NextResponse.json({
        status: "active",
        added: newValue,
        formatted: `${tnum} •••`,
      });
    }

    return NextResponse.json({
      status: "error",
      message: "Unknown action",
    });
  } catch (err) {
    return NextResponse.json({
      status: "error",
      message: err.message,
    });
  }
        }
