"use strict";

// Ask for confirmation before submitting any form that carries a data-confirm message.
document.addEventListener("submit", (event) => {
    const message = event.target.dataset && event.target.dataset.confirm;
    if (message && !window.confirm(message)) event.preventDefault();
});
