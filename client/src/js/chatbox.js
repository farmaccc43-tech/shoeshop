import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

import { db } from "./firebase-config.js";

/* FAQ */

const questions = [
  {
    key: ["ship", "giao hàng", "freeship"],
    answer: "Shop giao hàng toàn quốc từ 2-5 ngày."
  },
  {
    key: ["đổi size", "đổi trả"],
    answer: "Shop hỗ trợ đổi size trong 7 ngày."
  },
  {
    key: ["cod"],
    answer: "Shop hỗ trợ thanh toán COD."
  },
  {
    key: ["size"],
    answer: "Bạn hãy gửi chiều dài bàn chân để shop tư vấn size nhé."
  }
];

/* SESSION */

let customerId = localStorage.getItem("customer_chat_id");

if (!customerId) {
  customerId = "KH_" + Date.now();
  localStorage.setItem("customer_chat_id", customerId);
}

/* HTML */

const chatHTML = `
<div class="floating-contact">

  <a href="https://zalo.me" target="_blank" class="zalo-btn">
    <img src="https://upload.wikimedia.org/wikipedia/commons/9/91/Icon_of_Zalo.svg" alt="Zalo">
  </a>

  <a href="https://m.me" target="_blank" class="messenger-btn">
    <i class="fab fa-facebook-messenger"></i>
  </a>

</div>

<div class="chat-toggle" id="chat-toggle">
  💬
</div>

<div class="chatbox hidden" id="chatbox">

  <div class="chat-header">
    <span>Hỗ trợ khách hàng</span>
    <button id="close-chat">✖</button>
  </div>

  <div class="chat-body" id="chat-body"></div>

  <div class="chat-footer">

    <input
      type="text"
      id="chat-input"
      placeholder="Nhập tin nhắn..."
    />

    <button id="send-chat">
      Gửi
    </button>

  </div>

</div>
`;

document.body.insertAdjacentHTML("beforeend", chatHTML);

const chatbox = document.getElementById("chatbox");
const toggleBtn = document.getElementById("chat-toggle");
const closeBtn = document.getElementById("close-chat");
const body = document.getElementById("chat-body");
const input = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-chat");

toggleBtn.onclick = () => {
  chatbox.classList.remove("hidden");
  toggleBtn.style.display = "none";
};

closeBtn.onclick = () => {
  chatbox.classList.add("hidden");
  toggleBtn.style.display = "flex";
};

const addMessage = (message, type = "bot-msg") => {
  body.innerHTML += `
    <div class="${type}">
      ${message}
    </div>
  `;

  body.scrollTop = body.scrollHeight;
};

const sendMessage = async () => {

  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user-msg");

  input.value = "";

  let foundAnswer = null;

  for (const q of questions) {

    for (const k of q.key) {

      if (message.toLowerCase().includes(k)) {
        foundAnswer = q.answer;
        break;
      }
    }

    if (foundAnswer) break;
  }

  if (foundAnswer) {

    setTimeout(() => {
      addMessage(foundAnswer);
    }, 300);

  } else {

    addMessage("Câu hỏi khó hơn đã được chuyển tới admin ❤️");

    await addDoc(collection(db, "customer_messages"), {
      customerId,
      question: message,
      answer: "",
      status: 0,
      createdAt: new Date()
    });

  }

};

sendBtn.addEventListener("click", sendMessage);

input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});

/* Lắng nghe phản hồi admin */

const q = query(
  collection(db, "customer_messages"),
  orderBy("createdAt", "asc")
);

let answeredIds = [];

onSnapshot(q, (snapshot) => {

  snapshot.forEach((docSnap) => {

    const data = docSnap.data();

    if (
      data.customerId === customerId &&
      data.answer &&
      !answeredIds.includes(docSnap.id)
    ) {

      answeredIds.push(docSnap.id);

      addMessage("👨‍💼 Admin: " + data.answer);

    }

  });

});
