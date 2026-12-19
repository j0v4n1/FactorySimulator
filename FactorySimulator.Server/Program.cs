using FactorySimulator.Core;
using FactorySimulator.Infrastructure.Persistence.PostgreSql;
using FactorySimulator.Server;
using FactorySimulator.Server.Endpoints;
using FactorySimulator.Server.Hubs;
using FactorySimulator.Server.Initializers;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

builder.Services.AddDbContext<AppDbContext>(options =>
  options.UseNpgsql(connectionString));

builder.Services.AddCors(options =>
{
  options.AddPolicy("ReactApp", policy =>
  {
    policy.WithOrigins("http://localhost:5173")
      .AllowAnyHeader()
      .AllowAnyMethod()
      .AllowCredentials();
  });
});

builder.Services.AddSignalR();

builder.Services.AddSingleton<Game>();
builder.Services.AddSingleton<GameAccess>();
builder.Services.AddScoped<GameInitializer>();
builder.Services.AddHostedService<GameLoop>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
  var initializer = scope.ServiceProvider
    .GetRequiredService<GameInitializer>();

  await initializer.InitializeAsync();
}

app.MapHub<GameHub>("/gameHub");

app.UseCors("ReactApp");


EquipmentEndpoints.MapEndpoints(app);

var gameApi = app.MapGroup("");
var access = app.Services.GetRequiredService<GameAccess>();
gameApi.AddEndpointFilter(async (context, next) =>
{
  using var lease = await access.EnterAsync(context.HttpContext.RequestAborted);
  return await next(context);
});

ConstructionEndpoints.MapEndpoints(gameApi);

CorporationEndpoints.MapEndpoints(gameApi);

GameEndpoints.MapEndpoints(gameApi);

WarehouseEndpoints.MapEndpoints(gameApi);

DepositsEndpoints.MapEndpoints(gameApi);

LogisticsEndpoints.MapEndpoints(gameApi);

MarketEndpoints.MapEndpoints(gameApi);

app.Run();