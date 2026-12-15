const labels = {
  city: "City",
  sea: "Sea",
  mountain: "Mountains",
  excursion: "Excursion",
};

class TripsView {
  constructor() {
    this.cards = document.querySelector("#travelCards");
    this.pagination = document.querySelector("#pagination");
    this.prewBtn = document.querySelector("#prewBtn");
    this.nextBtn = document.querySelector("#nextBtn");
    this.resultCount = document.querySelector("#resultsCount");

    this.stat = {
      total: document.querySelector("#statTotal"),
      available: document.querySelector("#statAvailable"),
      avgPrice: document.querySelector("#statAvgPrice"),
      mostExpensive: document.querySelector("#statMostExpensive"),
      bookings: document.querySelector("#statBookings"),
      bookingsTotal: document.querySelector("#statBookingsTotal"),
      seats: document.querySelector("#statSeats"),
    };
    this.bookingList = document.querySelector("#bookingList");
    this.favoriteList = document.querySelector("#favoriteList");

    this.modal = document.querySelector("#modal");
    this.overlay = document.querySelector(".overlay");
    this.details = document.querySelector("#textModal");
    this.form = document.querySelector("#travelForm");
    this.bookingTotal = document.querySelector("#bookingTotal");
    this.bookingTitle = document.querySelector("#bookingTitle");

    this.formInputs = {
      name: document.querySelector("#nameInput"),
      email: document.querySelector("#emailInput"),
      phone: document.querySelector("#phoneInput"),
      tourists: document.querySelector("#touristInput"),
    };

    this.formErrors = {
      name: document.querySelector("#nameError"),
      email: document.querySelector("#emailError"),
      phone: document.querySelector("#phoneError"),
      tourists: document.querySelector("#touristError"),
    };

    this.notice = document.querySelector("#notice");
    this.timer = null;
  }
  renderTrips(item, found) {
    this.cards.innerHTML = "";
    this.resultCount.textContent = `Found ${found}`;

    if (item.length === 0) {
      this.cards.innerHTML = `<p class="empty">No trips found</p>`;
      return;
    }

    item.forEach(({ trip, getSeats, isFavorite, book }) => {
      const card = document.createElement("div");
      card.className = "col-12 col-md-6";

      card.insertAdjacentHTML(
        "beforeend",
        `
              <div class="trip-card">
        <img class="trip-card__img" alt="">

        <div class="trip-card__body">
            <h3 class="trip-card__title"></h3>
            <p class="trip-card__desc"></p>

            <p>${trip.price} $ - ${trip.days} days</p>
            <p>${labels[trip.type] ?? trip.type} - ★ ${trip.rating}</p>
            <p>Available seats: ${getSeats}</p>

            <div class="trip-card__buttons">
                <button class="details-btn" data-id="${trip.id}" type="button">
                    Details
                </button>

                <button class="book-btn" data-id="${trip.id}" type="button" ${book ? "" : "disabled"}>
                    Book now
                </button>

                <button class="fav-btn ${isFavorite ? "active" : ""}"
                    data-id="${trip.id}"
                    type="button"
                    aria-pressed="${isFavorite}">
                    ${isFavorite ? "♥" : "♡"} Favorite
                </button>
            </div>
        </div>
    </div>

                `,
      );

      card.querySelector(".trip-card__title").textContent =
        `${trip.destination}, ${trip.country}`;
      card.querySelector(".trip-card__desc").textContent = trip.name;

      const img = card.querySelector("img");
      img.src = trip.image;
      img.alt = trip.destination;
      img.addEventListener("error", () => {img.src = "img/placeholder.jpg"},{once: true});

      this.cards.append(card);
    });
  }

  renderPagination(page, totalPages){
    let html = "";
    for(let i = 1; i <= totalPages; i++){
        html += `<button class="page-btn ${i === page ? "active" : ""}" data-page="${i}" type="button">${i}</button>`;
    }
    this.pagination.innerHTML = html;
    this.prewBtn.disabled = page <= 1;
    this.nextBtn.disabled = page >= totalPages;
  }

