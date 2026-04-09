'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, RefreshCcw, Shield, Bell, Building2, Clock3 } from 'lucide-react'
import { useToast } from '@/components/ui/ToastProvider'
import PageHeader from '@/components/layout/PageHeader'

type CurrencyCode = 'EUR' | 'USD' | 'GBP'

interface SettingsForm {
  companyName: string
  supportEmail: string
  phone: string
  currency: CurrencyCode
  address: string
  notifications: {
    stockAlerts: boolean
    orderAlerts: boolean
    supportAlerts: boolean
  }
  security: {
    twoFactorRequired: boolean
    loginAlerts: boolean
    autoLogout: boolean
  }
}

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

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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
  const [form, setForm] = useState<SettingsForm>(cloneDefaultSettings())
  const [initialForm, setInitialForm] = useState<SettingsForm>(cloneDefaultSettings())
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<Record<'companyName' | 'supportEmail' | 'phone' | 'address', string>>>({})
  const { pushToast } = useToast()

  useEffect(() => {
    const initial = loadSettings()
    setForm(initial.values)
    setInitialForm(initial.values)
    setUpdatedAt(initial.updatedAt)
  }, [])

  const hasDirtyChanges = useMemo(() => {
    return JSON.stringify(form) !== JSON.stringify(initialForm)
  }, [form, initialForm])

  const updateCompanyField = (field: keyof Omit<SettingsForm, 'notifications' | 'security'>, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value } as SettingsForm))
  }

  const updateNotificationField = (field: keyof SettingsForm['notifications'], value: boolean) => {
    setForm((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [field]: value,
      },
    }))
  }

  const updateSecurityField = (field: keyof SettingsForm['security'], value: boolean) => {
    setForm((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        [field]: value,
      },
    }))
  }

  const validate = () => {
    const nextErrors: Partial<Record<'companyName' | 'supportEmail' | 'phone' | 'address', string>> = {}

    if (!form.companyName.trim()) {
      nextErrors.companyName = 'Le nom de la societe est requis.'
    }

    if (!form.supportEmail.trim() || !emailPattern.test(form.supportEmail.trim())) {
      nextErrors.supportEmail = 'Adresse email valide requise.'
    }

    if (!form.phone.trim()) {
      nextErrors.phone = 'Le telephone est requis.'
    }

    if (!form.address.trim()) {
      nextErrors.address = 'L adresse est requise.'
    }

    return nextErrors
  }

  const persist = (nextValues: SettingsForm) => {
    const envelope: SettingsEnvelope = {
      schemaVersion: SETTINGS_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      values: nextValues,
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope))
    setInitialForm(nextValues)
    setUpdatedAt(envelope.updatedAt)
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validate()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      pushToast({
        type: 'error',
        title: 'Parametres invalides',
        message: 'Corrigez les champs obligatoires avant d enregistrer.',
      })
      return
    }

    persist(form)
    pushToast({
      type: 'success',
      title: 'Parametres enregistres',
      message: 'La configuration locale a ete sauvegardee.',
    })
  }

  const handleReset = () => {
    const nextValues = cloneDefaultSettings()
    setForm(nextValues)
    setErrors({})
    persist(nextValues)

    pushToast({
      type: 'info',
      title: 'Parametres reinitialises',
      message: 'Les valeurs par defaut ont ete restaurees.',
    })
  }

  return (
    <form className="space-y-6" onSubmit={handleSave}>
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
            {hasDirtyChanges && (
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
            <div>
              <label htmlFor="company-name" className="mb-1 block text-sm font-medium text-gray-700">Nom de la societe</label>
              <input
                id="company-name"
                type="text"
                value={form.companyName}
                onChange={(event) => updateCompanyField('companyName', event.target.value)}
                aria-invalid={Boolean(errors.companyName)}
                aria-describedby={errors.companyName ? 'company-name-error' : undefined}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.companyName && (
                <p id="company-name-error" className="mt-1 text-xs text-status-error" role="alert" aria-live="assertive">
                  {errors.companyName}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="support-email" className="mb-1 block text-sm font-medium text-gray-700">Email support</label>
              <input
                id="support-email"
                type="email"
                value={form.supportEmail}
                onChange={(event) => updateCompanyField('supportEmail', event.target.value)}
                aria-invalid={Boolean(errors.supportEmail)}
                aria-describedby={errors.supportEmail ? 'support-email-error' : undefined}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.supportEmail && (
                <p id="support-email-error" className="mt-1 text-xs text-status-error" role="alert" aria-live="assertive">
                  {errors.supportEmail}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="support-phone" className="mb-1 block text-sm font-medium text-gray-700">Telephone</label>
              <input
                id="support-phone"
                type="tel"
                value={form.phone}
                onChange={(event) => updateCompanyField('phone', event.target.value)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'support-phone-error' : undefined}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.phone && (
                <p id="support-phone-error" className="mt-1 text-xs text-status-error" role="alert" aria-live="assertive">
                  {errors.phone}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="company-currency" className="mb-1 block text-sm font-medium text-gray-700">Devise</label>
              <select
                id="company-currency"
                value={form.currency}
                onChange={(event) => updateCompanyField('currency', event.target.value as CurrencyCode)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {currencyOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="company-address" className="mb-1 block text-sm font-medium text-gray-700">Adresse</label>
            <textarea
              id="company-address"
              rows={3}
              value={form.address}
              onChange={(event) => updateCompanyField('address', event.target.value)}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? 'company-address-error' : undefined}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.address && (
              <p id="company-address-error" className="mt-1 text-xs text-status-error" role="alert" aria-live="assertive">
                {errors.address}
              </p>
            )}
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
                checked={form.notifications.stockAlerts}
                onChange={(event) => updateNotificationField('stockAlerts', event.target.checked)}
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
                checked={form.notifications.orderAlerts}
                onChange={(event) => updateNotificationField('orderAlerts', event.target.checked)}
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
                checked={form.notifications.supportAlerts}
                onChange={(event) => updateNotificationField('supportAlerts', event.target.checked)}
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
              checked={form.security.twoFactorRequired}
              onChange={(event) => updateSecurityField('twoFactorRequired', event.target.checked)}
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
              checked={form.security.loginAlerts}
              onChange={(event) => updateSecurityField('loginAlerts', event.target.checked)}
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
              checked={form.security.autoLogout}
              onChange={(event) => updateSecurityField('autoLogout', event.target.checked)}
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

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset usine
        </button>
        <button type="submit" className="btn-primary">
          Enregistrer les modifications
        </button>
      </div>
    </form>
  )
}
