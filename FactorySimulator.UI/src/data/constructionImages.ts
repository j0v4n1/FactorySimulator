import ironImage from "../assets/iron.jpg";
import metalPlant from "../assets/MetallurgicalPlant.png";
import assemblyWorkshop from "../assets/AssemblyWorkshop.png";
import loggingEnterprise from "../assets/LoggingEnterprise.png";
import woodworkingEnterprise from "../assets/woodworkingEnterprise.png";
import chemicalPlant from "../assets/chemical_plant.png";
import oilExtractionEnterprise from "../assets/oil_extraction_enterprise.png";
import oilRefinery from "../assets/oil_refinery.png";
import thermal_power_plant from "../assets/thermal_power_plant.png";
import water_pumping_station from "../assets/water_pumping_station.png";

export const constructionImages: Record<string, string> = {
  mining_enterprise: ironImage,
  metal_plant: metalPlant,
  assembly_workshop: assemblyWorkshop,
  logging_enterprise: loggingEnterprise,
  woodworking_enterprise: woodworkingEnterprise,
  chemical_plant: chemicalPlant,
  oil_extraction_enterprise: oilExtractionEnterprise,
  oil_refinery: oilRefinery,
  thermal_power_plant,
  water_pumping_station,
};
