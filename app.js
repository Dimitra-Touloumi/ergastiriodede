(function () {
  "use strict";

  const STORAGE_KEY = "library_study_bookings_v1";

  const EQUIPMENT_LABELS = {
    whiteboard: "Πίνακας",
    screen: "Οθόνη προβολής",
    outlets: "Πρίζες",
    accessible: "Προσβασιμότητα ΑμεΑ"
  };

  const TYPE_LABELS = {
    individual: "Ατομική ήσυχη μελέτη",
    group: "Ομαδική εργασία"
  };

  const TIME_SLOTS = [
    { id: "09-11", time: "09:00", label: "09:00 – 11:00" },
    { id: "11-13", time: "11:00", label: "11:00 – 13:00" },
    { id: "13-15", time: "13:00", label: "13:00 – 15:00" },
    { id: "15-17", time: "15:00", label: "15:00 – 17:00" },
    { id: "17-19", time: "17:00", label: "17:00 – 19:00" },
    { id: "19-21", time: "19:00", label: "19:00 – 21:00" }
  ];

  /* === Τοπικά δεδομένα αιθουσών μελέτης (fallback για λειτουργία επίδειξης) === */
  const ROOMS = [
    {
      id: "A1",
      name: "Αίθουσα Ομαδικής Μελέτης Α1",
      floor: "1ος όροφος",
      type: "group",
      capacity: 6,
      equipment: ["whiteboard", "screen", "outlets", "accessible"],
      alt: "Σχεδιάγραμμα της αίθουσας Α1: ομαδικός χώρος 6 θέσεων με μεγάλο τραπέζι, πίνακα και οθόνη προβολής."
    },
    {
      id: "A2",
      name: "Αίθουσα Ομαδικής Μελέτης Α2",
      floor: "1ος όροφος",
      type: "group",
      capacity: 4,
      equipment: ["whiteboard", "outlets", "accessible"],
      alt: "Σχεδιάγραμμα της αίθουσας Α2: ομαδικός χώρος 4 θέσεων με τραπέζι εργασίας και πίνακα."
    },
    {
      id: "B1",
      name: "Θάλαμος Ήσυχης Μελέτης Β1",
      floor: "2ος όροφος",
      type: "individual",
      capacity: 1,
      equipment: ["outlets", "accessible"],
      alt: "Σχεδιάγραμμα του θαλάμου Β1: ατομικό γραφείο ήσυχης μελέτης 1 ατόμου με παροχή ρεύματος."
    },
    {
      id: "B2",
      name: "Θάλαμος Ήσυχης Μελέτης Β2",
      floor: "2ος όροφος",
      type: "individual",
      capacity: 2,
      equipment: ["outlets"],
      alt: "Σχεδιάγραμμα του θαλάμου Β2: ήσυχος χώρος 2 θέσεων με ξεχωριστές επιφάνειες μελέτης."
    },
    {
      id: "C1",
      name: "Αίθουσα Εργασιών & Παρουσιάσεων Γ1",
      floor: "3ος όροφος",
      type: "group",
      capacity: 8,
      equipment: ["whiteboard", "screen", "outlets"],
      alt: "Σχεδιάγραμμα της αίθουσας Γ1: μεγάλη αίθουσα 8 θέσεων με οθόνη παρουσιάσεων και πίνακα."
    },
    {
      id: "C2",
      name: "Θάλαμος Ήσυχης Μελέτης Γ2",
      floor: "3ος όροφος",
      type: "individual",
      capacity: 1,
      equipment: ["whiteboard", "outlets"],
      alt: "Σχεδιάγραμμα του θαλάμου Γ2: ατομικό γραφείο μελέτης 1 ατόμου με μικρό πίνακα σημειώσεων."
    }
  ];

  /* === Βοηθητικές συναρτήσεις ημερομηνίας === */
  function formatLocalDate(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function addDays(baseDate, days) {
    const copy = new Date(baseDate.getTime());
    copy.setDate(copy.getDate() + days);
    return copy;
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
    const parts = isoDate.split("-");
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  const TODAY = new Date();
  const TODAY_ISO = formatLocalDate(TODAY);
  const TOMORROW_ISO = formatLocalDate(addDays(TODAY, 1));
  const MAX_DATE_ISO = formatLocalDate(addDays(TODAY, 30));

  /* === Προϋπάρχουσες κρατήσεις (μόνο για λειτουργία επίδειξης) === */
  const SYSTEM_OCCUPIED_SLOTS = [
    { roomId: "A1", date: TODAY_ISO, slotId: "09-11" },
    { roomId: "A1", date: TODAY_ISO, slotId: "11-13" },
    { roomId: "A1", date: TODAY_ISO, slotId: "13-15" },
    { roomId: "A1", date: TODAY_ISO, slotId: "15-17" },
    { roomId: "A2", date: TODAY_ISO, slotId: "11-13" },
    { roomId: "B1", date: TODAY_ISO, slotId: "09-11" },
    { roomId: "B1", date: TODAY_ISO, slotId: "13-15" },
    { roomId: "B2", date: TODAY_ISO, slotId: "09-11" },
    { roomId: "B2", date: TODAY_ISO, slotId: "11-13" },
    { roomId: "B2", date: TODAY_ISO, slotId: "13-15" },
    { roomId: "B2", date: TODAY_ISO, slotId: "15-17" },
    { roomId: "B2", date: TODAY_ISO, slotId: "17-19" },
    { roomId: "B2", date: TODAY_ISO, slotId: "19-21" },
    { roomId: "C1", date: TODAY_ISO, slotId: "15-17" },
    { roomId: "C1", date: TODAY_ISO, slotId: "17-19" },
    { roomId: "A1", date: TOMORROW_ISO, slotId: "11-13" },
    { roomId: "C1", date: TOMORROW_ISO, slotId: "09-11" }
  ];

  /* === Κατάσταση σύνδεσης & ειδοποίηση λειτουργίας επίδειξης === */
  let isDemoMode = false;
  let demoRegionEl = null;

  function ensureDemoRegion() {
    if (demoRegionEl) return demoRegionEl;
    const mainEl = document.getElementById("main-content");
    if (!mainEl) return null;

    demoRegionEl = document.createElement("div");
    demoRegionEl.id = "demo-mode-status";
    demoRegionEl.className = "status-region";
    demoRegionEl.setAttribute("role", "status");
    demoRegionEl.setAttribute("aria-live", "polite");
    demoRegionEl.setAttribute("aria-atomic", "true");
    mainEl.insertBefore(demoRegionEl, mainEl.firstChild);
    return demoRegionEl;
  }

  function setDemoMode(active) {
    const region = ensureDemoRegion();
    isDemoMode = Boolean(active);
    if (!region) return;

    if (isDemoMode) {
      if (!region.firstChild) {
        const banner = document.createElement("p");
        banner.className = "status-banner";
        banner.style.backgroundColor = "var(--color-warning-bg)";
        banner.style.color = "var(--color-warning-text)";
        banner.style.borderLeftColor = "var(--color-warning-text)";
        banner.textContent =
          "Λειτουργία επίδειξης: ο εξυπηρετητής δεν είναι διαθέσιμος. Εμφανίζεται η τοπική λίστα αιθουσών και οι κρατήσεις αποθηκεύονται μόνο στον περιηγητή σας.";
        region.appendChild(banner);
      }
    } else {
      region.innerHTML = "";
    }
  }

  /* === Επικοινωνία με το Backend API (fetch) === */
  async function fetchRoomsFromApi(dateIso, timeStr) {
    const url = `/api/rooms?date=${encodeURIComponent(dateIso)}&time=${encodeURIComponent(timeStr)}`;
    let response;
    try {
      response = await window.fetch(url, {
        method: "GET",
        headers: { Accept: "application/json" }
      });
    } catch (networkErr) {
      throw new Error("SERVER_UNREACHABLE");
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("SERVER_UNREACHABLE");
    }

    let payload;
    try {
      payload = await response.json();
    } catch (parseErr) {
      throw new Error("SERVER_UNREACHABLE");
    }

    if (response.status === 400) {
      return {
        ok: false,
        status: 400,
        error: (payload && payload.error) || "Μη έγκυρες παράμετροι ημερομηνίας ή ώρας."
      };
    }

    if (!response.ok || !Array.isArray(payload)) {
      throw new Error("SERVER_UNREACHABLE");
    }

    return { ok: true, status: response.status, rooms: payload };
  }

  async function fetchBookingsFromApi() {
    let response;
    try {
      response = await window.fetch("/api/bookings", {
        method: "GET",
        headers: { Accept: "application/json" }
      });
    } catch (networkErr) {
      throw new Error("SERVER_UNREACHABLE");
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("SERVER_UNREACHABLE");
    }

    let payload;
    try {
      payload = await response.json();
    } catch (parseErr) {
      throw new Error("SERVER_UNREACHABLE");
    }

    if (!response.ok || !Array.isArray(payload)) {
      throw new Error("SERVER_UNREACHABLE");
    }

    return { ok: true, bookings: payload };
  }

  async function postBookingToApi(bookingPayload) {
    let response;
    try {
      response = await window.fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(bookingPayload)
      });
    } catch (networkErr) {
      throw new Error("SERVER_UNREACHABLE");
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("SERVER_UNREACHABLE");
    }

    let data;
    try {
      data = await response.json();
    } catch (parseErr) {
      throw new Error("SERVER_UNREACHABLE");
    }

    if (response.status === 201) {
      return { ok: true, status: 201, data: data };
    }

    if (response.status === 400 || response.status === 409) {
      return {
        ok: false,
        status: response.status,
        error:
          (data && data.error) ||
          "Δεν ήταν δυνατή η ολοκλήρωση της κράτησης. Ελέγξτε τα στοιχεία σας."
      };
    }

    throw new Error("SERVER_UNREACHABLE");
  }

  /* === Τοπική αποθήκευση (για λειτουργία επίδειξης) === */
  let memoryFallbackBookings = [];

  function loadUserBookings() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return memoryFallbackBookings;
    }
  }

  function saveUserBookings(bookings) {
    memoryFallbackBookings = bookings;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch (err) {
      // Αν ο περιηγητής μπλοκάρει το localStorage, διατηρούνται στη μνήμη της συνεδρίας.
    }
  }

  function getRoomById(roomId, roomsList) {
    const source = Array.isArray(roomsList) && roomsList.length ? roomsList : ROOMS;
    return source.find(function (r) {
      return r.id === roomId;
    });
  }

  function getSlotById(slotId) {
    return TIME_SLOTS.find(function (s) {
      return s.id === slotId;
    });
  }

  function getSlotByTime(timeStr) {
    return TIME_SLOTS.find(function (s) {
      return s.time === timeStr;
    });
  }

  function getSlotLabel(slotIdOrTime) {
    const byId = getSlotById(slotIdOrTime);
    if (byId) return byId.label;
    const byTime = getSlotByTime(slotIdOrTime);
    if (byTime) return byTime.label;
    return slotIdOrTime;
  }

  function getSlotTime(slotId) {
    const slot = getSlotById(slotId);
    return slot ? slot.time : slotId;
  }

  function isLocalSlotOccupied(roomId, dateIso, slotId) {
    const inSystem = SYSTEM_OCCUPIED_SLOTS.some(function (b) {
      return b.roomId === roomId && b.date === dateIso && b.slotId === slotId;
    });
    if (inSystem) return true;

    const userBookings = loadUserBookings();
    return userBookings.some(function (b) {
      return b.roomId === roomId && b.date === dateIso && b.slotId === slotId;
    });
  }

  function buildDemoRoomsForSlot(dateIso, timeStr) {
    const slot = getSlotByTime(timeStr) || TIME_SLOTS[0];
    return ROOMS.map(function (room) {
      return Object.assign({}, room, {
        free: !isLocalSlotOccupied(room.id, dateIso, slot.id)
      });
    });
  }

  /* === Δημιουργία ενσωματωμένης εικόνας SVG (Data URI) ανά αίθουσα === */
  function createRoomSvgDataUri(room) {
    const equipment = Array.isArray(room.equipment) ? room.equipment : [];
    const hasWhiteboard = equipment.includes("whiteboard");
    const hasScreen = equipment.includes("screen");
    const hasAccessible = equipment.includes("accessible");

    let chairsSvg = "";
    const count = room.capacity;

    if (count === 1) {
      chairsSvg = `
        <rect x="115" y="65" width="90" height="44" rx="6" fill="#0F2A4A" />
        <circle cx="160" cy="128" r="14" fill="#1D4E89" />
      `;
    } else if (count === 2) {
      chairsSvg = `
        <rect x="85" y="65" width="150" height="44" rx="6" fill="#0F2A4A" />
        <circle cx="125" cy="128" r="13" fill="#1D4E89" />
        <circle cx="195" cy="128" r="13" fill="#1D4E89" />
      `;
    } else {
      const perSide = Math.ceil(count / 2);
      const tableWidth = Math.min(200, 56 + perSide * 34);
      const tableX = (320 - tableWidth) / 2;
      chairsSvg += `<rect x="${tableX}" y="68" width="${tableWidth}" height="48" rx="8" fill="#0F2A4A" />`;
      for (let i = 0; i < perSide; i++) {
        const cx = tableX + 26 + i * ((tableWidth - 52) / Math.max(1, perSide - 1));
        chairsSvg += `<circle cx="${cx}" cy="50" r="11" fill="#1D4E89" />`;
        if (i + perSide < count) {
          chairsSvg += `<circle cx="${cx}" cy="134" r="11" fill="#1D4E89" />`;
        }
      }
    }

    const boardSvg = hasWhiteboard
      ? `<rect x="20" y="18" width="95" height="10" rx="3" fill="#0F5132" />`
      : "";
    const screenSvg = hasScreen
      ? `<rect x="195" y="16" width="105" height="14" rx="3" fill="#0B4A8B" />`
      : "";
    const accessSvg = hasAccessible
      ? `<circle cx="292" cy="156" r="14" fill="#0F5132" /><path d="M286 156h12M292 150v12" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" />`
      : "";

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">
        <rect width="320" height="180" fill="#EEF2F7" />
        <rect x="10" y="10" width="300" height="160" rx="10" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2" />
        ${boardSvg}
        ${screenSvg}
        ${chairsSvg}
        ${accessSvg}
      </svg>
    `.trim();

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  /* =========================================================
     ΣΕΛΙΔΑ 1: INDEX.HTML (Κατάλογος, Φίλτρα, Οι Κρατήσεις Μου)
     ========================================================= */
  function initIndexPage() {
    ensureDemoRegion();

    const filterForm = document.getElementById("filter-form");
    const typeSelect = document.getElementById("filter-type");
    const capacitySelect = document.getElementById("filter-capacity");
    const equipCheckboxes = Array.from(document.querySelectorAll('input[name="equipment"]'));
    const resetBtn = document.getElementById("reset-filters-btn");
    const resultsCountEl = document.getElementById("results-count");
    const roomsGridEl = document.getElementById("rooms-grid");
    const bookingsContainerEl = document.getElementById("my-bookings-container");
    const bookingsStatusEl = document.getElementById("bookings-status");
    const bookingsHeadingEl = document.getElementById("bookings-heading");

    /* Προσθήκη προσβάσιμων φίλτρων ημερομηνίας και ώρας για αναζήτηση στο API */
    let dateFilterInput = document.getElementById("filter-date");
    let timeFilterSelect = document.getElementById("filter-time");

    if (!dateFilterInput || !timeFilterSelect) {
      const dateTimeRow = document.createElement("div");
      dateTimeRow.className = "filter-row";

      const dateGroup = document.createElement("div");
      dateGroup.className = "form-group";
      const dateLabel = document.createElement("label");
      dateLabel.htmlFor = "filter-date";
      dateLabel.textContent = "Ημερομηνία ελέγχου διαθεσιμότητας";
      dateFilterInput = document.createElement("input");
      dateFilterInput.type = "date";
      dateFilterInput.id = "filter-date";
      dateFilterInput.name = "date";
      dateFilterInput.min = TODAY_ISO;
      dateFilterInput.max = MAX_DATE_ISO;
      dateFilterInput.value = TODAY_ISO;
      dateGroup.appendChild(dateLabel);
      dateGroup.appendChild(dateFilterInput);

      const timeGroup = document.createElement("div");
      timeGroup.className = "form-group";
      const timeLabel = document.createElement("label");
      timeLabel.htmlFor = "filter-time";
      timeLabel.textContent = "Χρονική ζώνη";
      timeFilterSelect = document.createElement("select");
      timeFilterSelect.id = "filter-time";
      timeFilterSelect.name = "time";
      TIME_SLOTS.forEach(function (slot) {
        const opt = document.createElement("option");
        opt.value = slot.time;
        opt.textContent = slot.label;
        timeFilterSelect.appendChild(opt);
      });
      timeGroup.appendChild(timeLabel);
      timeGroup.appendChild(timeFilterSelect);

      dateTimeRow.appendChild(dateGroup);
      dateTimeRow.appendChild(timeGroup);
      filterForm.insertBefore(dateTimeRow, filterForm.firstChild);
    }

    let currentRooms = buildDemoRoomsForSlot(dateFilterInput.value, timeFilterSelect.value);
    let roomsRequestId = 0;

    filterForm.addEventListener("submit", function (event) {
      event.preventDefault();
    });

    function getFilteredRooms() {
      const selectedType = typeSelect.value;
      const minCapacity = Number(capacitySelect.value) || 1;
      const requiredEquip = equipCheckboxes
        .filter(function (cb) {
          return cb.checked;
        })
        .map(function (cb) {
          return cb.value;
        });

      return currentRooms.filter(function (room) {
        if (selectedType !== "all" && room.type !== selectedType) return false;
        if (room.capacity < minCapacity) return false;
        const equipList = Array.isArray(room.equipment) ? room.equipment : [];
        return requiredEquip.every(function (eq) {
          return equipList.includes(eq);
        });
      });
    }

    function renderRooms() {
      const selectedDate = dateFilterInput.value || TODAY_ISO;
      const selectedTime = timeFilterSelect.value || TIME_SLOTS[0].time;
      const selectedSlotLabel = getSlotLabel(selectedTime);
      const filtered = getFilteredRooms();

      resultsCountEl.textContent = `Εμφανίζονται ${filtered.length} από ${currentRooms.length} αίθουσες για ${formatDisplayDate(
        selectedDate
      )}, ${selectedSlotLabel}`;
      roomsGridEl.innerHTML = "";

      if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML =
          "<p>Δεν βρέθηκαν αίθουσες που να ταιριάζουν με τα επιλεγμένα φίλτρα. Δοκιμάστε να αφαιρέσετε κάποιο κριτήριο.</p>";
        roomsGridEl.appendChild(empty);
        return;
      }

      filtered.forEach(function (room) {
        const isFree = room.free !== false;

        const article = document.createElement("article");
        article.className = "room-card";

        const img = document.createElement("img");
        img.className = "room-card-img";
        img.src = createRoomSvgDataUri(room);
        img.alt = room.alt || `Σχεδιάγραμμα για ${room.name}`;
        img.width = 320;
        img.height = 180;

        const body = document.createElement("div");
        body.className = "room-card-body";

        const header = document.createElement("div");
        header.className = "room-card-header";

        const badge = document.createElement("span");
        badge.className = `status-badge ${isFree ? "status-available" : "status-full"}`;
        badge.textContent = isFree
          ? `Διαθέσιμη (${selectedSlotLabel})`
          : `Κατειλημμένη (${selectedSlotLabel})`;

        const title = document.createElement("h3");
        title.className = "room-card-title";
        title.textContent = room.name;

        const meta = document.createElement("p");
        meta.className = "room-meta";
        meta.textContent = `${room.floor} • ${TYPE_LABELS[room.type] || room.type} • Έως ${
          room.capacity
        } ${room.capacity === 1 ? "άτομο" : "άτομα"}`;

        header.appendChild(badge);
        header.appendChild(title);
        header.appendChild(meta);

        const tagList = document.createElement("ul");
        tagList.className = "tag-list";
        tagList.setAttribute("aria-label", `Εξοπλισμός για ${room.name}`);

        (room.equipment || []).forEach(function (eqKey) {
          const li = document.createElement("li");
          li.className = "tag";
          li.textContent = EQUIPMENT_LABELS[eqKey] || eqKey;
          tagList.appendChild(li);
        });

        const footer = document.createElement("div");
        footer.className = "room-card-footer";

        const link = document.createElement("a");
        link.className = isFree ? "btn btn-primary" : "btn btn-secondary";
        link.href = `kratisi.html?room=${encodeURIComponent(room.id)}&date=${encodeURIComponent(
          selectedDate
        )}&time=${encodeURIComponent(selectedTime)}`;
        link.textContent = isFree ? "Επιλογή για κράτηση" : "Επιλογή άλλης ώρας";
        link.setAttribute(
          "aria-label",
          `${isFree ? "Επιλογή για κράτηση" : "Επιλογή άλλης ώρας"}: ${room.name}`
        );

        footer.appendChild(link);

        body.appendChild(header);
        body.appendChild(tagList);
        body.appendChild(footer);

        article.appendChild(img);
        article.appendChild(body);
        roomsGridEl.appendChild(article);
      });
    }

    async function loadRoomsForSelection() {
      const selectedDate = dateFilterInput.value.trim();
      const selectedTime = timeFilterSelect.value.trim();

      if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
        resultsCountEl.textContent = "Επιλέξτε έγκυρη ημερομηνία για έλεγχο διαθεσιμότητας.";
        return;
      }

      const requestId = ++roomsRequestId;
      resultsCountEl.textContent = "Έλεγχος διαθεσιμότητας αιθουσών...";

      try {
        const res = await fetchRoomsFromApi(selectedDate, selectedTime);
        if (requestId !== roomsRequestId) return;

        if (!res.ok) {
          resultsCountEl.textContent = res.error;
          return;
        }

        setDemoMode(false);
        currentRooms = res.rooms;
        renderRooms();
      } catch (err) {
        if (requestId !== roomsRequestId) return;
        setDemoMode(true);
        currentRooms = buildDemoRoomsForSlot(selectedDate, selectedTime);
        renderRooms();
      }
    }

    function renderBookingsList(bookings, allowCancel) {
      bookingsContainerEl.innerHTML = "";

      if (bookings.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML =
          '<p>Δεν έχετε καταχωρίσει ακόμα κάποια κράτηση. Επιλέξτε μια αίθουσα παραπάνω ή μεταβείτε στη σελίδα <a href="kratisi.html">Νέα Κράτηση</a>.</p>';
        bookingsContainerEl.appendChild(empty);
        return;
      }

      const list = document.createElement("ul");
      list.className = "bookings-list";

      bookings.forEach(function (booking) {
        const roomId = booking.roomId || booking.room;
        const room = getRoomById(roomId, currentRooms);
        const roomName = room ? room.name : roomId;
        const timeOrSlot = booking.slotId || booking.time;
        const studentName = booking.studentName || booking.name || "";

        const li = document.createElement("li");
        li.className = "booking-item";

        const info = document.createElement("div");
        info.className = "booking-item-info";

        const title = document.createElement("h3");
        title.className = "booking-item-title";
        title.textContent = `${roomName} — Κωδικός ${booking.code}`;

        const metaDate = document.createElement("p");
        metaDate.className = "booking-item-meta";
        const peopleSuffix = booking.people ? ` | Άτομα: ${booking.people}` : "";
        metaDate.textContent = `Ημερομηνία: ${formatDisplayDate(booking.date)} | Ώρα: ${getSlotLabel(
          timeOrSlot
        )}${peopleSuffix}`;

        const metaStudent = document.createElement("p");
        metaStudent.className = "booking-item-meta";
        const idSuffix = booking.studentId ? ` (ΑΜ: ${booking.studentId})` : "";
        metaStudent.textContent = `Φοιτητής/τρια: ${studentName}${idSuffix}`;

        info.appendChild(title);
        info.appendChild(metaDate);
        info.appendChild(metaStudent);
        li.appendChild(info);

        if (allowCancel) {
          const cancelBtn = document.createElement("button");
          cancelBtn.type = "button";
          cancelBtn.className = "btn btn-danger";
          cancelBtn.textContent = "Ακύρωση κράτησης";
          cancelBtn.setAttribute(
            "aria-label",
            `Ακύρωση κράτησης ${booking.code} για ${roomName} στις ${formatDisplayDate(booking.date)}`
          );

          cancelBtn.addEventListener("click", function () {
            const updated = loadUserBookings().filter(function (item) {
              return item.code !== booking.code;
            });
            saveUserBookings(updated);
            renderBookingsList(updated, true);
            loadRoomsForSelection();

            bookingsStatusEl.innerHTML = "";
            const banner = document.createElement("p");
            banner.className = "status-banner";
            banner.textContent = `Η κράτηση με κωδικό ${booking.code} ακυρώθηκε και η χρονική ζώνη αποδεσμεύτηκε.`;
            bookingsStatusEl.appendChild(banner);
            bookingsHeadingEl.focus();
          });

          li.appendChild(cancelBtn);
        }

        list.appendChild(li);
      });

      bookingsContainerEl.appendChild(list);
    }

    async function loadAndRenderBookings() {
      try {
        const res = await fetchBookingsFromApi();
        setDemoMode(false);
        renderBookingsList(res.bookings, false);
      } catch (err) {
        setDemoMode(true);
        renderBookingsList(loadUserBookings(), true);
      }
    }

    dateFilterInput.addEventListener("change", loadRoomsForSelection);
    timeFilterSelect.addEventListener("change", loadRoomsForSelection);
    typeSelect.addEventListener("change", renderRooms);
    capacitySelect.addEventListener("change", renderRooms);
    equipCheckboxes.forEach(function (cb) {
      cb.addEventListener("change", renderRooms);
    });

    resetBtn.addEventListener("click", function () {
      dateFilterInput.value = TODAY_ISO;
      timeFilterSelect.value = TIME_SLOTS[0].time;
      typeSelect.value = "all";
      capacitySelect.value = "1";
      equipCheckboxes.forEach(function (cb) {
        cb.checked = false;
      });
      loadRoomsForSelection();
    });

    loadRoomsForSelection();
    loadAndRenderBookings();
  }

  /* =========================================================
     ΣΕΛΙΔΑ 2: KRATISI.HTML (Φόρμα, Έλεγχος, API & Επιβεβαίωση)
     ========================================================= */
  function initBookingPage() {
    ensureDemoRegion();

    const form = document.getElementById("booking-form");
    const roomSelect = document.getElementById("room-select");
    const dateInput = document.getElementById("booking-date");
    const peopleInput = document.getElementById("people-count");
    const peopleHint = document.getElementById("people-count-hint");
    const timeslotGroup = document.getElementById("timeslot-group");
    const nameInput = document.getElementById("student-name");
    const idInput = document.getElementById("student-id");
    const emailInput = document.getElementById("student-email");
    const submitBtn = document.getElementById("submit-booking-btn");

    const summaryCardEl = document.getElementById("room-summary-card");
    const errorSummaryEl = document.getElementById("form-error-summary");
    const errorSummaryListEl = document.getElementById("error-summary-list");

    const confirmationSection = document.getElementById("confirmation-section");
    const confirmationHeading = document.getElementById("confirmation-heading");
    const confirmationDetails = document.getElementById("confirmation-details");
    const newBookingBtn = document.getElementById("new-booking-btn");

    /* Πλαίσιο σφαλμάτων server (400 / 409) κάτω από τη φόρμα */
    let serverErrorBox = document.getElementById("server-error-box");
    if (!serverErrorBox) {
      serverErrorBox = document.createElement("div");
      serverErrorBox.id = "server-error-box";
      serverErrorBox.className = "error-summary";
      serverErrorBox.setAttribute("role", "alert");
      serverErrorBox.setAttribute("tabindex", "-1");
      serverErrorBox.style.marginTop = "1.25rem";
      serverErrorBox.style.marginBottom = "0";
      serverErrorBox.hidden = true;
      form.insertAdjacentElement("afterend", serverErrorBox);
    }

    let availableRooms = ROOMS.slice();
    let serverOccupancyByDate = { date: "", occupiedBySlot: {} };
    let slotsRequestId = 0;

    function showServerError(message) {
      serverErrorBox.innerHTML = "";
      const heading = document.createElement("h3");
      heading.textContent = "Αποτυχία καταχώρισης κράτησης";
      const paragraph = document.createElement("p");
      paragraph.style.margin = "0";
      paragraph.style.color = "var(--color-danger-text)";
      paragraph.style.fontWeight = "700";
      paragraph.textContent = message;

      serverErrorBox.appendChild(heading);
      serverErrorBox.appendChild(paragraph);
      serverErrorBox.hidden = false;
      serverErrorBox.focus();
    }

    function clearServerError() {
      serverErrorBox.hidden = true;
      serverErrorBox.innerHTML = "";
    }

    /* Γέμισμα επιλογών αίθουσας */
    availableRooms.forEach(function (room) {
      const opt = document.createElement("option");
      opt.value = room.id;
      opt.textContent = `${room.name} (έως ${room.capacity} ${
        room.capacity === 1 ? "άτομο" : "άτομα"
      })`;
      roomSelect.appendChild(opt);
    });

    /* Ρύθμιση ημερομηνίας (σήμερα έως +30 ημέρες) */
    dateInput.min = TODAY_ISO;
    dateInput.max = MAX_DATE_ISO;
    dateInput.value = TODAY_ISO;

    /* Προεπιλογή αίθουσας, ημερομηνίας & ώρας από παραμέτρους URL */
    const params = new URLSearchParams(window.location.search);
    const paramRoom = params.get("room");
    const paramDate = params.get("date");
    const paramTime = params.get("time");
    let pendingPreselectSlotId = "";

    if (paramRoom && getRoomById(paramRoom, availableRooms)) {
      roomSelect.value = paramRoom;
    }
    if (paramDate && /^\d{4}-\d{2}-\d{2}$/.test(paramDate) && paramDate >= TODAY_ISO && paramDate <= MAX_DATE_ISO) {
      dateInput.value = paramDate;
    }
    if (paramTime) {
      const matchedSlot = getSlotByTime(paramTime) || getSlotById(paramTime);
      if (matchedSlot) {
        pendingPreselectSlotId = matchedSlot.id;
      }
    }

    function isSlotOccupied(roomId, dateIso, slotId) {
      if (!isDemoMode && serverOccupancyByDate.date === dateIso) {
        const occupiedSet = serverOccupancyByDate.occupiedBySlot[slotId];
        return Boolean(occupiedSet && occupiedSet.has(roomId));
      }
      return isLocalSlotOccupied(roomId, dateIso, slotId);
    }

    function updateRoomSummary() {
      const room = getRoomById(roomSelect.value, availableRooms);
      if (!room) return;

      peopleInput.max = String(room.capacity);
      peopleHint.textContent = `Επιτρεπόμενο όριο: από 1 έως ${room.capacity} ${
        room.capacity === 1 ? "άτομο" : "άτομα"
      } για την επιλεγμένη αίθουσα.`;

      const tagsHtml = (room.equipment || [])
        .map(function (eqKey) {
          return `<li class="tag">${EQUIPMENT_LABELS[eqKey] || eqKey}</li>`;
        })
        .join("");

      summaryCardEl.innerHTML = "";

      const img = document.createElement("img");
      img.className = "summary-img";
      img.src = createRoomSvgDataUri(room);
      img.alt = room.alt || `Σχεδιάγραμμα για ${room.name}`;
      img.width = 320;
      img.height = 180;

      const title = document.createElement("h3");
      title.className = "summary-title";
      title.textContent = room.name;

      const meta = document.createElement("p");
      meta.className = "summary-meta";
      meta.textContent = `${room.floor} • ${TYPE_LABELS[room.type] || room.type} • Χωρητικότητα: έως ${
        room.capacity
      } ${room.capacity === 1 ? "άτομο" : "άτομα"}`;

      const list = document.createElement("ul");
      list.className = "tag-list";
      list.setAttribute("aria-label", "Παροχές επιλεγμένης αίθουσας");
      list.innerHTML = tagsHtml;

      summaryCardEl.appendChild(img);
      summaryCardEl.appendChild(title);
      summaryCardEl.appendChild(meta);
      summaryCardEl.appendChild(list);
    }

    function renderTimeSlots() {
      const roomId = roomSelect.value;
      const selectedDate = dateInput.value || TODAY_ISO;
      const previouslyChecked = form.querySelector('input[name="timeslot"]:checked');
      const prevValue = previouslyChecked ? previouslyChecked.value : pendingPreselectSlotId;

      timeslotGroup.innerHTML = "";

      TIME_SLOTS.forEach(function (slot) {
        const occupied = isSlotOccupied(roomId, selectedDate, slot.id);

        const wrapper = document.createElement("div");
        wrapper.className = "slot-option";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = "timeslot";
        input.id = `slot-${slot.id}`;
        input.value = slot.id;
        input.className = "slot-input";
        input.disabled = occupied;

        if (!occupied && prevValue === slot.id) {
          input.checked = true;
          pendingPreselectSlotId = "";
        }

        const label = document.createElement("label");
        label.htmlFor = `slot-${slot.id}`;
        label.className = "slot-label";

        const timeSpan = document.createElement("span");
        timeSpan.className = "slot-time";
        timeSpan.textContent = slot.label;

        const stateSpan = document.createElement("span");
        stateSpan.className = "slot-state";
        stateSpan.textContent = occupied ? "Κατειλημμένη" : "Διαθέσιμη";

        label.appendChild(timeSpan);
        label.appendChild(stateSpan);

        wrapper.appendChild(input);
        wrapper.appendChild(label);
        timeslotGroup.appendChild(wrapper);
      });
    }

    async function syncAvailabilityForDate() {
      const selectedDate = dateInput.value.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
        renderTimeSlots();
        return;
      }

      const requestId = ++slotsRequestId;

      try {
        const results = await Promise.all(
          TIME_SLOTS.map(function (slot) {
            return fetchRoomsFromApi(selectedDate, slot.time);
          })
        );

        if (requestId !== slotsRequestId) return;

        const occupiedBySlot = {};
        results.forEach(function (res, index) {
          const slotId = TIME_SLOTS[index].id;
          const occupiedSet = new Set();
          if (res.ok && Array.isArray(res.rooms)) {
            if (index === 0 && res.rooms.length > 0) {
              availableRooms = res.rooms;
            }
            res.rooms.forEach(function (room) {
              if (room.free === false) {
                occupiedSet.add(room.id);
              }
            });
          }
          occupiedBySlot[slotId] = occupiedSet;
        });

        setDemoMode(false);
        serverOccupancyByDate = { date: selectedDate, occupiedBySlot: occupiedBySlot };
        updateRoomSummary();
        renderTimeSlots();
      } catch (err) {
        if (requestId !== slotsRequestId) return;
        setDemoMode(true);
        availableRooms = ROOMS.slice();
        serverOccupancyByDate = { date: "", occupiedBySlot: {} };
        updateRoomSummary();
        renderTimeSlots();
      }
    }

    function setFieldError(inputEl, errorElId, message) {
      const errorEl = document.getElementById(errorElId);
      if (errorEl) {
        errorEl.textContent = message;
      }
      if (inputEl) {
        if (message) {
          inputEl.setAttribute("aria-invalid", "true");
        } else {
          inputEl.removeAttribute("aria-invalid");
        }
      }
    }

    function clearAllErrors() {
      setFieldError(roomSelect, "room-select-error", "");
      setFieldError(dateInput, "booking-date-error", "");
      setFieldError(null, "timeslot-error", "");
      setFieldError(peopleInput, "people-count-error", "");
      setFieldError(nameInput, "student-name-error", "");
      setFieldError(idInput, "student-id-error", "");
      setFieldError(emailInput, "student-email-error", "");
      errorSummaryEl.hidden = true;
      errorSummaryListEl.innerHTML = "";
      clearServerError();
    }

    function validateForm() {
      clearAllErrors();
      const errors = [];

      const room = getRoomById(roomSelect.value, availableRooms);
      if (!room) {
        const msg = "Επιλέξτε μια έγκυρη αίθουσα μελέτης.";
        setFieldError(roomSelect, "room-select-error", msg);
        errors.push({ id: "room-select", focusEl: roomSelect, message: msg });
      }

      const dateVal = dateInput.value.trim();
      if (!dateVal) {
        const msg = "Επιλέξτε ημερομηνία κράτησης.";
        setFieldError(dateInput, "booking-date-error", msg);
        errors.push({ id: "booking-date", focusEl: dateInput, message: msg });
      } else if (dateVal < TODAY_ISO) {
        const msg = "Δεν μπορείτε να επιλέξετε παρελθούσα ημερομηνία.";
        setFieldError(dateInput, "booking-date-error", msg);
        errors.push({ id: "booking-date", focusEl: dateInput, message: msg });
      } else if (dateVal > MAX_DATE_ISO) {
        const msg = "Οι κρατήσεις επιτρέπονται έως και 30 ημέρες από σήμερα.";
        setFieldError(dateInput, "booking-date-error", msg);
        errors.push({ id: "booking-date", focusEl: dateInput, message: msg });
      }

      const selectedSlotEl = form.querySelector('input[name="timeslot"]:checked');
      const firstAvailableSlot = form.querySelector('input[name="timeslot"]:not(:disabled)');
      if (!selectedSlotEl) {
        const msg = firstAvailableSlot
          ? "Επιλέξτε μία διαθέσιμη 2ωρη χρονική ζώνη."
          : "Δεν υπάρχουν διαθέσιμες ώρες για αυτή την αίθουσα τη συγκεκριμένη ημερομηνία. Δοκιμάστε άλλη ημερομηνία ή αίθουσα.";
        setFieldError(null, "timeslot-error", msg);
        errors.push({
          id: firstAvailableSlot ? firstAvailableSlot.id : "booking-date",
          focusEl: firstAvailableSlot || dateInput,
          message: msg
        });
      } else if (room && isSlotOccupied(room.id, dateVal, selectedSlotEl.value)) {
        const msg = "Η επιλεγμένη χρονική ζώνη είναι ήδη κατειλημμένη.";
        setFieldError(null, "timeslot-error", msg);
        errors.push({
          id: firstAvailableSlot ? firstAvailableSlot.id : "booking-date",
          focusEl: firstAvailableSlot || dateInput,
          message: msg
        });
      }

      const peopleNum = Number(peopleInput.value);
      const maxCap = room ? room.capacity : 1;
      if (!peopleInput.value.trim() || !Number.isInteger(peopleNum) || peopleNum < 1) {
        const msg = "Εισάγετε έγκυρο αριθμό ατόμων (τουλάχιστον 1).";
        setFieldError(peopleInput, "people-count-error", msg);
        errors.push({ id: "people-count", focusEl: peopleInput, message: msg });
      } else if (peopleNum > maxCap) {
        const msg = `Ο αριθμός ατόμων δεν μπορεί να υπερβαίνει τη χωρητικότητα της αίθουσας (${maxCap}).`;
        setFieldError(peopleInput, "people-count-error", msg);
        errors.push({ id: "people-count", focusEl: peopleInput, message: msg });
      }

      const fullName = nameInput.value.trim();
      const nameParts = fullName.split(/\s+/).filter(Boolean);
      if (nameParts.length < 2 || fullName.length < 5) {
        const msg = "Εισάγετε πλήρες ονοματεπώνυμο (όνομα και επώνυμο).";
        setFieldError(nameInput, "student-name-error", msg);
        errors.push({ id: "student-name", focusEl: nameInput, message: msg });
      }

      const studentId = idInput.value.trim();
      if (!/^[A-Za-zΑ-Ωα-ω0-9-]{5,15}$/.test(studentId)) {
        const msg = "Εισάγετε έγκυρο Αριθμό Μητρώου (5 έως 15 γράμματα ή αριθμούς).";
        setFieldError(idInput, "student-id-error", msg);
        errors.push({ id: "student-id", focusEl: idInput, message: msg });
      }

      const emailVal = emailInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
        const msg = "Εισάγετε έγκυρη διεύθυνση πανεπιστημιακού email (π.χ. onoma@university.gr).";
        setFieldError(emailInput, "student-email-error", msg);
        errors.push({ id: "student-email", focusEl: emailInput, message: msg });
      }

      return {
        isValid: errors.length === 0,
        errors: errors,
        data: {
          roomId: room ? room.id : "",
          roomName: room ? room.name : "",
          date: dateVal,
          slotId: selectedSlotEl ? selectedSlotEl.value : "",
          time: selectedSlotEl ? getSlotTime(selectedSlotEl.value) : "",
          people: peopleNum,
          studentName: fullName,
          studentId: studentId,
          studentEmail: emailVal
        }
      };
    }

    function generateBookingCode() {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      return `LIB-${TODAY.getFullYear()}-${randomNum}`;
    }

    function renderConfirmation(booking, savedOnServer) {
      const introEl = confirmationSection.querySelector(".confirmation-intro");
      if (introEl) {
        introEl.textContent = savedOnServer
          ? "Η κράτηση καταχωρίστηκε επιτυχώς στον εξυπηρετητή. Μπορείτε να τη δείτε στην αρχική σελίδα."
          : "Λειτουργία επίδειξης: η κράτηση αποθηκεύτηκε τοπικά στον περιηγητή σας. Μπορείτε να τη δείτε ή να την ακυρώσετε από την αρχική σελίδα.";
      }

      const rows = [
        { label: "Κωδικός Κράτησης", value: booking.code },
        { label: "Αίθουσα", value: booking.roomName },
        { label: "Ημερομηνία", value: formatDisplayDate(booking.date) },
        { label: "Χρονική Ζώνη", value: getSlotLabel(booking.slotId) },
        { label: "Αριθμός Ατόμων", value: String(booking.people) },
        { label: "Ονοματεπώνυμο", value: booking.studentName },
        { label: "Αριθμός Μητρώου (ΑΜ)", value: booking.studentId },
        { label: "Πανεπιστημιακό Email", value: booking.studentEmail }
      ];

      confirmationDetails.innerHTML = "";
      rows.forEach(function (row) {
        const wrapper = document.createElement("div");
        wrapper.className = "confirmation-row";

        const dt = document.createElement("dt");
        dt.textContent = row.label;

        const dd = document.createElement("dd");
        dd.textContent = row.value;

        wrapper.appendChild(dt);
        wrapper.appendChild(dd);
        confirmationDetails.appendChild(wrapper);
      });

      form.hidden = true;
      errorSummaryEl.hidden = true;
      clearServerError();
      confirmationSection.hidden = false;
      confirmationHeading.focus();
    }

    roomSelect.addEventListener("change", function () {
      updateRoomSummary();
      renderTimeSlots();
      setFieldError(roomSelect, "room-select-error", "");
      setFieldError(peopleInput, "people-count-error", "");
      clearServerError();
    });

    dateInput.addEventListener("change", function () {
      setFieldError(dateInput, "booking-date-error", "");
      setFieldError(null, "timeslot-error", "");
      clearServerError();
      syncAvailabilityForDate();
    });

    timeslotGroup.addEventListener("change", function () {
      setFieldError(null, "timeslot-error", "");
      clearServerError();
    });

    peopleInput.addEventListener("input", function () {
      setFieldError(peopleInput, "people-count-error", "");
      clearServerError();
    });

    nameInput.addEventListener("input", function () {
      setFieldError(nameInput, "student-name-error", "");
      clearServerError();
    });

    idInput.addEventListener("input", function () {
      setFieldError(idInput, "student-id-error", "");
      clearServerError();
    });

    emailInput.addEventListener("input", function () {
      setFieldError(emailInput, "student-email-error", "");
      clearServerError();
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();

      const result = validateForm();
      if (!result.isValid) {
        errorSummaryListEl.innerHTML = "";
        result.errors.forEach(function (err) {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = `#${err.id}`;
          a.textContent = err.message;
          a.addEventListener("click", function (clickEvent) {
            clickEvent.preventDefault();
            if (err.focusEl) err.focusEl.focus();
          });
          li.appendChild(a);
          errorSummaryListEl.appendChild(li);
        });

        errorSummaryEl.hidden = false;
        if (result.errors[0] && result.errors[0].focusEl) {
          result.errors[0].focusEl.focus();
        }
        return;
      }

      const originalBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Αποστολή κράτησης...";
      form.setAttribute("aria-busy", "true");

      try {
        const apiResult = await postBookingToApi({
          room: result.data.roomId,
          date: result.data.date,
          time: result.data.time,
          name: result.data.studentName,
          email: result.data.studentEmail
        });

        setDemoMode(false);

        if (!apiResult.ok) {
          showServerError(apiResult.error);
          if (apiResult.status === 409) {
            await syncAvailabilityForDate();
          }
          return;
        }

        const confirmedBooking = {
          code: (apiResult.data && apiResult.data.code) || generateBookingCode(),
          roomId: result.data.roomId,
          roomName: result.data.roomName,
          date: result.data.date,
          slotId: result.data.slotId,
          people: result.data.people,
          studentName: result.data.studentName,
          studentId: result.data.studentId,
          studentEmail: result.data.studentEmail
        };

        await syncAvailabilityForDate();
        renderConfirmation(confirmedBooking, true);
      } catch (err) {
        /* Ο server δεν απαντά — λειτουργία επίδειξης με τοπική αποθήκευση */
        setDemoMode(true);

        if (isLocalSlotOccupied(result.data.roomId, result.data.date, result.data.slotId)) {
          showServerError(
            "Η αίθουσα είναι ήδη κρατημένη για τη συγκεκριμένη ημερομηνία και ώρα."
          );
          renderTimeSlots();
          return;
        }

        const localBooking = {
          code: generateBookingCode(),
          roomId: result.data.roomId,
          roomName: result.data.roomName,
          date: result.data.date,
          slotId: result.data.slotId,
          people: result.data.people,
          studentName: result.data.studentName,
          studentId: result.data.studentId,
          studentEmail: result.data.studentEmail
        };

        const existing = loadUserBookings();
        existing.unshift(localBooking);
        saveUserBookings(existing);

        renderTimeSlots();
        renderConfirmation(localBooking, false);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
        form.removeAttribute("aria-busy");
      }
    });

    newBookingBtn.addEventListener("click", function () {
      form.reset();
      dateInput.value = TODAY_ISO;
      peopleInput.value = "1";
      clearAllErrors();
      updateRoomSummary();
      syncAvailabilityForDate();
      confirmationSection.hidden = true;
      form.hidden = false;
      roomSelect.focus();
    });

    updateRoomSummary();
    syncAvailabilityForDate();
  }

  /* === Εκκίνηση ανάλογα με την ενεργή σελίδα === */
  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "index") {
      initIndexPage();
    } else if (page === "kratisi") {
      initBookingPage();
    }
  });
})();