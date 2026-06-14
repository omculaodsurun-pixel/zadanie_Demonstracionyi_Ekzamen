// Данные проекта: локации, зоны и услуги.
const APP_DATA = {
    locations: [
        {
            id: "altai",
            region: "Алтайский край",
            name: "Туристическая база «Озеро Красилово»",
            address: "Косихинский район, с. Озеро-Красилово, ул. Пушкина д. 1",
            image: "IMG/krasilovo-ozero.jpg",
            zones: [
                { title: "Шатёр", count: 2, capacity: 50, price: 5000, mode: "day" },
                { title: "Летний домик", count: 5, capacity: 10, price: 5000, mode: "day" },
                { title: "Беседка", count: 10, capacity: 15, price: 2000, mode: "day" },
                { title: "Игровая комната", count: 1, capacity: 10, price: 300, mode: "hourVisitor" },
                { title: "Спортивная площадка", count: 1, capacity: 15, price: 200, mode: "hourVisitor" }
            ]
        },
        {
            id: "krasnoyarsk",
            region: "Красноярский край",
            name: "Парк-отель «Чайка»",
            address: "Ачинский район, с. Ключи, Пионерская долина, 5",
            image: "IMG/hotel_chaika.jpg",
            zones: [
                { title: "Шатёр", count: 1, capacity: 50, price: 5000, mode: "day" },
                { title: "Летний домик", count: 1, capacity: 10, price: 5000, mode: "day" },
                { title: "Беседка", count: 1, capacity: 15, price: 2000, mode: "day" },
                { title: "Бассейн с зоной отдыха", count: 1, capacity: 15, price: 2000, mode: "day" },
                { title: "Игровая площадка", count: 1, capacity: 10, price: 300, mode: "hourVisitor" },
            ]
        },
        {
            id: "tuva",
            region: "Республика Тыва",
            name: "Туристический центр «Азас»",
            address: "с. Тоора-Хем, ул. Ленина 5",
            image: "IMG/azas.webp",
            zones: [
                { title: "Шатёр", count: 1, capacity: 50, price: 4000, mode: "day" },
                { title: "Летний домик", count: 1, capacity: 10, price: 5000, mode: "day" },
                { title: "Беседка", count: 1, capacity: 15, price: 2000, mode: "day" },
                { title: "Бассейн с зоной отдыха и летним домиком ", count: 1, capacity: 15, price: 2000, mode: "day" },
                { title: "Игровая площадка", count: 1, capacity: 10, price: 300, mode: "hour" }
            ]
        }
    ],
    baseServices: [
        { name: "Питание", price: 4500 },
        { name: "Аниматоры", price: 5000 },
        { name: "Ведущий", price: 6500 },
        { name: "Детское такси", price: 2800 }
    ],
    shows: [
        { name: "Песочное шоу", price: 9000 },
        { name: "Тесла-шоу", price: 8500 },
        { name: "Шоу собак", price: 7500 },
        { name: "Поролоновое шоу", price: 7000 },
        { name: "Бумажное шоу", price: 5400 },
        { name: "Научное шоу", price: 4900 },
        { name: "Шоу мыльных пузырей", price: 4500 },
        { name: "Аквагрим", price: 3200 },
        { name: "Твистинг", price: 3000 }
    ]
};

// Ключ для localStorage и простая проверка email.
const STORE_KEY = "holiday_booking_data";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getState() {
    // Читаем сохраненное состояние между страницами.
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { people: 10, hours: 1, services: [], shows: [] };
    try {
        return { people: 10, hours: 1, services: [], shows: [], ...JSON.parse(raw) };
    } catch {
        return { people: 10, hours: 1, services: [], shows: [] };
    }
}

function setState(next) {
    // Обновляем только нужные поля состояния.
    const prev = getState();
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...prev, ...next }));
}

function expandZones(location) {
    // Разворачиваем зоны с count в отдельные ячейки схемы.
    const zones = [];
    location.zones.forEach((zone, zoneIdx) => {
        for (let i = 1; i <= zone.count; i += 1) {
            const busy = ((zoneIdx + 1) * i + location.id.length) % 4 === 0;
            zones.push({
                id: `${location.id}-${zone.title}-${i}`,
                title: `${zone.title} #${i}`,
                capacity: zone.capacity,
                price: zone.price,
                mode: zone.mode,
                free: !busy
            });
        }
    });
    return zones;
}

function countFree(location) {
    // Считаем, сколько зон доступно для выбора.
    return expandZones(location).filter((z) => z.free).length;
}

function revealInit() {
    // Плавное появление секций при прокрутке.
    const io = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    document.querySelectorAll(".js-reveal").forEach((el) => io.observe(el));
}

