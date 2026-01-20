import { NextResponse } from "next/server";
import { tursoQuery } from "config.js";
import { put } from "@vercel/blob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    // 1️⃣ Session identity
    const outgoing_id = req.cookies.get("unique_id")?.value;
    if (!outgoing_id) {
      return NextResponse.json(
        { status: "error", message: "Unauthorized" },
        { status: 401 }
      );
    }
    const token = process.env.BLOB_READ_READ_WRITE_TOKEN;

// 2️⃣ Parse form
const formData = await req.formData();

const incoming_id = String(formData.get("incoming_id") || "").trim();
const message = formData.get("message") || "";
const email = String(formData.get("email") || "").trim();
const platform = String(formData.get("plateform") || "").trim();
const imageFile = formData.get("imageInput");
// Basic guard against spoofing / garbage
    if (!incoming_id || incoming_id.length > 64) {
      return NextResponse.json(
        { status: "error", message: "Invalid incoming_id" },
        { status: 400 }
      );
    }

    let imageUrl = "";

    // 3️⃣ Upload image (if present)
    if (imageFile && imageFile.name && imageFile.size > 0) {
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const blob = await put(
  `chat_images/${Date.now()}_${imageFile.name}`,
  buffer,
  {
    access: "public",
    token,
  }
);

imageUrl = blob.url;
}

// 4️⃣ Save message
// 4️⃣ Save message
if (message || imageUrl) {
  await tursoQuery(
    `INSERT INTO messages 
         (incoming_msg_id, outgoing_msg_id, msg, image, stat)
         VALUES (?, ?, ?, ?, 's')`,
    [incoming_id, outgoing_id, message, imageUrl]
  );
  
  // 5️⃣ Trigger workflow (non-blocking)
  runWorkflow({
    message,
    email,
    platform,
    incoming_id,
    outgoing_id,
  }).catch((e) =>
    console.error("Workflow dispatch failed:", e)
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
async function runWorkflow({
  message,
  email,
  platform,
  incoming_id,
  outgoing_id,
}) {
  const headers = {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };

const lastUserRows = await tursoQuery(
    `
    SELECT msg_id, msg
    FROM messages
    WHERE
      outgoing_msg_id = ?
      AND incoming_msg_id = ?
      AND msg IS NOT NULL
    ORDER BY msg_id DESC
    LIMIT 4
    `,
    [outgoing_id, incoming_id]
  );

  // oldest → newest
  const conversation = lastUserRows
    .reverse()
    .map(row => `User: ${row.msg}`);

conversation.push(`User: ${message}`);

const flattenedConversation = conversation.join("\n");

await fetch(
    "https://api.github.com/repos/dadayunghub/Dapy/actions/workflows/tomer.yml/dispatches",
    {
      method: "POST",
      headers,
      body: JSON.stringify({
            ref: "main",
            inputs: {
              question: flattenedConversation,
              email,
              incoming_id,
              outgoing_id,
action: platform,
},
}),
}
);
}