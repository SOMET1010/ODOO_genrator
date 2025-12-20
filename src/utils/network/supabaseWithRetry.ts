import { supabase } from '../../lib/supabase';
import { withRetry, RetryOptions } from './retryLogic';
import { DatabaseError, NetworkError } from '../../types/errors';
import { PostgrestError } from '@supabase/supabase-js';

const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxAttempts: 3,
  initialDelay: 1000,
  maxDelay: 5000,
  shouldRetry: (error: Error, attempt: number) => {
    if (error instanceof NetworkError) {
      return error.retryable && attempt < 3;
    }

    const errorMessage = error.message.toLowerCase();
    const isNetworkError =
      errorMessage.includes('network') ||
      errorMessage.includes('timeout') ||
      errorMessage.includes('connection') ||
      errorMessage.includes('fetch failed');

    return isNetworkError;
  },
};

export async function supabaseSelect<T = any>(
  table: string,
  options: {
    select?: string;
    filter?: Record<string, any>;
    order?: { column: string; ascending?: boolean };
    limit?: number;
    single?: boolean;
    maybeSingle?: boolean;
    retryOptions?: RetryOptions;
  } = {}
): Promise<{ data: T | T[] | null; error: PostgrestError | null }> {
  return withRetry(async () => {
    let query = supabase.from(table).select(options.select || '*');

    if (options.filter) {
      Object.entries(options.filter).forEach(([key, value]) => {
        query = query.eq(key, value);
      });
    }

    if (options.order) {
      query = query.order(options.order.column, {
        ascending: options.order.ascending ?? true
      });
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    if (options.single) {
      return await query.single();
    }

    if (options.maybeSingle) {
      return await query.maybeSingle();
    }

    return await query;
  }, options.retryOptions || DEFAULT_RETRY_OPTIONS);
}

export async function supabaseInsert<T = any>(
  table: string,
  data: any | any[],
  options: {
    select?: string;
    retryOptions?: RetryOptions;
  } = {}
): Promise<{ data: T | T[] | null; error: PostgrestError | null }> {
  return withRetry(async () => {
    const query = supabase.from(table).insert(data);

    if (options.select) {
      return await query.select(options.select);
    }

    return await query;
  }, options.retryOptions || DEFAULT_RETRY_OPTIONS);
}

export async function supabaseUpdate<T = any>(
  table: string,
  updates: any,
  filter: Record<string, any>,
  options: {
    select?: string;
    retryOptions?: RetryOptions;
  } = {}
): Promise<{ data: T | T[] | null; error: PostgrestError | null }> {
  return withRetry(async () => {
    let query = supabase.from(table).update(updates);

    Object.entries(filter).forEach(([key, value]) => {
      query = query.eq(key, value);
    });

    if (options.select) {
      return await query.select(options.select);
    }

    return await query;
  }, options.retryOptions || DEFAULT_RETRY_OPTIONS);
}

export async function supabaseDelete(
  table: string,
  filter: Record<string, any>,
  options: {
    retryOptions?: RetryOptions;
  } = {}
): Promise<{ error: PostgrestError | null }> {
  return withRetry(async () => {
    let query = supabase.from(table).delete();

    Object.entries(filter).forEach(([key, value]) => {
      query = query.eq(key, value);
    });

    return await query;
  }, options.retryOptions || DEFAULT_RETRY_OPTIONS);
}

export async function supabaseUpsert<T = any>(
  table: string,
  data: any | any[],
  options: {
    onConflict?: string;
    select?: string;
    retryOptions?: RetryOptions;
  } = {}
): Promise<{ data: T | T[] | null; error: PostgrestError | null }> {
  return withRetry(async () => {
    let query = supabase.from(table).upsert(data);

    if (options.onConflict) {
      query = query.onConflict(options.onConflict);
    }

    if (options.select) {
      return await query.select(options.select);
    }

    return await query;
  }, options.retryOptions || DEFAULT_RETRY_OPTIONS);
}

export function handleSupabaseError(
  error: PostgrestError | null,
  operation: 'read' | 'write' | 'delete' | 'update'
): never {
  if (!error) {
    throw new Error('handleSupabaseError called with null error');
  }

  throw new DatabaseError(
    error.message,
    operation,
    error as any
  );
}

export async function withSupabaseErrorHandling<T>(
  operation: () => Promise<{ data: T | null; error: PostgrestError | null }>,
  operationType: 'read' | 'write' | 'delete' | 'update'
): Promise<T> {
  const { data, error } = await operation();

  if (error) {
    handleSupabaseError(error, operationType);
  }

  if (data === null) {
    throw new DatabaseError(
      `No data returned from ${operationType} operation`,
      operationType
    );
  }

  return data;
}
