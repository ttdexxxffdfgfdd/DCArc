import { tursoQuery } from "./config.js";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      console.log("registeruser: Invalid method", req.method);
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { email, platform } = req.body || {};
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanPlatform = (platform || "").trim();

    if (!cleanEmail || !cleanPlatform) {
      console.log("registeruser: Missing email or platform", { email, platform });
      return res.status(400).json({
        status: "error",
        message: "Email and platform required"
      });
    }

    console.log("registeruser: Received request", { cleanEmail, cleanPlatform });

    // ---- Check cookie first ----
    const cookies = req.headers.cookie || "";
    let cookieMatch = cookies.match(/unique_id=(\d+)/);

    if (cookieMatch) {
      const unique_id = cookieMatch[1];
      console.log("registeruser: Cookie exists, continuing checks with DB existing user", { unique_id });

      // Only set cookie if it doesn't exist in the browser
      
    }

    console.log("registeruser: checking DB...");

    // ---- Check existing user in DB ----
    const existing = await tursoQuery(
      "SELECT unique_id FROM users WHERE email = ? AND plateform = ? LIMIT 1",
      [cleanEmail, cleanPlatform]
    );

    let unique_id;

    if (existing.length) {
      unique_id = existing[0].unique_id;
      console.log("registeruser: User exists in DB, setting cookie", { unique_id });

      // Set cookie for returning user
      res.setHeader(
        "Set-Cookie",
        `unique_id=${unique_id}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax`
      );

      return res.status(200).json({
        status: "exist",
        unique_id,
        platform: cleanPlatform
      });
    }

    // ---- New user → generate ID and insert ----
    unique_id = Math.floor(Math.random() * 1e9 + Date.now());
    console.log("registeruser: New user, inserting into DB", { unique_id });

    await tursoQuery(
      `INSERT INTO users
       (unique_id, email, plateform, status)
       VALUES (?, ?, ?, 'Active now')`,
      [unique_id, cleanEmail, cleanPlatform]
    );

    // ---- Set cookie for new user ----
    console.log("registeruser: Setting cookie for new user", { unique_id });
    res.setHeader(
      "Set-Cookie",
      `unique_id=${unique_id}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax`
    );

    return res.status(200).json({
      status: "success",
      unique_id,
      platform: cleanPlatform
    });
  } catch (err) {
    console.error("registeruser error:", err);
    return res.status(500).json({
      status: "error",
      message: err.message
    });
  }
}
