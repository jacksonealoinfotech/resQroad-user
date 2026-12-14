# Component & Form Guidelines

## Wrapping Ant Design Components

Do not duplicate primitives Ant Design already handles well. Wrap Ant Design components in `src/components/ui/` only when establishing:

- Application-specific variants (`Button` variants: `primary | secondary | outline | ghost | danger`)
- Safer defaults (`Modal` and `Drawer` defaulting `destroyOnHidden={true}`)
- Standardized styling (`Card` border/shadow tokens, `Input` / `Select` sizing)

## Forms (React Hook Form + Zod)

1. Define Zod schemas in `src/features/<feature>/schemas/` reusing base field validators from `src/validations/common.validations.ts`.
2. Infer TypeScript form types directly from Zod via `z.infer<typeof schema>`.
3. Use `zodResolver(schema)` with `useForm`.
4. Render inputs with `FormInput`, `FormSelect`, `FormTextarea`, or `FormCheckbox` (`src/components/forms/`) so labels, required asterisks, `aria-invalid`, `aria-describedby`, and `role="alert"` error messages are wired automatically.

## Accessibility Checklist (WCAG 2.2 AA)

- Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).
- Provide a visible `:focus-visible` indicator and a `.skip-to-content` link in every layout.
- Ensure icon-only buttons specify `aria-label`.
- Guard external URLs with `<ExternalLink>` (`isSafeExternalUrl`) and untrusted HTML with `<SanitizedHtml>` (DOMPurify).
- Respect `prefers-reduced-motion` via CSS and `<MotionConfig reducedMotion="user">`.
