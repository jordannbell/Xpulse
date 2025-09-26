import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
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
import type { RegisterCredentials } from "@/types/auth";

// Schéma de validation pour le formulaire d'inscription
const signupSchema = z.object({
  firstName: z.string().min(1, "Prénom requis").max(50, "Prénom trop long"),
  lastName: z.string().min(1, "Nom requis").max(50, "Nom trop long"),
  email: z.string().email("Email invalide"),
  password: z.string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
    .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
    .regex(/\d/, "Le mot de passe doit contenir au moins un chiffre")
    .regex(/[!@#$%^&*(),.?":{}|<>]/, "Le mot de passe doit contenir au moins un caractère spécial"),
  confirmPassword: z.string().min(1, "Confirmation du mot de passe requise"),
  acceptTerms: z.boolean().refine(val => val === true, {
    message: "Vous devez accepter les conditions d'utilisation",
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function Signup() {
  const { register: registerUser, isLoading, isAuthenticated, error, clearError } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Configuration du formulaire avec react-hook-form et zod
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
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
  const onSubmit = async (data: SignupFormData) => {
    const { confirmPassword, ...registerData } = data;
    await registerUser(registerData);
  };

  // Afficher un loader si en cours de chargement initial
  if (isLoading) {
    return (
      <MinimalLayout title="Inscription" color="muted">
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
    <MinimalLayout title="Inscription" color="muted">
      <main className="relative min-h-screen">
        <MinimalHeader />
        <div className="flex min-h-screen flex-col items-stretch justify-between">
          <div className="flex grow items-center justify-center px-6 py-12 md:px-12">
            <div className="relative">
              <div className="mx-auto flex max-w-7xl items-center">
                <div className="flex-shrink flex-grow md:p-3 lg:ms-[8.4%] lg:w-[41.6%]">
                  <div className="mx-auto mb-6 max-w-md ltablet:max-w-md lg:max-w-2xl">
                    <h1 className="mb-2 text-center font-sans text-4xl font-normal leading-tight text-muted-800 dark:text-muted-100 lg:text-start">
                      Créer un compte
                    </h1>
                    <p className="text-center text-muted-500 lg:text-start">
                      Rejoignez-nous et découvrez toutes les fonctionnalités de Xpulse.
                      L'inscription est rapide et gratuite.
                    </p>
                  </div>

                  <Card
                    shape="smooth"
                    color="contrast"
                    className="mx-auto max-w-2xl p-6 md:p-8 lg:p-10 ltablet:p-10"
                  >
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      {/* Affichage des erreurs globales */}
                      {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                          {error}
                        </div>
                      )}

                      {/* Champs Prénom et Nom */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Input
                            {...register("firstName")}
                            icon="lucide:user"
                            color={errors.firstName ? "muted" : "default"}
                            placeholder="Ex: Jean"
                            label="Prénom"
                            error={errors.firstName?.message}
                          />
                        </div>
                        <div>
                          <Input
                            {...register("lastName")}
                            icon="lucide:user"
                            color={errors.lastName ? "muted" : "default"}
                            placeholder="Ex: Dupont"
                            label="Nom"
                            error={errors.lastName?.message}
                          />
                        </div>
                      </div>

                      {/* Champ Email */}
                      <div>
                        <Input
                          {...register("email")}
                          icon="lucide:mail"
                          color={errors.email ? "muted" : "default"}
                          placeholder="Ex: jean.dupont@example.com"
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
                          placeholder="Créez un mot de passe sécurisé"
                          label="Mot de passe"
                          error={errors.password?.message}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-xs text-muted-400 hover:text-primary-500 mt-1"
                        >
                          {showPassword ? "Masquer" : "Afficher"} le mot de passe
                        </button>
                      </div>

                      {/* Champ Confirmation mot de passe */}
                      <div>
                        <Input
                          {...register("confirmPassword")}
                          type={showConfirmPassword ? "text" : "password"}
                          icon="lucide:lock"
                          color={errors.confirmPassword ? "muted" : "default"}
                          placeholder="Confirmez votre mot de passe"
                          label="Confirmer le mot de passe"
                          error={errors.confirmPassword?.message}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="text-xs text-muted-400 hover:text-primary-500 mt-1"
                        >
                          {showConfirmPassword ? "Masquer" : "Afficher"} la confirmation
                        </button>
                      </div>

                      {/* Critères de mot de passe */}
                      <div className="bg-muted-50 dark:bg-muted-800 p-3 rounded-lg">
                        <p className="text-xs text-muted-600 dark:text-muted-400 mb-2">
                          Le mot de passe doit contenir :
                        </p>
                        <ul className="text-xs text-muted-500 space-y-1">
                          <li>• Au moins 8 caractères</li>
                          <li>• Une majuscule et une minuscule</li>
                          <li>• Un chiffre</li>
                          <li>• Un caractère spécial (!@#$%^&*...)</li>
                        </ul>
                      </div>

                      {/* Acceptation des conditions */}
                      <div>
                        <div className="flex items-start gap-2 py-2">
                          <ToggleSwitch
                            {...register("acceptTerms")}
                            color="primary"
                            className="relative top-0.5 scale-90 flex-shrink-0"
                          />
                          <label className="text-sm text-muted-600 dark:text-muted-400">
                            J'accepte les{" "}
                            <Link href="/terms" className="text-primary-500 hover:underline">
                              conditions d'utilisation
                            </Link>{" "}
                            et la{" "}
                            <Link href="/privacy" className="text-primary-500 hover:underline">
                              politique de confidentialité
                            </Link>
                          </label>
                        </div>
                        {errors.acceptTerms && (
                          <p className="text-red-500 text-xs mt-1">{errors.acceptTerms.message}</p>
                        )}
                      </div>

                      {/* Bouton d'inscription */}
                      <div className="relative">
                        <div className="my-4">
                          <Button
                            type="submit"
                            color="primary"
                            variant="solid"
                            shadow="primary"
                            size="lg"
                            className="w-full"
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? (
                              <div className="flex items-center gap-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Création du compte...
                              </div>
                            ) : (
                              "Créer mon compte"
                            )}
                          </Button>
                        </div>

                        <div className="text-center font-sans">
                          <Link
                            href="/auth-login"
                            className="text-sm text-muted-400 underline-offset-4 hover:text-primary-500 hover:underline"
                          >
                            J'ai déjà un compte ? Se connecter
                          </Link>
                        </div>
                      </div>
                    </form>
                  </Card>
                </div>

                <div className="hidden lg:block lg:w-1/2">
                  <Image
                    className="mx-auto block max-w-[420px] dark:hidden"
                    src="/img/illustrations/signup.svg"
                    width={420}
                    height={557}
                    alt="Illustration d'inscription"
                  />
                  <Image
                    className="mx-auto hidden max-w-[420px] dark:block"
                    src="/img/illustrations/signup-dark.svg"
                    width={420}
                    height={557}
                    alt="Illustration d'inscription"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </MinimalLayout>
  );
}
