using FactorySimulator.Core;
using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;

// Run with dotnet run --project tests/LogisticsChecks. No database or server required.
var ore = Material("ore");
var fuel = Material("fuel");
var metal = Material("metal");
var checks = 0;

void Check(bool valid, string description)
{
  if (!valid) throw new InvalidOperationException(description);
  Console.WriteLine($"PASS {description}");
  checks++;
}

static Resource Material(string name) => new(Guid.NewGuid(), name, "", "", 1);
static Warehouse Store(int capacity = 100, Distance distance = Distance.Near) =>
  new("Storage", WarehouseSize.Small, WarehouseTypeEnum.Owned, null, capacity, distance, null, 0);
static decimal Stock(Warehouse w, Resource r) => w.Items.SingleOrDefault(i => i.Resource.Id == r.Id)?.Amount ?? 0;

Facility Build(ConstructionCategory category, int rate, List<ResourceAmount> inputs,
  Facility? station = null, Deposit? deposit = null)
{
  var recipe = new Recipe(Guid.NewGuid(), "Recipe", inputs, deposit?.Resource ?? metal);
  var equipment = new Equipment(Guid.NewGuid(), "Machine", "", 1, 1, rate, 1);
  var construction = new Construction(Guid.NewGuid(), "Building", "", category, 1, "", 1, 1,
    [recipe], new AllowedEquipment(1, 1, equipment));
  return new Facility(Guid.NewGuid(), "Facility", 1, 1, 1, construction, station, station != null,
    category, FacilityStatus.Operational, recipe, equipment, deposit, null);
}

var empty = Store(10);
Check(empty.TryAddResource(ore, 4) && Stock(empty, ore) == 4 && empty.Items.Single().Incoming == 4,
  "First addition is recorded once");
Check(empty.TryAddResource(fuel, 2) && empty.TryAddResource(ore, 4) && empty.Items.Count == 2 &&
  Stock(empty, ore) == 8 && empty.TotalRemainingCapacity() == 0, "Mixed inventory at exact capacity");
Check(!empty.TryAddResource(ore, 1) && !empty.TryAddResource(ore, -1) && !empty.TryAddResource(ore, 0) &&
  !empty.TryRemoveResource(ore.Id, 9) && !empty.TryRemoveResource(ore.Id, 0) &&
  !empty.TryRemoveResource(ore.Id, -1) && Stock(empty, ore) == 8, "Invalid transfers leave stock unchanged");
Check(empty.TryRemoveResource(ore.Id, 8) && empty.Items[0].Outgoing == 8 && empty.TryAddResource(ore, 1),
  "Removal and recovery after failed additions");
empty.ResetWarehouseCounters();
Check(empty.Items.All(i => i.Incoming == 0 && i.Outgoing == 0) && Stock(empty, ore) == 1,
  "Reset clears only flow counters");

var game = new Game();
var corp = game.Corporation;
var station = Build(ConstructionCategory.Energy, 1, [new(fuel, 2), new(ore, 1)]);
var factory = Build(ConstructionCategory.Production, 10, [new(ore, 2), new(ore, 2)], station);
var plantStock = Store();
var source = Store();
var target = Store();
corp.AddFacility(factory);
corp.AddFacility(station);
corp.AddWarehouseToFacilityRoute(new(Guid.NewGuid(), plantStock, station, [ore, fuel]));
corp.AddWarehouseToFacilityRoute(new(Guid.NewGuid(), source, factory, [ore]));
corp.AddWarehouseToFacilityRoute(new(Guid.NewGuid(), source, factory, [ore]));
corp.AddFacilityToWarehouseRoute(new(Guid.NewGuid(), factory, target, [metal]));
plantStock.TryAddResource(fuel, 12);
source.TryAddResource(ore, 2);
game.Tick();
Check(station.Status == FacilityStatus.NoResources && factory.Status == FacilityStatus.NoPower &&
  Stock(plantStock, fuel) == 12 && Stock(source, ore) == 2, "Missing fuel input blocks power without partial consumption");
plantStock.TryAddResource(ore, 6);
game.Tick();
Check(Stock(plantStock, fuel) == 10 && Stock(plantStock, ore) == 5 && Stock(source, ore) == 0 &&
  Stock(target, metal) == 5, "Power recovers and duplicate routes and recipe lines do not multiply stock");
