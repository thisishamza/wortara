// ============================================================================
// Wortara — dev-only Supabase call timing
// ----------------------------------------------------------------------------
// Wraps the server client so every PostgREST / Auth call logs its wall time
// in development (or when SUPABASE_TIMING=1). Production is untouched unless
// the env flag is set, and the wrapped client behaves exactly like the raw one.
// ============================================================================

const TIMING_ENABLED =
  process.env.NODE_ENV !== "production" || process.env.SUPABASE_TIMING === "1";

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function logTiming(label: string, started: number, error: unknown): void {
  if (!TIMING_ENABLED) return;
  const ms = (now() - started).toFixed(1);
  if (error) {
    console.log(`[supabase-timing] ${label} FAILED in ${ms}ms`, error);
  } else {
    console.log(`[supabase-timing] ${label} ${ms}ms`);
  }
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === "object" || typeof value === "function") &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

function wrapThenable(target: PromiseLike<unknown>, label: string): unknown {
  return new Proxy(target as object, {
    get(t, prop) {
      if (prop === "then") {
        return (onFulfilled?: (value: unknown) => unknown, onRejected?: (reason: unknown) => unknown) => {
          const started = now();
          return Promise.resolve(t).then(
            (result) => {
              const err = (result as { error?: unknown } | null)?.error;
              logTiming(label, started, err);
              return onFulfilled ? onFulfilled(result) : result;
            },
            (err) => {
              logTiming(label, started, err);
              if (onRejected) return onRejected(err);
              throw err;
            },
          );
        };
      }
      const value = Reflect.get(t, prop, t);
      if (typeof value === "function") {
        return (...args: unknown[]) => {
          const result = value.apply(t, args);
          if (isThenable(result)) return wrapThenable(result, label);
          if (result !== null && typeof result === "object") return wrapClient(result, label);
          return result;
        };
      }
      return value;
    },
  });
}

function wrapClient<T extends object>(client: T, label: string): T {
  return new Proxy(client, {
    get(t, prop) {
      const value = Reflect.get(t, prop, t);
      if (prop === "from" && typeof value === "function") {
        return (table: string, ...rest: unknown[]) =>
          wrapThenable(value.apply(t, [table, ...rest]), `${label}.from(${table})`);
      }
      if (prop === "rpc" && typeof value === "function") {
        return (fn: string, ...rest: unknown[]) =>
          wrapThenable(value.apply(t, [fn, ...rest]), `${label}.rpc(${fn})`);
      }
      if (prop === "auth" && value !== null && typeof value === "object") {
        return new Proxy(value, {
          get(a, authProp) {
            const authValue = Reflect.get(a, authProp, a);
            if (typeof authValue !== "function") return authValue;
            return (...args: unknown[]) => {
              const result = authValue.apply(a, args);
              if (isThenable(result)) {
                return wrapThenable(result, `${label}.auth.${String(authProp)}`);
              }
              return result;
            };
          },
        });
      }
      return typeof value === "function" ? value.bind(t) : value;
    },
  });
}

/** Wrap a Supabase client with dev-only timing logs. */
export function withSupabaseTiming<T extends object>(client: T, label = "supabase"): T {
  if (!TIMING_ENABLED) return client;
  return wrapClient(client, label);
}
