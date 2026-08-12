const tg = window.Telegram?.WebApp;


/* =========================
   TELEGRAM
========================= */

if (tg) {
    tg.ready();
    tg.expand();

    applyTelegramTheme();

    tg.onEvent("themeChanged", applyTelegramTheme);
}


/* =========================
   THEME
========================= */

function applyTelegramTheme() {

    if (!tg) return;

    document.body.classList.toggle(
        "light",
        tg.colorScheme === "light"
    );
}


/* =========================
   USER
========================= */

function getTelegramUser() {

    if (!tg || !tg.initDataUnsafe) {
        return null;
    }

    return tg.initDataUnsafe.user || null;
}


function renderUser() {

    const user = getTelegramUser();

    if (!user) return;

    const usernameElement =
        document.getElementById("username");

    if (user.username) {
        usernameElement.textContent =
            "@" + user.username;
    } else {
        usernameElement.textContent =
            user.first_name || "Пользователь";
    }
}

renderUser();


/* =========================
   BALANCE
========================= */

let balance = 250;

function renderBalance() {

    document.getElementById(
        "balance"
    ).textContent = balance;
}

renderBalance();


/* =========================
   TOAST
========================= */

function showToast(text) {

    const toast =
        document.getElementById("toast");

    toast.textContent = text;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}


/* =========================
   BUY
========================= */

document
    .querySelectorAll(".buy-button")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const product =
                    button.dataset.product;

                buyProduct(product);
            }
        );

    });


function buyProduct(product) {

    const prices = {

        mute10: 50,

        unique_tag: 100,

        surprise: 150

    };

    const price = prices[product];

    if (!price) {
        showToast("Товар не найден");
        return;
    }


    if (balance < price) {

        showToast(
            "Недостаточно ⭐"
        );

        return;
    }


    /*
       ВАЖНО:

       Здесь пока только демонстрация.

       Не делай реальное списание
       баланса здесь.

       Настоящую покупку должен
       подтверждать сервер/бот.
    */


    showToast(
        "Покупка отправлена"
    );
}
