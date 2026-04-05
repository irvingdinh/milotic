import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

import { UserEntity } from './user.entity';

@Entity({ name: 'feeds' })
export class FeedEntity {
  @PrimaryColumn()
  id: string;

  @Column()
  url: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  tldr: string;

  @Column({ type: 'varchar', nullable: true })
  thumbnail_url: string | null;

  @Column()
  author_id: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'author_id' })
  author: UserEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
