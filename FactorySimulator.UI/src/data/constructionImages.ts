import ironImage from "../assets/iron.jpg";
import metalPlant from "../assets/MetallurgicalPlant.png";
import assemblyWorkshop from "../assets/AssemblyWorkshop.png";
import loggingFacility from "../assets/LoggingFacility.png";
import woodworkingFacility from "../assets/woodworkingFacility.png";
import chemicalPlant from "../assets/chemical_plant.png";
import oilExtractionFacility from "../assets/oil_extraction_facility.png";
import oilRefinery from "../assets/oil_refinery.png";
import thermal_power_plant from "../assets/thermal_power_plant.png";
import water_pumping_station from "../assets/water_pumping_station.png";

export const constructionImages: Record<string, string> = {
  mining_facility: ironImage,
  metal_plant: metalPlant,
  assembly_workshop: assemblyWorkshop,
  logging_facility: loggingFacility,
  woodworking_facility: woodworkingFacility,
  chemical_plant: chemicalPlant,
  oil_extraction_facility: oilExtractionFacility,
  oil_refinery: oilRefinery,
  thermal_power_plant,
  water_pumping_station,
};
