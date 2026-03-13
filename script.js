const userInput = document.getElementById("user-input");
const textElement = document.getElementById("text-to-type");
const wpmDisplay = document.getElementById("wpm-display");
const errorDisplay = document.getElementById("error-display");
const accuracyDisplay = document.getElementById("accuracy-display");
const timeButtons = document.querySelectorAll(".time-btn");
const customTextInput = document.getElementById("custom-text");
const customTextContainer = document.getElementById("custom-text-container");
const textWidthInput = document.getElementById("text-width");
const textHeightInput = document.getElementById("text-height");

let startTime;
let timer;
let totalTime;
let textContent = "";

// Beispieltext
const sampleText = "Dies ist ein deutscher Beispielsatz, der wiederholt wird, um genug Text für den gewählten Zeitmodus zu haben. ";

timeButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        const minutes = parseInt(btn.dataset.time);
        totalTime = minutes * 60;

        // Eigenen Text verwenden, falls vorhanden
        textContent = customTextInput.value.trim() || sampleText;
        let repeatCount = Math.ceil(totalTime / 10);
        textContent = textContent.repeat(repeatCount);

        // **Erst Text rendern**
        renderText();

        // Größe anpassen
        const width = parseInt(textWidthInput.value) || 90;
        const height = parseInt(textHeightInput.value) || 100;
        const textContainer = document.getElementById("text-container");
        textContainer.style.width = width + "%";
        textContainer.style.height = height + "px";
        userInput.style.width = width + "%";

        // Eingabefeld zurücksetzen
        userInput.value = "";
        userInput.disabled = false;
        userInput.focus();
        startTime = new Date();

        // Statistiken zurücksetzen
        wpmDisplay.innerText = "WPM: 0";
        errorDisplay.innerText = "Fehler: 0";
        accuracyDisplay.innerText = "Genauigkeit: 100%";

        // **Jetzt erst das Eingabefeld ausblenden**
        if (customTextInput.value.trim()) {
            customTextContainer.style.display = "none";
        }

        clearInterval(timer);
        timer = setInterval(updateStats, 500);
    });
});

function renderText() {
    let html = "";
    for (let i = 0; i < textContent.length; i++) {
        html += `<span>${textContent[i]}</span>`;
    }
    textElement.innerHTML = html;
    updateCursor(0);
}

function updateCursor(index) {
    const spans = textElement.querySelectorAll("span");
    spans.forEach(s => s.classList.remove("next-char"));
    if (spans[index]) spans[index].classList.add("next-char");
    spans[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

userInput.addEventListener("input", () => {
    const typed = userInput.value;
    const spans = textElement.querySelectorAll("span");
    let errors = 0;

    for (let i = 0; i < spans.length; i++) {
        if (i < typed.length) {
            if (typed[i] === textContent[i]) spans[i].className = "correct";
            else {
                spans[i].className = "incorrect";
                errors++;
            }
        } else spans[i].className = "";
    }

    updateCursor(typed.length);

    const elapsed = (new Date() - startTime) / 1000;
    const wordsTyped = typed.split(" ").length;
    const wpm = elapsed > 0 ? Math.round((wordsTyped / elapsed) * 60) : 0;
    const accuracy = typed.length > 0 ? Math.round(((typed.length - errors) / typed.length) * 100) : 100;

    wpmDisplay.innerText = `WPM: ${wpm}`;
    errorDisplay.innerText = `Fehler: ${errors}`;
    accuracyDisplay.innerText = `Genauigkeit: ${accuracy}%`;

    if (elapsed >= totalTime) endTest();
});

// Copy-Paste verhindern
userInput.addEventListener("paste", e => e.preventDefault());

function updateStats() {
    const elapsed = (new Date() - startTime) / 1000;
    if (elapsed >= totalTime) endTest();
}

function endTest() {
    userInput.disabled = true;
    clearInterval(timer);
}