function initHomePage() {
    // Кнопка "Подробнее" у карточек акций.
    document.querySelectorAll(".js-promo-more").forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".card");
            card.classList.toggle("card--open");
            btn.textContent = card.classList.contains("card--open") ? "Скрыть" : "Подробнее";
        });
    });

    // Автопрокрутка отзывов.
    const track = document.getElementById("reviews-track");
    const total = track ? track.children.length : 0;
    if (track && total > 1) {
        let index = 0;
        setInterval(() => {
            index = (index + 1) % total;
            track.style.transform = `translateX(-${index * 100}%)`;
        }, 4200);
    }

    // Предзаполняем поиск последними данными.
    const form = document.getElementById("search-form");
    const dateInput = document.getElementById("search-date");
    const peopleInput = document.getElementById("search-people");
    const regionInput = document.getElementById("search-region");
    const state = getState();

    if (state.date) dateInput.value = state.date;
    if (state.region) regionInput.value = state.region;
    peopleInput.value = state.people || 10;

    // Сохраняем параметры поиска и переходим к результатам.
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const people = Number(peopleInput.value);
        const error = document.getElementById("search-error");
        error.textContent = "";
        if (people < 1 || people > 50) {
            error.textContent = "Количество участников должно быть от 1 до 50.";
            return;
        }
        setState({
            region: regionInput.value,
            date: dateInput.value,
            people,
            selectedLocationId: null,
            selectedZone: null,
            services: [],
            shows: []
        });
        window.location.href = "search.html";
    });

    // Простая валидация формы подписки.
    const subscribeForm = document.getElementById("subscribe-form");
    subscribeForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const email = document.getElementById("subscribe-email").value.trim();
        const error = document.getElementById("subscribe-error");
        const success = document.getElementById("subscribe-success");
        error.textContent = "";
        success.textContent = "";
        if (!EMAIL_RE.test(email)) {
            error.textContent = "Введите корректный email.";
            return;
        }
        success.textContent = "Подписка оформлена.";
        subscribeForm.reset();
    });
}

function fillSearchCard(card, location, index) {
    // Заполняем готовую карточку локации данными.
    card.classList.remove("is-hidden");
    const img = card.querySelector(".card__image");
    const title = card.querySelector(".card__title");
    const textItems = card.querySelectorAll(".card__text");
    const price = card.querySelector(".card__price");
    const button = card.querySelector("[data-loc-button]");

    img.src = location.image;
    img.alt = location.name;
    title.textContent = location.name;
    textItems[0].textContent = location.region;
    textItems[1].textContent = location.address;
    price.textContent = `Свободных зон: ${countFree(location)}`;
    button.dataset.locButton = String(index);
    button.onclick = () => {
        setState({ selectedLocationId: location.id, selectedZone: null });
        window.location.href = "seat.html";
    };
}

function initSearchPage() {
    // Показываем сводку поиска из localStorage.
    const state = getState();
    document.getElementById("summary-region").textContent = state.region || "Любой";
    document.getElementById("summary-date").textContent = state.date || "не выбрана";
    document.getElementById("summary-people").textContent = String(state.people || 10);

    // Заполняем только те карточки, которые подходят по фильтру.
    const filtered = APP_DATA.locations.filter((loc) => !state.region || loc.region === state.region);
    const cards = document.querySelectorAll("[data-result-card]");

    cards.forEach((card, idx) => {
        const item = filtered[idx];
        if (!item) {
            card.classList.add("is-hidden");
            return;
        }
        fillSearchCard(card, item, idx);
    });
}

function renderSeatSummary(location, state) {
    // Обновляем короткую информацию над схемой зон.
    document.getElementById("seat-location").textContent = location ? location.name : "не выбрана";
    document.getElementById("seat-address").textContent = location ? location.address : "-";
    document.getElementById("seat-date").textContent = state.date || "не выбрана";
    document.getElementById("seat-people").textContent = String(state.people || 10);
}

function initSeatPage() {
    // Отрисовка состояния зон и выбор кликом.
    const state = getState();
    const location = APP_DATA.locations.find((item) => item.id === state.selectedLocationId);
    const slots = document.querySelectorAll("[data-zone-slot]");
    const nextButton = document.getElementById("to-booking");

    renderSeatSummary(location, state);

    if (!location) {
        slots.forEach((slot) => slot.classList.add("is-hidden"));
        return;
    }

    const zones = expandZones(location);
    slots.forEach((slot, idx) => {
        const zone = zones[idx];
        if (!zone) {
            slot.classList.add("is-hidden");
            return;
        }
        slot.classList.remove("is-hidden", "zone--free", "zone--busy", "zone--selected");
        slot.classList.add(zone.free ? "zone--free" : "zone--busy");
        if (state.selectedZone && state.selectedZone.id === zone.id) slot.classList.add("zone--selected");

        const rows = slot.querySelectorAll("p");
        rows[0].textContent = zone.title;
        rows[1].textContent = `до ${zone.capacity} чел.`;
        rows[2].textContent = `${zone.price} руб. / ${zone.mode === "day" ? "сутки" : "час"}`;

        slot.onclick = zone.free
            ? () => {
                setState({ selectedZone: zone });
                window.location.reload();
            }
            : null;
    });

    if (state.selectedZone) {
        nextButton.classList.remove("button--disabled");
        nextButton.removeAttribute("aria-disabled");
    }
}

