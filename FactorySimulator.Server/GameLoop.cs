using FactorySimulator.Core;
using FactorySimulator.Server.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace FactorySimulator.Server;

public class GameLoop : BackgroundService
{
  private readonly Game _game;
  private readonly IHubContext<GameHub> _hubContext;

  private readonly GameAccess _access;

  public GameLoop(Game game, IHubContext<GameHub> hubContext, GameAccess access)
  {
    _game = game;
    _access = access;
    _hubContext = hubContext;
  }

  protected override async Task ExecuteAsync(CancellationToken stoppingToken)
  {
    using var timer = new PeriodicTimer(TimeSpan.FromSeconds(1));

    while (await timer.WaitForNextTickAsync(stoppingToken))
    {
      object warehouseStocks, facilityStatuses, depositRemainingReserves;
      using (await _access.EnterAsync(stoppingToken))
      {
        if (!_game.IsStarted) continue;
        _game.Tick();

        var corporation = _game.Corporation;
        warehouseStocks = corporation.Warehouses.Select(warehouse => new
        {
          warehouse.Id,
          Items = warehouse.Items.Select(item => new
          {
            item.Resource, item.Amount, item.Incoming, item.Outgoing
          }).ToArray()
        }).ToArray();

        // Capture first so purchases made between ticks are counted exactly once.
        foreach (var warehouse in corporation.Warehouses)
          warehouse.ResetWarehouseCounters();

        facilityStatuses = corporation.Facilities.Select(f => new { f.Id, f.Status }).ToArray();
        depositRemainingReserves = corporation.Deposits.Select(d => new { d.Id, d.RemainingReserves }).ToArray();
      }

      await _hubContext.Clients.All.SendAsync("FacilityStatusUpdated", facilityStatuses, stoppingToken);

      await _hubContext.Clients.All.SendAsync("depositRemainingReservesUpdated", depositRemainingReserves,
          stoppingToken);

      await _hubContext.Clients.All.SendAsync(
          "WarehouseStocksUpdated",
          warehouseStocks,
          stoppingToken
      );
    }
  }
}