import { getDirective, MapperKind, mapSchema } from '@graphql-tools/utils';
import { defaultFieldResolver, GraphQLSchema } from 'graphql';

export const DIRECTIVE_NAME = "asDecimalString";
export function asDecimalStringDirectiveTransformer(
  schema: GraphQLSchema
) {
  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD]: (fieldConfig) => {
      const directive = getDirective(
        schema,
        fieldConfig,
        DIRECTIVE_NAME,
      )?.[0];

      if (directive) {
        const { resolve = defaultFieldResolver } = fieldConfig;

        fieldConfig.resolve = async function (source, args, context, info) {
          const result = await resolve(source, args, context, info);
          if (typeof result === 'bigint') {
            const numberString = result.toString();
            if(numberString.length < 3) return numberString;

            const whole = numberString.slice(0, numberString.length - 2);
            const decimal = numberString.slice(numberString.length - 2);
            return `${whole}.${decimal}`;
          }

          return result;
        };

        return fieldConfig;
      }
    },
  });
}