/* ==========================================
   CLEANING LANDING INTERACTION LOGIC (script.js)
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("cleaningForm");
    const areaRange = document.getElementById("areaRange");
    const areaVal = document.getElementById("areaVal");
    const cleanType = document.getElementById("cleanType");
    const totalPriceEl = document.getElementById("totalPrice");
    const roomButtons = document.querySelectorAll(".room-btn");
    const extraCheckboxes = document.querySelectorAll("input[name='extra']");
    const submitBtn = form.querySelector(".submit-btn");

    let selectedRooms = 1;

    // Initialize calculator
    calculatePrice();

    // Room Selection Handler
    roomButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            roomButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedRooms = parseInt(btn.getAttribute("data-rooms"));
            calculatePrice();
        });
    });

    // Area Slider Handler
    areaRange.addEventListener("input", (e) => {
        areaVal.textContent = e.target.value;
        calculatePrice();
    });

    // Select Change Handler
    cleanType.addEventListener("change", calculatePrice);

    // Checkbox Change Handler
    extraCheckboxes.forEach(cb => {
        cb.addEventListener("change", calculatePrice);
    });

    // Calculate Price Logic
    function calculatePrice() {
        const basePrice = 1500;
        const roomPrice = selectedRooms * 500;
        const areaPrice = parseInt(areaRange.value) * 25;
        
        // Get factor from selected option
        const selectedOption = cleanType.options[cleanType.selectedIndex];
        const factor = parseFloat(selectedOption.getAttribute("data-factor") || 1.0);
        
        // Sum extras
        let extrasSum = 0;
        extraCheckboxes.forEach(cb => {
            if (cb.checked) {
                extrasSum += parseInt(cb.getAttribute("data-price") || 0);
            }
        });

        // Calculate total
        const total = Math.round((basePrice + roomPrice + areaPrice) * factor) + extrasSum;
        
        // Format with space separator (e.g. 3 900)
        totalPriceEl.textContent = total.toLocaleString("ru-RU");
    }

    // Form Submission Handler
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = form.name.value.trim();
        const contact = form.contact.value.trim();
        const date = form.date.value;
        const time = form.time.value;
        const selectedOption = cleanType.options[cleanType.selectedIndex].text;
        const area = areaRange.value;
        const price = totalPriceEl.textContent;

        // Collect checked extras
        const extrasList = [];
        extraCheckboxes.forEach(cb => {
            if (cb.checked) {
                const name = cb.closest(".extra-item").querySelector(".extra-name").textContent.trim();
                extrasList.push(name);
            }
        });
        const extrasStr = extrasList.length > 0 ? extrasList.join(", ") : "Нет";

        const message = 
            `Заказ уборки: ${selectedOption}\n` +
            `Параметры: ${selectedRooms}-комн. квартира, ${area} м²\n` +
            `Дополнительно: ${extrasStr}\n` +
            `Дата и время: ${date} в ${time}\n` +
            `Расчетная стоимость: ${price} ₽`;

        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправка заявки...";

        fetch("/api/feedback", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                contact: contact,
                message: message,
                source: "cleaning"
            })
        })
        .then(res => {
            if (!res.ok) throw new Error("Server error");
            return res.json();
        })
        .then(data => {
            alert(`Спасибо, ${name}! Ваша заявка успешно принята. Мы свяжемся с вами для подтверждения времени.`);
            form.reset();
            // Reset rooms to 1
            roomButtons.forEach(b => b.classList.remove("active"));
            roomButtons[0].classList.add("active");
            selectedRooms = 1;
            areaVal.textContent = "45";
            calculatePrice();
        })
        .catch(err => {
            console.error(err);
            alert("Произошла ошибка при отправке заявки. Пожалуйста, попробуйте еще раз или позвоните нам.");
        })
        .finally(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        });
    });
});
