import { AmenityFeature } from "./entities/amenity-features.entity";
import { Amenity } from "./entities/amenity.entity";
import { Feature } from "./entities/feature.entity";
import { Lodge } from "./entities/lodge.entity";
import { Possession } from "./entities/possession.entity";
import { Property } from "./entities/property.entity";
import { Bedroom } from "./entities/bedroom.entity";
import { Parking } from "./entities/parking.entity";
import { Room } from "./entities/room.entity";
import { Album } from "@eland-album/entities/album.entity";
import { City } from "./apps/eland-location/entities/city.entity";
import { Province } from "./apps/eland-location/entities/province.entity";
import { Country } from "./apps/eland-location/entities/country.entity";
import { Location } from "./apps/eland-location/entities/location.entity";
import { DocumentCategory } from "@eland-album/entities/document-category.entity";
import { ProtectedDocument } from "@eland-album/entities/protected-document.entity";
import { StorageUnit } from "./entities/storage.entity";
import { ResourceAlbum } from "./apps/album/entities/resource-album.entity";
import { Assets } from "./entities/assets.entity";

export const TYPE_ORM_FOR_FEATURES = [
    Property, 
    Lodge, 
    Parking, 
    Amenity,
    Feature,
    AmenityFeature,
    Possession, 
    Bedroom, 
    Room, 
    Album,
    DocumentCategory,
    ProtectedDocument,
    ResourceAlbum,
    City, 
    Province, 
    Country, 
    Location,
    StorageUnit,
    Assets
]