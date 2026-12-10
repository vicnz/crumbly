export { cn } from "cn";

export function isNotEmpty(value: unknown): boolean {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (typeof value === "number") {
    return !Number.isNaN(value);
  }

  if (
    typeof value === "boolean" ||
    typeof value === "bigint" ||
    typeof value === "symbol" ||
    typeof value === "function"
  ) {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (value instanceof Map || value instanceof Set) {
    return value.size > 0;
  }

  if (ArrayBuffer.isView(value)) {
    // Covers TypedArrays (Uint8Array, Float32Array, etc.) and DataView
    return value.byteLength > 0;
  }

  if (value instanceof ArrayBuffer) {
    return value.byteLength > 0;
  }

  if (value instanceof Blob || value instanceof File) {
    return value.size > 0;
  }

  if (value instanceof Date) {
    return !Number.isNaN(value.getTime());
  }

  if (
    value instanceof RegExp ||
    value instanceof Error ||
    value instanceof URL ||
    value instanceof URLSearchParams
  ) {
    if (value instanceof URLSearchParams) {
      return value.toString().length > 0;
    }
    return true;
  }

  if (typeof value === "object") {
    // Check enumerable string keys and symbol keys (e.g., plain objects, class instances, records)
    return Reflect.ownKeys(value).some((key) => {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      return Boolean(descriptor?.enumerable);
    });
  }

  return false;
}