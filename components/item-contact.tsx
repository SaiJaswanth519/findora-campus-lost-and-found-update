import { Phone } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'

type ItemContactProps = {
  phone: string | null
}

export function ItemContact({ phone }: ItemContactProps) {
  return (
    <section
      aria-labelledby="item-contact-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
    >
      <h2 id="item-contact-title" className="font-semibold">
        Contact the owner
      </h2>
      {phone ? (
        <a
          href={`tel:${phone.replace(/[^+\d]/g, '')}`}
          className={buttonVariants({ size: 'lg' })}
        >
          <Phone aria-hidden="true" />
          Call {phone}
        </a>
      ) : (
        <p className="text-sm text-muted-foreground">
          This owner has not shared a phone number for this post.
        </p>
      )}
    </section>
  )
}
