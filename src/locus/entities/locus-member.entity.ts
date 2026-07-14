import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Locus } from './locus.entity';

@Entity('rnc_locus_members')
export class LocusMember {
  @PrimaryColumn({ name: 'id', type: 'bigint' })
  id: string;

  @Column({ name: 'urs_taxid', type: 'text' })
  ursTaxid: string;

  @Column({ name: 'region_id', type: 'integer' })
  regionId: number;

  @Column({ name: 'locus_id', type: 'bigint' })
  locusId: string;

  @Column({ name: 'membership_status', type: 'text' })
  membershipStatus: string;

  @ManyToOne(() => Locus, (locus) => locus.locusMembers)
  @JoinColumn({ name: 'locus_id' })
  locus: Locus;
}
