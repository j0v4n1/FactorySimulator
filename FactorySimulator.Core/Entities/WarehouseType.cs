using FactorySimulator.Core.Enum;

namespace FactorySimulator.Core.Entities;

public class WarehouseType(
  Guid id,
  string name,
  WarehouseTypeEnum type,
  WarehouseSize size,
  string? benefit,
  List<ResourceAmount>? constructionResources,
  int capacity,
  decimal? rentPrice,
  decimal? buildPrice)

{
    public Guid Id { get; set; } = id;
    public string Name { get; set; } = name;
    public WarehouseTypeEnum Type { get; set; } = type;
    public WarehouseSize Size { get; set; } = size;
    public string? Benefit { get; set; } = benefit;
    public List<ResourceAmount>? ConstructionResources { get; set; } = constructionResources;
    public int Capacity { get; set; } = capacity;
    public decimal? RentPrice { get; set; } = rentPrice;
    public decimal? BuildPrice { get; set; } = buildPrice;
}