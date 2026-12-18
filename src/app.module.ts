import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { AppResolver } from './app.resolver.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { WalletService } from './services/wallet.js';
import { DirectiveLocation, GraphQLDirective } from 'graphql';
import { DIRECTIVE_NAME, asDecimalStringDirectiveTransformer } from './directives/asDecimalString.js';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      transformSchema: schema => asDecimalStringDirectiveTransformer(schema),
      buildSchemaOptions: {
        directives: [
          new GraphQLDirective({
            name: DIRECTIVE_NAME,
            locations: [DirectiveLocation.FIELD_DEFINITION],
          }),
        ],
      },
    }),
    PrismaModule,

  ],
  providers: [AppResolver, WalletService],
})
export class AppModule { }
