import { Directive, Field, ObjectType } from '@nestjs/graphql';
import { GraphQLBigInt } from 'graphql-scalars';

@ObjectType({ description: 'transaction' })
export class Transaction {

  @Directive("@asDecimalString")
  @Field(() => String)
  amount!: bigint;

  @Field(() => String)
  createdAt!: string;
}