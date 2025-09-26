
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
import { useAuth } from "@/context/AuthContext";
import type { ResetPasswordCredentials } from "@/types/auth";

// Schéma de validation pour le formulaire de réinitialisation
const resetPasswordSchema = z.object({
  email: z.string().email("Email invalide"),
});

export default function ForgotPassword() {
  const { resetPassword, isLoading, isAuthenticated, error, clearError } = useAuth();
  const router = useRouter();
  const [isSuccess, setIsSuccess] = useState(false);

  // Configuration du formulaire avec react-hook-form et zod
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<ResetPasswordCredentials>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: "",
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
  }, [watch("email")]);

  // Gestionnaire de soumission du formulaire
  const onSubmit = async (data: ResetPasswordCredentials) => {
    const success = await resetPassword(data);
    if (success) {
      setIsSuccess(true);
    }
  };

  // Afficher un loader si en cours de chargement initial
  if (isLoading) {
    return (
      <MinimalLayout title="Réinitialisation" color="muted">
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
    <MinimalLayout title="Mot de passe oublié" color="muted">
      <main className="relative min-h-screen">
        <MinimalHeader />
        <div className="flex min-h-screen flex-col items-stretch justify-between">
          <div className="flex flex-grow items-center px-6 py-12 md:px-12">
            <div className="container">
              <div className="columns flex items-center">
                <div className="flex-shrink flex-grow md:p-3">
                  <div className="mx-auto -mt-10 mb-6 max-w-[420px] font-sans text-center">
                    <h1 className="mb-2 text-center font-sans text-3xl font-light leading-tight text-muted-800 dark:text-muted-100">
                      {isSuccess ? "Email envoyé !" : "Récupérer votre mot de passe"}
                    </h1>
                    <p className="text-sm text-center text-muted-500">
                      {isSuccess 
                        ? "Vérifiez votre boîte email pour le lien de réinitialisation."
                        : "Entrez votre adresse email pour recevoir un lien de réinitialisation."
                      }
                    </p>
                  </div>

                  <Card
                    shape="smooth"
                    color="contrast"
                    className="mx-auto max-w-[420px] p-6 md:p-8 lg:p-10"
                  >
                    {isSuccess ? (
                      // Affichage de succès
                      <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-lg font-medium text-muted-800 dark:text-muted-100 mb-2">
                            Email de réinitialisation envoyé
                          </h3>
                          <p className="text-sm text-muted-500 mb-4">
                            Si votre adresse email existe dans notre système, vous recevrez un lien de réinitialisation dans quelques minutes.
                          </p>
                          <p className="text-xs text-muted-400">
                            Pensez à vérifier votre dossier spam si vous ne recevez pas l'email.
                          </p>
                        </div>
                        <div className="pt-4">
                          <Link
                            href="/auth-login"
                            className="text-sm text-primary-500 hover:text-primary-600 underline-offset-4 hover:underline"
                          >
                            Retour à la connexion
                          </Link>
                        </div>
                      </div>
                    ) : (
                      // Formulaire de réinitialisation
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

                        {/* Instructions */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
                          <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                              <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
                                Comment ça fonctionne ?
                              </h4>
                              <p className="text-xs text-blue-700 dark:text-blue-300">
                                Nous vous enverrons un email sécurisé avec un lien pour créer un nouveau mot de passe. 
                                Ce lien expire dans 1 heure pour votre sécurité.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Bouton de réinitialisation */}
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
                                  Envoi en cours...
                                </div>
                              ) : (
                                "Envoyer le lien de réinitialisation"
                              )}
                            </Button>
                          </div>

                          <div className="text-center space-y-2">
                            <Link
                              className="block text-sm text-muted-400 underline-offset-4 hover:text-primary-500 hover:underline"
                              href="/auth-login"
                            >
                              Retour à la connexion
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
                    )}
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
