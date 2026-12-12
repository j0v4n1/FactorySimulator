using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Systems;

namespace FactorySimulator.Core;

public class Game
{
  private volatile bool _isStarted;

  public Game()
  {
    ConstructionSystem = new ConstructionSystem(Corporation);
    WarehouseSystem = new WarehouseSystem(Corporation);
    DepositSystem = new DepositSystem(Corporation);
    LogisticsSystem = new LogisticsSystem(Corporation);
  }

  public Corporation Corporation { get; } = new();

  public ConstructionSystem ConstructionSystem { get; }
  public WarehouseSystem WarehouseSystem { get; }
  public DepositSystem DepositSystem { get; }
  public GameData GameData { get; private set; }
  public LogisticsSystem LogisticsSystem { get; }
  public bool IsStarted => _isStarted;

  public void LoadGameData(GameData gameData)
  {
    GameData = gameData;
  }

  public void Tick()
  {
    LogisticsSystem.RouteFromWarehouseToEnterprise();
    LogisticsSystem.RouteFromEnterpriseToWarehouse();
  }

  public void Start()
  {
    _isStarted = true;
  }

  public void Pause()
  {
    _isStarted = false;
  }
}
