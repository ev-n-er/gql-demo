import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Account } from './account.js';
import { MonthlyStat } from './monthlyStat.js';

@ObjectType({ description: 'user' })
export class User {

  @Field(() => String)
  name!: string;

  @Field(() => [Account], { nullable: true })
  accounts?: Account[];

  @Field(() => [MonthlyStat], { nullable: true })
  monthlyStats?: MonthlyStat[];
}