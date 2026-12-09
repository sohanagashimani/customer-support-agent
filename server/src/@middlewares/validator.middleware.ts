import type { Request, RequestHandler } from 'express';
import type { ZodType } from 'zod';

export type ValidatedRequestHandler<
  Input,
  Locals extends Record<string, unknown> = Record<never, never>,
> = RequestHandler<
  Request['params'],
  unknown,
  unknown,
  Request['query'],
  Locals & { input: Input }
>;

export const validator =
  <Input>(
    schema: ZodType<Input>,
    source: 'body' | 'params' = 'body',
  ): ValidatedRequestHandler<Input> =>
  (req, res, next) => {
    res.locals.input = schema.parse(req[source]);
    next();
  };
