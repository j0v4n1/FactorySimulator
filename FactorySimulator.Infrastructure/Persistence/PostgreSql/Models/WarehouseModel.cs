using FactorySimulator.Core.Enum;

namespace FactorySimulator.Infrastructure.Persistence.PostgreSql.Models;

public class WarehouseModel
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public WarehouseTypeEnum Type { get; set; }
    public WarehouseSize Size { get; set; }
    public Guid? EnterpriseId { get; set; }
    public int Capacity { get; set; }
    public decimal? RentPrice { get; set; }
    public Distance Distance { get; set; }
    public decimal? BuildPrice { get; set; }
    public List<WarehouseItemModel> Items { get; set; } = [];
}