'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, RefreshCcw, Shield, Bell, Building2, Clock3 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useToast } from '@/components/ui/ToastProvider'
import PageHeader from '@/components/layout/PageHeader'
import FormActions from '@/components/ui/form/FormActions'
import FormField from '@/components/ui/form/FormField'

type CurrencyCode = 'EUR' | 'USD' | 'GBP'

const settingsSchema = z.object({
  companyName: z.string().trim().min(1, 'Le nom de la societe est requis.'),
  supportEmail: z.string().trim().email('Adresse email valide requise.'),
  phone: z.string().trim().min(1, 'Le telephone est requis.'),
  currency: z.enum(['EUR', 'USD', 'GBP']),
  address: z.string().trim().min(1, 'L adresse est requise.'),
  notifications: z.object({
    stockAlerts: z.boolean(),
    orderAlerts: z.boolean(),
    supportAlerts: z.boolean(),
  }),
  security: z.object({
    twoFactorRequired: z.boolean(),
    loginAlerts: z.boolean(),
    autoLogout: z.boolean(),
  }),
})

type SettingsForm = z.infer<typeof settingsSchema>

interface SettingsEnvelope {
  schemaVersion: number
  updatedAt: string
  values: SettingsForm
}

const STORAGE_KEY = 'althea.settings.backoffice'
const SETTINGS_SCHEMA_VERSION = 1

const defaultSettings: SettingsForm = {
  companyName: 'Althea Systems',
  supportEmail: 'support@althea.com',
  phone: '+33 1 23 45 67 89',
  currency: 'EUR',
  address: '12 avenue de la Sante, 75014 Paris',
  notifications: {
    stockAlerts: true,
    orderAlerts: true,
    supportAlerts: false,
  },
  security: {
    twoFactorRequired: false,
    loginAlerts: true,
    autoLogout: true,
  },
}

const currencyOptions: Array<{ value: CurrencyCode; label: string }> = [
  { value: 'EUR', label: 'EUR (€)' },
  { value: 'USD', label: 'USD ($)' },
  { value: 'GBP', label: 'GBP (£)' },
]

function cloneDefaultSettings(): SettingsForm {
  return {
    ...defaultSettings,
    notifications: { ...defaultSettings.notifications },
    security: { ...defaultSettings.security },
  }
}

function loadSettings(): { values: SettingsForm; updatedAt: string | null } {
  if (typeof window === 'undefined') {
    return { values: cloneDefaultSettings(), updatedAt: null }
  }

  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return { values: cloneDefaultSettings(), updatedAt: null }
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SettingsEnvelope>
    if (parsed.schemaVersion !== SETTINGS_SCHEMA_VERSION || !parsed.values) {
      return { values: cloneDefaultSettings(), updatedAt: null }
    }

    return {
      values: {
        ...cloneDefaultSettings(),
        ...parsed.values,
        notifications: {
          ...cloneDefaultSettings().notifications,
          ...parsed.values.notifications,
        },
        security: {
          ...cloneDefaultSettings().security,
          ...parsed.values.security,
        },
      },
      updatedAt: parsed.updatedAt ?? null,
    }
  } catch {
    return { values: cloneDefaultSettings(), updatedAt: null }
  }
}

