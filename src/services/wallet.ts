import { Injectable } from "@nestjs/common";
import { User } from "../models/user.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { Prisma } from "../generated/prisma/client.js";
import { Transaction } from "../models/transaction.js";

type TransactionWithAccounts = Prisma.TransactionGetPayload<{
  include: {
    accountFrom: { include: { user: true } },
    accountTo: { include: { user: true } },
  }
}>;

type MonthlyStat = { month: string, income: bigint, expense: bigint, count: number };
type MonthlyAggregation = {
  [index: number]: MonthlyStat;
}

@Injectable()
export class WalletService {

  constructor(
    private readonly prismaService: PrismaService) { }

  async getUserBalance(userName: string): Promise<User | undefined> {
    const result = await this.prismaService.user.findFirst({
      where: { name: userName },
      include: {
        accounts: {
          include: {

            incoming: {
              where: { status: 'COMPLETED' },
              include: { accountFrom: { include: { user: true } }, accountTo: { include: { user: true } } }
            },
            outgoing: {
              include: { accountTo: { include: { user: true } }, accountFrom: { include: { user: true } } },
            },
          },

        },
      }
    });
    if (!result) return undefined;

    const user: User = { name: result.name };
    user.accounts = [];
    user.monthlyStats = [];

    const monthlyAggregation: MonthlyAggregation = {};
    for (const account of result.accounts) {

      let available = BigInt(0);
      let balance = BigInt(0);
      const transactions: Transaction[] = [];

      for (const transaction of account.incoming) {
        const stat = this.getOrCreateMonthlyStat(monthlyAggregation, transaction);

        if (this.isIncomingProfit(transaction)) {
          stat.income += transaction.amount;
          stat.count++;
        }

        if (this.isAvailable(transaction)) {
          available += transaction.amount;
          balance += transaction.amount;
        }

        transactions.push({
          amount: transaction.amount,
          createdAt: transaction.createdAt.toISOString(),
        })
      }

      for (const transaction of account.outgoing) {
        const stat = this.getOrCreateMonthlyStat(monthlyAggregation, transaction);
        if (this.isOutgoingExpense(transaction)) {
          stat.expense += transaction.amount;
          stat.count++;
        }

        if (this.isAvailable(transaction)) {
          available -= transaction.amount;
          balance -= transaction.amount;
        } else {
          const hasOutgoingChildren = account.outgoing.findIndex(item => item.parentId === transaction.id) > -1;
          if (this.isHeldOnBalance(transaction, hasOutgoingChildren)) {
            available -= transaction.amount;
          }
        }

        transactions.push({
          amount: -transaction.amount,
          createdAt: transaction.createdAt.toISOString(),
        })
      }

      transactions.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

      user.accounts.push({
        currency: account.currency,
        balance,
        available,
        transactions,
      });

    }

    const monthKeys = Object.keys(monthlyAggregation).map(key => Number.parseInt(key)).sort();
    for (const key of monthKeys) {
      user.monthlyStats.push(monthlyAggregation[key]);
    }

    return user;
  }

  getOrCreateMonthlyStat(aggregation: MonthlyAggregation, transaction: TransactionWithAccounts): MonthlyStat {
    const year = transaction.createdAt.getUTCFullYear();
    const month = transaction.createdAt.getUTCMonth() + 1;
    const index = year * 100 + month;

    if (!(index in aggregation)) {
      aggregation[index] = {
        month: `${year}-${month.toString().padStart(2, '0')}`,
        income: BigInt(0), expense: BigInt(0),
        count: 0
      };
    }

    return aggregation[index];
  }

  isHeldOnBalance(transaction: TransactionWithAccounts, hasOutgoingChildren: boolean): boolean {
    // a HELD outgoing transaction counts for balance if it was unresolved (no outgoing children): 
    return transaction.status === "HELD" && !hasOutgoingChildren;
  }

  isAvailable(transaction: TransactionWithAccounts): boolean {
    // any completed transaction counts towards available funds
    return transaction.status === "COMPLETED";
  }

  isIncomingProfit(transaction: TransactionWithAccounts): boolean {
    // Any COMPLETED incoming transaction that has arrived from a different User
    return transaction.status === "COMPLETED" &&
      transaction.accountFrom?.userId !== transaction.accountTo?.userId;
  }

  isOutgoingExpense(transaction: TransactionWithAccounts): boolean {
    // Any COMPLETED outgoing transaction that targets a different User
    return transaction.status === "COMPLETED" &&
      transaction.accountFrom?.userId !== transaction.accountTo?.userId;
  }
}