const tg = window.Telegram?.WebApp;


// ============================================================
// НАСТРОЙКА API
// ============================================================

// ПОКА ЛОКАЛЬНЫЙ ТЕСТ.
//
// Когда backend будет размещён через HTTPS,
// сюда поставим настоящий URL.
//
// Например:
// const API_URL = "https://example.com";
//
const API_URL = "http://127.0.0.1:8001";


// ============================================================
// TELEGRAM
// ============================================================

if (tg) {
    tg.ready();
    tg.expand();

    applyTelegramTheme();

    tg.onEvent(
        "themeChanged",
        applyTelegramTheme
    );
}


// ============================================================
// THEME
// ============================================================

function applyTelegramTheme() {

    if (!tg) {
        return;
    }

    document.body.classList.toggle(
        "light",
        tg.colorScheme === "light"
    );
}


// ============================================================
// TOAST
// ============================================================

function showToast(text) {

    const toast =
        document.getElementById("toast");

    if (!toast) {
        return;
    }

    toast.textContent = text;

    toast.classList.add(
        "show"
    );

    setTimeout(() => {

        toast.classList.remove(
            "show"
        );

    }, 2200);
}


// ============================================================
// TELEGRAM INIT DATA
// ============================================================

function getInitData() {

    if (!tg) {
        throw new Error(
            "Mini App открыт не внутри Telegram"
        );
    }

    if (!tg.initData) {
        throw new Error(
            "Telegram initData отсутствует"
        );
    }

    return tg.initData;
}


// ============================================================
// API REQUEST
// ============================================================

async function apiRequest(
    endpoint,
    options = {}
) {

    const initData =
        getInitData();

    const headers = {
        "Content-Type":
            "application/json",

        "X-Telegram-Init-Data":
            initData,

        ...(options.headers || {})
    };


    const response =
        await fetch(
            API_URL + endpoint,
            {
                ...options,
                headers
            }
        );


    let data;

    try {

        data =
            await response.json();

    } catch {

        throw new Error(
            "Backend вернул некорректный ответ"
        );
    }


    if (!response.ok) {

        throw new Error(
            data.detail ||
            "Ошибка API"
        );
    }


    return data;
}


// ============================================================
// USER
// ============================================================

function renderUser(user) {

    if (!user) {
        return;
    }

    const usernameElement =
        document.getElementById(
            "username"
        );

    if (!usernameElement) {
        return;
    }


    if (user.username) {

        usernameElement.textContent =
            "@" + user.username;

    } else {

        usernameElement.textContent =
            user.first_name ||
            "Пользователь";
    }
}


// ============================================================
// BALANCE
// ============================================================

function renderBalance(
    balance
) {

    const element =
        document.getElementById(
            "balance"
        );

    if (!element) {
        return;
    }

    element.textContent =
        Number(balance || 0);
}


// ============================================================
// LOAD ME
// ============================================================

async function loadMe() {

    try {

        const data =
            await apiRequest(
                "/api/me"
            );


        if (!data.success) {
            throw new Error(
                "Не удалось получить профиль"
            );
        }


        renderUser(
            data.user
        );


        renderBalance(
            data.balance
        );


        return data;

    } catch (error) {

        console.error(
            "Ошибка /api/me:",
            error
        );


        showToast(
            error.message ||
            "Ошибка загрузки профиля"
        );


        throw error;
    }
}


// ============================================================
// SHOP
// ============================================================

async function loadShop() {

    try {

        const data =
            await apiRequest(
                "/api/shop"
            );


        if (!data.success) {
            throw new Error(
                "Не удалось загрузить магазин"
            );
        }


        renderShop(
            data.items
        );


    } catch (error) {

        console.error(
            "Ошибка /api/shop:",
            error
        );


        showToast(
            "Не удалось загрузить магазин"
        );
    }
}


// ============================================================
// RENDER SHOP
// ============================================================

function renderShop(
    items
) {

    if (!Array.isArray(items)) {
        return;
    }


    items.forEach(
        item => {

            const button =
                document.querySelector(
                    `.buy-button[data-product="${item.id}"]`
                );


            if (!button) {
                return;
            }


            const product =
                button.closest(
                    ".product"
                );


            if (!product) {
                return;
            }


            const price =
                product.querySelector(
                    ".price span"
                );


            if (price) {

                price.textContent =
                    item.price;
            }


            button.dataset.price =
                item.price;
        }
    );
}


// ============================================================
// BUY BUTTONS
// ============================================================

function setupBuyButtons() {

    document
        .querySelectorAll(
            ".buy-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    async () => {

                        const product =
                            button.dataset.product;

                        await buyProduct(
                            product,
                            button
                        );
                    }
                );
            }
        );
}


// ============================================================
// BUY PRODUCT
// ============================================================

async function buyProduct(
    product,
    button
) {

    /*
        ВАЖНО:

        Реальных покупок пока НЕТ.

        Поэтому здесь специально
        НЕ списываем баланс.

        Следующим этапом подключим:
        POST /api/buy/...
    */


    showToast(
        "Покупки подключим следующим этапом"
    );
}


// ============================================================
// INITIALIZATION
// ============================================================

async function init() {

    try {

        if (!tg) {

            showToast(
                "Открой Mini App через Telegram"
            );

            return;
        }


        await loadMe();

        await loadShop();

        setupBuyButtons();


    } catch (error) {

        console.error(
            "Ошибка запуска Mini App:",
            error
        );
    }
}


// ============================================================
// START
// ============================================================

init();
