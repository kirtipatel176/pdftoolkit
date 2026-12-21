"use client";
import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
const client = () => true;
const server = () => false;
// Native file selections are not reliably replayed during hydration.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
