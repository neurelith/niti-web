import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { useState, type FormEvent } from "react";
import {
  buildDemoMailtoUrl,
  FEATURE_OPTIONS,
  formatDemoSummaryText,
  PRACTICE_ROLES,
  PRIMARY_USE_CASES,
  REFERRAL_SOURCES,
  submitDemoRequest,
  validateDemoRequest,
  type DemoRequestPayload,
  type DemoRequestResult,
  type DemoRequestValidationErrors,
} from "../../lib/demoRequest";
import type { ThemeMode } from "../../shared/layout/theme";
import { smoothTransition } from "../../shared/motion";
import {
  Badge,
  BorderGlow,
  Button,
  DecryptedText,
  InteractiveGridBackground,
  SelectableCard,
  SelectableCardGroup,
  SpecularButton,
  Stepper,
  TactileToken,
  TiltedCard,
  type StepItem,
} from "../../shared/ui";
import { cn } from "../../shared/ui/cn";
import { LandingNav } from "../welcome/components/LandingNav";

export interface BookDemoPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateHome: (targetSectionId?: string) => void;
  initialUseCase?: string;
}

const INTAKE_STEPS: readonly StepItem[] = [
  {
    id: "identity",
    label: "Identity & Discovery",
    caption: "Name, email & source",
  },
  {
    id: "practice",
    label: "Role & Use Case",
    caption: "Practice workflow",
  },
  {
    id: "features",
    label: "Feature Wishlist",
    caption: "Modules & submit",
  },
] as const;

function stepForFieldErrors(errors: DemoRequestValidationErrors): number {
  if (errors.fullName || errors.email || errors.referralSource) return 0;
  if (errors.role || errors.primaryUseCase) return 1;
  return 2;
}

