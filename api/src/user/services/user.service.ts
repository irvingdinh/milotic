import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { UserEntity } from '../../core/entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<UserEntity | null> {
    return this.userRepo.findOneBy({ id });
  }

  async upsert(data: {
    id: string;
    email: string;
    name: string;
  }): Promise<UserEntity> {
    const existing = await this.userRepo.findOneBy({ id: data.id });

    if (existing) {
      existing.email = data.email;
      existing.name = data.name;
      return this.userRepo.save(existing);
    }

    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }
}
