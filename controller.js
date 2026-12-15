class TravelController {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this.perPage = 6;
    this.defaultState = {
      search: "",
      type: "all",
      price: "all",
      duration: "all",
      minRating: false,
      onlyAvailable: false,
      onlyFavorites: false,
      sort: "none",
      page: 1,
    };
    this.state = { ...this.defaultState };

    this.filters = document.querySelector("#filters");
    this.filtersAll = {
      search: document.querySelector("#searchInput"),
      type: document.querySelector("#typeFilter"),
      price: document.querySelector("#priceFilter"),
      duration: document.querySelector("#durationFilter"),
      sort: document.querySelector("#sortSelect"),
      minRating: document.querySelector("#ratingFilter"),
      onlyAvailable: document.querySelector("#availableFilter"),
      onlyFavorites: document.querySelector("#favoritesFilter"),
    };

    this.card = document.querySelector("#travelCards");
    this.pagination = document.querySelector("#pagination");
    this.form = document.querySelector("#travelForm");
    this.bookingList = document.querySelector("#bookingList");
    this.favoriteList = document.querySelector("#favoriteList");
  }
  render() {
    const visible = this.model.getVisibleTrips(this.state);
    const totalPages = Math.max(1, Math.ceil(visible.length / this.perPage));
    this.state.page = Math.min(this.state.page, totalPages);

    const start = (this.state.page - 1) * this.perPage;
    const end = visible.slice(start, start + this.perPage);

    const items = end.map((trip) => ({
      trip,
      getSeats: this.model.getSeats(trip.id),
      isFavorite: this.model.isFavorite(trip.id),
      book: this.model.book(trip),
    }));

    this.view.renderTrips(items, visible.length);
    this.view.renderPagination(this.state.page, totalPages);
    this.view.renderStats(this.model.stats());
    this.view.renderBookings(this.model.bookings);
    this.view.renderFavorites(
      this.model.trips.filter((t) => this.model.isFavorite(t.id)),
    );
  }
  start(){
    this.bindFilters();
    this.bindCards();
    this.bindPagination();
    this.bindForm();
    this.bindModal();
    this.bindDropdowns();
    this.render();
  }
  bindFilters() {
    this.filters.addEventListener("input", () => {
      const filter = this.filtersAll;

      this.state.search = filter.search.value;
      this.state.type = filter.type.value;
      this.state.price = filter.price.value;
      this.state.duration = filter.duration.value;
      this.state.sort = filter.sort.value;
      this.state.minRating = filter.minRating.checked;
      this.state.onlyAvailable = filter.onlyAvailable.checked;
      this.state.onlyFavorites = filter.onlyFavorites.checked;

      this.state.page = 1;
      this.render();
    });

    document.querySelector("#resetBtn").addEventListener("click", () => {
      this.state = { ...this.defaultState };

      const filter = this.filtersAll;
      filter.search.value = "";
      filter.type.value = filter.price.value = filter.duration.value = "all";
      filter.sort.value = "";
      filter.minRating.checked =
        filter.onlyAvailable.checked =
        filter.onlyFavorites.checked =
          false;

      this.render();
    });
  }
  bindCards() {
    this.card.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const trip = this.model.getTripId(id);
      if (!trip) return;

      if (btn.classList.contains("details-btn")) {
        this.view.detailsOpen(trip, this.model.getSeats(id));
      }

      if (btn.classList.contains("book-btn")) {
        this.view.bookingForms(trip, this.model.getSeats(id));
      }

      if (btn.classList.contains("fav-btn")) {
        this.model.toggleFavorite(id);
        this.render();
      }
    });
  }
  bindPagination() {
    document.querySelector("#prewBtn").addEventListener("click", () => {
      this.state.page--;
      this.render();
    });
    document.querySelector("#nextBtn").addEventListener("click", () => {
      this.state.page++;
      this.render();
    });

    this.pagination.addEventListener("click", (e) => {
      const btn = e.target.closest(".page-btn");
      if (!btn) return;
      this.state.page = Number(btn.dataset.page);
      this.render();
    });
  }
  bindForm() {
    document.querySelector("#touristInput").addEventListener("input", () => {
      const { tripId, tourists } = this.view.formValues();
      const trip = this.model.getTripId(tripId);
      if (trip) {
        this.view.updateTotal(trip.price * (tourists || 0));
      }
    });
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      const value = this.view.formValues();
      const trip = this.model.getTripId(value.tripId);
      if (!trip) return;

      const errors = this.model.validateBooking(
        trip,
        value.name,
        value.email,
        value.phone,
        value.tourists,
      );
      if (Object.keys(errors).length > 0) {
        this.view.showErrors(errors);
        return;
      }

      const booking = this.model.addBooking(
        trip,
        value.name,
        value.email,
        value.phone,
        value.tourists,
      );
      this.view.closeModal();
      this.view.showNotice(`Booking successful! Total: ${booking.total} $`);
      this.render();
    });
  }
  bindModal() {
    document
      .querySelector("#closeModal")
      .addEventListener("click", this.view.closeModal());
    document
      .querySelector(".overlay")
      .addEventListener("click", () => this.view.closeModal());
    document.querySelector("#closeModal").addEventListener("click", ()=>{
       this.view.closeModal();
       this.closeDropdowns();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      this.view.closeModal();
      this.closeDropdowns();
    });
  }
  bindToggle(buttonSelector, list, otherList) {
  document.querySelector(buttonSelector).addEventListener("click", (e) => {
    e.stopPropagation();
    otherList.classList.remove("open");
    list.classList.toggle("open");
  });
}
  bindDropdowns() {
    this.bindToggle("#bookingBtn", this.bookingList, this.favoriteList);
    this.bindToggle("#myFavorite", this.favoriteList, this.bookingList);

    this.bookingList.addEventListener("click", (e) => {
      e.stopPropagation();

      const btn = e.target.closest(".cancel-btn");
      if (!btn) return;

      if (!btn.dataset.confirm) {
        btn.dataset.confirm = "1";
        btn.textContent = "Are you sure?";
        return;
      }

      this.model.cancelBooking(Number(btn.dataset.id));
      this.view.showNotice("Booking cancelled");
      this.render();
    });
    this.favoriteList.addEventListener("click", (e) => {
      e.stopPropagation();

      const btn = e.target.closest(".fav-btn");
      if (!btn) return;

      this.model.toggleFavorite(Number(btn.dataset.id));
      this.render();
    });
    document.addEventListener("click", () => this.closeDropdowns());
  }
   closeDropdowns() {
    this.bookingList.classList.remove("open");
    this.favoriteList.classList.remove("open");
  }
}
