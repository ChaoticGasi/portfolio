(() => {
  const scenes = [...document.querySelectorAll("[data-scene]")];
  const buttons = [...document.querySelectorAll("[data-target]")];
  const chatHosts = [...document.querySelectorAll("[data-chat]")];
  const mainAlert = document.querySelector("[data-alert]");
  const alertLabel = document.querySelector("[data-alert-label]");
  const alertText = document.querySelector("[data-alert-text]");
  const alertSub = document.querySelector("[data-alert-sub]");

  const alerts = [
    ["House crew / live event", "Thank you for following, <strong>Kevin</strong>", "Welcome to the crew."],
    ["Crew bomb incoming", "<strong>Sarah</strong> gifted 5 subs", "The House just got louder."],
    ["Bits alert", "<strong>Felix</strong> dropped 500 bits", "Absolute menace behavior."],
    ["Raid detected", "<strong>Nova</strong> raided the House", "34 viewers incoming."],
  ];

  const messages = [
    ["Kevvv", "That clutch was actually clean."],
    ["Mira", "The red overlay fits CS so well."],
    ["Jonas", "House crew energy tonight."],
    ["Luna", "New alert animation looks sick."],
    ["Felix", "Chat panel is readable and sharp."],
    ["Anna", "Intermission screen looks premium."],
    ["Duck", "Camera frame is clean."],
    ["Rico", "Widgets feel consistent now."],
  ];

  function setScene(name) {
    scenes.forEach((scene) => scene.classList.toggle("is-active", scene.dataset.scene === name));
    buttons.forEach((button) => button.classList.toggle("is-active", button.dataset.target === name));
  }

  function addMessage(host, user, text) {
    const row = document.createElement("div");
    row.className = "mock-message";
    row.innerHTML = `<strong>${user}</strong><span>${text}</span>`;
    host.append(row);
    while (host.children.length > 5) host.firstElementChild.remove();
  }

  let chatIndex = 0;
  function tickChat() {
    const [user, text] = messages[chatIndex % messages.length];
    chatHosts.forEach((host) => addMessage(host, user, text));
    chatIndex += 1;
  }

  let alertIndex = 0;
  function tickAlert() {
    const [label, text, sub] = alerts[alertIndex % alerts.length];
    alertLabel.textContent = label;
    alertText.innerHTML = text;
    alertSub.textContent = sub;
    mainAlert.classList.remove("is-refreshing");
    void mainAlert.offsetWidth;
    mainAlert.classList.add("is-refreshing");
    alertIndex += 1;
  }

  buttons.forEach((button) => button.addEventListener("click", () => setScene(button.dataset.target)));
  messages.slice(0, 4).forEach(([user, text]) => chatHosts.forEach((host) => addMessage(host, user, text)));
  setInterval(tickChat, 2200);
  setInterval(tickAlert, 5200);
  setInterval(() => {
    const active = buttons.findIndex((button) => button.classList.contains("is-active"));
    const next = buttons[(active + 1) % buttons.length];
    setScene(next.dataset.target);
  }, 14000);
})();
