using FactorySimulator.Core;

namespace FactorySimulator.Server;

public class GameLoop : BackgroundService
{
  public GameLoop(Game game)
  {
    Game = game;
  }

  public Game Game { get; set; }

  protected override async Task ExecuteAsync(CancellationToken stoppingToken)
  {
    using var timer = new PeriodicTimer(TimeSpan.FromSeconds(1));

    while (await timer.WaitForNextTickAsync(stoppingToken)) Game.Tick();
  }
}