function formatSavedAt(value: string | null): string {
  if (!value) return 'Jamais sauvegarde'

  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export default function SettingsPage() {
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const { pushToast } = useToast()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: cloneDefaultSettings(),
    mode: 'onSubmit',
  })

  useEffect(() => {
    const initial = loadSettings()
    reset(initial.values)
    setUpdatedAt(initial.updatedAt)
  }, [reset])

  const persist = (nextValues: SettingsForm) => {
    const envelope: SettingsEnvelope = {
      schemaVersion: SETTINGS_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      values: nextValues,
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope))
    setUpdatedAt(envelope.updatedAt)
  }

  const handleSave = (values: SettingsForm) => {
    try {
      persist(values)
      reset(values)
      pushToast({
        type: 'success',
        title: 'Parametres enregistres',
        message: 'La configuration locale a ete sauvegardee.',
      })
    } catch {
      pushToast({
        type: 'error',
        title: 'Sauvegarde impossible',
        message: 'La configuration locale n a pas pu etre enregistree.',
      })
    }
  }

  const handleReset = () => {
    const nextValues = cloneDefaultSettings()
    persist(nextValues)
    reset(nextValues)

    pushToast({
      type: 'info',
      title: 'Parametres reinitialises',
      message: 'Les valeurs par defaut ont ete restaurees.',
    })
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleSave)}>
      <PageHeader
        eyebrow="Configuration"
        title="Paramètres"
        description="Configurez votre backoffice puis sauvegardez localement les blocs de configuration."
        actions={(
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-gray-200">
              <Clock3 className="h-4 w-4 text-primary" />
              Derniere sauvegarde: {formatSavedAt(updatedAt)}
            </span>
            {isDirty && (
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-light px-3 py-1 text-primary">
                <CheckCircle2 className="h-4 w-4" />
                En cours de modification
              </span>
            )}
          </div>
        )}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="app-panel p-5 md:p-6 xl:col-span-2">
          <div className="flex items-start gap-3">
            <Building2 className="mt-1 h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-heading font-semibold text-dark">Informations de l&apos;entreprise</h2>
              <p className="mt-1 text-sm text-gray-500">Ces informations peuvent etre reutilisees dans les factures et emails.</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              label="Nom de la societe"
              htmlFor="company-name"
              error={errors.companyName?.message}
            >
              <input
                id="company-name"
                type="text"
                aria-invalid={Boolean(errors.companyName)}
                aria-describedby={errors.companyName ? 'company-name-error' : undefined}
                {...register('companyName')}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
            <FormField
              label="Email support"
              htmlFor="support-email"
              error={errors.supportEmail?.message}
            >
              <input
                id="support-email"
                type="email"
                aria-invalid={Boolean(errors.supportEmail)}
                aria-describedby={errors.supportEmail ? 'support-email-error' : undefined}
                {...register('supportEmail')}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
            <FormField
              label="Telephone"
              htmlFor="support-phone"
              error={errors.phone?.message}
            >
              <input
                id="support-phone"
                type="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'support-phone-error' : undefined}
                {...register('phone')}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </FormField>
            <FormField label="Devise" htmlFor="company-currency">
              <select
                id="company-currency"
                {...register('currency')}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {currencyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="mt-4">
            <FormField
              label="Adresse"
              htmlFor="company-address"
              error={errors.address?.message}
            >
            <textarea
              id="company-address"
              rows={3}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? 'company-address-error' : undefined}
              {...register('address')}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            </FormField>
          </div>
        </section>

        <section className="card">
          <div className="flex items-start gap-3">
            <Bell className="mt-1 h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-heading font-semibold text-dark">Notifications</h2>
              <p className="mt-1 text-sm text-gray-500">Choisissez les alertes a recevoir dans le backoffice.</p>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                {...register('notifications.stockAlerts')}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span>
                <span className="block text-sm font-medium text-gray-800">Alertes stock critique</span>
                <span className="block text-xs text-gray-500">Notification immediate pour les ruptures.</span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                {...register('notifications.orderAlerts')}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span>
                <span className="block text-sm font-medium text-gray-800">Nouvelles commandes</span>
                <span className="block text-xs text-gray-500">Alerte a chaque nouvelle commande client.</span>
              </span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                {...register('notifications.supportAlerts')}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span>
                <span className="block text-sm font-medium text-gray-800">Messages support</span>
                <span className="block text-xs text-gray-500">Alerte lors d&apos;un nouveau message de contact.</span>
              </span>
            </label>
          </div>
        </section>
      </div>

      <section className="card">
        <div className="flex items-start gap-3">
          <Shield className="mt-1 h-5 w-5 text-primary" />
          <div>
            <h2 className="text-lg font-heading font-semibold text-dark">Securite</h2>
            <p className="mt-1 text-sm text-gray-500">Preferences de securite conservees localement, avec actions simulées au besoin.</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
            <input
              type="checkbox"
              {...register('security.twoFactorRequired')}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span>
              <span className="block text-sm font-medium text-gray-800">2FA obligatoire</span>
              <span className="block text-xs text-gray-500">Renforce l acces admin.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
            <input
              type="checkbox"
              {...register('security.loginAlerts')}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span>
              <span className="block text-sm font-medium text-gray-800">Alertes de connexion</span>
              <span className="block text-xs text-gray-500">Notifie les connexions sensibles.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
            <input
              type="checkbox"
              {...register('security.autoLogout')}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span>
              <span className="block text-sm font-medium text-gray-800">Deconnexion auto</span>
              <span className="block text-xs text-gray-500">Expire les sessions inactives.</span>
            </span>
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <button type="button" className="rounded-lg border border-gray-300 px-4 py-3 text-left text-sm transition-colors hover:border-primary hover:bg-primary-light">
            Changer le mot de passe admin
          </button>
          <button type="button" className="rounded-lg border border-gray-300 px-4 py-3 text-left text-sm transition-colors hover:border-primary hover:bg-primary-light">
            Configurer la double authentification (2FA)
          </button>
          <button type="button" className="rounded-lg border border-gray-300 px-4 py-3 text-left text-sm transition-colors hover:border-primary hover:bg-primary-light">
            Consulter les sessions actives
          </button>
        </div>
      </section>

      <FormActions>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset usine
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          Enregistrer les modifications
        </button>
      </FormActions>
    </form>
  )
}
