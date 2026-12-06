function createMessage(log, role, content, extraClass = "") {
  const message = document.createElement("p");
  message.className = `food-chat-message ${role}${extraClass ? ` ${extraClass}` : ""}`;
  message.textContent = content;
  log.appendChild(message);
  log.scrollTop = log.scrollHeight;
  return message;
}

async function readJsonResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      `The chat server returned an unexpected response (HTTP ${response.status}). Check the Flask terminal.`
    );
  }
  return response.json();
}

function initFoodChat() {
  const widget = document.createElement("section");
  widget.className = "food-chat-widget";

  const panel = document.createElement("div");
  panel.className = "food-chat-panel";
  panel.id = "food-chat-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Food waste assistant");

  const header = document.createElement("header");
  header.className = "food-chat-header";
  const heading = document.createElement("h2");
  heading.textContent = "Food waste assistant";
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "food-chat-close";
  closeButton.textContent = "Close";
  closeButton.setAttribute("aria-label", "Close food waste assistant");
  header.append(heading, closeButton);

  const privacyNote = document.createElement("p");
  privacyNote.className = "food-chat-privacy";
  privacyNote.textContent =
    "When you send a message, your food names, quantities and expiry dates are sent to Google Gemini. Free-tier prompts may be used to improve Google's products.";

  const log = document.createElement("div");
  log.className = "food-chat-log";
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");
  createMessage(
    log,
    "assistant",
    "Ask me for recipe ideas using your food, or what to use before it expires."
  );

  const form = document.createElement("form");
  form.className = "food-chat-form";
  const input = document.createElement("input");
  input.type = "text";
  input.name = "message";
  input.maxLength = 1200;
  input.placeholder = "Ask for a recipe idea...";
  input.setAttribute("aria-label", "Message the food waste assistant");
  input.required = true;
  const sendButton = document.createElement("button");
  sendButton.type = "submit";
  sendButton.textContent = "Send";
  form.append(input, sendButton);
  panel.append(header, privacyNote, log, form);

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "food-chat-toggle";
  const toggleCopy = document.createElement("span");
  toggleCopy.className = "food-chat-toggle-copy";
  const toggleTitle = document.createElement("strong");
  toggleTitle.textContent = "Need a recipe idea?";
  const toggleDescription = document.createElement("span");
  toggleDescription.textContent = "Ask AI what to make with your food";
  toggleCopy.append(toggleTitle, toggleDescription);
  const toggleIcon = document.createElement("span");
  toggleIcon.className = "food-chat-toggle-icon";
  toggleIcon.setAttribute("aria-hidden", "true");
  toggleIcon.textContent = "+";
  toggleButton.append(toggleCopy, toggleIcon);
  toggleButton.setAttribute("aria-controls", panel.id);
  toggleButton.setAttribute("aria-expanded", "false");

  function closePanel() {
    panel.hidden = true;
    toggleButton.setAttribute("aria-expanded", "false");
  }

  toggleButton.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    toggleButton.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) {
      input.focus();
      panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  });
  closeButton.addEventListener("click", closePanel);
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closePanel();
      toggleButton.focus();
    }
  });

  const history = [];
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content || sendButton.disabled) return;

    const token = localStorage.getItem("token");
    if (!token) {
      createMessage(log, "assistant", "Please sign in again to use the assistant.", "error");
      return;
    }

    const userMessage = { role: "user", content };
    const messages = [...history.slice(-11), userMessage];
    history.push(userMessage);
    createMessage(log, "user", content);
    input.value = "";
    input.disabled = true;
    sendButton.disabled = true;
    sendButton.textContent = "Thinking...";
    const loadingMessage = createMessage(log, "assistant", "Thinking...", "loading");

    try {
      const response = await fetch("/api/food-chat", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages }),
      });
      const data = await readJsonResponse(response);
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
        throw new Error(data.error || "The assistant could not respond.");
      }
      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("The assistant returned an empty response.");
      }
      history.push({ role: "assistant", content: data.reply });
      loadingMessage.remove();
      createMessage(log, "assistant", data.reply);
    } catch (error) {
      loadingMessage.remove();
      createMessage(
        log,
        "assistant",
        error.message || "The assistant is temporarily unavailable.",
        "error"
      );
    } finally {
      input.disabled = false;
      sendButton.disabled = false;
      sendButton.textContent = "Send";
      input.focus();
    }
  });

  widget.append(toggleButton, panel);
  return widget;
}

export default initFoodChat;
