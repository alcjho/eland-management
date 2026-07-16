import { not } from "rxjs/internal/util/not";
import { Column, PrimaryGeneratedColumn } from "typeorm";

export class AmenityFeature {
    @Column('uuid', { nullable: false })
    amenityId: string;

    @Column('uuid', { nullable: false })
    featureId: string;
}