"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { tryApiPost } from "@/lib/try-api";
import { vagaSchema, type VagaFormData } from "@/schemas/vaga";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function VagaForm({ onCreated }: { onCreated: () => void }) {
  const form = useForm<VagaFormData>({
    resolver: zodResolver(vagaSchema),
    defaultValues: { label: "", active: true },
  });

  const onSubmit = async (values: VagaFormData) => {
    const ok = await tryApiPost("/spots", values, "Vaga criada!");
    if (ok) {
      form.reset({ label: "", active: true });
      onCreated();
    }
  };

  return (
    <div className="rounded-lg border p-4">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-wrap gap-4"
        >
          <FormField
            control={form.control}
            name="label"
            render={({ field }) => (
              <FormItem className="w-60">
                <FormLabel>Código</FormLabel>
                <FormControl>
                  <Input placeholder="A-01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="active"
            render={({ field }) => (
              <FormItem className="gap-2">
                <FormLabel className="block">Ativa</FormLabel>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <div className="self-end">
            <Button type="submit">Cadastrar</Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
