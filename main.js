const model = new TravelManager(trips);
const view = new TripsView();
const controller = new TravelController(model, view);

controller.start();