import { tursoQuery } from "../config/route.js";

export async function POST(req) {
  try {
    const data = await req.formData();
    const email = (data.get("email") || "").trim();
    const password = (data.get("password") || "").trim();

    if (!email || !password) {
      return new Response("All input fields are required!", { status: 400 });
    }

    // Fetch user by email
    const users = await tursoQuery("SELECT * FROM users WHERE email = ?", [email]);
    if (!users || users.length === 0) {
      return new Response(`${email} - This email does not exist!`, { status: 404 });
    }

    const user = users[0];
    const hashedPass = require("crypto").createHash("md5").update(password).digest("hex");

    if (hashedPass !== user.password) {
      return new Response("Email or Password is Incorrect!", { status: 401 });
    }

    // Update user status
    const status = "Active now";
    const update = await tursoQuery("UPDATE users SET status = ? WHERE unique_id = ?", [
      status,
      user.unique_id,
    ]);

    if (update.error) {
      return new Response("Something went wrong. Please try again!", { status: 500 });
    }

    // --- Set cookie via Response header ---
    const headers = new Headers();
    headers.append(
      "Set-Cookie",
      `unique_id=${user.unique_id}; Path=/; HttpOnly; Max-Age=${60 * 60 * 24 * 30}`
    );

    return new Response("success", { status: 200, headers });
  } catch (err) {
    console.error(err);
    return new Response("Server error", { status: 500 });
  }
                                                                  }
      
