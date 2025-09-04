// Load stored name and custom knowledge
let userName = localStorage.getItem("etyntk_name") || null;
let knowledge = JSON.parse(localStorage.getItem("etyntk_knowledge")) || {};

function saveKnowledge() {
  localStorage.setItem("etyntk_knowledge", JSON.stringify(knowledge));
}

function sendMessage() {
  let inputField = document.getElementById("userInput");
  let userText = inputField.value.trim();
  if (!userText) return;

  appendMessage("user", userText);
  inputField.value = "";

  setTimeout(() => {
    let reply = getBotReply(userText);
    appendMessage("bot", reply);
  }, 400);
}

function appendMessage(sender, text) {
  const messagesDiv = document.getElementById("messages");
  const msgDiv = document.createElement("div");
  msgDiv.className = sender;
  msgDiv.innerText = text;
  messagesDiv.appendChild(msgDiv);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function getBotReply(text) {
  let lower = text.toLowerCase();

  // Learning new Q&A
  if (lower.startsWith("learn:")) {
    let parts = text.substring(6).split("|");
    if (parts.length === 2) {
      let q = parts[0].trim().toLowerCase();
      let a = parts[1].trim();
      knowledge[q] = a;
      saveKnowledge();
      return `Got it! I’ll remember that "${parts[0].trim()}" means "${a}"`;
    }
    return "Format is: learn: question | answer";
  }

  // If user teaches their name
  if (lower.startsWith("my name is")) {
    userName = text.split("is")[1].trim();
    localStorage.setItem("etyntk_name", userName);
    return `Nice to meet you, ${userName}!`;
  }

  // If stored name
  if (lower.includes("what's my name") || lower.includes("what is my name")) {
    return userName ? `Your name is ${userName}.` : "I don’t know your name yet. Tell me: 'my name is ...'";
  }

  // Simple math
  try {
    if (/[\d\+\-\*\/\^\(\)]/.test(text)) {
      let result = eval(text.replace("^", "**"));
      if (!isNaN(result)) return `The answer is ${result}`;
    }
  } catch {}

  // Unit conversions
  if (lower.includes("cm to inch")) {
    let num = parseFloat(lower);
    return `${num} cm = ${(num / 2.54).toFixed(2)} inches`;
  }
  if (lower.includes("kg to lb")) {
    let num = parseFloat(lower);
    return `${num} kg = ${(num * 2.205).toFixed(2)} lb`;
  }
  if (lower.includes("km to mi")) {
    let num = parseFloat(lower);
    return `${num} km = ${(num * 0.621).toFixed(2)} miles`;
  }
  if (lower.includes("f to c")) {
    let num = parseFloat(lower);
    return `${num} °F = ${((num - 32) * 5/9).toFixed(2)} °C`;
  }

  // Date / Time
  if (lower.includes("time")) {
    return "The current time is " + new Date().toLocaleTimeString();
  }
  if (lower.includes("date")) {
    return "Today is " + new Date().toLocaleDateString();
  }

  // Jokes
  if (lower.includes("joke")) {
    let jokes = [
      "Why don’t skeletons fight each other? They don’t have the guts! 😂",
      "I told my computer I needed a break, and it froze. ❄️",
      "Why did the scarecrow win an award? Because he was outstanding in his field! 🌾"
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  // Custom learned answers
  if (knowledge[lower]) return knowledge[lower];

  // Small default responses
  const responses = {
    "hello": "Hi there! How can I help?",
    "hi": "Hello 👋",
    "how are you": "I’m doing great, thanks for asking!",
    "what are you": "I’m ETYNTK Chatty, your offline buddy.",
    "bye": "Goodbye! Talk to you later."
  };

  for (let key in responses) {
    if (lower.includes(key)) return responses[key];
  }

  return "Hmm 🤔 I’m not sure, but you can teach me! Use: learn: question | answer";
}
function sendMessage() {
  let inputField = document.getElementById("userInput");
  let userText = inputField.value.trim();
  if (!userText) return;

  appendMessage("user", userText);
  inputField.value = "";

  fetch("http://127.0.0.1:5000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: userText })
  })
  .then(res => res.json())
  .then(data => appendMessage("bot", data.reply))
  .catch(() => appendMessage("bot", "⚠️ Server not responding"));
}
