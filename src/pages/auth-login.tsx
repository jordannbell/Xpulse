
import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import MinimalLayout from "@/layouts/Minimal";
import MinimalHeader from "@/components/widgets/MinimalHeader";
import Button from "@/components/elements/base/button/Button";
import Card from "@/components/elements/base/card/Card";
import Input from "@/components/elements/form/input/Input";
import ToggleSwitch from "@/components/elements/form/toggle-switch/ToggleSwitch";
import { useAuth } from "@/context/AuthContext";
import type { LoginCredentials } from "@/types/auth";

// Schéma de validation pour le formulaire de connexion
const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
  rememberMe: z.boolean().optional(),
});

function Login() {
  const { login, isLoading, isAuthenticated, error, clearError } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  // Configuration du formulaire avec react-hook-form et zod
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  // Rediriger si déjà connecté
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.push("/dashboard-projects");
    }
  }, [isAuthenticated, isLoading, router]);

  // Nettoyer les erreurs au changement de champ
  useEffect(() => {
    if (error) {
      clearError();
    }
  }, [watch("email"), watch("password")]);

  // Gestionnaire de soumission du formulaire
  const onSubmit = async (data: LoginCredentials) => {
    await login(data);
  };

  // Afficher un loader si en cours de chargement initial
  if (isLoading) {
    return (
      <MinimalLayout title="Connexion" color="muted">
        <main className="relative min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
            <p className="text-muted-500">Chargement...</p>
          </div>
        </main>
      </MinimalLayout>
    );
  }

  return (
    <MinimalLayout title="Connexion" color="muted">
      <main className="relative min-h-screen">
        <MinimalHeader />

        <div className="flex min-h-screen flex-col items-stretch justify-between">
          <div className="flex flex-grow items-center px-6 py-12 md:px-12">
            <div className="container">
              <div className="columns flex items-center">
                <div className="flex-shrink flex-grow md:p-3">
                  <div className="mx-auto mb-6 max-w-[420px] font-sans text-center">
                    <h1 className="mb-2 text-center font-sans text-3xl font-light leading-tight text-muted-800 dark:text-muted-100">
                      Connexion à votre compte
                    </h1>
                    <p className="text-sm text-muted-500">
                      Connectez-vous pour accéder à votre espace personnel
                    </p>
                  </div>

                  <Card
                    shape="smooth"
                    color="contrast"
                    className="mx-auto max-w-[420px] p-6 md:p-8 lg:p-10"
                  >
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      {/* Affichage des erreurs globales */}
                      {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                          {error}
                        </div>
                      )}

                      {/* Champ Email */}
                      <div>
                        <Input
                          {...register("email")}
                          icon="lucide:mail"
                          color={errors.email ? "muted" : "default"}
                          size="lg"
                          placeholder="Ex: admin@xpulse.com"
                          label="Adresse email"
                          error={errors.email?.message}
                        />
                      </div>

                      {/* Champ Mot de passe */}
                      <div>
                        <Input
                          {...register("password")}
                          type={showPassword ? "text" : "password"}
                          icon="lucide:lock"
                          color={errors.password ? "muted" : "default"}
                          size="lg"
                          placeholder="Entrez votre mot de passe"
                          label="Mot de passe"
                          error={errors.password?.message}
                        />
                      </div>

                      {/* Options */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ToggleSwitch
                            {...register("rememberMe")}
                            color="primary"
                            label="Se souvenir de moi"
                            className="relative top-0.5 scale-90"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-sm text-muted-400 hover:text-primary-500"
                        >
                          {showPassword ? "Masquer" : "Afficher"}
                        </button>
                      </div>

                      {/* Bouton de connexion */}
                      <div className="relative">
                        <div className="my-4">
                          <Button
                            type="submit"
                            color="primary"
                            variant="solid"
                            shadow="primary"
                            className="!h-12 w-full"
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? (
                              <div className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Connexion...
                              </div>
                            ) : (
                              "Se connecter"
                            )}
                          </Button>
                        </div>

                        <div className="text-center space-y-2">
                          <Link
                            className="block text-sm text-muted-400 underline-offset-4 hover:text-primary-500 hover:underline"
                            href="/auth-forgot"
                          >
                            Mot de passe oublié ?
                          </Link>
                          <Link
                            className="block text-sm text-muted-400 underline-offset-4 hover:text-primary-500 hover:underline"
                            href="/auth-signup"
                          >
                            Pas encore de compte ? S'inscrire
                          </Link>
                        </div>
                      </div>
                    </form>

                    {/* Comptes de démonstration */}
                    <div className="mt-6 pt-6 border-t border-muted-200 dark:border-muted-700">
                      <p className="text-xs text-muted-500 text-center mb-3">
                        Comptes de démonstration :
                      </p>
                      <div className="space-y-2 text-xs">
                        <div className="bg-muted-50 dark:bg-muted-800 p-2 rounded">
                          <strong>Admin:</strong> admin@xpulse.com / Admin123!
                        </div>
                        <div className="bg-muted-50 dark:bg-muted-800 p-2 rounded">
                          <strong>Utilisateur:</strong> test@example.com / Test123!
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </MinimalLayout>
  );
}

export default Login;
