export function initWishlist() {
  const wishListInputs = document.getElementById("wishListInputs");
  const addWishBtn = document.getElementById("addWishBtn");
  const wishForm = document.getElementById("wishForm");
  const formStatus = document.getElementById("formStatus");
  let wishCounter = 1;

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
    formStatus.textContent = "Отправка списка...";

    const formData = new FormData(wishForm);
    formData.append("_subject", "Новый список желаний на Новый год 2027!");
    formData.append("_captcha", "false");

    try {
      const response = await fetch("https://formsubmit.co", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData
      });

      if (response.ok) {
        formStatus.style.color = "#8ce99a";
        formStatus.textContent = "✅ Отправлено на 1kova.tan@gmail.com!";
        wishForm.reset();
        wishListInputs.innerHTML = '<input type="text" name="Подарок_1" placeholder="Подарок №1" required />';
        wishCounter = 1;
      } else {
        throw new Error("Ошибка сервера");
      }
    } catch (err) {
      formStatus.style.color = "#ff8787";
      formStatus.textContent = "❌ Ошибка отправки. Проверьте интернет или подтвердите почту.";
    }
  });
}