export function BookDemoPage({
  theme,
  onToggleTheme,
  onNavigateHome,
  initialUseCase = "",
}: BookDemoPageProps) {
  const matchedInitialUseCase = PRIMARY_USE_CASES.some(
    (u) => u.value === initialUseCase,
  )
    ? initialUseCase
    : "";

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<DemoRequestPayload>({
    fullName: "",
    email: "",
    organization: "",
    referralSource: "",
    referralDetail: "",
    role: "",
    primaryUseCase: matchedInitialUseCase,
    desiredFeatures: [],
    customFeatures: "",
    website: "",
  });

  const [fieldErrors, setFieldErrors] = useState<DemoRequestValidationErrors>(
    {},
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<DemoRequestResult | null>(
    null,
  );
  const [copiedBrief, setCopiedBrief] = useState(false);

  const clearFieldError = (key: keyof DemoRequestValidationErrors) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateCurrentStep = (targetStep: number): boolean => {
    const allErrors = validateDemoRequest(form);
    if (targetStep === 0) {
      const stepErrors: DemoRequestValidationErrors = {};
      if (allErrors.fullName) stepErrors.fullName = allErrors.fullName;
      if (allErrors.email) stepErrors.email = allErrors.email;
      if (allErrors.referralSource) {
        stepErrors.referralSource = allErrors.referralSource;
      }
      if (Object.keys(stepErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...stepErrors }));
        return false;
      }
      return true;
    }

    if (targetStep === 1) {
      const stepErrors: DemoRequestValidationErrors = {};
      if (allErrors.role) stepErrors.role = allErrors.role;
      if (allErrors.primaryUseCase) {
        stepErrors.primaryUseCase = allErrors.primaryUseCase;
      }
      if (Object.keys(stepErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...stepErrors }));
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNextStep = () => {
    if (!validateCurrentStep(step)) return;
    setStep((prev) => Math.min(INTAKE_STEPS.length - 1, prev + 1));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const errors = validateDemoRequest(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStep(stepForFieldErrors(errors));
      return;
    }

    setSubmitting(true);
    setSubmitResult(null);
    const result = await submitDemoRequest(form);
    setSubmitting(false);
    setSubmitResult(result);

    if (!result.ok && result.fieldErrors) {
      setFieldErrors(result.fieldErrors);
      setStep(stepForFieldErrors(result.fieldErrors));
    }
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formatDemoSummaryText(form));
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2500);
    } catch {
      setCopiedBrief(false);
    }
  };

  const handleReset = () => {
    setForm({
      fullName: "",
      email: "",
      organization: "",
      referralSource: "",
      referralDetail: "",
      role: "",
      primaryUseCase: "",
      desiredFeatures: [],
      customFeatures: "",
      website: "",
    });
    setFieldErrors({});
    setSubmitResult(null);
    setStep(0);
  };

  const completionCount = [
    form.fullName.trim().length >= 2,
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()),
    form.referralSource.trim().length >= 2,
    form.role.trim().length >= 2,
    form.primaryUseCase.trim().length >= 2,
    form.desiredFeatures.length > 0 ||
      (form.customFeatures?.trim().length ?? 0) >= 3,
  ].filter(Boolean).length;

  return (
    <motion.div
      key="niti-book-demo-page"
      initial={{ opacity: 0.001 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={smoothTransition}
      className="relative min-h-screen w-full overflow-x-clip bg-[var(--niti-canvas)] bg-[image:var(--niti-ambient-glow)] text-[var(--niti-text-primary)]"
    >
      <div
        aria-hidden="true"
        className="niti-anodized-noise fixed inset-0 z-0"
      />
      <InteractiveGridBackground intensity="subtle" />

      <LandingNav
        theme={theme}
        onToggleTheme={onToggleTheme}
        onBookDemo={() => {}}
        currentRoute="book-demo"
        onNavigateHome={onNavigateHome}
      />

      <main className="relative z-[1] mx-auto w-full max-w-[1160px] px-5 pt-24 pb-24 sm:px-8 sm:pt-28">
        {/* Top Archival Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--niti-hairline)] pb-6">
          <div>
            <button
              type="button"
              onClick={() => onNavigateHome()}
              className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--niti-text-secondary)] transition-colors hover:text-[var(--niti-text-primary)]"
            >
              <ArrowLeft size={13} strokeWidth={1.6} aria-hidden="true" />
              <span>Back to Niti Overview</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-mono-tabular inline-flex items-center gap-2 rounded-full border border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] px-2.5 py-0.5 text-[10px] tracking-[0.06em] uppercase text-[var(--accent-viridian)]">
                TRY NITI FREE · BOOK DEMO
              </p>
              <span className="font-mono-tabular text-[11px] text-[var(--niti-text-tertiary)]">
                {initialUseCase && !matchedInitialUseCase
                  ? `${initialUseCase} · Local-First Onboarding`
                  : "Local-First CA Practice Onboarding"}
              </span>
            </div>

            <h1 className="font-display-swiss mt-3 text-[30px] text-[var(--niti-text-primary)] sm:text-[42px]">
              <span className="font-normal text-[var(--niti-text-secondary)]">
                Calibrate Niti for{" "}
              </span>
              <span className="relative inline-block pb-1 font-bold text-[var(--accent-viridian)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-[var(--accent-brass)]">
                your firm.
              </span>
            </h1>
            <p className="mt-2.5 max-w-[60ch] text-xs leading-relaxed text-[var(--niti-text-secondary)] sm:text-[13.5px]">
              Tell us who you are, how you found Niti, what you do, and which
              reconciliation or Tally modules you need first. We provision
              guided trial builds and live walkthroughs around your real client
              workflows.
            </p>
          </div>

          <div className="font-mono-tabular flex items-center gap-2 rounded-full border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] px-3.5 py-1.5 text-[11px] text-[var(--niti-text-secondary)]">
            <span className="text-[var(--accent-viridian)]">
              {completionCount}/6
            </span>
            <span>fields calibrated</span>
          </div>
        </div>

        {/* Confirmed Receipt View */}
        {submitResult?.ok ? (
          <BorderGlow borderRadius={16} className="p-6 sm:p-8">
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--niti-hairline)] pb-5">
                <div className="flex items-start gap-3.5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] text-[var(--accent-viridian)]">
                    <CheckCircle2
                      size={20}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <Badge tone="verified" dot mono>
                      REQUEST RECORDED
                    </Badge>
                    <h2 className="font-display-swiss mt-2 text-2xl font-bold text-[var(--niti-text-primary)]">
                      Your Niti trial & demo brief is logged.
                    </h2>
                    <p className="mt-1 text-xs text-[var(--niti-text-secondary)] sm:text-[13px]">
                      We will reach out to{" "}
                      <span className="font-medium text-[var(--niti-text-primary)]">
                        {form.email}
                      </span>{" "}
                      with your local installer & walkthrough slot.
                    </p>
                  </div>
                </div>

                <div className="font-mono-tabular rounded-[var(--radius-md)] border border-[var(--niti-hairline-strong)] bg-[var(--niti-canvas)] px-3.5 py-2 text-right text-xs">
                  <p className="text-[10px] tracking-[0.06em] uppercase text-[var(--niti-text-tertiary)]">
                    Reference ID
                  </p>
                  <p className="mt-0.5 font-semibold text-[var(--accent-viridian)]">
                    {submitResult.id}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] p-3.5">
                  <dt className="font-mono-tabular text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                    Applicant
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--niti-text-primary)]">
                    {form.fullName}
                  </dd>
                  <dd className="mt-0.5 text-[var(--niti-text-secondary)]">
                    {form.email}
                  </dd>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] p-3.5">
                  <dt className="font-mono-tabular text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                    Role & Source
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--niti-text-primary)]">
                    {form.role}
                  </dd>
                  <dd className="mt-0.5 text-[var(--niti-text-secondary)]">
                    Via {form.referralSource}
                  </dd>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] p-3.5 sm:col-span-2 lg:col-span-1">
                  <dt className="font-mono-tabular text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                    Primary Use Case
                  </dt>
                  <dd className="mt-1 font-semibold text-[var(--niti-text-primary)]">
                    {form.primaryUseCase}
                  </dd>
                  <dd className="font-mono-tabular mt-1 text-[10.5px] text-[var(--accent-viridian)]">
                    Channels: {submitResult.channels.join(", ")}
                  </dd>
                </div>
              </dl>

              {form.desiredFeatures.length > 0 ? (
                <div>
                  <p className="font-mono-tabular mb-2 text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                    Requested Feature Modules
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {form.desiredFeatures.map((feat) => (
                      <span
                        key={feat}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-viridian-border)] bg-[var(--accent-viridian-soft)] px-3 py-1 text-xs font-medium text-[var(--niti-text-primary)]"
                      >
                        <Check
                          size={11}
                          strokeWidth={2.2}
                          aria-hidden="true"
                          className="text-[var(--accent-viridian)]"
                        />
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--niti-hairline)] pt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => onNavigateHome()}
                    leftIcon={
                      <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
                    }
                  >
                    Return to Niti Overview
                  </Button>
                  <Button variant="secondary" size="md" onClick={handleReset}>
                    Submit Another Request
                  </Button>
                </div>

                <span className="font-mono-tabular inline-flex items-center gap-1.5 text-[11px] text-[var(--niti-text-tertiary)]">
                  <ShieldCheck
                    size={13}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="text-[var(--accent-viridian)]"
                  />
                  <span>Recorded at {submitResult.submittedAt}</span>
                </span>
              </div>
            </div>
          </BorderGlow>
        ) : (
          /* Asymmetric 2-Column Intake Desk + Live Tilted Dossier */
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.22fr_0.78fr] lg:gap-10">
            {/* Left Column: Multi-Step Astryx + React Bits Intake Form */}
            <BorderGlow borderRadius={16} className="p-5 sm:p-7">
              <form onSubmit={(e) => void handleSubmit(e)} noValidate>
                {/* Honeypot anti-spam trap */}
                <div aria-hidden="true" className="sr-only">
                  <label htmlFor="demo-website-trap">Website</label>
                  <input
                    id="demo-website-trap"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, website: e.target.value }))
                    }
                  />
                </div>

                <Stepper
                  steps={INTAKE_STEPS}
                  currentStep={step}
                  onStepSelect={(nextIdx) => {
                    if (nextIdx > step) {
                      for (let idx = step; idx < nextIdx; idx += 1) {
                        if (!validateCurrentStep(idx)) {
                          setStep(idx);
                          return;
                        }
                      }
                    }
                    setStep(nextIdx);
                  }}
                >
                  {step === 0 ? (
                    <div className="flex flex-col gap-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="demo-full-name"
                            className="block text-xs font-semibold text-[var(--niti-text-primary)]"
                          >
                            Full Name{" "}
                            <span className="text-[var(--accent-brass)]">*</span>
                          </label>
                          <input
                            id="demo-full-name"
                            name="fullName"
                            type="text"
                            required
                            autoComplete="name"
                            placeholder="CA Rajesh Sharma"
                            value={form.fullName}
                            onChange={(e) => {
                              clearFieldError("fullName");
                              setForm((prev) => ({
                                ...prev,
                                fullName: e.target.value,
                              }));
                            }}
                            aria-invalid={Boolean(fieldErrors.fullName)}
                            className={cn(
                              "mt-1.5 h-10 w-full rounded-[var(--radius-md)] border bg-[var(--niti-canvas)] px-3.5 text-sm text-[var(--niti-text-primary)] placeholder:text-[var(--niti-text-tertiary)] transition-colors",
                              fieldErrors.fullName
                                ? "border-[var(--niti-alert)]"
                                : "border-[var(--niti-hairline-strong)] focus:border-[var(--accent-viridian)]",
                            )}
                          />
                          {fieldErrors.fullName ? (
                            <p
                              role="alert"
                              className="mt-1 text-[11px] font-medium text-[var(--niti-alert-text)]"
                            >
                              {fieldErrors.fullName}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor="demo-email"
                            className="block text-xs font-semibold text-[var(--niti-text-primary)]"
                          >
                            Email Address{" "}
                            <span className="text-[var(--accent-brass)]">*</span>
                          </label>
                          <input
                            id="demo-email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="rajesh@sharmaassociates.in"
                            value={form.email}
                            onChange={(e) => {
                              clearFieldError("email");
                              setForm((prev) => ({
                                ...prev,
                                email: e.target.value,
                              }));
                            }}
                            aria-invalid={Boolean(fieldErrors.email)}
                            className={cn(
                              "mt-1.5 h-10 w-full rounded-[var(--radius-md)] border bg-[var(--niti-canvas)] px-3.5 text-sm text-[var(--niti-text-primary)] placeholder:text-[var(--niti-text-tertiary)] transition-colors",
                              fieldErrors.email
                                ? "border-[var(--niti-alert)]"
                                : "border-[var(--niti-hairline-strong)] focus:border-[var(--accent-viridian)]",
                            )}
                          />
                          {fieldErrors.email ? (
                            <p
                              role="alert"
                              className="mt-1 text-[11px] font-medium text-[var(--niti-alert-text)]"
                            >
                              {fieldErrors.email}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="demo-organization"
                          className="block text-xs font-semibold text-[var(--niti-text-primary)]"
                        >
                          Firm or Organization{" "}
                          <span className="font-normal text-[var(--niti-text-tertiary)]">
                            (optional)
                          </span>
                        </label>
                        <input
                          id="demo-organization"
                          name="organization"
                          type="text"
                          autoComplete="organization"
                          placeholder="Sharma & Co. Chartered Accountants"
                          value={form.organization ?? ""}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              organization: e.target.value,
                            }))
                          }
                          className="mt-1.5 h-10 w-full rounded-[var(--radius-md)] border border-[var(--niti-hairline-strong)] bg-[var(--niti-canvas)] px-3.5 text-sm text-[var(--niti-text-primary)] placeholder:text-[var(--niti-text-tertiary)] transition-colors focus:border-[var(--accent-viridian)]"
                        />
                      </div>

                      {/* Where did you hear about us? (Astryx TactileToken selector) */}
                      <div>
                        <p className="text-xs font-semibold text-[var(--niti-text-primary)]">
                          Where did you hear about Niti?{" "}
                          <span className="text-[var(--accent-brass)]">*</span>
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-[var(--niti-text-secondary)]">
                          Select the channel or referral that brought you here.
                        </p>

                        <div
                          role="group"
                          aria-label="Where did you hear about Niti?"
                          className="mt-2.5 flex flex-wrap gap-2"
                        >
                          {REFERRAL_SOURCES.map((source) => (
                            <TactileToken
                              key={source}
                              label={source}
                              tone="brass"
                              selected={form.referralSource === source}
                              onClick={() => {
                                clearFieldError("referralSource");
                                setForm((prev) => ({
                                  ...prev,
                                  referralSource: source,
                                }));
                              }}
                            />
                          ))}
                        </div>

                        {fieldErrors.referralSource ? (
                          <p
                            role="alert"
                            className="mt-1.5 text-[11px] font-medium text-[var(--niti-alert-text)]"
                          >
                            {fieldErrors.referralSource}
                          </p>
                        ) : null}

                        {form.referralSource === "Other" ||
                        form.referralSource === "ICAI / CA Peer Referral" ? (
                          <div className="mt-3">
                            <label
                              htmlFor="demo-referral-detail"
                              className="block text-[11px] font-medium text-[var(--niti-text-secondary)]"
                            >
                              {form.referralSource === "Other"
                                ? "Tell us where you saw Niti"
                                : "Branch / partner name (optional)"}
                            </label>
                            <input
                              id="demo-referral-detail"
                              name="referralDetail"
                              type="text"
                              placeholder="e.g. WIRC study circle, GitHub trending..."
                              value={form.referralDetail ?? ""}
                              onChange={(e) =>
                                setForm((prev) => ({
                                  ...prev,
                                  referralDetail: e.target.value,
                                }))
                              }
                              className="mt-1 h-9 w-full rounded-[var(--radius-md)] border border-[var(--niti-hairline-strong)] bg-[var(--niti-canvas)] px-3 text-xs text-[var(--niti-text-primary)] placeholder:text-[var(--niti-text-tertiary)] focus:border-[var(--accent-viridian)]"
                            />
                          </div>
                        ) : null}
                      </div>

                      <div className="flex items-center justify-end border-t border-[var(--niti-hairline)] pt-4">
                        <Button
                          variant="primary"
                          size="md"
                          onClick={handleNextStep}
                          rightIcon={
                            <ArrowRight
                              size={14}
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          }
                        >
                          Continue to Role & Use Case
                        </Button>
                      </div>
                    </div>
                  ) : step === 1 ? (
                    <div className="flex flex-col gap-6">
                      <SelectableCardGroup
                        mode="single"
                        label="What do you do? *"
                        description="Helps us tailor the walkthrough to your signing & operational workflows."
                        value={form.role}
                        onValueChange={(val) => {
                          clearFieldError("role");
                          setForm((prev) => ({ ...prev, role: val }));
                        }}
                        error={fieldErrors.role}
                      >
                        {PRACTICE_ROLES.map((item) => (
                          <SelectableCard
                            key={item.value}
                            value={item.value}
                            title={item.value}
                            description={item.description}
                          />
                        ))}
                      </SelectableCardGroup>

                      <SelectableCardGroup
                        mode="single"
                        label="Primary Use Case *"
                        description="Which filing or ERP bottleneck should we solve first?"
                        value={form.primaryUseCase}
                        onValueChange={(val) => {
                          clearFieldError("primaryUseCase");
                          setForm((prev) => ({ ...prev, primaryUseCase: val }));
                        }}
                        error={fieldErrors.primaryUseCase}
                      >
                        {PRIMARY_USE_CASES.map((item) => (
                          <SelectableCard
                            key={item.value}
                            value={item.value}
                            title={item.value}
                            description={item.description}
                          />
                        ))}
                      </SelectableCardGroup>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--niti-hairline)] pt-4">
                        <Button
                          variant="ghost"
                          size="md"
                          onClick={() => setStep(0)}
                          leftIcon={
                            <ArrowLeft
                              size={14}
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          }
                        >
                          Back
                        </Button>
                        <Button
                          variant="primary"
                          size="md"
                          onClick={handleNextStep}
                          rightIcon={
                            <ArrowRight
                              size={14}
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          }
                        >
                          Continue to Feature Wishlist
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-5">
                      <SelectableCardGroup
                        mode="multiple"
                        label="Features you would like to have *"
                        description="Pick all modules you want enabled in your trial or demo."
                        values={form.desiredFeatures}
                        onValuesChange={(next) => {
                          clearFieldError("desiredFeatures");
                          setForm((prev) => ({
                            ...prev,
                            desiredFeatures: next,
                          }));
                        }}
                        error={fieldErrors.desiredFeatures}
                      >
                        {FEATURE_OPTIONS.map((feat) => (
                          <SelectableCard
                            key={feat.value}
                            value={feat.value}
                            title={feat.value}
                            badge={feat.tag}
                          />
                        ))}
                      </SelectableCardGroup>

                      <div>
                        <label
                          htmlFor="demo-custom-features"
                          className="block text-xs font-semibold text-[var(--niti-text-primary)]"
                        >
                          Custom feature requests or firm workflow notes{" "}
                          <span className="font-normal text-[var(--niti-text-tertiary)]">
                            (optional)
                          </span>
                        </label>
                        <textarea
                          id="demo-custom-features"
                          name="customFeatures"
                          rows={3}
                          placeholder="e.g. Multi-partner Tally server sync, GSTR-2B JSON bulk import, custom Excel computation templates..."
                          value={form.customFeatures ?? ""}
                          onChange={(e) => {
                            clearFieldError("desiredFeatures");
                            setForm((prev) => ({
                              ...prev,
                              customFeatures: e.target.value,
                            }));
                          }}
                          className="mt-1.5 w-full rounded-[var(--radius-md)] border border-[var(--niti-hairline-strong)] bg-[var(--niti-canvas)] p-3 text-xs leading-relaxed text-[var(--niti-text-primary)] placeholder:text-[var(--niti-text-tertiary)] transition-colors focus:border-[var(--accent-viridian)] focus:outline-none"
                        />
                      </div>

                      {submitResult && !submitResult.ok ? (
                        <div
                          role="alert"
                          className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--niti-alert-border)] bg-[var(--niti-alert-soft)] p-4 text-xs text-[var(--niti-alert-text)]"
                        >
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle
                              size={15}
                              strokeWidth={1.7}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0"
                            />
                            <div>
                              <p className="font-semibold">
                                Submission could not be saved automatically
                              </p>
                              <p className="mt-0.5 leading-relaxed opacity-90">
                                {submitResult.error}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <a
                              href={buildDemoMailtoUrl(form)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--niti-alert-border)] bg-[var(--niti-surface)] px-3 text-xs font-medium text-[var(--niti-text-primary)] transition-colors hover:bg-[var(--niti-surface-hover)]"
                            >
                              <Mail
                                size={13}
                                strokeWidth={1.6}
                                aria-hidden="true"
                              />
                              <span>Send via Email Client</span>
                            </a>

                            <button
                              type="button"
                              onClick={() => void handleCopyBrief()}
                              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface)] px-3 text-xs font-medium text-[var(--niti-text-primary)] transition-colors hover:bg-[var(--niti-surface-hover)]"
                            >
                              {copiedBrief ? (
                                <ClipboardCheck
                                  size={13}
                                  strokeWidth={1.6}
                                  aria-hidden="true"
                                  className="text-[var(--accent-viridian)]"
                                />
                              ) : (
                                <Copy
                                  size={13}
                                  strokeWidth={1.6}
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {copiedBrief ? "Brief Copied" : "Copy Brief"}
                              </span>
                            </button>
                          </div>
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--niti-hairline)] pt-4">
                        <Button
                          variant="ghost"
                          size="md"
                          onClick={() => setStep(1)}
                          leftIcon={
                            <ArrowLeft
                              size={14}
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                          }
                        >
                          Back
                        </Button>

                        <SpecularButton
                          type="submit"
                          tone="viridian"
                          size="md"
                          disabled={submitting}
                          rightIcon={
                            <Send
                              size={13}
                              strokeWidth={1.7}
                              aria-hidden="true"
                            />
                          }
                        >
                          {submitting
                            ? "Submitting Brief…"
                            : "Book Demo & Request Trial"}
                        </SpecularButton>
                      </div>
                    </div>
                  )}
                </Stepper>
              </form>
            </BorderGlow>

            {/* Right Column: Live Tilted Practice Intake Dossier */}
            <div className="lg:sticky lg:top-24">
              <TiltedCard rotateAmplitude={5} scaleOnHover={1.01}>
                <div className="rounded-2xl border border-[var(--niti-hairline-strong)] bg-[var(--niti-surface-elevated)] p-5 shadow-[var(--niti-specular-top),var(--niti-dock-shadow)] sm:p-6">
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--niti-hairline)] pb-3.5">
                    <div className="flex items-center gap-2">
                      <Sparkles
                        size={14}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="text-[var(--accent-brass)]"
                      />
                      <span className="font-mono-tabular text-[10.5px] font-semibold tracking-[0.06em] uppercase text-[var(--niti-text-primary)]">
                        Practice Intake Dossier
                      </span>
                    </div>
                    <Badge tone="verified" mono>
                      FY 2025-26
                    </Badge>
                  </div>

                  <dl className="mt-4 flex flex-col gap-3 text-xs">
                    <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3.5 py-2.5">
                      <dt className="font-mono-tabular text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                        Contact
                      </dt>
                      <dd className="mt-1 font-semibold text-[var(--niti-text-primary)]">
                        {form.fullName.trim() || "Awaiting full name"}
                      </dd>
                      <dd className="font-mono-tabular mt-0.5 text-[11px] text-[var(--niti-text-secondary)]">
                        {form.email.trim() || "name@firm.in"}
                      </dd>
                      {form.organization?.trim() ? (
                        <dd className="mt-0.5 text-[11px] text-[var(--accent-viridian)]">
                          {form.organization.trim()}
                        </dd>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2.5">
                        <dt className="font-mono-tabular text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                          Role
                        </dt>
                        <dd className="mt-1 line-clamp-2 text-[11.5px] font-medium text-[var(--niti-text-primary)]">
                          {form.role || "Not selected"}
                        </dd>
                      </div>

                      <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3 py-2.5">
                        <dt className="font-mono-tabular text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                          Heard From
                        </dt>
                        <dd className="mt-1 line-clamp-2 text-[11.5px] font-medium text-[var(--accent-brass)]">
                          {form.referralSource || "Not selected"}
                        </dd>
                      </div>
                    </div>

                    <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3.5 py-2.5">
                      <dt className="font-mono-tabular text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                        Primary Use Case
                      </dt>
                      <dd className="mt-1 text-[11.5px] font-medium text-[var(--niti-text-primary)]">
                        {form.primaryUseCase || "Choose on Step 2"}
                      </dd>
                    </div>

                    <div className="rounded-[var(--radius-md)] border border-[var(--niti-hairline)] bg-[var(--niti-canvas)] px-3.5 py-2.5">
                      <dt className="font-mono-tabular text-[10px] uppercase text-[var(--niti-text-tertiary)]">
                        Selected Modules ({form.desiredFeatures.length})
                      </dt>
                      <dd className="mt-2 flex flex-wrap gap-1.5">
                        {form.desiredFeatures.length > 0 ? (
                          form.desiredFeatures.map((feat) => (
                            <TactileToken
                              key={feat}
                              label={feat}
                              tone="viridian"
                              onRemove={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  desiredFeatures: prev.desiredFeatures.filter(
                                    (f) => f !== feat,
                                  ),
                                }))
                              }
                            />
                          ))
                        ) : (
                          <span className="text-[11px] text-[var(--niti-text-tertiary)]">
                            Toggle feature cards on Step 3
                          </span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  <div className="font-mono-tabular mt-4 flex items-center justify-between border-t border-[var(--niti-hairline)] pt-3.5 text-[10.5px] text-[var(--niti-text-tertiary)]">
                    <span className="inline-flex items-center gap-1.5 text-[var(--accent-viridian)]">
                      <Lock size={11} strokeWidth={1.6} aria-hidden="true" />
                      <DecryptedText text="ZERO CLOUD EGRESS" />
                    </span>
                    <span>Direct to Niti Team</span>
                  </div>
                </div>
              </TiltedCard>
            </div>
          </div>
        )}
      </main>
    </motion.div>
  );
}
