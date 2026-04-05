import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';

import { CreditEntity } from '../../core/entities/credit.entity';

const DEFAULT_BALANCE = 100;
const ADMIN_BALANCE = 10000;
const ADMIN_EMAILS = ['irvingdinh@gmail.com'];

@Injectable()
export class CreditService {
  constructor(
    @InjectRepository(CreditEntity)
    private readonly creditRepo: Repository<CreditEntity>,
  ) {}

  async getOrCreate(userId: string, email: string): Promise<CreditEntity> {
    const existing = await this.creditRepo.findOneBy({ user_id: userId });
    if (existing) return existing;

    const initialBalance = ADMIN_EMAILS.includes(email)
      ? ADMIN_BALANCE
      : DEFAULT_BALANCE;

    const credit = this.creditRepo.create({
      id: randomUUID(),
      user_id: userId,
      balance: initialBalance,
      last_refill_at: new Date(),
    });

    return this.creditRepo.save(credit);
  }

  async getBalance(userId: string, email: string): Promise<CreditEntity> {
    const credit = await this.getOrCreate(userId, email);
    return this.refillIfNeeded(credit);
  }

  async consume(
    userId: string,
    email: string,
    amount: number,
  ): Promise<{ success: boolean; balance: number }> {
    const credit = await this.getBalance(userId, email);

    if (credit.balance < amount) {
      return { success: false, balance: credit.balance };
    }

    credit.balance -= amount;
    await this.creditRepo.save(credit);

    return { success: true, balance: credit.balance };
  }

  private async refillIfNeeded(credit: CreditEntity): Promise<CreditEntity> {
    if (ADMIN_EMAILS.includes('')) return credit; // no-op guard

    const now = new Date();
    const lastRefill = new Date(credit.last_refill_at);

    const isNewDay =
      now.getUTCFullYear() !== lastRefill.getUTCFullYear() ||
      now.getUTCMonth() !== lastRefill.getUTCMonth() ||
      now.getUTCDate() !== lastRefill.getUTCDate();

    if (isNewDay && credit.balance < DEFAULT_BALANCE) {
      credit.balance = DEFAULT_BALANCE;
      credit.last_refill_at = now;
      await this.creditRepo.save(credit);
    }

    return credit;
  }
}
