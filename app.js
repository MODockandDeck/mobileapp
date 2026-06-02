const views = Array.from(document.querySelectorAll(".view"));
const viewButtons = Array.from(document.querySelectorAll("[data-view-target]"));

const money = new Intl.NumberFormat("en-US", {
  currency: "USD",
  maximumFractionDigits: 0,
  style: "currency",
});

const cashFlow = {
  bankBalance: 128400,
  futureExpensesOver1000: [
    { label: "Crane rental - Pier 12", amount: 8600 },
    { label: "Timber order - Oak Harbor", amount: 12400 },
    { label: "Lift components - Morgan", amount: 18250 },
  ],
  outstandingInvoices: [32800, 18700],
};

const projectDeposit = {
  customerDepositPaid: false,
  customerDepositAmount: 0,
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
  const expenseTotal = cashFlow.futureExpensesOver1000.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );
  const invoiceTotal = cashFlow.outstandingInvoices.reduce((sum, value) => sum + value, 0);
  const projectedCash = cashFlow.bankBalance - expenseTotal + invoiceTotal;

  document.querySelector("#bankBalance").textContent = money.format(cashFlow.bankBalance);
  document.querySelector("#expenseTotal").textContent = money.format(expenseTotal);
  document.querySelector("#invoiceTotal").textContent = money.format(invoiceTotal);
  document.querySelector("#cashTotal").textContent = money.format(projectedCash);
  renderFutureExpenses();
}

function renderFutureExpenses() {
  const list = document.querySelector("#futureExpenseList");
  if (!list) {
    return;
  }

  list.innerHTML = cashFlow.futureExpensesOver1000
    .map(
      (expense) => `
        <div>
          <span>${expense.label}</span>
          <strong>${money.format(expense.amount)}</strong>
        </div>
      `
    )
    .join("");
}

function getMoneyInputValue(selector) {
  const value = Number(document.querySelector(selector).value);
  return Number.isFinite(value) ? value : 0;
}

function updateCustomerDepositStatus() {
  const invoiceAmount = getMoneyInputValue("#projectInvoiceAmount");
  const paidAmount = getMoneyInputValue("#projectPaidAmount");
  const invoiceCents = Math.round(invoiceAmount * 100);
  const paidCents = Math.round(paidAmount * 100);
  const isExactHalfPayment = invoiceCents > 0 && paidCents * 2 === invoiceCents;
  const status = document.querySelector("#customerDepositStatus");

  projectDeposit.customerDepositPaid = isExactHalfPayment;
  projectDeposit.customerDepositAmount = isExactHalfPayment ? paidAmount : 0;

  status.classList.toggle("good", isExactHalfPayment);
  status.classList.toggle("needs-attention", !isExactHalfPayment && paidAmount > 0);
  status.innerHTML = isExactHalfPayment
    ? `<span>Deposit applied</span><strong>${money.format(paidAmount)} customer deposit paid</strong>`
    : `<span>Deposit not matched</span><strong>Paid amount must equal exactly 1/2 of invoice</strong>`;

  updateDockOutsourcing();
}

function upsertMacsExpense(amount, shouldShowExpense) {
  const macsLabel = "Mac's - dock outsourced deposit";
  cashFlow.futureExpensesOver1000 = cashFlow.futureExpensesOver1000.filter(
    (expense) => expense.label !== macsLabel
  );

  if (shouldShowExpense && amount > 1000) {
    cashFlow.futureExpensesOver1000.push({ label: macsLabel, amount });
  }
}

function updateDockOutsourcing() {
  const outsourced = document.querySelector("#dockOutsourced").checked;
  const totalInput = document.querySelector("#dockTotalAmount");
  const vendorPaidInput = document.querySelector("#vendorDepositPaid");
  const vendorBox = document.querySelector("#vendorDepositBox");
  const warning = document.querySelector("#vendorDepositWarning");
  const vendorDeposit = getMoneyInputValue("#dockTotalAmount") / 2;
  const vendorDepositPaid = vendorPaidInput.checked;
  const needsVendorAttention = outsourced && projectDeposit.customerDepositPaid && !vendorDepositPaid;

  totalInput.disabled = !outsourced;
  vendorPaidInput.disabled = !outsourced;
  document.querySelector("#vendorDepositAmount").textContent = money.format(vendorDeposit);

  vendorBox.classList.toggle("good", outsourced && vendorDepositPaid);
  vendorBox.classList.toggle("needs-attention", needsVendorAttention);

  if (!outsourced) {
    warning.textContent = "";
    vendorPaidInput.checked = false;
  } else if (vendorDepositPaid) {
    warning.textContent = "Mac's deposit is marked paid.";
  } else if (needsVendorAttention) {
    warning.textContent = "Customer deposit is paid. Mark Mac's vendor deposit paid or schedule it now.";
  } else {
    warning.textContent = `Mac's future expense added for ${money.format(vendorDeposit)}.`;
  }

  upsertMacsExpense(vendorDeposit, outsourced && !vendorDepositPaid);
  updateCustomerDepositStatus();
calculateCashFlow();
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

["#projectInvoiceAmount", "#projectPaidAmount"].forEach((selector) => {
  document.querySelector(selector).addEventListener("input", updateCustomerDepositStatus);
});

["#dockOutsourced", "#dockTotalAmount", "#vendorDepositPaid"].forEach((selector) => {
  document.querySelector(selector).addEventListener("input", updateDockOutsourcing);
  document.querySelector(selector).addEventListener("change", updateDockOutsourcing);
});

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
