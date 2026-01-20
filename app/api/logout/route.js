// app/api/logout/route.js
//import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    //const cookieStore = cookies();
    //const uniqueId = cookieStore.get("unique_id")?.value;
    const uniqueId = req.cookies.get("unique_id")?.value;
  

    if (uniqueId) {
      //cookieStore.delete("unique_id");
      return new NextResponse(null, {
        status: 302,
        headers: {
          "Location": "/",
          "Set-Cookie": "unique_id=; Path=/; Max-Age=0; HttpOnly",
        },
      });
    

      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.redirect(new URL("/ua", req.url));
  } catch (err) {
    console.error("Logout error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
