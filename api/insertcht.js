import { upload } from "./multer.js";
import { tursoQuery } from "./config.js";
import { put } from "@vercel/blob";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req, res) {
  upload.single("imageInput")(req, res, async (err) => {
    if (err) {
      console.error("Multer error:", err);
      return res.status(400).json({
        status: "error",
        message: err.message,
      });
    }

    try {
      /* ------------------ */
      /* URL identity only  */
      /* ------------------ */

      const outgoing_id = String(req.query.unid || "").trim();
      if (!outgoing_id) {
        return res.status(401).json({
          status: "error",
          message: "Missing unid",
        });
      }

      /* ------------------ */
      /* Parsed form fields */
      /* ------------------ */

      const {
        incoming_id,
        message = "",
        email = "",
        platform = "",
        link = "",
      } = req.body || {};

      if (!incoming_id) {
        return res.status(400).json({
          status: "error",
          message: "Missing incoming_id",
        });
      }

      let imageUrl = "";

      if (req.file) {
        const blob = await put(
          `chat_images/${Date.now()}_${req.file.originalname}`,
          req.file.buffer,
          {
            access: "public",
            token: process.env.BLOB_READ_READ_WRITE_TOKEN,
          }
        );
        imageUrl = blob.url;
      }

      if (!message && !imageUrl) {
        return res.json({ status: "noop" });
      }

      await tursoQuery(
        `
        INSERT INTO messages
        (incoming_msg_id, outgoing_msg_id, msg, image, stat)
        VALUES (?, ?, ?, ?, 's')
        `,
        [incoming_id, outgoing_id, message, imageUrl]
      );
      
      await runWorkflow({
  message,
  email,
  link,
  platform,
  incoming_id,
  outgoing_id,
}).catch(err =>
  console.error("Workflow error:", err)
);

      return res.json({ status: "success" });

    } catch (e) {
      console.error("insertcht error:", e);
      return res.status(500).json({
        status: "error",
        message: e.message,
      });
    }
  });
}
async function runWorkflow({
  message,
  email,
  link,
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
  SELECT msg_id, msg, incoming_msg_id, outgoing_msg_id
  FROM messages
  WHERE
    (
      incoming_msg_id = ?
      AND outgoing_msg_id = ?
    )
    OR
    (
      incoming_msg_id = ?
      AND outgoing_msg_id = ?
    )
    AND msg IS NOT NULL
  ORDER BY msg_id DESC
  LIMIT 6
  `,
  [
    incoming_id, outgoing_id, // user → assistant
    outgoing_id, incoming_id  // assistant → user
  ]
);

// oldest → newest
const conversation = lastUserRows
  .reverse()
  .map(row => {
    if (row.incoming_msg_id === incoming_id) {
      return `User: ${row.msg}`;
    }
    if (row.incoming_msg_id === outgoing_id) {
      return `Assistant: ${row.msg}`;
    }
    return null;
  })
  .filter(Boolean);

// add current user message
conversation.push(`User: ${message}`);

const flattenedConversation =
  conversation.length > 0
    ? conversation.join("\n")
    : `User: ${message}`;

  
  const res = await fetch(
    "https://api.github.com/repos/dadayunghub/Dapy/actions/workflows/tomer.yml/dispatches",
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        ref: "main",
        inputs: {
          question: flattenedConversation,
          email: email,
          link: link,
          incoming_id: incoming_id,
          outgoing_id: outgoing_id,
          action: platform,
        },
      }),
    }
  );
  const text = await res.text();

if (!res.ok) {
  console.error("❌ Workflow dispatch failed", {
    status: res.status,
    body: text,
  });
  throw new Error(`Workflow dispatch failed: ${res.status}`);
}

console.log("✅ Workflow triggered");
}
