import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { tryApiPost } from "@/lib/try-api";
import { useAuthStore } from "@/store/auth.store";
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

type FormData = { email: string; password: string };

export default function Login() {
  const form = useForm<FormData>({
    defaultValues: { email: "", password: "" },
  });
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const onSubmit = async (data: FormData) => {
    const res = await tryApiPost<{
      token: string;
      user: { id: number; name: string; email: string };
    }>("/auth/login", data, "Bem-vindo!");
    if (res) {
      login(res.user, res.token);
      navigate("/dashboard");
    }
  };

  return (
    <AuthLayout
      title="Acesse sua conta"
      subtitle="Entre com seu e-mail e senha para continuar."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            rules={{ required: "Informe o e-mail" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="seu@email.com"
                    autoComplete="email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            rules={{ required: "Informe a senha" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Senha</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full">
            Entrar
          </Button>
        </form>
      </Form>

      <p className="mt-4 text-center text-sm text-muted-foreground">
        Não tem uma conta?{" "}
        <Link
          to={`/signup?redirect=${encodeURIComponent("/dashboard")}`}
          className="text-primary underline-offset-4 hover:underline"
        >
          Cadastre-se
        </Link>
      </p>
    </AuthLayout>
  );
}
