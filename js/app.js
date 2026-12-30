document.addEventListener("DOMContentLoaded", () => {
  const items = Array.isArray(window.MENU_DATA) ? window.MENU_DATA : [];
  const categoryFilters = document.getElementById("categoryFilters");
  const allergenFilters = document.getElementById("allergenFilters");
  const searchInput = document.getElementById("searchInput");
  const menuGrid = document.getElementById("menuGrid");

  // Menú móvil
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Estado de filtros
  let activeCategory = "Todas";
  const excludedAllergens = new Set();

  const categories = ["Todas", ...new Set(items.map((i) => i.category))];
  const allergens = [...new Set(items.flatMap((i) => i.allergens || []))].sort();

  // Render botones de categoría
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-btn" + (cat === "Todas" ? " active" : "");
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      categoryFilters.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderMenu();
    });
    categoryFilters.appendChild(btn);
  });

  // Render botones de alérgenos
  allergens.forEach((alg) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "allergen-btn";
    btn.textContent = alg;
    btn.addEventListener("click", () => {
      if (excludedAllergens.has(alg)) {
        excludedAllergens.delete(alg);
        btn.classList.remove("active");
      } else {
        excludedAllergens.add(alg);
        btn.classList.add("active");
      }
      renderMenu();
    });
    allergenFilters.appendChild(btn);
  });

  if (searchInput) {
    searchInput.addEventListener("input", renderMenu);
  }

  function renderMenu() {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const filtered = items.filter((item) => {
      const matchCat = activeCategory === "Todas" || item.category === activeCategory;
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      const matchAllergens = !(item.allergens || []).some((a) => excludedAllergens.has(a));
      return matchCat && matchSearch && matchAllergens;
    });

    menuGrid.innerHTML = "";
    if (!filtered.length) {
      menuGrid.innerHTML = '<div class="empty-state">No hay productos que coincidan con los filtros seleccionados.</div>';
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement("article");
      card.className = "menu-card";
      card.tabIndex = 0;
      card.innerHTML = `
        <div class="menu-card-media">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
        </div>
        <div class="menu-card-body">
          <div class="menu-card-top">
            <span class="menu-card-cat">${item.category}</span>
            <span class="menu-card-price">${item.price}</span>
          </div>
          <h3>${item.name}</h3>
          <p>${item.description}</p>
        </div>
      `;
      card.addEventListener("click", () => openModal(item));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(item);
        }
      });
      menuGrid.appendChild(card);
    });
  }

  // Modal de producto
  const modal = document.getElementById("productModal");
  const modalClose = document.getElementById("modalClose");
  const modalImage = document.getElementById("modalImage");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalPrice = document.getElementById("modalPrice");
  const modalDescription = document.getElementById("modalDescription");
  const modalAllergensWrap = document.getElementById("modalAllergensWrap");
  const modalAllergens = document.getElementById("modalAllergens");

  function openModal(item) {
    modalImage.src = item.image;
    modalImage.alt = item.name;
    modalCategory.textContent = item.category;
    modalTitle.textContent = item.name;
    modalPrice.textContent = item.price;
    modalDescription.textContent = item.description;

    modalAllergens.innerHTML = "";
    if (item.allergens && item.allergens.length) {
      modalAllergensWrap.style.display = "block";
      item.allergens.forEach((a) => {
        const tag = document.createElement("span");
        tag.className = "allergen-tag";
        tag.textContent = a;
        modalAllergens.appendChild(tag);
      });
    } else {
      modalAllergensWrap.style.display = "none";
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  // Formulario de reservas vía WhatsApp
  const reserveForm = document.getElementById("reserveForm");
  const formMsg = document.getElementById("formMsg");
  if (reserveForm) {
    reserveForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(reserveForm);
      const nombre = data.get("nombre");
      const telefono = data.get("telefono");
      const fecha = data.get("fecha");
      const hora = data.get("hora");
      const personas = data.get("personas");
      const notas = data.get("notas") || "Sin notas adicionales";

      const mensaje = `Hola Abacería Ohana, me gustaría solicitar una reserva:%0A• Nombre: ${encodeURIComponent(nombre)}%0A• Teléfono: ${encodeURIComponent(telefono)}%0A• Fecha: ${encodeURIComponent(fecha)}%0A• Hora: ${encodeURIComponent(hora)}%0A• Personas: ${encodeURIComponent(personas)}%0A• Notas: ${encodeURIComponent(notas)}`;
      const waUrl = `https://wa.me/34693707703?text=${mensaje}`;

      formMsg.textContent = "Abriendo WhatsApp con tu solicitud de reserva...";
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  renderMenu();
});
