'use client'

import Link from 'next/link'
import { useActionState, useState, type ReactNode } from 'react'
import { createItemAction } from '@/app/actions'
import { LocationPicker } from '@/components/location-picker'
import { buttonVariants, Button } from '@/components/ui/button'
import { CATEGORIES, type ItemKind } from '@/lib/items'

const inputClassName =
  'h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

type PostItemFormProps = {
  kind: ItemKind
  communityName: string
}

type FieldProps = {
  id: string
  label: string
  optional?: boolean
  children: ReactNode
}

function Field({ id, label, optional = false, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {optional ? (
          <span className="ml-1 font-normal text-muted-foreground">(optional)</span>
        ) : null}
      </label>
      {children}
    </div>
  )
}

export function PostItemForm({ kind, communityName }: PostItemFormProps) {
  const [state, formAction, isPending] = useActionState(createItemAction, { error: null })
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const isLost = kind === 'lost'

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setPreviewUrl(file ? URL.createObjectURL(file) : null)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
          Posting to {communityName}
        </p>
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          {isLost ? 'Report a lost item' : 'Report a found item'}
        </h1>
        <p className="text-pretty text-muted-foreground">
          Keep it short. Add a photo or location only if it helps someone recognize it.
        </p>
      </div>

      <form action={formAction} className="flex flex-col gap-6">
        <input type="hidden" name="kind" value={kind} />

        <Field id="image" label="Photo" optional>
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview of the selected item photo"
              className="aspect-video w-full rounded-xl border border-border object-cover"
            />
          ) : null}
          <input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            className="text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground"
          />
        </Field>

        <Field id="title" label="What is it?">
          <input
            id="title"
            name="title"
            type="text"
            required
            minLength={3}
            maxLength={120}
            placeholder={isLost ? 'e.g. Black leather wallet' : 'e.g. Silver house key on a blue lanyard'}
            className={inputClassName}
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="category" label="Category">
            <select
              id="category"
              name="category"
              required
              defaultValue=""
              className={inputClassName}
            >
              <option value="" disabled>
                Choose a category
              </option>
              {CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </Field>

          <Field id="item_date" label={isLost ? 'Date lost' : 'Date found'}>
            <input
              id="item_date"
              name="item_date"
              type="date"
              required
              max={today}
              defaultValue={today}
              className={inputClassName}
            />
          </Field>
        </div>

        <Field id="description" label="Details" optional>
          <textarea
            id="description"
            name="description"
            rows={4}
            maxLength={1000}
            placeholder="Colour, brand, anything unique about it"
            className="w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </Field>

        <LocationPicker />

        {state.error ? (
          <p role="alert" className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm">
            {state.error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href="/" className={buttonVariants({ variant: 'outline', size: 'lg', className: 'h-11' })}>
            Cancel
          </Link>
          <Button type="submit" size="lg" className="h-11 px-6" disabled={isPending}>
            {isPending ? 'Posting...' : 'Post item'}
          </Button>
        </div>
      </form>
    </main>
  )
}
