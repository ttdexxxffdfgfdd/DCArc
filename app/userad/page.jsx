"use client";

//export const dynamic = "force-dynamic";
//export const fetchCache = "force-no-store";
//export const revalidate = 0;


import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";

export const dynamic = "force-dynamic";

export default function PluxeePage() {
  const router = useRouter();
  const params = useSearchParams();

  const [sessionActive, setSessionActive] = useState(false);
  const [activeUserId, setActiveUserId] = useState(null);

  useEffect(() => {
    checkSession();
    
    const clickHandler = (e) => {
      const link = e.target.closest('a[href^="cht?user_id="]');
      if (!link) return;
      e.preventDefault();

      const url = link.getAttribute("href");
      const params = new URLSearchParams(url.split("?")[1]);
      const userId = params.get("user_id");

      setActiveUserId(userId);

      const usersSection = document.querySelector(".users");
      const chatSection = document.querySelector(".chat-area");
      if (usersSection) usersSection.classList.add("hidden");
      if (chatSection) chatSection.classList.remove("hidden");

      if (!document.querySelector('script[data-src="cht.js"]')) {
        const script = document.createElement("script");
        script.src = "/cht.js?v=19";
        script.defer = true;
        script.setAttribute("data-src", "cht.js");
        document.body.appendChild(script);
      }

      try {
        history.pushState({ page: "cht", user_id: userId }, "", `/userad`);
      } catch {}
    };

    document.addEventListener("click", clickHandler);

    
  }, []);

  function checkSession() {
    fetch("/api/check_sessionad")
      .then((r) => r.json())
      .then((res) => {
        if (res.status === "agent") {
          document.getElementById("usr")?.classList.remove("hidden");
          setSessionActive(true);
          try {
            if (typeof window.upusers === "function") window.upusers();
          } catch {}
        } else router.push("/");
      })
      .catch(() => router.push("/"));
  }

  

  return (
    <>
      <div id="usr" className="wrapper hidden">
        {/* USERS LIST SECTION */}
        <section className="users">
          <header>
            <div className="content">
              <div className="details"><span></span></div>
            </div>
            <div id="logout"></div>
          </header>

          <div className="search">
            <span className="text">chats</span>
            <input type="text" placeholder="" />
            <button></button>
          </div>

          <div className="users-list"></div>
        </section>

        {/* CHAT SECTION */}
        <section className="chat-area hidden">
          <header>
            <div className="details"><span></span></div>
          </header>

          <div className="chat-box"></div>

          <form action="#" className="typing-area" encType="multipart/form-data">
            <input type="text" className="incoming_id" name="incoming_id" value={activeUserId ?? ""} hidden readOnly />
            <input type="text" name="message" className="input-field" placeholder="Type a message here..." autoComplete="off" />
            <input type="file" name="imageInput" id="imageInput" accept="image/*" style={{ display: "none" }} />
            <button id="sendBtn" type="button"><i className="fab fa-telegram-plane"></i></button>
            <button id="imageBtn" type="button"><i className="fas fa-image"></i></button>
            <button id="agentBtn" type="button" style={{ display: "block" }}>
              <i className="fas fa-file-alt"></i>
            </button>
          </form>
        </section>
      </div>

      {/* Load users.js */}
      <script src="/usersad.js?v=2"></script>
    </>
  );
    }
      
