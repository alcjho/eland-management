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
import { Preferences } from "./admin/entities/preferences.entity";
import { Currencies } from "./admin/entities/currencies.entity";
import { Lease } from "./apps/eland-lease/entities/lease.entity";
import { LeaseOffer } from "./apps/eland-lease/entities/lease-offer.entity";
import { LeaseTenant } from "./apps/eland-lease/entities/lease-tenant.entity";
import { LeaseTemplate } from "./lease-template/entities/lease-template.entity";
import { LeaseTemplateDraft } from "./lease-template/entities/lease-template-draft.entity";
import { LeaseTemplateVersion } from "./lease-template/entities/lease-template-version.entity";
import { RentalInquiry } from "./apps/eland-tenant/entities/rental-inquiry.entity";
import { Tenant } from "./apps/eland-tenant/entities/tenant.entity";

export const TYPE_ORM_FOR_FEATURES = [
    Preferences,
    Currencies,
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
    Assets,
    Lease,
    LeaseOffer,
    LeaseTenant,
    LeaseTemplate,
    LeaseTemplateDraft,
    LeaseTemplateVersion,
    RentalInquiry,
    Tenant
]