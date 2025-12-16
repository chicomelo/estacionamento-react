"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { tryApiPut } from "@/lib/try-api";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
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
import { Switch } from "@/components/ui/switch";
import { vagaSchema, type VagaFormData } from "@/schemas/vaga";
import type { Vaga } from "@/types/vaga";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: Vaga | null;
  onSaved: () => void;
};

export default function VagaEditDrawer({
  open,
  onOpenChange,
  initial,
  onSaved,
}: Props) {
  const form = useForm<VagaFormData>({
    resolver: zodResolver(vagaSchema),
    defaultValues: { label: "", active: true },
  });

  useEffect(() => {
    if (initial) form.reset({ label: initial.label, active: initial.active });
  }, [initial, form]);

  const onSubmit = async (values: VagaFormData) => {
    if (!initial?.id) return;
    const ok = await tryApiPut(`/spots/${initial.id}`, values, "Vaga atualizada!");
    if (ok) {
      onSaved();
      onOpenChange(false);
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Editar vaga</DrawerTitle>
          <DrawerDescription>Atualize as informacoes da vaga selecionada.</DrawerDescription>
        </DrawerHeader>

        <div className="px-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
              <FormField
                control={form.control}
                name="label"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Codigo</FormLabel>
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
                  <FormItem className="flex items-center gap-2">
                    <FormLabel>Ativa</FormLabel>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <div className="h-2" />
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
