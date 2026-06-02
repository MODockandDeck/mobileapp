const views = Array.from(document.querySelectorAll(".view"));
const viewButtons = Array.from(document.querySelectorAll("[data-view-target]"));

const money = new Intl.NumberFormat("en-US", {
  currency: "USD",
  maximumFractionDigits: 0,
  style: "currency",
});

const cashFlow = {
  bankBalance: 128400,
  futureExpensesOver1000: [8600, 12400, 18250],
  outstandingInvoices: [32800, 18700],
};

function setActiveView(viewId) {
  views.forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });

  viewButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.viewTarget === viewId);
  });

  const activeTitle = document.querySelector(`#${viewId} h2`);
  if (activeTitle) {
    activeTitle.setAttribute("tabindex", "-1");
    activeTitle.focus({ preventScroll: true });
  }
}

function calculateCashFlow() {
  const expenseTotal = cashFlow.futureExpensesOver1000.reduce((sum, value) => sum + value, 0);
  const invoiceTotal = cashFlow.outstandingInvoices.reduce((sum, value) => sum + value, 0);
  const projectedCash = cashFlow.bankBalance - expenseTotal + invoiceTotal;

  document.querySelector("#bankBalance").textContent = money.format(cashFlow.bankBalance);
  document.querySelector("#expenseTotal").textContent = money.format(expenseTotal);
  document.querySelector("#invoiceTotal").textContent = money.format(invoiceTotal);
  document.querySelector("#cashTotal").textContent = money.format(projectedCash);
}

function showTemporaryMessage(element, message) {
  element.textContent = message;
  window.setTimeout(() => {
    element.textContent = "";
  }, 3800);
}

function createAiTasks(note) {
  const cleanNote = note.trim();
  if (!cleanNote) {
    return [
      "Capture a voice note or type the field update.",
      "AI will extract owners, next steps, and due dates.",
    ];
  }

  return [
    "Zach: call supplier and confirm riprap delivery by Thursday.",
    "PM: upload shoreline inspection photo to the Pier 12 permit task.",
    "Office: add delivery date to the task list and flag schedule risk if missed.",
  ];
}

function renderAiTasks(tasks) {
  const output = document.querySelector("#aiOutput");
  output.innerHTML = `
    <ul>
      ${tasks.map((task) => `<li>${task}</li>`).join("")}
    </ul>
  `;
}

function addGeneratedTask() {
  const taskList = document.querySelector("#taskList");
  const row = document.createElement("label");
  row.className = "task-row";
  row.innerHTML = `
    <input type="checkbox" />
    <span>Confirm supplier delivery window</span>
    <input aria-label="Confirm supplier delivery window deadline" type="date" value="2026-06-06" />
  `;
  taskList.prepend(row);
}

viewButtons.forEach((button) => {
  button.addEventListener("click", () => setActiveView(button.dataset.viewTarget));
});

document.querySelector("#syncButton").addEventListener("click", (event) => {
  event.currentTarget.innerHTML = '<span class="sync-dot" aria-hidden="true"></span>Synced just now';
});

document.querySelector("#timeForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const crew = form.get("crew");
  const assignment = form.get("assignment");
  const hours = form.get("hours");
  showTemporaryMessage(
    document.querySelector("#timeFeedback"),
    `${hours} hours saved for ${crew} on ${assignment}.`
  );
});

document.querySelector("#pricingForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const item = form.get("item") || "New pricing item";
  showTemporaryMessage(
    document.querySelector("#pricingFeedback"),
    `${item} added as a draft pricing item.`
  );
  event.currentTarget.reset();
});

document.querySelector("#addTaskButton").addEventListener("click", addGeneratedTask);

document.querySelector("#aiButton").addEventListener("click", () => {
  const note = document.querySelector("#voiceInput").value;
  renderAiTasks(createAiTasks(note));
});

document.querySelector("#voiceButton").addEventListener("click", (event) => {
  const input = document.querySelector("#voiceInput");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    input.value =
      "Need Zach to call supplier, confirm riprap delivery, and send permit photo by Thursday.";
    renderAiTasks(createAiTasks(input.value));
    event.currentTarget.textContent = "Sample voice note added";
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  event.currentTarget.textContent = "Listening...";
  recognition.start();

  recognition.addEventListener("result", (recognitionEvent) => {
    input.value = recognitionEvent.results[0][0].transcript;
    renderAiTasks(createAiTasks(input.value));
  });

  recognition.addEventListener("end", () => {
    event.currentTarget.textContent = "Start voice input";
  });
});

calculateCashFlow();
