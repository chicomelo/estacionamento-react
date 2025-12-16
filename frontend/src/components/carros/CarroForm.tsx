"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { carroSchema, type CarroFormData } from "@/schemas/carro";
import { tryApiPost } from "@/lib/try-api";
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

export default function CarroForm({ onCreated }: { onCreated: () => void }) {
  const form = useForm<CarroFormData>({
    resolver: zodResolver(carroSchema),
    defaultValues: { model: "", color: "", plate: "" },
  });

  const onSubmit = async (values: CarroFormData) => {
    const ok = await tryApiPost("/vehicles", values, "Carro cadastrado!");
    if (ok) {
      form.reset({ model: "", color: "", plate: "" });
      onCreated();
    }
  };

  return (
    <div className="rounded-lg border p-4">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-wrap items-end gap-4"
        >
          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormItem className="w-56">
                <FormLabel>Modelo</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Civic" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="color"
            render={({ field }) => (
              <FormItem className="w-44">
                <FormLabel>Cor</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Prata" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="plate"
            render={({ field }) => (
              <FormItem className="w-40">
                <FormLabel>Placa</FormLabel>
                <FormControl>
                  <Input placeholder="ABC1D23" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit">Cadastrar</Button>
        </form>
      </Form>
    </div>
  );
}
