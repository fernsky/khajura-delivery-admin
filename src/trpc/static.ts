import "server-only";

import { createTRPCProxyClient, TRPCClientError } from "@trpc/client";
import { callProcedure } from "@trpc/server";
import { observable } from "@trpc/server/observable";
import { type TRPCErrorResponse } from "@trpc/server/rpc";

import { appRouter, type AppRouter } from "@/server/api/root";
import { db } from "@/server/db";
import { minio } from "@/server/minio";
import { transformer } from "./shared";

/**
 * tRPC caller for public pages that are prerendered at build time.
 * It never reads cookies or headers, so it does not force dynamic rendering.
 * Every call is anonymous: protected procedures will reject it.
 */
export const api = createTRPCProxyClient<AppRouter>({
  transformer,
  links: [
    () =>
      ({ op }) =>
        observable((observer) => {
          callProcedure({
            procedures: appRouter._def.procedures,
            path: op.path,
            rawInput: op.input,
            ctx: {
              session: null,
              user: null,
              db,
              minio,
              headers: new Headers(),
            },
            type: op.type,
          })
            .then((data) => {
              observer.next({ result: { data } });
              observer.complete();
            })
            .catch((cause: TRPCErrorResponse) => {
              observer.error(TRPCClientError.from(cause));
            });
        }),
  ],
});
