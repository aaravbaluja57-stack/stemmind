import { useInternetIdentity } from "@caffeineai/core-infrastructure";

export function useAuth() {
  const {
    identity,
    login,
    clear,
    loginStatus,
    isInitializing,
    isAuthenticated,
  } = useInternetIdentity();

  return {
    identity,
    login,
    logout: clear,
    loginStatus,
    isInitializing,
    isAuthenticated: isAuthenticated ?? false,
    principalText: identity?.getPrincipal().toText() ?? null,
  };
}