target.TryAddResource(metal, 95);
source.TryAddResource(ore, 8);
game.Tick();
Check(factory.Status == FacilityStatus.NoWarehouseSpace && Stock(source, ore) == 8,
  "Full destination consumes no inputs");
target.TryRemoveResource(metal.Id, 5);
game.Tick();
Check(factory.Status == FacilityStatus.NoWarehouseSpace && Stock(source, ore) == 8,
  "Production preserves the whole-share capacity rule");
var distant = Store(100, Distance.Medium);
corp.AddFacilityToWarehouseRoute(new(Guid.NewGuid(), factory, distant, [metal]));
game.Tick();
Check(Stock(target, metal) == 100 && Stock(distant, metal) == 2.5m && Stock(source, ore) == 5,
  "Distance scales output and input requirements consistently");
factory.Recipe.Inputs.Clear();
game.Tick();
Check(factory.Status == FacilityStatus.NoResources && Stock(source, ore) == 5,
  "Empty recipe cannot stop the tick");
factory.Recipe.Inputs.Add(new(ore, 0));
game.Tick();
Check(Stock(source, ore) == 5 && factory.Status == FacilityStatus.NoResources, "Zero input cannot divide by zero");

var mining = new Game();
var deposit = new Deposit(Guid.NewGuid(), "Deposit", "", ore, 10, 10, Distance.Near, 1, 1, true, false, null);
var mine = Build(ConstructionCategory.Extraction, 12, [], station, deposit);
var bin = Store(6);
mining.Corporation.AddFacility(station);
mining.Corporation.AddWarehouseToFacilityRoute(new(Guid.NewGuid(), plantStock, station, [ore, fuel]));
plantStock.TryAddResource(ore, 10);
plantStock.TryAddResource(fuel, 20);
mining.Corporation.AddFacility(mine);
mining.Corporation.AddFacilityToWarehouseRoute(new(Guid.NewGuid(), mine, bin, [fuel]));
mining.Tick();
Check(mine.Status == FacilityStatus.NoRoutes && deposit.RemainingReserves == 10,
  "Incompatible extraction route does not crash or deplete reserves");
mining.Corporation.AddFacilityToWarehouseRoute(new(Guid.NewGuid(), mine, bin, [ore]));
mining.Tick();
Check(Stock(bin, ore) == 6 && deposit.RemainingReserves == 4, "Mining respects capacity");
mining.Tick();
Check(mine.Status == FacilityStatus.NoWarehouseSpace && deposit.RemainingReserves == 4,
  "Blocked mine preserves remaining reserves");
bin.TryRemoveResource(ore.Id, 6);
mining.Tick();
Check(mine.Status == FacilityStatus.NoResources && deposit.RemainingReserves == 0 &&
  Stock(bin, ore) == 4 && bin.Items[0].Incoming == 10, "Last extraction conserves all ore");
var fractional = new Game();
var mill = Build(ConstructionCategory.Melting, 3, [new(ore, 3)], station);
var iron = Store();
var steel = Store();
var invalid = Store(100, (Distance)999);
var line = fractional.Corporation;
line.AddFacility(station);
line.AddFacility(mill);
line.AddWarehouseToFacilityRoute(new(Guid.NewGuid(), plantStock, station, [ore, fuel]));
line.AddWarehouseToFacilityRoute(new(Guid.NewGuid(), iron, mill, [ore]));
line.AddFacilityToWarehouseRoute(new(Guid.NewGuid(), mill, invalid, [metal]));
iron.TryAddResource(ore, 2);
fractional.Tick();
Check(Stock(iron, ore) == 2 && invalid.Items.Count == 0, "Invalid destination distance leaves stock intact");
line.AddFacilityToWarehouseRoute(new(Guid.NewGuid(), mill, steel, [metal]));
fractional.Tick();
Check(Stock(iron, ore) == 0 && Stock(steel, metal) == 2, "Repeating fractional production consumes exactly the available inputs");
line.RemoveFacility(station);
iron.TryAddResource(ore, 3);
fractional.Tick();
Check(mill.Status == FacilityStatus.NoPower && Stock(iron, ore) == 3, "A removed power plant cannot supply electricity");
Console.WriteLine($"{checks} checks passed.");
