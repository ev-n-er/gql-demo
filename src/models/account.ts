import { Directive, Field, ID, ObjectType, } from '@nestjs/graphql';
import { GraphQLBigInt } from 'graphql-scalars';
import { Transaction } from './transaction.js';

@ObjectType({ description: 'account' })
export class Account {
  @Field(() => ID)
  currency!: string;

  @Directive("@asDecimalString")
  @Field(() => String)
  balance!: bigint;

  @Directive("@asDecimalString")
  @Field(() => String)
  available!: bigint;

  @Field(() => [Transaction], { nullable: true })
  transactions?: Transaction[];

}