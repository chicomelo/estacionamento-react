"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { carroSchema, type CarroFormData } from "@/schemas/carro";
import { tryApiPut } from "@/lib/try-api";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { Carro } from "@/types/carro";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: Carro | null;
  onSaved: () => void;
};

export default function CarroEditDrawer({
  open,
  onOpenChange,
  initial,
  onSaved,
}: Props) {
  const form = useForm<CarroFormData>({
    resolver: zodResolver(carroSchema),
    defaultValues: { model: "", color: "", plate: "" },
  });

  useEffect(() => {
    if (initial) {
      form.reset({
        model: initial.model,
        color: initial.color,
        plate: initial.plate,
      });
    }
  }, [initial, form]);

  const onSubmit = async (values: CarroFormData) => {
    if (!initial?.id) return;
    const ok = await tryApiPut(`/vehicles/${initial.id}`, values, "Carro atualizado!");
    if (ok) {
      onSaved();
      onOpenChange(false);
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Editar carro</DrawerTitle>
          <DrawerDescription>Atualize os dados do carro selecionado.</DrawerDescription>
        </DrawerHeader>

        <div className="px-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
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
                  <FormItem>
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
                  <FormItem>
                    <FormLabel>Placa</FormLabel>
                    <FormControl>
                      <Input placeholder="ABC1D23" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DrawerFooter className="px-0">
                <Button type="submit">Salvar alteracoes</Button>
                <DrawerClose asChild>
                  <Button variant="outline">Cancelar</Button>
                </DrawerClose>
              </DrawerFooter>
            </form>
          </Form>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
