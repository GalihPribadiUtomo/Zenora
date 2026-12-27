// SSW Data Registry — Central Index (19 SSW (i) Fields)
import { SswSectorData, SswSectorId } from '../../types/ssw';
import { KAIGO_SECTOR_DATA } from './kaigoData';
import { FOOD_SERVICE_SECTOR_DATA } from './foodServiceData';
import { FOOD_MANUFACTURING_SECTOR_DATA } from './foodManufacturingData';
import { AGRICULTURE_SECTOR_DATA } from './agricultureData';
import { HOSPITALITY_SECTOR_DATA } from './hospitalityData';
import { BUILDING_CLEANING_SECTOR_DATA } from './buildingCleaningData';
import {
  LINEN_SUPPLY_SECTOR_DATA,
  INDUSTRIAL_MANUFACTURING_SECTOR_DATA,
  CONSTRUCTION_SECTOR_DATA,
  SHIPBUILDING_SECTOR_DATA,
  AUTO_MAINTENANCE_SECTOR_DATA,
} from './sswExpandedGroupB';
import {
  AVIATION_SECTOR_DATA,
  AUTO_TRANSPORT_SECTOR_DATA,
  RAILWAY_SECTOR_DATA,
  LOGISTICS_WAREHOUSING_SECTOR_DATA,
} from './sswExpandedGroupC';
import {
  FISHERY_SECTOR_DATA,
  FORESTRY_SECTOR_DATA,
  TIMBER_INDUSTRY_SECTOR_DATA,
  RESOURCE_CIRCULATION_SECTOR_DATA,
} from './sswExpandedGroupDE';
import { applySswCurriculumEnrichment } from './sswCurriculumEnrichment';

const RAW_SECTORS: SswSectorData[] = [
  KAIGO_SECTOR_DATA,
  BUILDING_CLEANING_SECTOR_DATA,
  LINEN_SUPPLY_SECTOR_DATA,
  INDUSTRIAL_MANUFACTURING_SECTOR_DATA,
  CONSTRUCTION_SECTOR_DATA,
  SHIPBUILDING_SECTOR_DATA,
  AUTO_MAINTENANCE_SECTOR_DATA,
  AVIATION_SECTOR_DATA,
  HOSPITALITY_SECTOR_DATA,
  AUTO_TRANSPORT_SECTOR_DATA,
  RAILWAY_SECTOR_DATA,
  LOGISTICS_WAREHOUSING_SECTOR_DATA,
  AGRICULTURE_SECTOR_DATA,
  FISHERY_SECTOR_DATA,
  FOOD_MANUFACTURING_SECTOR_DATA,
  FOOD_SERVICE_SECTOR_DATA,
  FORESTRY_SECTOR_DATA,
  TIMBER_INDUSTRY_SECTOR_DATA,
  RESOURCE_CIRCULATION_SECTOR_DATA,
];

export const SSW_ALL_SECTORS: SswSectorData[] = RAW_SECTORS.map(applySswCurriculumEnrichment);

export const getSectorById = (id: SswSectorId): SswSectorData | undefined =>
  SSW_ALL_SECTORS.find(s => s.id === id);

export const getSectorChapter = (sectorId: SswSectorId, chapterId: string) => {
  const sector = getSectorById(sectorId);
  return sector?.chapters.find(ch => ch.id === chapterId);
};

export {
  KAIGO_SECTOR_DATA,
  FOOD_SERVICE_SECTOR_DATA,
  FOOD_MANUFACTURING_SECTOR_DATA,
  AGRICULTURE_SECTOR_DATA,
  HOSPITALITY_SECTOR_DATA,
  BUILDING_CLEANING_SECTOR_DATA
};
