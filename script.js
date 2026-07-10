/* ==========================================
   CLEANING LANDING INTERACTION LOGIC (script.js)
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("cleaningForm");
    const areaRange = document.getElementById("areaRange");
    const areaVal = document.getElementById("areaVal");
    const cleanType = document.getElementById("cleanType");
    const cleanFrequency = document.getElementById("cleanFrequency");
    const totalPriceEl = document.getElementById("totalPrice");
    const roomButtons = document.querySelectorAll(".room-btn");
    const extraCheckboxes = document.querySelectorAll("input[name='extra']");
    const submitBtn = form.querySelector(".submit-btn");

    let selectedObject = "office";

    // Initialize calculator
    calculatePrice();

    // Preloader handler
    const preloader = document.getElementById("preloader");
    if (preloader) {
        setTimeout(() => {
            preloader.classList.add("fade-out");
        }, 1500);
    }

    // Facility Type Selection Handler
    roomButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            roomButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedObject = btn.getAttribute("data-object");
            calculatePrice();
        });
    });

    // Area Slider Handler
    areaRange.addEventListener("input", (e) => {
        areaVal.textContent = e.target.value;
        calculatePrice();
    });

    // Select Change Handlers
    cleanType.addEventListener("change", calculatePrice);
    cleanFrequency.addEventListener("change", calculatePrice);

    // Checkbox Change Handler
    extraCheckboxes.forEach(cb => {
        cb.addEventListener("change", calculatePrice);
    });

    // File Input Handler
    const fileInput = document.getElementById("objectPhoto");
    const uploadText = document.getElementById("uploadText");
    if (fileInput && uploadText) {
        fileInput.addEventListener("change", (e) => {
            if (e.target.files.length > 0) {
                uploadText.textContent = `Выбран файл: ${e.target.files[0].name}`;
                uploadText.style.color = "var(--primary-hover)";
            } else {
                uploadText.textContent = "Прикрепить фото/видео (для точной сметы)";
                uploadText.style.color = "var(--text-muted)";
            }
        });
    }

    // Calculate Price Logic
    function calculatePrice() {
        // Base rate based on object type
        let baseRate = 60; // default for office
        if (selectedObject === "salon") {
            baseRate = 80;
        } else if (selectedObject === "store") {
            baseRate = 70;
        } else if (selectedObject === "warehouse") {
            baseRate = 40;
        }

        const area = parseInt(areaRange.value);
        let calculatedBase = area * baseRate;
        
        // Get factor from selected type option
        const selectedTypeOption = cleanType.options[cleanType.selectedIndex];
        const typeFactor = parseFloat(selectedTypeOption.getAttribute("data-factor") || 1.0);
        
        // Get discount from selected frequency option
        const selectedFreqOption = cleanFrequency.options[cleanFrequency.selectedIndex];
        const freqDiscount = parseFloat(selectedFreqOption.getAttribute("data-discount") || 1.0);

        // Sum extras
        let extrasSum = 0;
        extraCheckboxes.forEach(cb => {
            if (cb.checked) {
                extrasSum += parseInt(cb.getAttribute("data-price") || 0);
            }
        });

        // Calculate total
        const total = Math.round(calculatedBase * typeFactor * freqDiscount) + extrasSum;
        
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

        let objectName = "Офис";
        if (selectedObject === "salon") objectName = "Салон";
        else if (selectedObject === "store") objectName = "Магазин";
        else if (selectedObject === "warehouse") objectName = "Склад";

        const selectedFreqText = cleanFrequency.options[cleanFrequency.selectedIndex].text;
        const fileAttached = fileInput && fileInput.files.length > 0 ? fileInput.files[0].name : "Нет";

        const message = 
            `Заказ клининга для бизнеса: ${selectedOption}\n` +
            `Параметры: ${objectName}, ${area} м², ${selectedFreqText}\n` +
            `Дополнительно: ${extrasStr}\n` +
            `Прикрепленный файл: ${fileAttached}\n` +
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
            alert(`Спасибо, ${name}! Заявка отправлена. Мы свяжемся с вами для уточнения деталей и подтверждения даты.`);
            form.reset();
            // Reset object selector to office
            roomButtons.forEach(b => b.classList.remove("active"));
            roomButtons[0].classList.add("active");
            selectedObject = "office";
            areaVal.textContent = "100";
            if (uploadText) {
                uploadText.textContent = "Прикрепить фото/видео (для точной сметы)";
                uploadText.style.color = "var(--text-muted)";
            }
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
