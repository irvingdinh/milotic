import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

import { UrlEntity } from './url.entity';
import { UserEntity } from './user.entity';

@Entity({ name: 'pastes' })
export class PasteEntity {
  @PrimaryColumn()
  id: string;

  @Column({ default: 'Untitled' })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ default: false })
  is_encrypted: boolean;

  @Column({ type: 'text', nullable: true })
  encryption_metadata: string | null;

  @Column({ nullable: true })
  user_id: string | null;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ nullable: true })
  url_id: string | null;

  @ManyToOne(() => UrlEntity)
  @JoinColumn({ name: 'url_id' })
  url: UrlEntity;

  @Column({ type: 'datetime', nullable: true })
  expires_at: Date | null;

  @Column({ default: false })
  burn_after_reading: boolean;

  @Column({ default: false })
  is_burned: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
