using FactorySimulator.Core;
using FactorySimulator.Server.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace FactorySimulator.Server;

public class GameLoop : BackgroundService
{
    private readonly Game _game;
    private readonly IHubContext<GameHub> _hubContext;

    public GameLoop(Game game, IHubContext<GameHub> hubContext)
    {
        _game = game;
        _hubContext = hubContext;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(1));

        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            if (!_game.IsStarted) continue;
            _game.Tick();

            var warehouseStocks = _game.Corporation.Warehouses
                .Select(warehouse => new
                {
                    warehouse.Id,
                    Items = warehouse.Items
                        .Select(item => new { item.Resource, item.Amount })
                        .ToArray()
                })
                .ToArray();

            var enterpriseStatuses = _game.Corporation.Enterprises.Select(enterprise => new
            {
                enterprise.Id,
                enterprise.Status
            });

            var depositRemainingReserves = _game.Corporation.Deposits.Select(deposit => new
            {
                deposit.Id,
                deposit.RemainingReserves
            });

            await _hubContext.Clients.All.SendAsync("EnterpriseStatusUpdated", enterpriseStatuses, stoppingToken);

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