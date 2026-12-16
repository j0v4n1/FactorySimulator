using FactorySimulator.Core.Entities;
using FactorySimulator.Core.Enum;
using FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

namespace FactorySimulator.Server.Contracts;

public class EnterpriseResponseDto(
  Guid id,
  string name,
  int equipmentCount,
  int employees,
  EnterpriseStatus status,
  Guid constructionId,
  Recipe recipe,
  EquipmentModel equipment,
  Guid? depositId)
{
    public Guid Id { get; } = id;
    public string Name { get; } = name;
    public int EquipmentCount { get; } = equipmentCount;
    public int Employees { get; } = employees;
    public EnterpriseStatus Status { get; } = status;
    public Guid ConstructionId { get; set; } = constructionId;
    public Recipe Recipe { get; } = recipe;
    public EquipmentModel Equipment { get; set; } = equipment;
    public Guid? DepositId { get; set; } = depositId;
}