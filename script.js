document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("loginBtn");
  const loginModal = document.getElementById("loginModal");
  const closeModal = document.getElementById("closeModal");
  const sendOtpBtn = document.getElementById("sendOtpBtn");
  const verifyOtpBtn = document.getElementById("verifyOtpBtn");
  const phoneInput = document.getElementById("phoneInput");
  const otpInput = document.getElementById("otpInput");
  const otpSection = document.getElementById("otpSection");

  const periodModal = document.getElementById("periodModal");
  const yearSelect = document.getElementById("yearSelect");
  const monthSelect = document.getElementById("monthSelect");
  const selectPeriodBtn = document.getElementById("selectPeriodBtn");
  const monthBtn = document.getElementById("monthBtn");

  let selectedYear = localStorage.getItem("selectedYear") ? parseInt(localStorage.getItem("selectedYear")) : null;
  let selectedMonth = localStorage.getItem("selectedMonth") ? parseInt(localStorage.getItem("selectedMonth")) : null;

  // Show login modal
  loginBtn.addEventListener("click", () => {
    loginModal.setAttribute("aria-hidden", "false");
  });

  // Close modal
  closeModal.addEventListener("click", () => {
    loginModal.setAttribute("aria-hidden", "true");
    resetLoginForm();
  });

  // Function to send OTP via Twilio
  async function handleSendOtp() {
    let phone = phoneInput.value.trim();
    if (!phone || phone.length < 10) {
      alert("Please enter a valid mobile number");
      return;
    }

    otpSection.style.display = "block";
    otpInput.focus();

    try {
      const response = await fetch("/api/sendOtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone })
      });

      const data = await response.json();
      console.log("Serverless Response:", data);

      if (data.success) {
        if (data.otp) {
          alert("OTP Generated: " + data.otp + " (Development Mode)");
        } else {
          alert("OTP Sent! Please check your phone.");
        }
      } else {
        alert("Failed to send OTP: " + data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to send OTP due to network error");
    }
  }

  // Function to verify OTP via Twilio
  async function handleVerifyOtp() {
    const enteredOtp = otpInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!enteredOtp) {
      alert("Please enter the OTP");
      return;
    }

    try {
      const response = await fetch("/api/verifyOtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone, code: enteredOtp })
      });

      const data = await response.json();
      console.log("Verify Serverless Response:", data);

      if (data.success) {
        alert("OTP Verified!");
        localStorage.setItem("loggedInUser", phone);

        if (!localStorage.getItem(phone)) {
          localStorage.setItem(phone, JSON.stringify({
            currentMonthTransactions: [],
            archivedMonths: {},
            budgets: {}
          }));
        }

        loginModal.setAttribute("aria-hidden", "true");
        resetLoginForm();
        showPeriodSelection();
      } else {
        alert("Incorrect OTP. Try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to verify OTP due to network error");
    }
  }

  // Bind buttons
  sendOtpBtn.addEventListener("click", handleSendOtp);
  verifyOtpBtn.addEventListener("click", handleVerifyOtp);

  // Reset modal UI
  function resetLoginForm() {
    phoneInput.value = "";
    otpInput.value = "";
    otpSection.style.display = "none";
  }

  // Load dashboard data
  function loadUserData(year, month) {
    const phone = localStorage.getItem("loggedInUser");
    if (!phone) return;

    const userData = JSON.parse(localStorage.getItem(phone));
    const incomeValue = document.getElementById("incomeValue");
    const expenseValue = document.getElementById("expenseValue");
    const balanceValue = document.getElementById("balanceValue");
    const historySummary = document.getElementById("historySummary");

    let transactions = [];
    if (year && month) {
      const periodKey = `${year}-${month.toString().padStart(2, '0')}`;
      if (userData.archivedMonths[periodKey]) {
        transactions = userData.archivedMonths[periodKey];
      } else if (new Date().getFullYear() === year && new Date().getMonth() + 1 === month) {
        transactions = userData.currentMonthTransactions;
      }
    } else {
      transactions = userData.currentMonthTransactions;
    }

    const totalIncome = transactions.filter(t => t.type === "Income").reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === "Expense").reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpense;

    incomeValue.textContent = "₹" + totalIncome;
    expenseValue.textContent = "₹" + totalExpense;
    balanceValue.textContent = "₹" + balance;

    historySummary.textContent = transactions.length === 0 ? "No transactions yet" : "Tap to view history";
  }

  // Auto-load data if logged in
  if (localStorage.getItem("loggedInUser")) {
    loadUserData(null, null);
  }

  // Show period selection modal
  function showPeriodSelection() {
    const currentYear = new Date().getFullYear();
    yearSelect.innerHTML = '';
    for (let year = currentYear - 5; year <= currentYear + 1; year++) {
      const option = document.createElement('option');
      option.value = year;
      option.textContent = year;
      if (year === currentYear) option.selected = true;
      yearSelect.appendChild(option);
    }
    monthSelect.value = new Date().getMonth() + 1;
    periodModal.setAttribute("aria-hidden", "false");
  }

  selectPeriodBtn.addEventListener('click', () => {
    selectedYear = parseInt(yearSelect.value);
    selectedMonth = parseInt(monthSelect.value);
    localStorage.setItem("selectedYear", selectedYear);
    localStorage.setItem("selectedMonth", selectedMonth);
    periodModal.setAttribute("aria-hidden", "true");
    loadUserData(selectedYear, selectedMonth);
  });

  monthBtn.addEventListener('click', showPeriodSelection);

  // Navigation
  document.getElementById('cardIncome').addEventListener('click', () => window.location.href = 'income.html');
  document.getElementById('cardExpense').addEventListener('click', () => window.location.href = 'expense.html');
  document.getElementById('cardHistory').addEventListener('click', () => window.location.href = 'history.html');
});
