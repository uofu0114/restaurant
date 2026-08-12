document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        navToggle.classList.remove('is-active');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  initReservationModals();
});

function initReservationModals() {
  const phoneModal = document.getElementById('phone-modal');
  const reserveModal = document.getElementById('reserve-modal');
  const onlineBtn = document.getElementById('online-reserve-btn');
  const phoneBtn = document.getElementById('phone-reserve-btn');
  if (!reserveModal || !phoneModal) return;

  const stepCalendar = document.getElementById('step-calendar');
  const stepTime = document.getElementById('step-time');
  const stepConfirm = document.getElementById('step-confirm');

  const calendarGrid = document.getElementById('calendar-grid');
  const calendarMonthLabel = document.getElementById('calendar-month-label');
  const calendarPrev = document.getElementById('calendar-prev');
  const calendarNext = document.getElementById('calendar-next');
  const selectedDateLabel = document.getElementById('selected-date-label');
  const timeGridLunch = document.getElementById('time-grid-lunch');
  const timeGridDinner = document.getElementById('time-grid-dinner');
  const confirmSummary = document.getElementById('confirm-summary');

  const LUNCH_SLOTS = ['11:30', '12:00', '12:30', '13:00', '13:30', '14:00'];
  const DINNER_SLOTS = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];
  const DATE_LABEL_OPTIONS = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
  const CLOSED_WEEKDAY = 2; // 火曜日

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minYear = today.getFullYear();
  const minMonth = today.getMonth();
  const maxDate = new Date(minYear, minMonth + 2, 1);

  let viewYear = minYear;
  let viewMonth = minMonth;
  let selectedDate = null;

  function openModal(modal) {
    modal.hidden = false;
    document.body.classList.add('modal-open');
  }

  function closeModal(modal) {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  function showStep(step) {
    [stepCalendar, stepTime, stepConfirm].forEach((s) => {
      s.hidden = s !== step;
    });
  }

  function renderCalendar() {
    calendarMonthLabel.textContent = `${viewYear}年 ${viewMonth + 1}月`;
    calendarGrid.innerHTML = '';

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startWeekday = new Date(viewYear, viewMonth, 1).getDay();

    for (let i = 0; i < startWeekday; i++) {
      const blank = document.createElement('span');
      blank.className = 'calendar-day is-blank';
      calendarGrid.appendChild(blank);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calendar-day';
      btn.textContent = String(d);

      const isPast = date < today;
      const isClosed = date.getDay() === CLOSED_WEEKDAY;

      if (isPast || isClosed) {
        btn.disabled = true;
      } else {
        btn.addEventListener('click', () => selectDate(date, btn));
      }
      if (selectedDate && date.getTime() === selectedDate.getTime()) {
        btn.classList.add('is-selected');
      }
      calendarGrid.appendChild(btn);
    }

    calendarPrev.disabled = viewYear === minYear && viewMonth === minMonth;
    calendarNext.disabled = viewYear === maxDate.getFullYear() && viewMonth === maxDate.getMonth();
  }

  function selectDate(date, btn) {
    selectedDate = date;
    calendarGrid.querySelectorAll('.calendar-day').forEach((el) => el.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    selectedDateLabel.textContent = date.toLocaleDateString('ja-JP', DATE_LABEL_OPTIONS);
    showStep(stepTime);
  }

  function createTimeButton(time) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'time-slot';
    btn.textContent = time;
    btn.addEventListener('click', () => selectTime(time));
    return btn;
  }

  function selectTime(time) {
    const dateLabel = selectedDate.toLocaleDateString('ja-JP', DATE_LABEL_OPTIONS);
    confirmSummary.textContent = `${dateLabel} ${time}〜`;
    showStep(stepConfirm);
  }

  function resetReserveFlow() {
    selectedDate = null;
    viewYear = minYear;
    viewMonth = minMonth;
    showStep(stepCalendar);
    renderCalendar();
  }

  if (onlineBtn) {
    onlineBtn.addEventListener('click', () => {
      resetReserveFlow();
      openModal(reserveModal);
    });
  }

  if (phoneBtn) {
    phoneBtn.addEventListener('click', () => openModal(phoneModal));
  }

  [phoneModal, reserveModal].forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
    modal.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => closeModal(modal));
    });
  });

  document.querySelectorAll('[data-back-to]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.backTo);
      if (target) showStep(target);
    });
  });

  calendarPrev.addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderCalendar();
  });

  calendarNext.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderCalendar();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      [phoneModal, reserveModal].forEach((modal) => {
        if (!modal.hidden) closeModal(modal);
      });
    }
  });

  LUNCH_SLOTS.forEach((time) => timeGridLunch.appendChild(createTimeButton(time)));
  DINNER_SLOTS.forEach((time) => timeGridDinner.appendChild(createTimeButton(time)));
  renderCalendar();
}
