import { ShieldCheck } from "lucide-react";

const ModulePageHeader = ({
  eyebrow,
  title,
  subtitle,
  icon: Icon,
  badgeLabel,
  badgeIcon: BadgeIcon = ShieldCheck,
  actions,
}) => {
  return (
    <section className="mb-6 overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/95 px-5 py-5 shadow-[0_24px_80px_-40px_rgba(15,23,42,0.22)] backdrop-blur-sm md:px-6 md:py-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-[0_18px_40px_-24px_rgba(56,189,248,0.65)]">
            {Icon ? <Icon size={20} /> : null}
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-400">
              {eyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-3 max-w-2xl text-sm text-slate-500">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {actions ? (
            <div className="flex flex-wrap items-center gap-3">{actions}</div>
          ) : null}

          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-100 via-cyan-100 to-indigo-100 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm">
            {BadgeIcon ? <BadgeIcon size={14} className="text-slate-600" /> : null}
            {badgeLabel}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ModulePageHeader;
