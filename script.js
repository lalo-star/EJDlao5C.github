const searchInput = document.querySelector("#site-search");

if (searchInput) {
  const searchableCards = [...document.querySelectorAll(".searchable-card")];
  const noResults = document.querySelector("#no-results");

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    let visibleCards = 0;

    searchableCards.forEach((card) => {
      const matches = !query || card.textContent.toLocaleLowerCase("es").includes(query)
        || card.dataset.search.toLocaleLowerCase("es").includes(query);
      card.classList.toggle("is-hidden", !matches);
      if (matches) visibleCards += 1;
    });

    if (noResults) noResults.hidden = visibleCards > 0;
  });
}

const appointmentForm = document.querySelector("#appointment-form");

if (appointmentForm) {
  const storageKey = "huellitas-appointments";
  const dateInput = appointmentForm.elements.namedItem("date");
  const message = document.querySelector("#form-message");
  const appointmentList = document.querySelector("#appointment-list");
  const appointmentCount = document.querySelector("#appointment-count");

  dateInput.min = new Date().toLocaleDateString("en-CA");

  const readAppointments = () => {
    try {
      const appointments = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(appointments) ? appointments : [];
    } catch (error) {
      message.textContent = "No se pudo leer la agenda guardada en este navegador.";
      message.classList.add("error");
      return [];
    }
  };

  const renderAppointments = () => {
    const appointments = readAppointments()
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    appointmentList.replaceChildren();
    appointmentCount.textContent = `${appointments.length} ${appointments.length === 1 ? "cita" : "citas"}`;

    if (!appointments.length) {
      const emptyState = document.createElement("p");
      emptyState.className = "empty-state";
      emptyState.textContent = "Todavía no tienes citas. ¡Agenda la primera!";
      appointmentList.append(emptyState);
      return;
    }

    appointments.forEach((appointment) => {
      const item = document.createElement("article");
      item.className = "appointment-item";
      const details = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = `${appointment.pet} · ${appointment.reason}`;
      const meta = document.createElement("span");
      meta.className = "appointment-meta";
      meta.textContent = `${appointment.date} a las ${appointment.time} · ${appointment.owner}`;
      details.append(name, meta);

      const removeButton = document.createElement("button");
      removeButton.className = "remove-appointment";
      removeButton.type = "button";
      removeButton.textContent = "Eliminar";
      removeButton.setAttribute("aria-label", `Eliminar cita de ${appointment.pet}`);
      removeButton.addEventListener("click", () => {
        saveAppointments(readAppointments().filter((saved) => saved.id !== appointment.id));
        renderAppointments();
      });

      item.append(details, removeButton);
      appointmentList.append(item);
    });
  };

  const saveAppointments = (appointments) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(appointments));
      message.textContent = "";
      message.classList.remove("error");
      return true;
    } catch (error) {
      message.textContent = "No se pudo guardar la cita. Revisa el almacenamiento de tu navegador.";
      message.classList.add("error");
      return false;
    }
  };

  appointmentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    message.textContent = "";
    message.classList.remove("error");

    if (dateInput.value < new Date().toLocaleDateString("en-CA")) {
      message.textContent = "Elige una fecha de hoy o posterior.";
      message.classList.add("error");
      return;
    }

    const formData = new FormData(appointmentForm);
    const appointment = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      owner: formData.get("owner").trim(),
      pet: formData.get("pet").trim(),
      species: formData.get("species"),
      reason: formData.get("reason"),
      date: formData.get("date"),
      time: formData.get("time")
    };

    if (saveAppointments([...readAppointments(), appointment])) {
      appointmentForm.reset();
      dateInput.min = new Date().toLocaleDateString("en-CA");
      message.textContent = "¡Cita añadida a tu agenda!";
      renderAppointments();
    }
  });

  renderAppointments();
}
