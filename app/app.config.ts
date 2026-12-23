export default defineAppConfig({
  ui: {
    colors: {
      primary: 'gold',
      neutral: 'obsidian',
    },
    button: {
      slots: {
        base: 'rounded-lg font-medium tracking-wide transition-colors cursor-pointer',
      },
      defaultVariants: {
        color: 'primary',
        variant: 'solid',
        size: 'md',
      },
    },
    input: {
      slots: {
        root: 'w-full',
        base: 'rounded-lg bg-bg text-ink placeholder:text-ink-muted/60',
      },
    },
    textarea: {
      slots: {
        root: 'w-full',
        base: 'rounded-lg bg-bg text-ink placeholder:text-ink-muted/60',
      },
    },
    select: {
      slots: {
        base: 'w-full rounded-lg bg-bg text-ink',
      },
    },
    card: {
      slots: {
        root: 'rounded-md bg-surface ring-line overflow-hidden',
        header: 'border-b border-line',
        footer: 'border-t border-line',
      },
    },
    badge: {
      slots: {
        base: 'rounded-full uppercase tracking-[0.14em]',
      },
    },
    alert: {
      slots: {
        root: 'rounded-lg',
      },
    },
    accordion: {
      slots: {
        item: 'border-b border-line',
        trigger: 'font-serif text-2xl text-ink py-5 cursor-pointer hover:text-gold transition-colors',
        body: 'text-sm text-ink-muted leading-relaxed pb-5',
      },
    },
  },
})
