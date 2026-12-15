class Trip {
  constructor(data) {
    this.id = data.id;
    this.destination = data.destination;
    this.country = data.country;
    this.price = data.price;
    this.days = data.days;
    this.type = data.type;
    this.rating = data.rating;
    this.available = data.available;
    this.image = data.image;
    this.name = data.name;
    this.description = data.description ?? data.name;
    this.seats = data.seats;
  }
}
class Booking {
  constructor(trip, name, email, phone, tourists) {
    this.id = Date.now();
    this.tripId = trip.id;
    this.tripName = `${trip.destination}, ${trip.country}`;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.tourists = tourists;
    this.date = new Date().toLocaleDateString("en-US");
    this.total = trip.price * tourists;
  }
}

class TravelManager {
  constructor(tripsData) {
    this.trips = tripsData.map((item) => new Trip(item));
    this.bookings = this.load("bookings");
    this.favorites = this.load("favorites");
  }
  load(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
  }
  save() {
    localStorage.setItem("bookings", JSON.stringify(this.bookings));
    localStorage.setItem("favorites", JSON.stringify(this.favorites));
  }
  getTripId(id) {
    return this.trips.find((trip) => trip.id === id);
  }
  getSeats(id) {
    const trip = this.getTripId(id);
    if (!trip) return 0;

    const booked = this.bookings
      .filter((b) => b.tripId === id)
      .reduce((sum, b) => sum + b.tourists, 0);

    return trip.seats - booked;
  }
  book(trip) {
    return trip.available && this.getSeats(trip.id) > 0;
  }
  isFavorite(id) {
    return this.favorites.includes(id);
  }
  toggleFavorite(id) {
    if (this.isFavorite(id)) {
      this.favorites = this.favorites.filter((f) => f !== id);
    } else {
      this.favorites.push(id);
    }
    this.save();
  }
  validateBooking(trip, name, email, phone, tourist) {
    const errors = {};
    if (name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      errors.email = "Enter a valid email";
    }
    if (phone.trim() === "") {
      errors.phone = "Enter a phone number";
    }
    const seats = this.getSeats(trip.id);
    if (!Number.isInteger(tourist) || tourist <= 0) {
      errors.tourists = "Number of tourists must be a positive integer";
    } else if (tourist > seats) {
      errors.tourists = `Only ${seats} seats available`;
    }
    return errors;
  }
  getVisibleTrips(state) {
    const priceRanges = {
      low: [0, 3000],
      mid: [3000, 5000],
      high: [5000, Infinity],
    };
    const durationRanges = {
      short: [0, 5],
      mid: [5, 8],
      long: [8, Infinity],
    };

    let result = [...this.trips];

    const query = state.search.trim().toLowerCase();
    if (query) {
      result = result.filter(
        (item) =>
          item.destination.toLowerCase().includes(query) ||
          item.country.toLowerCase().includes(query),
      );
    }
    if (state.type !== "all") {
      result = result.filter((item) => item.type === state.type);
    }
    if (state.price !== "all") {
      const [min, max] = priceRanges[state.price];
      result = result.filter((item) => item.price >= min && item.price <= max);
    }
    if (state.duration !== "all") {
      const [min, max] = durationRanges[state.duration];
      result = result.filter((item) => item.days >= min && item.days <= max);
    }
    if (state.minRating) {
      result = result.filter((t) => t.rating >= 4.5);
    }
    if (state.onlyAvailable) {
      result = result.filter((t) => this.book(t));
    }
    if (state.onlyFavorites) {
      result = result.filter((t) => this.isFavorite(t.id));
    }
    switch (state.sort) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "days":
        result.sort((a, b) => a.days - b.days);
        break;
    }

    return result;
  }
  addBooking(trip, name, email, phone, tourists){
    const booking = new Booking(trip, name.trim(), email.trim(), phone.trim(), tourists);
    this.bookings.push(booking);
    this.save();
    return booking;
  }
  cancelBooking(id){
    this.bookings = this.bookings.filter(item => item.id !== id);
    this.save();
  }
  stats() {
    const total = this.trips.length;

    const availableTrips = this.trips.filter((trip) => this.book(trip)).length;

    const avaragePrice = total
      ? Math.round(this.trips.reduce((sum, t) => sum + t.price, 0) / total)
      : 0;
    const mostExpensive = total
      ? this.trips.reduce((max, t) => (t.price > max.price ? t : max))
      : null;
    const bookingsCount = this.bookings.length;
    const bookingsTotal = this.bookings.reduce((sum, a) => sum + a.total, 0);
    const bookedSeats = this.bookings.reduce((sum, b) => sum + b.tourists, 0);

    return {
      total,
      availableTrips,
      avaragePrice,
      mostExpensive,
      bookingsCount,
      bookingsTotal,
      bookedSeats,
    };
  }
}
