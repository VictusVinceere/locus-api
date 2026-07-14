import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { LocusMember } from './locus-member.entity';
@Entity('rnc_locus')
export class Locus {
  @PrimaryColumn({ name: 'id', type: 'bigint' })
  id: string; // bigint comes back as string from pg driver by default

  @Column({ name: 'assembly_id', type: 'text' })
  assemblyId: string;

  @Column({ name: 'locus_name', type: 'text' })
  locusName: string;

  @Column({ name: 'public_locus_name', type: 'text' })
  publicLocusName: string;

  @Column({ name: 'chromosome', type: 'text' })
  chromosome: string;

  @Column({ name: 'strand', type: 'text' })
  strand: string;

  @Column({ name: 'locus_start', type: 'integer' })
  locusStart: number;

  @Column({ name: 'locus_stop', type: 'integer' })
  locusStop: number;

  @Column({ name: 'member_count', type: 'integer' })
  memberCount: number;

  @OneToMany(() => LocusMember, (member) => member.locus)
  locusMembers: LocusMember[];
}
