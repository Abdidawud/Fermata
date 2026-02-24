"use server";

import { cookies } from "next/headers";

const get = async (key: string): Promise<any | null> => {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(key);
  return cookieValue ? JSON.parse(cookieValue.value) : null;
};

const set = async (key: string, value: string): Promise<void> => {
  const cookieStore = await cookies();
  cookieStore.set(key, JSON.stringify(value));
};

const remove = async (key: string): Promise<void> => {
  const cookieStore = await cookies();
  cookieStore.delete(key);
};

const clear = async (): Promise<void> => {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  allCookies.forEach((cookie) => cookieStore.delete(cookie.name));
};

export const store = {
  get,
  set,
  remove,
  clear,
};
