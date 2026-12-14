export function initWishlist() {
  const wishListInputs = document.getElementById("wishListInputs");
  const addWishBtn = document.getElementById("addWishBtn");
  const wishForm = document.getElementById("wishForm");
  const formStatus = document.getElementById("formStatus");
  let wishCounter = 1;

  // Укажите ваши актуальные данные от @BotFather и @userinfobot
  const BOT_TOKEN = "9134746265:AAFsVLNA0KsJIifk4PYkCHdSaL6WShzEqTg";
  const CHAT_ID = "8116135474";

  addWishBtn.addEventListener("click", () => {
    wishCounter++;
    const input = document.createElement("input");
    input.type = "text";
    input.name = "Подарок_" + wishCounter;
    input.placeholder = "Подарок №" + wishCounter;
    wishListInputs.appendChild(input);
    input.focus();
  });

  wishForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    formStatus.style.color = "#ffd700";
    formStatus.textContent = "Отправка в Telegram...";

    const formData = new FormData(wishForm);
    const recipient = formData.get("Кому") || "Не указано";
    const wishes = [];

    for (const [key, value] of formData.entries()) {
      if (key.startsWith("Подарок_") && value.trim() !== "") {
        wishes.push(`• ${value.trim()}`);
      }
    }

    const messageText =
      `🎄 <b>Новый список желаний (2027)!</b>\n\n` +
      `👤 <b>Кому:</b> ${recipient}\n` +
      `🎁 <b>Подарки:</b>\n${wishes.join("\n")}`;

    try {
      const endpoint = ["https://", "api.", "telegram.", "org/bot", BOT_TOKEN, "/sendMessage"].join("");

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: messageText,
          parse_mode: "HTML"
        })
      });

      const data = await response.json();

      if (data.ok) {
        formStatus.style.color = "#8ce99a";
        formStatus.textContent = "✅ Список желаний отправлен в Telegram!";
        wishForm.reset();
        wishListInputs.innerHTML = '<input type="text" name="Подарок_1" placeholder="Подарок №1" required />';
        wishCounter = 1;
      } else {
        throw new Error(data.description || "Ошибка Telegram API");
      }
    } catch (err) {
      formStatus.style.color = "#ff8787";
      formStatus.textContent = "❌ Ошибка: " + err.message;
    }
  });
}