function zoneBasePrice(zone, people, hours) {
    // Базовая цена зависит от типа тарифа зоны.
    if (!zone) return 0;
    if (zone.mode === "day") return zone.price;
    if (zone.mode === "hour") return zone.price * hours;
    return zone.price * people * hours;
}

function renderBookingSummary(location, state, basePrice) {
    // Обновляем блок "Данные заказа" на странице бронирования.
    document.getElementById("booking-region").textContent = location ? location.region : "-";
    document.getElementById("booking-location").textContent = location ? location.name : "-";
    document.getElementById("booking-date").textContent = state.date || "-";
    document.getElementById("booking-people").textContent = String(state.people || 0);
    document.getElementById("booking-zone").textContent = state.selectedZone ? state.selectedZone.title : "-";
    document.getElementById("booking-base").textContent = `${basePrice.toLocaleString("ru-RU")} руб.`;
}

function syncChecked(container, values) {
    // Восстанавливаем отмеченные чекбоксы из состояния.
    container.querySelectorAll("input[type='checkbox']").forEach((input) => {
        input.checked = values.includes(input.value);
    });
}

function initBookingPage() {
    // Логика страницы бронирования: расчет и отправка формы.
    const state = getState();
    const location = APP_DATA.locations.find((item) => item.id === state.selectedLocationId);
    const hoursInput = document.getElementById("booking-hours");
    const baseWrap = document.getElementById("base-services");
    const showWrap = document.getElementById("show-services");
    const totalNode = document.getElementById("booking-total");

    hoursInput.value = state.hours || 1;
    syncChecked(baseWrap, state.services || []);
    syncChecked(showWrap, state.shows || []);

    function recalc() {
        // Пересчет итоговой суммы при любых изменениях.
        const chosenBase = Array.from(baseWrap.querySelectorAll("input:checked")).map((item) => item.value);
        const chosenShow = Array.from(showWrap.querySelectorAll("input:checked")).map((item) => item.value);
        const hours = Math.max(1, Number(hoursInput.value) || 1);
        setState({ services: chosenBase, shows: chosenShow, hours });

        const current = getState();
        const basePrice = zoneBasePrice(current.selectedZone, Math.min(50, current.people || 10), hours);
        const baseServicesPrice = APP_DATA.baseServices
            .filter((item) => chosenBase.includes(item.name))
            .reduce((acc, item) => acc + item.price, 0);
        const showServicesPrice = APP_DATA.shows
            .filter((item) => chosenShow.includes(item.name))
            .reduce((acc, item) => acc + item.price, 0);
        const total = basePrice + baseServicesPrice + showServicesPrice;

        renderBookingSummary(location, current, basePrice);
        totalNode.textContent = `Итоговая сумма: ${total.toLocaleString("ru-RU")} руб.`;
        return total;
    }

    baseWrap.addEventListener("change", recalc);
    showWrap.addEventListener("change", recalc);
    hoursInput.addEventListener("input", recalc);
    recalc();

    // Обработчик отправки бронирования с проверкой email.
    const modal = document.getElementById("thanks-modal");
    document.getElementById("booking-form").addEventListener("submit", (event) => {
        event.preventDefault();
        const email = document.getElementById("booking-email").value.trim();
        const emailError = document.getElementById("booking-email-error");
        emailError.textContent = "";
        if (!EMAIL_RE.test(email)) {
            emailError.textContent = "Введите корректный email.";
            return;
        }
        const total = recalc();
        setState({
            email,
            comment: document.getElementById("booking-comment").value.trim(),
            total,
            createdAt: new Date().toISOString()
        });
        modal.classList.add("modal--open");
        modal.setAttribute("aria-hidden", "false");
    });

    document.getElementById("close-modal").addEventListener("click", () => {
        modal.classList.remove("modal--open");
        modal.setAttribute("aria-hidden", "true");
    });
}

function initByPage() {
    // Запускаем только код нужной страницы.
    revealInit();
    const page = document.body.dataset.page;
    if (page === "home") initHomePage();
    if (page === "search") initSearchPage();
    if (page === "seat") initSeatPage();
    if (page === "booking") initBookingPage();
}

initByPage();