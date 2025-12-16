import { toast } from "sonner";
import { apiFetch } from "./api-client";

export async function tryApiFetch<T>(path: string, init?: RequestInit) {
  try {
    return await apiFetch<T>(path, init);
  } catch (e: any) {
    toast.error(e?.message || "Erro ao buscar dados");
    return null;
  }
}

export async function tryApiPost<T>(path: string, body: any, success?: string) {
  try {
    const data = await apiFetch<T>(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
    success && toast.success(success);
    return data;
  } catch (e: any) {
    toast.error(e?.message || "Erro ao criar");
    return null;
  }
}

export async function tryApiPut<T>(path: string, body: any, success?: string) {
  try {
    const data = await apiFetch<T>(path, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    success && toast.success(success);
    return data;
  } catch (e: any) {
    toast.error(e?.message || "Erro ao atualizar");
    return null;
  }
}

export async function tryApiDelete(path: string, success?: string) {
  try {
    await apiFetch(path, { method: "DELETE" });
    success && toast.success(success);
    return true;
  } catch (e: any) {
    toast.error(e?.message || "Erro ao excluir");
    return false;
  }
}
