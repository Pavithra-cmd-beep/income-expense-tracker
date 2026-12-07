
/* ==========================================
   MONEY TRACKER
   Income and Expense Tracker Application
========================================== */


/* ==========================================
   1. SELECT HTML ELEMENTS
========================================== */

// Transaction form
const transactionForm = document.getElementById("transaction-form");

// Input fields
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

// Summary elements
const totalIncomeElement = document.getElementById("total-income");
const totalExpensesElement = document.getElementById("total-expenses");
const balanceElement = document.getElementById("balance");

// Transaction history
const transactionList = document.getElementById("transaction-list");

// Empty state
const emptyMessage = document.getElementById("empty-message");

// Error message
const errorMessage = document.getElementById("error-message");

// Filter dropdown
const filterType = document.getElementById("filter-type");


/* ==========================================
   2. TRANSACTION ARRAY
========================================== */

// Load saved transactions from LocalStorage
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];


/* ==========================================
   3. SAVE TRANSACTIONS
========================================== */

const saveTransactions = () => {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

};


/* ==========================================
   4. FORM VALIDATION
========================================== */

const validateForm = () => {

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (
        description === "" ||
        amountInput.value.trim() === "" ||
        type === "" ||
        category === "" ||
        date === ""
    ) {

        errorMessage.textContent =
            "Please fill in all the fields.";

        return false;

    }

    if (!Number.isFinite(amount) || amount <= 0) {

        errorMessage.textContent =
            "Amount must be a positive number.";

        return false;

    }

    if (!["income", "expense"].includes(type)) {

        errorMessage.textContent =
            "Please select a valid transaction type.";

        return false;

    }

    const selectedDate = new Date(date + "T00:00:00");

    if (Number.isNaN(selectedDate.getTime())) {

        errorMessage.textContent =
            "Please enter a valid date.";

        return false;

    }

    errorMessage.textContent = "";

    return true;

};


/* ==========================================
   5. ADD NEW TRANSACTION
========================================== */

const addTransaction = (event) => {

    // Prevent page refresh
    event.preventDefault();

    // Check form validation
    if (!validateForm()) {

        return;

    }

    // Create transaction object
    const transaction = {

        id: Date.now(),

        description: descriptionInput.value.trim(),

        amount: Number(amountInput.value),

        type: typeInput.value,

        category: categoryInput.value,

        date: dateInput.value

    };


    // Add transaction to array
    transactions.push(transaction);


    // Save transactions
    saveTransactions();


    // Update dashboard
    updateDashboard();


    // Display success feedback
    errorMessage.style.color = "#198754";

    errorMessage.textContent =
        "Transaction added successfully!";


    // Reset form
    transactionForm.reset();

    dateInput.value = getTodayDate();

};


/* ==========================================
   6. FORMAT CURRENCY
========================================== */

const formatCurrency = (amount) => {

    return new Intl.NumberFormat("en-IN", {

        style: "currency",

        currency: "INR",

        minimumFractionDigits: 2

    }).format(amount);

};


/* ==========================================
   7. CALCULATE SUMMARY
========================================== */

const calculateSummary = () => {

    // Calculate total income
    const totalIncome = transactions

        .filter(transaction =>
            transaction.type === "income"
        )

        .reduce((total, transaction) =>
            total + transaction.amount, 0
        );


    // Calculate total expenses
    const totalExpenses = transactions

        .filter(transaction =>
            transaction.type === "expense"
        )

        .reduce((total, transaction) =>
            total + transaction.amount, 0
        );


    // Calculate balance
    const balance = totalIncome - totalExpenses;


    return {

        totalIncome,

        totalExpenses,

        balance

    };

};


/* ==========================================
   8. UPDATE DASHBOARD
========================================== */

const updateDashboard = () => {

    const {

        totalIncome,

        totalExpenses,

        balance

    } = calculateSummary();


    // Update summary cards
    totalIncomeElement.textContent =
        formatCurrency(totalIncome);

    totalExpensesElement.textContent =
        formatCurrency(totalExpenses);

    balanceElement.textContent =
        formatCurrency(balance);


    // Display transactions
    displayTransactions();

};


/* ==========================================
   9. DISPLAY TRANSACTIONS
========================================== */

const displayTransactions = () => {

    // Get selected filter
    const selectedFilter = filterType.value;


    // Filter transactions
    const filteredTransactions = transactions.filter(
        transaction => {

            return selectedFilter === "all" ||
                transaction.type === selectedFilter;

        }
    );


    // Clear previous transaction list
    transactionList.innerHTML = "";


    // Show empty message when no transactions exist
    if (transactions.length === 0) {

        transactionList.innerHTML = `

            <div id="empty-message" class="empty-message">

                <h3>No Transactions Yet!</h3>

                <p>
                    Start managing your money by adding your first transaction.
                </p>

            </div>

        `;

        return;

    }


    // Message when filter has no matching results
    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = `

            <div class="empty-message">

                <h3>No Matching Transactions</h3>

                <p>Try selecting a different filter.</p>

            </div>

        `;

        return;

    }


    // Display each transaction
    filteredTransactions.forEach(transaction => {

        const transactionElement =
            document.createElement("div");

        transactionElement.className =
            "transaction-item";


        // Determine income or expense
        const isIncome = transaction.type === "income";

        const transactionClass =
            isIncome ? "income" : "expense";

        const sign = isIncome ? "+" : "-";


        // Create transaction content
        transactionElement.innerHTML = `

            <div class="transaction-details">

                <h3></h3>

                <p>
                    ${transaction.category} |
                    ${transaction.date}
                </p>

            </div>

            <div class="transaction-actions">

                <strong class="${transactionClass}">
                    ${sign}${formatCurrency(transaction.amount)}
                </strong>

                <button
                    type="button"
                    class="delete-btn"
                    data-id="${transaction.id}"
                    aria-label="Delete ${transaction.description}"
                >
                    Delete
                </button>

            </div>

        `;


        // Safely insert user-provided description
        transactionElement.querySelector(
            ".transaction-details h3"
        ).textContent = transaction.description;


        // Add transaction to page
        transactionList.appendChild(transactionElement);

    });

};


/* ==========================================
   10. DELETE TRANSACTION
========================================== */

const deleteTransaction = (id) => {

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );


    // Save updated array
    saveTransactions();


    // Refresh dashboard
    updateDashboard();


    // Clear previous messages
    errorMessage.style.color = "#198754";

    errorMessage.textContent =
        "Transaction deleted successfully.";

};


/* ==========================================
   11. GET TODAY'S DATE
========================================== */

const getTodayDate = () => {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;

};


/* ==========================================
   12. EVENT LISTENERS
========================================== */

// Add transaction when form is submitted
transactionForm.addEventListener(
    "submit",
    addTransaction
);


// Delete transaction using event delegation
transactionList.addEventListener("click", (event) => {

    const deleteButton = event.target.closest(".delete-btn");

    if (!deleteButton || !transactionList.contains(deleteButton)) {

        return;

    }

    const transactionId = Number(
        deleteButton.dataset.id
    );

    deleteTransaction(transactionId);

});


// Filter transactions
filterType.addEventListener("change", () => {

    displayTransactions();

});


/* ==========================================
   13. INITIALIZE APPLICATION
========================================== */

// Set today's date
dateInput.value = getTodayDate();

// Display saved transactions
updateDashboard();

