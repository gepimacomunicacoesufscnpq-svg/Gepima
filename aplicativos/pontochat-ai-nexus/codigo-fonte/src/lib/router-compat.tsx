/**
 * Camada de compatibilidade de roteamento.
 *
 * Mantém a assinatura das APIs do React Router usadas pela baseline V6.21
 * (useNavigate, NavLink, Navigate, useLocation, useSearchParams, Outlet)
 * implementadas sobre o TanStack Router, para que nenhum componente,
 * feature ou estilo congelado precise ser alterado.
 */
import { useEffect, useMemo, type ReactNode } from "react";
import {
  Link,
  Outlet,
  useLocation as useTanstackLocation,
  useNavigate as useTanstackNavigate,
} from "@tanstack/react-router";

export { Outlet, Link };

type NavigateOptions = { replace?: boolean };

function splitPath(to: string) {
  const [pathname, searchStr = ""] = to.split("?");
  const search: Record<string, string> = {};
  new URLSearchParams(searchStr).forEach((value, key) => {
    search[key] = value;
  });
  return { pathname, search };
}

export function useNavigate() {
  const navigate = useTanstackNavigate();
  return (to: string | number, options?: NavigateOptions) => {
    if (typeof to === "number") {
      if (typeof window !== "undefined") window.history.go(to);
      return;
    }
    const { pathname, search } = splitPath(to);
    void navigate({
      to: pathname,
      search,
      replace: options?.replace,
    } as never);
  };
}

export function useLocation() {
  const location = useTanstackLocation();
  return {
    pathname: location.pathname,
    search: location.searchStr,
    hash: location.hash,
    state: location.state,
  };
}

export function useSearchParams(): [
  URLSearchParams,
  (next: URLSearchParams | Record<string, string>, options?: NavigateOptions) => void,
] {
  const location = useTanstackLocation();
  const navigate = useTanstackNavigate();
  const params = useMemo(
    () => new URLSearchParams(location.searchStr || ""),
    [location.searchStr],
  );
  const setSearchParams = (
    next: URLSearchParams | Record<string, string>,
    options?: NavigateOptions,
  ) => {
    const search: Record<string, string> = {};
    if (next instanceof URLSearchParams) {
      next.forEach((value, key) => {
        search[key] = value;
      });
    } else {
      Object.assign(search, next);
    }
    void navigate({
      to: location.pathname,
      search,
      replace: options?.replace,
    } as never);
  };
  return [params, setSearchParams];
}

export function Navigate({ to, replace }: { to: string; replace?: boolean }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace });
  }, [to, replace]);
  return null;
}

type NavLinkClassName = string | ((state: { isActive: boolean; isPending: boolean }) => string);

export function NavLink({
  to,
  className,
  children,
  ...rest
}: {
  to: string;
  className?: NavLinkClassName;
  children?: ReactNode;
  [key: string]: unknown;
}) {
  const location = useTanstackLocation();
  const { pathname } = splitPath(to);
  const isActive = location.pathname === pathname || location.pathname.startsWith(`${pathname}/`);
  const resolved =
    typeof className === "function" ? className({ isActive, isPending: false }) : className;
  return (
    <Link to={pathname as never} className={resolved} {...rest}>
      {children}
    </Link>
  );
}
