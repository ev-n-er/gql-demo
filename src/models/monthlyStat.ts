import { Directive, Field, ObjectType } from '@nestjs/graphql';
import { GraphQLBigInt } from 'graphql-scalars';

@ObjectType({ description: 'monthly statistics' })
export class MonthlyStat {

  @Field(() => String)
  month!: string;

  @Directive("@asDecimalString")
  @Field(() => String)
  income!: bigint;

  @Directive("@asDecimalString")
  @Field(() => String)
  expense!: bigint;

  @Field(() => Number)
  count!: number;
}