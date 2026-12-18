import { Args, Query, Resolver } from '@nestjs/graphql';
import { User } from './models/user.js';
import { NotFoundException } from '@nestjs/common';
import { WalletService } from './services/wallet.js';

@Resolver()
export class AppResolver {
  constructor(
    private readonly walletService: WalletService) { }

  @Query(() => String)
  ping(): string {
    return 'pong';
  }

  @Query(() => User)
  async user(@Args('name') name: string): Promise<User> {
    const user = await this.walletService.getUserBalance(name);
    if (!user) {
      throw new NotFoundException(name);
    }

    return user;
  }
}
