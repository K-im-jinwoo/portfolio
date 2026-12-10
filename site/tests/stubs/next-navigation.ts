export function notFound(): never {
  throw new Error("NEXT_NOT_FOUND");
}

export function usePathname() {
  return window.location.pathname;
}
