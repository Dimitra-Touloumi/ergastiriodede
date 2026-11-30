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
    { id: "09-11", label: "09:00 – 11:00" },
    { id: "11-13", label: "11:00 – 13:00" },
    { id: "13-15", label: "13:00 – 15:00" },
    { id: "15-17", label: "15:00 – 17:00" },
    { id: "17-19", label: "17:00 – 19:00" },
    { id: "19-21", label: "19:00 – 21:00" }
  ];

  /* === Ψεύτικα δεδομένα αιθουσών μελέτης === */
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

  /* === Ψεύτικες προϋπάρχουσες κρατήσεις άλλων φοιτητών === */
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

  /* === Τοπική αποθήκευση (χωρίς server) === */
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

  function getRoomById(roomId) {
    return ROOMS.find(function (r) {
      return r.id === roomId;
    });
  }

  function getSlotLabel(slotId) {
    const slot = TIME_SLOTS.find(function (s) {
      return s.id === slotId;
    });
    return slot ? slot.label : slotId;
  }

  function isSlotOccupied(roomId, dateIso, slotId) {
    const inSystem = SYSTEM_OCCUPIED_SLOTS.some(function (b) {
      return b.roomId === roomId && b.date === dateIso && b.slotId === slotId;
    });
    if (inSystem) return true;

    const userBookings = loadUserBookings();
    return userBookings.some(function (b) {
      return b.roomId === roomId && b.date === dateIso && b.slotId === slotId;
    });
  }

  function getTodayFreeSlotCount(roomId) {
    return TIME_SLOTS.filter(function (slot) {
      return !isSlotOccupied(roomId, TODAY_ISO, slot.id);
    }).length;
  }

  function getAvailabilityInfo(roomId) {
    const freeCount = getTodayFreeSlotCount(roomId);
    if (freeCount === 0) {
      return {
        text: "Πλήρης για σήμερα (0/6 ζώνες)",
        cssClass: "status-full"
      };
    }
    if (freeCount <= 2) {
      return {
        text: `Περιορισμένες ώρες σήμερα (${freeCount}/6 ζώνες)`,
        cssClass: "status-limited"
      };
    }
    return {
      text: `Διαθέσιμη σήμερα (${freeCount}/6 ζώνες)`,
      cssClass: "status-available"
    };
  }

  /* === Δημιουργία ενσωματωμένης εικόνας SVG (Data URI) ανά αίθουσα === */
  function createRoomSvgDataUri(room) {
    const hasWhiteboard = room.equipment.includes("whiteboard");
    const hasScreen = room.equipment.includes("screen");
    const hasAccessible = room.equipment.includes("accessible");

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

      return ROOMS.filter(function (room) {
        if (selectedType !== "all" && room.type !== selectedType) return false;
        if (room.capacity < minCapacity) return false;
        return requiredEquip.every(function (eq) {
          return room.equipment.includes(eq);
        });
      });
    }

    function renderRooms() {
      const filtered = getFilteredRooms();
      resultsCountEl.textContent = `Εμφανίζονται ${filtered.length} από ${ROOMS.length} αίθουσες`;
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
        const availability = getAvailabilityInfo(room.id);

        const article = document.createElement("article");
        article.className = "room-card";

        const img = document.createElement("img");
        img.className = "room-card-img";
        img.src = createRoomSvgDataUri(room);
        img.alt = room.alt;
        img.width = 320;
        img.height = 180;

        const body = document.createElement("div");
        body.className = "room-card-body";

        const header = document.createElement("div");
        header.className = "room-card-header";

        const badge = document.createElement("span");
        badge.className = `status-badge ${availability.cssClass}`;
        badge.textContent = availability.text;

        const title = document.createElement("h3");
        title.className = "room-card-title";
        title.textContent = room.name;

        const meta = document.createElement("p");
        meta.className = "room-meta";
        meta.textContent = `${room.floor} • ${TYPE_LABELS[room.type]} • Έως ${room.capacity} ${
          room.capacity === 1 ? "άτομο" : "άτομα"
        }`;

        header.appendChild(badge);
        header.appendChild(title);
        header.appendChild(meta);

        const tagList = document.createElement("ul");
        tagList.className = "tag-list";
        tagList.setAttribute("aria-label", `Εξοπλισμός για ${room.name}`);

        room.equipment.forEach(function (eqKey) {
          const li = document.createElement("li");
          li.className = "tag";
          li.textContent = EQUIPMENT_LABELS[eqKey] || eqKey;
          tagList.appendChild(li);
        });

        const footer = document.createElement("div");
        footer.className = "room-card-footer";

        const link = document.createElement("a");
        link.className = "btn btn-primary";
        link.href = `kratisi.html?room=${encodeURIComponent(room.id)}`;
        link.textContent = "Επιλογή για κράτηση";
        link.setAttribute("aria-label", `Επιλογή για κράτηση: ${room.name}`);

        footer.appendChild(link);

        body.appendChild(header);
        body.appendChild(tagList);
        body.appendChild(footer);

        article.appendChild(img);
        article.appendChild(body);
        roomsGridEl.appendChild(article);
      });
    }

    function renderMyBookings() {
      const bookings = loadUserBookings();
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
        const room = getRoomById(booking.roomId);
        const roomName = room ? room.name : booking.roomId;

        const li = document.createElement("li");
        li.className = "booking-item";

        const info = document.createElement("div");
        info.className = "booking-item-info";

        const title = document.createElement("h3");
        title.className = "booking-item-title";
        title.textContent = `${roomName} — Κωδικός ${booking.code}`;

        const metaDate = document.createElement("p");
        metaDate.className = "booking-item-meta";
        metaDate.textContent = `Ημερομηνία: ${formatDisplayDate(booking.date)} | Ώρα: ${getSlotLabel(
          booking.slotId
        )} | Άτομα: ${booking.people}`;

        const metaStudent = document.createElement("p");
        metaStudent.className = "booking-item-meta";
        metaStudent.textContent = `Φοιτητής/τρια: ${booking.studentName} (ΑΜ: ${booking.studentId})`;

        info.appendChild(title);
        info.appendChild(metaDate);
        info.appendChild(metaStudent);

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
          renderMyBookings();
          renderRooms();

          bookingsStatusEl.innerHTML = "";
          const banner = document.createElement("p");
          banner.className = "status-banner";
          banner.textContent = `Η κράτηση με κωδικό ${booking.code} ακυρώθηκε και η χρονική ζώνη αποδεσμεύτηκε.`;
          bookingsStatusEl.appendChild(banner);
          bookingsHeadingEl.focus();
        });

        li.appendChild(info);
        li.appendChild(cancelBtn);
        list.appendChild(li);
      });

      bookingsContainerEl.appendChild(list);
    }

    typeSelect.addEventListener("change", renderRooms);
    capacitySelect.addEventListener("change", renderRooms);
    equipCheckboxes.forEach(function (cb) {
      cb.addEventListener("change", renderRooms);
    });

    resetBtn.addEventListener("click", function () {
      typeSelect.value = "all";
      capacitySelect.value = "1";
      equipCheckboxes.forEach(function (cb) {
        cb.checked = false;
      });
      renderRooms();
    });

    renderRooms();
    renderMyBookings();
  }

  /* =========================================================
     ΣΕΛΙΔΑ 2: KRATISI.HTML (Φόρμα, Έλεγχος, Επιβεβαίωση)
     ========================================================= */
  function initBookingPage() {
    const form = document.getElementById("booking-form");
    const roomSelect = document.getElementById("room-select");
    const dateInput = document.getElementById("booking-date");
    const peopleInput = document.getElementById("people-count");
    const peopleHint = document.getElementById("people-count-hint");
    const timeslotGroup = document.getElementById("timeslot-group");
    const nameInput = document.getElementById("student-name");
    const idInput = document.getElementById("student-id");
    const emailInput = document.getElementById("student-email");

    const summaryCardEl = document.getElementById("room-summary-card");
    const errorSummaryEl = document.getElementById("form-error-summary");
    const errorSummaryListEl = document.getElementById("error-summary-list");

    const confirmationSection = document.getElementById("confirmation-section");
    const confirmationHeading = document.getElementById("confirmation-heading");
    const confirmationDetails = document.getElementById("confirmation-details");
    const newBookingBtn = document.getElementById("new-booking-btn");

    /* Γέμισμα επιλογών αίθουσας */
    ROOMS.forEach(function (room) {
      const opt = document.createElement("option");
      opt.value = room.id;
      opt.textContent = `${room.name} (έως ${room.capacity} ${
        room.capacity === 1 ? "άτομο" : "άτομα"
      })`;
      roomSelect.appendChild(opt);
    });

    /* Προεπιλογή αίθουσας από παράμετρο URL (?room=A1) */
    const params = new URLSearchParams(window.location.search);
    const paramRoom = params.get("room");
    if (paramRoom && getRoomById(paramRoom)) {
      roomSelect.value = paramRoom;
    }

    /* Ρύθμιση ημερομηνίας (σήμερα έως +30 ημέρες) */
    dateInput.min = TODAY_ISO;
    dateInput.max = MAX_DATE_ISO;
    dateInput.value = TODAY_ISO;

    function updateRoomSummary() {
      const room = getRoomById(roomSelect.value);
      if (!room) return;

      peopleInput.max = String(room.capacity);
      peopleHint.textContent = `Επιτρεπόμενο όριο: από 1 έως ${room.capacity} ${
        room.capacity === 1 ? "άτομο" : "άτομα"
      } για την επιλεγμένη αίθουσα.`;

      const tagsHtml = room.equipment
        .map(function (eqKey) {
          return `<li class="tag">${EQUIPMENT_LABELS[eqKey] || eqKey}</li>`;
        })
        .join("");

      summaryCardEl.innerHTML = "";

      const img = document.createElement("img");
      img.className = "summary-img";
      img.src = createRoomSvgDataUri(room);
      img.alt = room.alt;
      img.width = 320;
      img.height = 180;

      const title = document.createElement("h3");
      title.className = "summary-title";
      title.textContent = room.name;

      const meta = document.createElement("p");
      meta.className = "summary-meta";
      meta.textContent = `${room.floor} • ${TYPE_LABELS[room.type]} • Χωρητικότητα: έως ${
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
      const prevValue = previouslyChecked ? previouslyChecked.value : "";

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
    }

    function validateForm() {
      clearAllErrors();
      const errors = [];

      const room = getRoomById(roomSelect.value);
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

    function renderConfirmation(booking) {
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
      confirmationSection.hidden = false;
      confirmationHeading.focus();
    }

    roomSelect.addEventListener("change", function () {
      updateRoomSummary();
      renderTimeSlots();
      setFieldError(roomSelect, "room-select-error", "");
      setFieldError(peopleInput, "people-count-error", "");
    });

    dateInput.addEventListener("change", function () {
      renderTimeSlots();
      setFieldError(dateInput, "booking-date-error", "");
      setFieldError(null, "timeslot-error", "");
    });

    timeslotGroup.addEventListener("change", function () {
      setFieldError(null, "timeslot-error", "");
    });

    peopleInput.addEventListener("input", function () {
      setFieldError(peopleInput, "people-count-error", "");
    });

    nameInput.addEventListener("input", function () {
      setFieldError(nameInput, "student-name-error", "");
    });

    idInput.addEventListener("input", function () {
      setFieldError(idInput, "student-id-error", "");
    });

    emailInput.addEventListener("input", function () {
      setFieldError(emailInput, "student-email-error", "");
    });

    form.addEventListener("submit", function (event) {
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

      const newBooking = {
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
      existing.unshift(newBooking);
      saveUserBookings(existing);

      renderTimeSlots();
      renderConfirmation(newBooking);
    });

    newBookingBtn.addEventListener("click", function () {
      form.reset();
      dateInput.value = TODAY_ISO;
      peopleInput.value = "1";
      clearAllErrors();
      updateRoomSummary();
      renderTimeSlots();
      confirmationSection.hidden = true;
      form.hidden = false;
      roomSelect.focus();
    });

    updateRoomSummary();
    renderTimeSlots();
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