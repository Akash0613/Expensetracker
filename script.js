document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("loginBtn");
  const loginModal = document.getElementById("loginModal");
  const closeModal = document.getElementById("closeModal");
  const sendOtpBtn = document.getElementById("sendOtpBtn");
  const verifyOtpBtn = document.getElementById("verifyOtpBtn");
  const phoneInput = document.getElementById("phoneInput");
  const otpInput = document.getElementById("otpInput");
  const otpSection = document.getElementById("otpSection");

  // Check if user is logged in
  const currentUser = sessionStorage.getItem("currentUser");
  if (currentUser) {
    // Show logout button
    loginBtn.textContent = "🔒";
    loginBtn.setAttribute("aria-label", "Logout");
  } else {
    // Show login button
    loginBtn.textContent = "🔒";
    loginBtn.setAttribute("aria-label", "Login");
  }

  const periodModal = document.getElementById("periodModal");
  const yearSelect = document.getElementById("yearSelect");
  const monthSelect = document.getElementById("monthSelect");
  const selectPeriodBtn = document.getElementById("selectPeriodBtn");
  const monthBtn = document.getElementById("monthBtn");

  let selectedYear = localStorage.getItem("selectedYear") ? parseInt(localStorage.getItem("selectedYear")) : null;
  let selectedMonth = localStorage.getItem("selectedMonth") ? parseInt(localStorage.getItem("selectedMonth")) : null;

  // Show appropriate modal based on login status
  loginBtn.addEventListener("click", () => {
    const currentUser = sessionStorage.getItem("currentUser");
    if (currentUser) {
      // Show already logged in modal
      const loggedInMessage = document.getElementById("loggedInMessage");
      loggedInMessage.textContent = `You are already logged in as ${currentUser}`;
      document.getElementById("alreadyLoggedInModal").setAttribute("aria-hidden", "false");
    } else {
      // Show login modal
      loginModal.setAttribute("aria-hidden", "false");
    }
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
        sessionStorage.setItem("currentUser", phone);
        localStorage.setItem("currentUser", phone);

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
    const phone = sessionStorage.getItem("currentUser");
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
  if (sessionStorage.getItem("currentUser")) {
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

  // Handle already logged in modal buttons
  document.getElementById('logoutBtn').addEventListener('click', () => {
    sessionStorage.removeItem("currentUser");
    document.getElementById("alreadyLoggedInModal").setAttribute("aria-hidden", "true");
    // Show login modal after logout
    loginModal.setAttribute("aria-hidden", "false");
    // Update button state
    loginBtn.setAttribute("aria-label", "Login");
  });

  document.getElementById('cancelBtn').addEventListener('click', () => {
    document.getElementById("alreadyLoggedInModal").setAttribute("aria-hidden", "true");
  });

  // Navigation
  document.getElementById('cardIncome').addEventListener('click', () => window.location.href = 'income.html');
  document.getElementById('cardExpense').addEventListener('click', () => window.location.href = 'expense.html');
  document.getElementById('cardHistory').addEventListener('click', () => window.location.href = 'history.html');

  // Export to Excel functionality
  const exportBtn = document.getElementById('exportBtn');
  exportBtn.addEventListener('click', exportToExcel);

  function exportToExcel() {
    const phone = sessionStorage.getItem("currentUser");
    if (!phone) {
      alert("Please log in to export transactions.");
      return;
    }

    const userData = JSON.parse(localStorage.getItem(phone));
    let transactions = [];

    // Determine the selected month and year
    let year = selectedYear;
    let month = selectedMonth;

    if (!year || !month) {
      // If no period selected, use current month
      const now = new Date();
      year = now.getFullYear();
      month = now.getMonth() + 1;
    }

    const periodKey = `${year}-${month.toString().padStart(2, '0')}`;
    if (userData.archivedMonths[periodKey]) {
      transactions = userData.archivedMonths[periodKey];
    } else if (new Date().getFullYear() === year && new Date().getMonth() + 1 === month) {
      transactions = userData.currentMonthTransactions;
    }

    if (transactions.length === 0) {
      alert("No transactions found for the selected month.");
      return;
    }

    // Prepare data for Excel
    const data = transactions.map(t => ({
      Date: t.date,
      Type: t.type,
      Amount: t.amount,
      Category: t.category,
      Notes: t.title // Assuming 'title' is the notes field
    }));

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(data);

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transactions");

    // Generate filename
    const monthNames = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"];
    const monthName = monthNames[month - 1];
    const filename = `Transaction_History_${monthName}_${year}.xlsx`;

    // Download the file
    XLSX.writeFile(wb, filename);
  }

  // Chart modal functionality
  const chartBtn = document.getElementById('chartBtn');
  const chartModal = document.getElementById('chartModal');
  const closeChartModal = document.getElementById('closeChartModal');
  const chartTypeSelect = document.getElementById('chartTypeSelect');
  const chartCanvas = document.getElementById('chartCanvas');

  let chartInstance = null;

  chartBtn.addEventListener('click', () => {
    const phone = sessionStorage.getItem("currentUser");
    if (!phone) {
      alert("Please log in to view charts.");
      return;
    }
    showChartModal();
  });

  closeChartModal.addEventListener('click', () => {
    hideChartModal();
  });

  chartModal.addEventListener('click', (e) => {
    if (e.target === chartModal) {
      hideChartModal();
    }
  });

  chartTypeSelect.addEventListener('change', () => {
    renderChart();
  });

  function showChartModal() {
    chartModal.setAttribute('aria-hidden', 'false');
    renderChart();
  }

  function hideChartModal() {
    chartModal.setAttribute('aria-hidden', 'true');
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
  }

  function getChartData() {
    const phone = sessionStorage.getItem("currentUser");
    if (!phone) return { income: 0, expense: 0 };

    const userData = JSON.parse(localStorage.getItem(phone));
    let transactions = [];

    let year = selectedYear;
    let month = selectedMonth;

    if (!year || !month) {
      const now = new Date();
      year = now.getFullYear();
      month = now.getMonth() + 1;
    }

    const periodKey = `${year}-${month.toString().padStart(2, '0')}`;
    if (userData.archivedMonths[periodKey]) {
      transactions = userData.archivedMonths[periodKey];
    } else if (new Date().getFullYear() === year && new Date().getMonth() + 1 === month) {
      transactions = userData.currentMonthTransactions;
    }

    const totalIncome = transactions.filter(t => t.type === "Income").reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === "Expense").reduce((sum, t) => sum + t.amount, 0);

    return { income: totalIncome, expense: totalExpense };
  }

  function renderChart() {
    const data = getChartData();
    const ctx = chartCanvas.getContext('2d');

    if (chartInstance) {
      chartInstance.destroy();
    }

    const chartType = chartTypeSelect.value;
    const config = {
      type: chartType,
      data: {
        labels: ['Income', 'Expense'],
        datasets: [{
          label: 'Amount (₹)',
          data: [data.income, data.expense],
          backgroundColor: [
            'rgba(40, 167, 69, 0.8)', // Green for Income
            'rgba(220, 53, 69, 0.8)'  // Red for Expense
          ],
          borderColor: [
            'rgba(40, 167, 69, 1)',
            'rgba(220, 53, 69, 1)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: true,
            text: 'Income vs Expense'
          }
        },
        scales: chartType === 'bar' ? {
          y: {
            beginAtZero: true
          }
        } : {}
      }
    };

    chartInstance = new Chart(ctx, config);
  }
});
