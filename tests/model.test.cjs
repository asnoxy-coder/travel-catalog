const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const projectRoot = path.join(__dirname, "..");
const context = vm.createContext({
  localStorage: {
    getItem() {
      return null;
    },
    setItem() {},
  },
});

for (const file of ["data.js", "model.js"]) {
  const source = readFileSync(path.join(projectRoot, file), "utf8");
  vm.runInContext(source, context, { filename: file });
}

test("trip descriptions fall back to the trip name when none is provided", () => {
  const manager = vm.runInContext("new TravelManager(trips)", context);

  for (const trip of manager.trips) {
    assert.equal(trip.description, trip.name);
    assert.ok(trip.description.length > 0);
  }
});

test("an explicitly provided trip description is preserved", () => {
  const description = "A custom trip description";
  const trip = vm.runInContext(
    `new Trip({ id: 99, name: "Trip name", description: "${description}" })`,
    context,
  );

  assert.equal(trip.description, description);
});