  detailsOpen(trip, seats){
    this.form.hidden = true;
    this.details.hidden = false;
    this.details.innerHTML = `
    <img class="modal__img" alt="">
     <h2 class="modal__title"></h2>
      <p class="modal__desc"></p>
      <p>Price: ${trip.price} $ - ${trip.days} days</p>
      <p>Rating: ★ ${trip.rating}</p>
      <p>Available seats: ${seats}</p>
    `;

    const img = this.details.querySelector("img");
    img.src = trip.image;
    img.alt = trip.destination;
     this.details.querySelector(".modal__title").textContent = `${trip.destination}, ${trip.country}`;
    this.details.querySelector(".modal__desc").textContent = trip.description;

    this.showModal();
  }

    renderStats(s) {
    this.stat.total.textContent = s.total;
    this.stat.available.textContent = s.availableTrips;
    this.stat.avgPrice.textContent = `${s.avaragePrice} $`;
    this.stat.mostExpensive.textContent = s.mostExpensive
      ? `${s.mostExpensive.destination} (${s.mostExpensive.price})`
      : "--";
    this.stat.bookings.textContent = s.bookingsCount;
    this.stat.bookingsTotal.textContent = `${s.bookingsTotal}`;
    this.stat.seats.textContent = s.bookedSeats;
  }
  renderBookings(booking){
    this.bookingList.innerHTML = "";

    if(booking.length === 0){
      this.bookingList.innerHTML = `<p class="empty">No bookings yet</p>`;
      return;
    }

    booking.forEach(b => {
      const row = document.createElement("div");
      row.className = "booking-item";
      row.insertAdjacentHTML("beforeend", `
        <h4 class="booking-item__trip"></h4>
        <p class="booking-item__user"></p>
        <p>Tourists: ${b.tourists} - ${b.date}</p>
        <p>Total: <b>${b.total} $</b></p>
        <button class="cancel-btn" data-id="${b.id}" type="button">Cancel booking</button>
      `);

      row.querySelector(".booking-item__trip").textContent = b.tripName;
      row.querySelector(".booking-item__user").textContent = `${b.name}, ${b.email}`;
      this.bookingList.append(row);
    });
  }
  renderFavorites(trips){
    this.favoriteList.innerHTML = "";
    if(trips.length === 0){
      this.favoriteList.innerHTML = `<p class="empty">Your favorites list is empty</p>`;
      return
    }

     trips.forEach(t => {
      const row = document.createElement("div");
      row.className = "favorite-item";
      row.insertAdjacentHTML("beforeend", `
        <span class="favorite-item__name"></span>
        <button class="fav-btn" data-id="${t.id}" type="button" aria-label="Remove from favorites">✕</button>
      `);
      row.querySelector(".favorite-item__name").textContent = `${t.destination}, ${t.country}`;
      this.favoriteList.append(row);
     });
  }
  bookingForms(trip, freeSeats){
    this.details.hidden = true;
    this.form.hidden = false;
    this.form.reset();
    this.clearErrors();
    this.bookingTotal.textContent = "0";
    this.form.dataset.tripId = trip.id;
    this.bookingTitle.textContent = `${trip.destination}: available seats ${freeSeats}`;
    this.formInputs.tourists.max = freeSeats;
    
    this.showModal();
  }
  updateTotal(total){
    this.bookingTotal.textContent = `${total}`;

  }

  showModal(){
    this.modal.classList.add("active");
    this.overlay.classList.add("show");
  }

  closeModal(){
    this.modal.classList.remove("active");
    this.overlay.classList.remove("show");
  }


  formValues(){
    return {
        tripId: Number(this.form.dataset.tripId),
        name: this.formInputs.name.value,
        email: this.formInputs.email.value,
        phone: this.formInputs.phone.value,
        tourists: Number(this.formInputs.tourists.value)
    };
  }

  showErrors(errors = {}){
    Object.entries(this.formErrors).forEach(([key, el]) => (el.textContent = errors[key] ?? ""));
}

clearErrors() {
    this.showErrors({});
  }
    showNotice(text, type = "success") {
    clearTimeout(this.timer);
    this.notice.textContent = text;
    this.notice.className = `notice show ${type}`;
    this.timer = setTimeout(() => this.notice.classList.remove("show"), 3000);
  }
  }
  
    