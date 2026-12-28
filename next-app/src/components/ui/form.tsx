'use client';

import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { Slot } from '@radix-ui/react-slot';
import {
  Controller,
  FormProvider,
  useFormContext,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';

import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

const Form = FormProvider;

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
};

const FormFieldContext = React.createContext<FormFieldContextValue | null>(null);

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
};

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();

  if (!fieldContext) {
    throw new Error('useFormField should be used within <FormField>');
  }

  if (!itemContext) {
    throw new Error('useFormField should be used within <FormItem>');
  }

  const fieldState = getFieldState(fieldContext.name, formState);

  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
};

type FormItemContextValue = {
  id: string;
};

const FormItemContext = React.createContext<FormItemContextValue | null>(null);

const FormItem = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const id = React.useId();

    return (
      <FormItemContext.Provider value={{ id }}>
        <div ref={ref} className={cn('space-y-2', className)} {...props} />
      </FormItemContext.Provider>
    );
  }
);
FormItem.displayName = 'FormItem';

const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => {
  const { error, formItemId } = useFormField();

  return (
    <Label
      ref={ref}
      className={cn(error && 'text-destructive', className)}
      htmlFor={formItemId}
      {...props}
    />
  );
});
FormLabel.displayName = 'FormLabel';

const FormControl = React.forwardRef<
  React.ElementRef<typeof Slot>,
  React.ComponentPropsWithoutRef<typeof Slot>
>(({ ...props }, ref) => {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField();

  return (
    <Slot
      ref={ref}
      id={formItemId}
      aria-describedby={!error ? `${formDescriptionId}` : `${formDescriptionId} ${formMessageId}`}
      aria-invalid={!!error}
      {...props}
    />
  );
});
FormControl.displayName = 'FormControl';

const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField();

  return (
    <p
      ref={ref}
      id={formDescriptionId}
      className={cn('text-muted-foreground text-[0.8rem]', className)}
      {...props}
    />
  );
});
FormDescription.displayName = 'FormDescription';

function FormMessage({ className, ...props }: React.ComponentProps<'p'>) {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message ?? '') : (props.children ?? '');

  // ALWAYS RENDERED, empty when there is no error. The generated version
  // returns null, which means the live region does not exist at the moment the
  // error appears — and some assistive technology only announces changes to a
  // region that was already there. An empty <p> has no height. Lesson 16.1 §7.
  return (
    <p
      data-slot="form-message"
      id={formMessageId}
      role="alert"
      className={cn('text-destructive text-sm font-medium', className)}
      {...props}
    >
      {body}
    </p>
  );
}
FormMessage.displayName = 'FormMessage';

// a new export beside FormMessage. This file
// is OURS per ADR 0008 (Lesson 11.2 §5): re-running `npx shadcn@latest add form`
// overwrites it, so that command must not be run casually.
function FormErrorSummary({
  heading,
  className,
  ...props
}: React.ComponentProps<'div'> & { readonly heading: string }) {
  const { formState } = useFormContext();
  const ref = React.useRef<HTMLDivElement>(null);

  // Field order is react-hook-form's registration order, which is DOM order,
  // which is reading order. Not Object.keys ordering by luck — errors is built
  // by register() calls, and that is the order the fields appear in.
  const messages = Object.entries(formState.errors).flatMap(([name, error]) => {
    const message = error?.message;
    return typeof message === 'string' && message !== '' ? [{ name, message }] : [];
  });

  // Keyed on submitCount, NOT on the message list: re-focusing the summary every
  // time a blur validation changes one message would fight the user while they
  // are still typing. One submit, one announcement, one focus move.
  React.useEffect(() => {
    if (formState.submitCount > 0 && messages.length > 0) {
      ref.current?.focus();
    }
  }, [formState.submitCount, messages]);

  // ALWAYS RENDERED, empty when the form is clean — the same reasoning as
  // FormMessage in Lesson 16.1 §7. `tabIndex={-1}` makes it focusable
  // programmatically without adding a tab stop, exactly as <main> does.
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      data-slot="form-error-summary"
      className={cn(
        'border-destructive/50 rounded-md border p-4 text-sm empty:hidden',
        'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
        className
      )}
      {...props}
    >
      {messages.length > 0 ? (
        <>
          <p className="text-destructive font-medium">{heading}</p>
          <ul className="mt-2 list-disc space-y-1 ps-5">
            {messages.map((entry) => (
              <li key={entry.name}>{entry.message}</li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
  FormErrorSummary,
};
