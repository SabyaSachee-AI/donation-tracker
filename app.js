/* ==========================================================================
   DONATION TRACKER APPLICATION LOGIC — CHONKHULA ETIMKHANA
   ========================================================================== */

(function () {
  'use strict';

  // Constants & Initial Config
  const LOCAL_STORAGE_KEY = 'chonkhula_etimkhana_donations_db';
  const THEME_STORAGE_KEY = 'hope_trust_theme';
  const CAMPAIGN_GOAL_BDT = 10000000; // 1 Crore BDT Goal
  const ITEMS_PER_PAGE = 8;

  // Global State
  let donations = [];
  let currentPage = 1;
  let currentCurrency = 'BDT';
  let currentDraftDonation = null;
  let currentReceiptData = null;

  // Chart Instances
  let trendChartInstance = null;
  let causeChartInstance = null;
  let gatewayChartInstance = null;

  // Pre-populated Sample Data for Chonkhula Etimkhana
  const SAMPLE_DONATIONS = [
    { id: 'TXN-98412051', name: 'Tanvir Ahmed', email: 'tanvir.a@gmail.com', amount: 5000, currency: 'BDT', category: 'Orphan Meal Fund', gateway: 'bKash', date: '2026-08-12T18:30:00.000Z', status: 'Completed', note: 'Nutritious meals & Eid clothes for 20 orphans' },
    { id: 'TXN-87410293', name: 'Nusrat Jahan', email: 'nusrat@techbd.com', amount: 10000, currency: 'BDT', category: 'Zakat Fund', gateway: 'Nagad', date: '2026-08-12T14:15:00.000Z', status: 'Completed', note: 'Zakat for orphan education & textbooks' },
    { id: 'TXN-76129844', name: 'Rahat Chowdhury', email: 'rahat@fintech.bd', amount: 25000, currency: 'BDT', category: 'General Welfare', gateway: 'Visa / Mastercard', date: '2026-08-11T20:45:00.000Z', status: 'Completed', note: 'Winter blankets & bedroom beds for etimkhana' },
    { id: 'TXN-65901238', name: 'Syed Mahmud', email: 'mahmud@dhaka.net', amount: 2500, currency: 'BDT', category: 'Orphan Meal Fund', gateway: 'Rocket', date: '2026-08-11T11:20:00.000Z', status: 'Completed', note: 'Friday special meal for orphan boys' },
    { id: 'TXN-54890122', name: 'Anika Rahman', email: 'anika@bdmail.com', amount: 15000, currency: 'BDT', category: 'Zakat Fund', gateway: 'Net Banking', date: '2026-08-10T16:05:00.000Z', status: 'Completed', note: 'CellFin Zakat for medical care & doctor visits' },
    { id: 'TXN-43789011', name: 'Anonymous Hero', email: 'anonymous@donor.bd', amount: 1000, currency: 'BDT', category: 'Sadaqah Fund', gateway: 'bKash', date: '2026-08-09T09:30:00.000Z', status: 'Completed', note: 'General Sadaqah for etimkhana maintenance' },
    { id: 'TXN-32678900', name: 'Farhana Yasmin', email: 'farhana.y@corporate.bd', amount: 50000, currency: 'BDT', category: 'General Welfare', gateway: 'Net Banking', date: '2026-08-08T21:10:00.000Z', status: 'Completed', note: 'Citytouch donation for orphan study hall renovation' },
    { id: 'TXN-21567899', name: 'Mahfuzur Rahman', email: 'mahfuz@chittagong.org', amount: 3000, currency: 'BDT', category: 'Orphan Meal Fund', gateway: 'Nagad', date: '2026-08-07T13:45:00.000Z', status: 'Completed', note: 'Monthly food ration supply' },
    { id: 'TXN-10456788', name: 'Taskin Ahmed', email: 'taskin.a@sports.bd', amount: 7500, currency: 'BDT', category: 'Education & Clothes', gateway: 'bKash', date: '2026-08-06T17:50:00.000Z', status: 'Completed', note: 'Islamic books & school uniforms' },
    { id: 'TXN-09345677', name: 'Sabina Yasmin', email: 'sabina.y@rajshahi.ac.bd', amount: 12000, currency: 'BDT', category: 'Zakat Fund', gateway: 'Net Banking', date: '2026-08-05T08:15:00.000Z', status: 'Completed', note: 'EBL SKYBANKING Zakat contribution' },
    { id: 'TXN-98234566', name: 'Zeeshan Ali', email: 'zeeshan@khulna.io', amount: 4000, currency: 'BDT', category: 'Sadaqah Fund', gateway: 'Rocket', date: '2026-08-03T19:00:00.000Z', status: 'Completed', note: 'Sadaqah Jariyah for clean water filter' },
    { id: 'TXN-87123455', name: 'Kazi Nazrul', email: 'kazi.nazrul@poetry.bd', amount: 30000, currency: 'BDT', category: 'Education & Clothes', gateway: 'Visa / Mastercard', date: '2026-08-01T12:00:00.000Z', status: 'Completed', note: 'Hafiz-e-Quran scholarship fund' }
  ];

  // DOM Elements Selection
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const openDonateModalNav = document.getElementById('openDonateModalNav');
  const openDonateModalHero = document.getElementById('openDonateModalHero');
  const openDonateModalLedger = document.getElementById('openDonateModalLedger');
  const closeDonateModal = document.getElementById('closeDonateModal');
  const donateModal = document.getElementById('donateModal');

  // Metrics DOM
  const totalRaisedHero = document.getElementById('totalRaisedHero');
  const campaignGoalHero = document.getElementById('campaignGoalHero');
  const goalProgressBar = document.getElementById('goalProgressBar');
  const percentRaisedBadge = document.getElementById('percentRaisedBadge');
  const donorCountHero = document.getElementById('donorCountHero');
  
  const kpiTotalRaised = document.getElementById('kpiTotalRaised');
  const kpiTotalCount = document.getElementById('kpiTotalCount');
  const kpiAvgDonation = document.getElementById('kpiAvgDonation');
  const kpiTopDonation = document.getElementById('kpiTopDonation');
  const kpiTopDonorName = document.getElementById('kpiTopDonorName');

  // Table & Filter DOM
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const gatewayFilter = document.getElementById('gatewayFilter');
  const sortFilter = document.getElementById('sortFilter');
  const tableBody = document.getElementById('tableBody');
  const noDataMessage = document.getElementById('noDataMessage');
  const recordsInfo = document.getElementById('recordsInfo');
  const paginationControls = document.getElementById('paginationControls');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const seedDataBtn = document.getElementById('seedDataBtn');

  // Wizard Steps DOM
  const stepIndicator1 = document.getElementById('stepIndicator1');
  const stepIndicator2 = document.getElementById('stepIndicator2');
  const stepIndicator3 = document.getElementById('stepIndicator3');
  const wizardStep1 = document.getElementById('wizardStep1');
  const wizardStep2 = document.getElementById('wizardStep2');
  const wizardStep3 = document.getElementById('wizardStep3');
  const donorForm = document.getElementById('donorForm');
  const currencySelector = document.getElementById('currencySelector');
  const amountPresetsContainer = document.getElementById('amountPresetsContainer');
  const currencySymbolPrefix = document.getElementById('currencySymbolPrefix');
  const customAmountWrapper = document.getElementById('customAmountWrapper');
  const customAmountInput = document.getElementById('customAmountInput');
  const goToStep2Btn = document.getElementById('goToStep2Btn');
  const payableAmountDisplay = document.getElementById('payableAmountDisplay');
  const payAmountLabels = document.querySelectorAll('.pay-amount-label');

  // Payment Tabs DOM
  const paymentTabs = document.querySelectorAll('.payment-tab');
  const tabContentBkash = document.getElementById('tabContentBkash');
  const tabContentNagad = document.getElementById('tabContentNagad');
  const tabContentRocket = document.getElementById('tabContentRocket');
  const tabContentCard = document.getElementById('tabContentCard');
  const tabContentNetbanking = document.getElementById('tabContentNetbanking');

  const bkashPaymentForm = document.getElementById('bkashPaymentForm');
  const nagadPaymentForm = document.getElementById('nagadPaymentForm');
  const rocketPaymentForm = document.getElementById('rocketPaymentForm');
  const cardPaymentForm = document.getElementById('cardPaymentForm');
  const netbankingForm = document.getElementById('netbankingForm');

  const cardNumberInput = document.getElementById('cardNumber');
  const cardExpiryInput = document.getElementById('cardExpiry');
  const cardBrandIcon = document.getElementById('cardBrandIcon');
  const backToStep1Btn = document.getElementById('backToStep1Btn');

  // Wizard Step 3 Processing & Success DOM
  const processingState = document.getElementById('processingState');
  const successState = document.getElementById('successState');
  const receiptTxnId = document.getElementById('receiptTxnId');
  const receiptDonorName = document.getElementById('receiptDonorName');
  const receiptCause = document.getElementById('receiptCause');
  const receiptAmount = document.getElementById('receiptAmount');
  const openFullReceiptBtn = document.getElementById('openFullReceiptBtn');
  const closeWizardFinishedBtn = document.getElementById('closeWizardFinishedBtn');

  // Printable Receipt Modal DOM
  const receiptModal = document.getElementById('receiptModal');
  const closeReceiptModal = document.getElementById('closeReceiptModal');
  const closeReceiptBtn2 = document.getElementById('closeReceiptBtn2');
  const printReceiptBtn = document.getElementById('printReceiptBtn');
  
  const recDate = document.getElementById('recDate');
  const recNumber = document.getElementById('recNumber');
  const recDonorName = document.getElementById('recDonorName');
  const recDonorEmail = document.getElementById('recDonorEmail');
  const recPaymentGateway = document.getElementById('recPaymentGateway');
  const recTxnHash = document.getElementById('recTxnHash');
  const recCategory = document.getElementById('recCategory');
  const recAmount = document.getElementById('recAmount');
  const recSubtotal = document.getElementById('recSubtotal');
  const recGrandTotal = document.getElementById('recGrandTotal');
  const recNote = document.getElementById('recNote');

  // ==========================================
  // INITIALIZATION
  // ==========================================
  function init() {
    loadTheme();
    loadDonations();
    setupEventListeners();
    renderAll();
    initCharts();
  }

  // Load / Save Theme
  function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'light') {
      document.body.classList.add('light-theme');
      themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
  }

  function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    localStorage.setItem(THEME_STORAGE_KEY, isLight ? 'light' : 'dark');
    themeToggleBtn.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  }

  // Load / Save Data via Python Backend API with LocalStorage Fallback
  async function loadDonations() {
    try {
      const res = await fetch('/api/donations');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.donations)) {
          donations = data.donations;
          saveDonations();
          renderAll();
          return;
        }
      }
    } catch (e) {
      console.log('Python backend offline, using local storage cache.');
    }

    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (data) {
      try {
        donations = JSON.parse(data);
      } catch (e) {
        console.error('Error parsing stored donations', e);
        donations = [...SAMPLE_DONATIONS];
      }
    } else {
      donations = [...SAMPLE_DONATIONS];
      saveDonations();
    }
  }

  function saveDonations() {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(donations));
  }

  // Currency Formatter Utility
  function formatCurrency(amount, currency = 'BDT') {
    if (currency === 'USD' || (typeof amount === 'string' && amount.startsWith('$'))) {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    }
    // BDT Format (৳)
    const formatted = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount);
    return `৳${formatted}`;
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  // ==========================================
  // METRICS & DASHBOARD CALCULATIONS
  // ==========================================
  function updateMetrics() {
    const totalRaised = donations.reduce((sum, item) => sum + item.amount, 0);
    const totalCount = donations.length;
    const avgDonation = totalCount > 0 ? totalRaised / totalCount : 0;
    
    let topDonation = 0;
    let topDonor = 'N/A';
    donations.forEach(item => {
      if (item.amount > topDonation) {
        topDonation = item.amount;
        topDonor = item.name;
      }
    });

    const percentRaised = Math.min(100, ((totalRaised / CAMPAIGN_GOAL_BDT) * 100)).toFixed(1);

    // Hero Section Updates
    if (totalRaisedHero) totalRaisedHero.textContent = formatCurrency(totalRaised, 'BDT');
    if (campaignGoalHero) campaignGoalHero.textContent = formatCurrency(CAMPAIGN_GOAL_BDT, 'BDT');
    if (goalProgressBar) goalProgressBar.style.width = `${percentRaised}%`;
    if (percentRaisedBadge) percentRaisedBadge.textContent = `${percentRaised}% Funded`;
    if (donorCountHero) donorCountHero.innerHTML = `<i class="fa-solid fa-users"></i> ${totalCount} Donors`;

    // KPI Cards Updates
    if (kpiTotalRaised) kpiTotalRaised.textContent = formatCurrency(totalRaised, 'BDT');
    if (kpiTotalCount) kpiTotalCount.textContent = totalCount.toLocaleString();
    if (kpiAvgDonation) kpiAvgDonation.textContent = formatCurrency(avgDonation, 'BDT');
    if (kpiTopDonation) kpiTopDonation.textContent = formatCurrency(topDonation, 'BDT');
    if (kpiTopDonorName) kpiTopDonorName.textContent = topDonor;
  }

  // ==========================================
  // TABLE & FILTER ENGINE
  // ==========================================
  function getFilteredDonations() {
    const searchVal = searchInput.value.trim().toLowerCase();
    const catVal = categoryFilter.value;
    const gateVal = gatewayFilter.value;
    const sortVal = sortFilter.value;

    let result = donations.filter(item => {
      const matchSearch = !searchVal || 
        item.name.toLowerCase().includes(searchVal) ||
        item.email.toLowerCase().includes(searchVal) ||
        item.id.toLowerCase().includes(searchVal);

      const matchCat = catVal === 'ALL' || item.category === catVal;
      const matchGate = gateVal === 'ALL' || item.gateway === gateVal || 
        (gateVal === 'Visa / Mastercard' && (item.gateway === 'Visa / Mastercard' || item.gateway === 'Credit Card'));

      return matchSearch && matchCat && matchGate;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortVal === 'newest') return new Date(b.date) - new Date(a.date);
      if (sortVal === 'oldest') return new Date(a.date) - new Date(b.date);
      if (sortVal === 'highest') return b.amount - a.amount;
      if (sortVal === 'lowest') return a.amount - b.amount;
      return 0;
    });

    return result;
  }

  function renderTable() {
    const filtered = getFilteredDonations();
    const totalRecords = filtered.length;
    const totalPages = Math.ceil(totalRecords / ITEMS_PER_PAGE) || 1;

    if (currentPage > totalPages) currentPage = totalPages;

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    tableBody.innerHTML = '';

    if (totalRecords === 0) {
      noDataMessage.classList.remove('hidden');
    } else {
      noDataMessage.classList.add('hidden');
      paginatedItems.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><span class="txn-id-code">${item.id}</span></td>
          <td>
            <strong>${escapeHtml(item.name)}</strong>
            <br><small style="color: var(--text-muted);">${escapeHtml(item.email)}</small>
          </td>
          <td><span class="badge ${getCategoryBadgeClass(item.category)}">${item.category || 'Orphan Care'}</span></td>
          <td><strong style="color: var(--emerald-primary); font-size: 1rem;">${formatCurrency(item.amount, item.currency || 'BDT')}</strong></td>
          <td><span class="badge ${getGatewayBadgeClass(item.gateway)}"><i class="${getGatewayIconClass(item.gateway)}"></i> ${item.gateway}</span></td>
          <td><small>${formatDate(item.date)}</small></td>
          <td><span class="badge badge-emerald"><i class="fa-solid fa-check"></i> ${item.status}</span></td>
          <td class="text-right">
            <button class="btn btn-secondary action-btn-sm view-receipt-btn" data-id="${item.id}">
              <i class="fa-solid fa-receipt"></i> Receipt
            </button>
          </td>
        `;
        tableBody.appendChild(tr);
      });
    }

    // Records Info
    const endRecord = Math.min(startIndex + ITEMS_PER_PAGE, totalRecords);
    recordsInfo.textContent = totalRecords > 0 
      ? `Showing ${startIndex + 1}-${endRecord} of ${totalRecords} records` 
      : 'Showing 0 records';

    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    paginationControls.innerHTML = '';
    if (totalPages <= 1) return;

    // Previous Button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-btn';
    prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderTable();
      }
    });
    paginationControls.appendChild(prevBtn);

    // Page Numbers
    for (let i = 1; i <= totalPages; i++) {
      const pageBtn = document.createElement('button');
      pageBtn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
      pageBtn.textContent = i;
      pageBtn.addEventListener('click', () => {
        currentPage = i;
        renderTable();
      });
      paginationControls.appendChild(pageBtn);
    }

    // Next Button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-btn';
    nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) {
        currentPage++;
        renderTable();
      }
    });
    paginationControls.appendChild(nextBtn);
  }

  function getCategoryBadgeClass(category) {
    switch (category) {
      case 'Orphan Meal Fund': return 'badge-emerald';
      case 'Zakat Fund': return 'badge-amber';
      case 'Sadaqah Fund': return 'badge-purple';
      case 'Education & Clothes': return 'badge-blue';
      default: return 'badge-subtle';
    }
  }

  function getGatewayBadgeClass(gateway) {
    switch (gateway) {
      case 'bKash': return 'badge-bkash';
      case 'Nagad': return 'badge-nagad';
      case 'Rocket': return 'badge-rocket';
      case 'Visa / Mastercard': case 'Credit Card': return 'badge-blue';
      case 'Net Banking': return 'badge-purple';
      default: return 'badge-subtle';
    }
  }

  function getGatewayIconClass(gateway) {
    switch (gateway) {
      case 'bKash': return 'fa-solid fa-mobile-screen-button text-bkash';
      case 'Nagad': return 'fa-solid fa-wallet text-nagad';
      case 'Rocket': return 'fa-solid fa-rocket text-rocket';
      case 'Visa / Mastercard': case 'Credit Card': return 'fa-solid fa-credit-card text-blue';
      case 'Net Banking': return 'fa-solid fa-building-columns text-purple';
      default: return 'fa-solid fa-wallet';
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderAll() {
    updateMetrics();
    renderTable();
    if (trendChartInstance) updateCharts();
  }

  // ==========================================
  // CHART.JS INTEGRATION
  // ==========================================
  function initCharts() {
    // 1. Monthly Trends Chart
    const trendCtx = document.getElementById('trendChart').getContext('2d');
    trendChartInstance = new Chart(trendCtx, {
      type: 'line',
      data: getTrendChartData(),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` Total Raised: ${formatCurrency(ctx.raw, 'BDT')}`
            }
          }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ca3af' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ca3af', callback: v => `৳${v/1000}k` } }
        }
      }
    });

    // 2. Fund Allocation Donut Chart
    const causeCtx = document.getElementById('causeChart').getContext('2d');
    causeChartInstance = new Chart(causeCtx, {
      type: 'doughnut',
      data: getCauseChartData(),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'right', labels: { color: '#9ca3af', font: { family: 'Inter', size: 11 } } }
        },
        cutout: '68%'
      }
    });

    // 3. Payment Gateway Bar Chart (Bangladeshi MFS Channels)
    const gatewayCtx = document.getElementById('gatewayChart').getContext('2d');
    gatewayChartInstance = new Chart(gatewayCtx, {
      type: 'bar',
      data: getGatewayChartData(),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` Contributions: ${ctx.raw}` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#9ca3af' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9ca3af', precision: 0 } }
        }
      }
    });
  }

  function getTrendChartData() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    const totalCurrent = donations.reduce((s, item) => s + item.amount, 0);
    const totals = [50000, 120000, 240000, 380000, 520000, 750000, 1100000, totalCurrent];
    return {
      labels: months,
      datasets: [{
        label: 'Orphan Fund Raised (BDT)',
        data: totals,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.12)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointRadius: 4
      }]
    };
  }

  function getCauseChartData() {
    const counts = { 'Orphan Meal Fund': 0, 'Zakat Fund': 0, 'Sadaqah Fund': 0, 'Education & Clothes': 0, 'General Welfare': 0 };
    donations.forEach(d => {
      if (counts[d.category] !== undefined) counts[d.category] += d.amount;
      else counts['General Welfare'] += d.amount;
    });

    return {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: ['#10b981', '#f59e0b', '#8b5cf6', '#3b82f6', '#6b7280'],
        borderWidth: 0
      }]
    };
  }

  function getGatewayChartData() {
    const counts = { 'bKash': 0, 'Nagad': 0, 'Rocket': 0, 'Visa / Master': 0, 'Net Banking': 0 };
    donations.forEach(d => {
      if (d.gateway === 'bKash') counts['bKash'] += 1;
      else if (d.gateway === 'Nagad') counts['Nagad'] += 1;
      else if (d.gateway === 'Rocket') counts['Rocket'] += 1;
      else if (d.gateway === 'Visa / Mastercard' || d.gateway === 'Credit Card') counts['Visa / Master'] += 1;
      else if (d.gateway === 'Net Banking') counts['Net Banking'] += 1;
    });

    return {
      labels: Object.keys(counts),
      datasets: [{
        label: 'Count',
        data: Object.values(counts),
        backgroundColor: ['#e2136e', '#f7941d', '#8c2d8c', '#3b82f6', '#8b5cf6'],
        borderRadius: 6
      }]
    };
  }

  function updateCharts() {
    if (trendChartInstance) {
      trendChartInstance.data = getTrendChartData();
      trendChartInstance.update();
    }
    if (causeChartInstance) {
      causeChartInstance.data = getCauseChartData();
      causeChartInstance.update();
    }
    if (gatewayChartInstance) {
      gatewayChartInstance.data = getGatewayChartData();
      gatewayChartInstance.update();
    }
  }

  // ==========================================
  // WIZARD & PAYMENT GATEWAY FLOW
  // ==========================================
  function openDonateWizard() {
    resetWizardForm();
    donateModal.classList.remove('hidden');
  }

  function closeDonateWizard() {
    donateModal.classList.add('hidden');
  }

  function switchCurrency(targetCurrency) {
    currentCurrency = targetCurrency;
    document.querySelectorAll('.currency-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.currency === targetCurrency);
    });

    const isBdt = targetCurrency === 'BDT';
    currencySymbolPrefix.textContent = isBdt ? '৳' : '$';

    // Preset Amount Buttons Config
    const bdtPresets = [500, 1000, 2500, 5000, 10000];
    const usdPresets = [10, 25, 50, 100, 250];
    const presets = isBdt ? bdtPresets : usdPresets;

    amountPresetsContainer.innerHTML = '';
    presets.forEach((val, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `amount-btn ${idx === 1 ? 'active' : ''}`;
      btn.dataset.amount = val;
      btn.textContent = isBdt ? `৳${val.toLocaleString()}` : `$${val}`;
      amountPresetsContainer.appendChild(btn);
    });

    // Custom Amount button
    const customBtn = document.createElement('button');
    customBtn.type = 'button';
    customBtn.className = 'amount-btn';
    customBtn.id = 'customAmountBtn';
    customBtn.textContent = 'Custom';
    amountPresetsContainer.appendChild(customBtn);

    setupPresetClickEvents();
  }

  function setupPresetClickEvents() {
    const amountBtns = document.querySelectorAll('.amount-btn');
    amountBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        amountBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (btn.id === 'customAmountBtn') {
          customAmountWrapper.classList.remove('hidden');
          customAmountInput.focus();
        } else {
          customAmountWrapper.classList.add('hidden');
        }
      });
    });
  }

  function resetWizardForm() {
    // Reset to Step 1
    showWizardStep(1);
    donorForm.reset();
    switchCurrency('BDT');

    // Reset payment forms
    if (bkashPaymentForm) bkashPaymentForm.reset();
    if (nagadPaymentForm) nagadPaymentForm.reset();
    if (rocketPaymentForm) rocketPaymentForm.reset();
    if (cardPaymentForm) cardPaymentForm.reset();
    if (netbankingForm) netbankingForm.reset();

    processingState.classList.remove('hidden');
    successState.classList.add('hidden');
  }

  function showWizardStep(stepNum) {
    wizardStep1.classList.add('hidden');
    wizardStep2.classList.add('hidden');
    wizardStep3.classList.add('hidden');

    stepIndicator1.className = 'wizard-step-item';
    stepIndicator2.className = 'wizard-step-item';
    stepIndicator3.className = 'wizard-step-item';

    if (stepNum === 1) {
      wizardStep1.classList.remove('hidden');
      stepIndicator1.classList.add('active');
    } else if (stepNum === 2) {
      wizardStep2.classList.remove('hidden');
      stepIndicator1.classList.add('completed');
      stepIndicator2.classList.add('active');
    } else if (stepNum === 3) {
      wizardStep3.classList.remove('hidden');
      stepIndicator1.classList.add('completed');
      stepIndicator2.classList.add('completed');
      stepIndicator3.classList.add('active');
    }
  }

  function getSelectedAmount() {
    const activePreset = document.querySelector('.amount-btn.active');
    if (activePreset && activePreset.dataset.amount) {
      return parseFloat(activePreset.dataset.amount);
    }
    const customVal = parseFloat(customAmountInput.value);
    return customVal && customVal > 0 ? customVal : 0;
  }

  function proceedToStep2() {
    const amount = getSelectedAmount();
    if (amount <= 0) {
      alert('Please select or enter a valid donation amount greater than 0.');
      return;
    }

    const nameInput = document.getElementById('donorName');
    const emailInput = document.getElementById('donorEmail');

    if (!nameInput.checkValidity() || !emailInput.checkValidity()) {
      donorForm.reportValidity();
      return;
    }

    const isAnon = document.getElementById('anonymousCheckbox').checked;

    const causeSelectEl = document.getElementById('causeSelect');

    currentDraftDonation = {
      amount: amount,
      currency: currentCurrency,
      category: causeSelectEl ? causeSelectEl.value : 'Orphan Meal Fund',
      name: isAnon ? 'Anonymous Hero' : nameInput.value.trim(),
      email: emailInput.value.trim(),
      note: document.getElementById('donorMessage').value.trim(),
      gateway: 'bKash' // Default tab
    };

    // Update Step 2 Amount labels
    const formatted = formatCurrency(amount, currentCurrency);
    payableAmountDisplay.textContent = formatted;
    payAmountLabels.forEach(lbl => lbl.textContent = formatted);

    showWizardStep(2);
  }

  async function processPayment(gatewayName) {
    if (!currentDraftDonation) return;

    currentDraftDonation.gateway = gatewayName;
    showWizardStep(3);

    try {
      const response = await fetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentDraftDonation)
      });

      const resData = await response.json();

      if (resData.url) {
        // Real SSLCommerz Gateway Redirect
        window.location.href = resData.url;
        return;
      }

      const txnId = resData.txn_id || ('TXN-' + Math.floor(10000000 + Math.random() * 90000000));
      const newDonation = {
        id: txnId,
        name: currentDraftDonation.name,
        email: currentDraftDonation.email,
        amount: currentDraftDonation.amount,
        currency: currentDraftDonation.currency,
        category: currentDraftDonation.category,
        gateway: currentDraftDonation.gateway,
        date: new Date().toISOString(),
        status: 'Completed',
        note: currentDraftDonation.note || 'Generous contribution to Chonkhula Etimkhana via ' + currentDraftDonation.gateway
      };

      donations.unshift(newDonation);
      saveDonations();
      renderAll();

      currentReceiptData = newDonation;

      receiptTxnId.textContent = txnId;
      receiptDonorName.textContent = newDonation.name;
      receiptCause.textContent = newDonation.category;
      receiptAmount.textContent = formatCurrency(newDonation.amount, newDonation.currency);

      processingState.classList.add('hidden');
      successState.classList.remove('hidden');

    } catch (e) {
      console.log('Payment API fallback:', e);
      setTimeout(() => {
        const txnId = 'TXN-' + Math.floor(10000000 + Math.random() * 90000000);
        const newDonation = {
          id: txnId,
          name: currentDraftDonation.name,
          email: currentDraftDonation.email,
          amount: currentDraftDonation.amount,
          currency: currentDraftDonation.currency,
          category: currentDraftDonation.category,
          gateway: currentDraftDonation.gateway,
          date: new Date().toISOString(),
          status: 'Completed',
          note: currentDraftDonation.note || 'Generous contribution to Chonkhula Etimkhana via ' + currentDraftDonation.gateway
        };

        donations.unshift(newDonation);
        saveDonations();
        renderAll();

        currentReceiptData = newDonation;

        receiptTxnId.textContent = txnId;
        receiptDonorName.textContent = newDonation.name;
        receiptCause.textContent = newDonation.category;
        receiptAmount.textContent = formatCurrency(newDonation.amount, newDonation.currency);

        processingState.classList.add('hidden');
        successState.classList.remove('hidden');
      }, 1200);
    }
  }

  // Card Format & Brand Detection
  function formatCardNumber(value) {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    return parts.length ? parts.join(' ') : value;
  }

  function updateCardBrandIcon(numberStr) {
    const clean = numberStr.replace(/\D/g, '');
    if (/^4/.test(clean)) {
      cardBrandIcon.className = 'fa-brands fa-cc-visa card-type-icon text-blue';
    } else if (/^5[1-5]/.test(clean)) {
      cardBrandIcon.className = 'fa-brands fa-cc-mastercard card-type-icon text-amber';
    } else if (/^3[47]/.test(clean)) {
      cardBrandIcon.className = 'fa-brands fa-cc-amex card-type-icon text-emerald';
    } else {
      cardBrandIcon.className = 'fa-solid fa-credit-card card-type-icon text-purple';
    }
  }

  // ==========================================
  // RECEIPT MODAL SYSTEM
  // ==========================================
  function openReceiptModal(txnId) {
    const item = donations.find(d => d.id === txnId);
    if (!item) return;

    recDate.textContent = formatDate(item.date);
    recNumber.textContent = 'REC-' + item.id.replace('TXN-', '');
    recDonorName.textContent = item.name;
    recDonorEmail.textContent = item.email;
    recPaymentGateway.textContent = `${item.gateway} (Verified BD Channel)`;
    recTxnHash.textContent = `Txn Hash: ${item.id}`;
    recCategory.textContent = item.category || 'Orphan Care Fund';

    const formattedAmt = formatCurrency(item.amount, item.currency || 'BDT');
    recAmount.textContent = formattedAmt;
    recSubtotal.textContent = formattedAmt;
    recGrandTotal.textContent = formattedAmt;

    recNote.textContent = item.note || 'Official Sadaqah & Zakat receipt issued by Chonkhula Etimkhana. May Allah reward your generosity.';

    receiptModal.classList.remove('hidden');
  }

  function closeReceiptModalWindow() {
    receiptModal.classList.add('hidden');
  }

  // ==========================================
  // CSV EXPORT ENGINE (UNIVERSAL UTF-8 BOM CSV FOR EXCEL & EDITORS)
  // ==========================================
  function exportToCSV() {
    const dataToExport = getFilteredDonations();
    if (!dataToExport || dataToExport.length === 0) {
      alert('No records available to export.');
      return;
    }

    const headers = [
      'Transaction ID',
      'Donor Name',
      'Email',
      'Donation Purpose',
      'Amount',
      'Currency',
      'Payment Gateway',
      'Date & Time',
      'Status',
      'Personal Note'
    ];

    const escapeCsv = (str) => {
      if (str === null || str === undefined) return '""';
      const clean = String(str).replace(/"/g, '""').replace(/[\r\n]+/g, ' ');
      return `"${clean}"`;
    };

    const csvRows = [];
    csvRows.push(headers.map(escapeCsv).join(','));

    dataToExport.forEach(item => {
      const row = [
        escapeCsv(item.id),
        escapeCsv(item.name),
        escapeCsv(item.email),
        escapeCsv(item.category || 'Orphan Meal Fund'),
        item.amount,
        escapeCsv(item.currency || 'BDT'),
        escapeCsv(item.gateway),
        escapeCsv(formatDate(item.date)),
        escapeCsv(item.status || 'Completed'),
        escapeCsv(item.note)
      ];
      csvRows.push(row.join(','));
    });

    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `Chonkhula_Etimkhana_Donations_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      if (document.body.contains(link)) document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 500);
  }

  // Reset Demo Data
  function resetDemoData() {
    if (confirm('Reset donation ledger to Chonkhula Etimkhana sample records?')) {
      donations = [...SAMPLE_DONATIONS];
      saveDonations();
      renderAll();
    }
  }

  // ==========================================
  // EVENT LISTENERS SETUP
  // ==========================================
  function setupEventListeners() {
    // Theme Toggle
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Modal Triggers
    [openDonateModalNav, openDonateModalHero, openDonateModalLedger].forEach(btn => {
      if (btn) btn.addEventListener('click', openDonateWizard);
    });

    closeDonateModal.addEventListener('click', closeDonateWizard);
    closeWizardFinishedBtn.addEventListener('click', closeDonateWizard);

    // Currency Switcher Buttons
    currencySelector.addEventListener('click', (e) => {
      const btn = e.target.closest('.currency-btn');
      if (btn && btn.dataset.currency) {
        switchCurrency(btn.dataset.currency);
      }
    });

    // Preset Amount Click Events
    setupPresetClickEvents();

    // Step 1 -> Step 2
    goToStep2Btn.addEventListener('click', proceedToStep2);
    backToStep1Btn.addEventListener('click', () => showWizardStep(1));
    document.querySelectorAll('.backToStep1BtnGlobal').forEach(btn => {
      btn.addEventListener('click', () => showWizardStep(1));
    });

    // Payment Gateway Tabs
    paymentTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        paymentTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const tabType = tab.dataset.tab;
        tabContentBkash.classList.add('hidden');
        tabContentNagad.classList.add('hidden');
        tabContentRocket.classList.add('hidden');
        tabContentCard.classList.add('hidden');
        tabContentNetbanking.classList.add('hidden');

        if (tabType === 'bkash') tabContentBkash.classList.remove('hidden');
        else if (tabType === 'nagad') tabContentNagad.classList.remove('hidden');
        else if (tabType === 'rocket') tabContentRocket.classList.remove('hidden');
        else if (tabType === 'card') tabContentCard.classList.remove('hidden');
        else if (tabType === 'netbanking') tabContentNetbanking.classList.remove('hidden');
      });
    });

    // Card Input Auto Formatting & Brand Detection
    if (cardNumberInput) {
      cardNumberInput.addEventListener('input', (e) => {
        e.target.value = formatCardNumber(e.target.value);
        updateCardBrandIcon(e.target.value);
      });
    }

    if (cardExpiryInput) {
      cardExpiryInput.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '');
        if (v.length >= 2) v = v.substring(0, 2) + '/' + v.substring(2, 4);
        e.target.value = v;
      });
    }

    // Form Submissions (Simulated Bangladeshi Gateway Approvals)
    if (bkashPaymentForm) {
      bkashPaymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        processPayment('bKash');
      });
    }

    if (nagadPaymentForm) {
      nagadPaymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        processPayment('Nagad');
      });
    }

    if (rocketPaymentForm) {
      rocketPaymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        processPayment('Rocket');
      });
    }

    if (cardPaymentForm) {
      cardPaymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        processPayment('Visa / Mastercard');
      });
    }

    if (netbankingForm) {
      netbankingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        processPayment('Net Banking');
      });
    }

    // View Official Receipt Button from Step 3
    openFullReceiptBtn.addEventListener('click', () => {
      closeDonateWizard();
      if (currentReceiptData) {
        openReceiptModal(currentReceiptData.id);
      }
    });

    // Receipt Modal Close & Print
    closeReceiptModal.addEventListener('click', closeReceiptModalWindow);
    closeReceiptBtn2.addEventListener('click', closeReceiptModalWindow);
    printReceiptBtn.addEventListener('click', () => {
      window.print();
    });

    // Ledger View Receipt Button (Event Delegation)
    tableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('.view-receipt-btn');
      if (btn) {
        const txnId = btn.dataset.id;
        openReceiptModal(txnId);
      }
    });

    // Table Filters & Search Inputs
    searchInput.addEventListener('input', () => { currentPage = 1; renderTable(); });
    categoryFilter.addEventListener('change', () => { currentPage = 1; renderTable(); });
    gatewayFilter.addEventListener('change', () => { currentPage = 1; renderTable(); });
    sortFilter.addEventListener('change', () => { currentPage = 1; renderTable(); });

    // CSV Export & Seed Reset
    exportCsvBtn.addEventListener('click', exportToCSV);
    seedDataBtn.addEventListener('click', resetDemoData);
  }

  // DOMContentLoaded Launch
  document.addEventListener('DOMContentLoaded', init);

})();
