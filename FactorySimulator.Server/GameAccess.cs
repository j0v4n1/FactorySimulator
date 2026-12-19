namespace FactorySimulator.Server;

// Shared by the game loop, API handlers and delayed construction completions.
// Request binding and SignalR connections do not hold this gate.
public sealed class GameAccess : IDisposable
{
  private readonly SemaphoreSlim _gate = new(1, 1);

  public async Task<IDisposable> EnterAsync(CancellationToken cancellationToken = default)
  {
    await _gate.WaitAsync(cancellationToken);
    return new Lease(_gate);
  }

  private sealed class Lease(SemaphoreSlim gate) : IDisposable
  {
    public void Dispose() => gate.Release();
  }

  public void Dispose() => _gate.Dispose();
}
