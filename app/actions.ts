'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import {
  CATEGORY_VALUES,
  ITEM_IMAGE_BUCKET,
  ITEM_KINDS,
  UUID_PATTERN,
  type ItemKind,
} from '@/lib/items'
import { isValidPhone } from '@/lib/profile'
import { createClient } from '@/lib/supabase/server'

export type FormState = { error: string | null }

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function readText(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  )
}

type ParsedItem = {
  kind: ItemKind
  title: string
  description: string
  category: string
  itemDate: string
  locationName: string | null
  latitude: number | null
  longitude: number | null
}

function parseItemForm(
  formData: FormData,
): { error: string } | { item: ParsedItem } {
  const kindValue = readText(formData, 'kind')
  const kind = ITEM_KINDS.find((value) => value === kindValue)
  if (!kind) return { error: 'Choose whether you lost or found this item.' }

  const title = readText(formData, 'title')
  if (title.length < 3 || title.length > 120) {
    return { error: 'Title must be between 3 and 120 characters.' }
  }

  const description = readText(formData, 'description')
  if (description.length > 1000) {
    return { error: 'Description must be 1000 characters or fewer.' }
  }

  const category = readText(formData, 'category')
  if (!CATEGORY_VALUES.includes(category)) {
    return { error: 'Choose a category.' }
  }

  const itemDate = readText(formData, 'item_date')
  const today = new Date().toISOString().slice(0, 10)
  if (!isValidIsoDate(itemDate) || itemDate > today) {
    return { error: 'Choose a valid date that is not in the future.' }
  }

  const locationName = readText(formData, 'location_name')
  if (locationName.length > 200) {
    return { error: 'Place name must be 200 characters or fewer.' }
  }

  const latitudeText = readText(formData, 'latitude')
  const longitudeText = readText(formData, 'longitude')
  let latitude: number | null = null
  let longitude: number | null = null
  if (latitudeText || longitudeText) {
    latitude = Number(latitudeText)
    longitude = Number(longitudeText)
    const hasValidCoordinates =
      latitudeText !== '' &&
      longitudeText !== '' &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      Math.abs(latitude) <= 90 &&
      Math.abs(longitude) <= 180
    if (!hasValidCoordinates) {
      return { error: 'The selected map location is not valid. Please pick it again.' }
    }
  }

  return {
    item: {
      kind,
      title,
      description,
      category,
      itemDate,
      locationName: locationName || null,
      latitude,
      longitude,
    },
  }
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/')
  redirect('/')
}

export async function selectCommunityAction(formData: FormData): Promise<void> {
  const communityId = readText(formData, 'community_id')
  if (!UUID_PATTERN.test(communityId)) return

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { error } = await supabase
    .from('profiles')
    .update({ community_id: communityId })
    .eq('id', user.id)
  if (error) return

  revalidatePath('/')
}

export async function createItemAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = parseItemForm(formData)
  if ('error' in parsed) return { error: parsed.error }
  const { item } = parsed

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Sign in to post an item.' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('community_id')
    .eq('id', user.id)
    .maybeSingle()
  if (!profile?.community_id) return { error: 'Choose your campus before posting.' }

  let imagePath: string | null = null
  const image = formData.get('image')
  if (image instanceof File && image.size > 0) {
    const extension = IMAGE_EXTENSIONS[image.type]
    if (!extension) return { error: 'Photos must be JPG, PNG, or WebP.' }
    if (image.size > MAX_IMAGE_BYTES) {
      return { error: 'Photos must be 5 MB or smaller.' }
    }

    imagePath = `${user.id}/${randomUUID()}.${extension}`
    const { error: uploadError } = await supabase.storage
      .from(ITEM_IMAGE_BUCKET)
      .upload(imagePath, image, { contentType: image.type, upsert: false })
    if (uploadError) {
      return { error: 'The photo could not be uploaded. Please try again.' }
    }
  }

  const { data: created, error: insertError } = await supabase
    .from('items')
    .insert({
      community_id: profile.community_id,
      user_id: user.id,
      kind: item.kind,
      title: item.title,
      description: item.description,
      category: item.category,
      item_date: item.itemDate,
      image_path: imagePath,
      location_name: item.locationName,
      latitude: item.latitude,
      longitude: item.longitude,
    })
    .select('id')
    .single()

  if (insertError || !created) {
    if (imagePath) {
      await supabase.storage.from(ITEM_IMAGE_BUCKET).remove([imagePath])
    }
    return { error: 'Your post could not be saved. Please try again.' }
  }

  revalidatePath('/')
  redirect(`/items/${created.id}`)
}

export async function setItemStatusAction(formData: FormData): Promise<void> {
  const itemId = readText(formData, 'id')
  const status = readText(formData, 'status')
  if (!UUID_PATTERN.test(itemId)) return
  if (status !== 'open' && status !== 'resolved') return

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { error } = await supabase
    .from('items')
    .update({ status })
    .eq('id', itemId)
    .eq('user_id', user.id)
  if (error) return

  revalidatePath('/')
  revalidatePath(`/items/${itemId}`)
}

export async function deleteItemAction(formData: FormData): Promise<void> {
  const itemId = readText(formData, 'id')
  if (!UUID_PATTERN.test(itemId)) return

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: existing } = await supabase
    .from('items')
    .select('image_path')
    .eq('id', itemId)
    .eq('user_id', user.id)
    .maybeSingle()
  if (!existing) redirect('/')

  const { error } = await supabase
    .from('items')
    .delete()
    .eq('id', itemId)
    .eq('user_id', user.id)
  if (error) return

  if (existing.image_path) {
    await supabase.storage.from(ITEM_IMAGE_BUCKET).remove([existing.image_path])
  }

  revalidatePath('/')
  redirect('/')
}

const REPORT_REASONS: readonly string[] = ['spam', 'scam', 'inappropriate', 'other']
const REPORT_DETAILS_LIMIT = 500
const UNIQUE_VIOLATION_CODE = '23505'
const FULL_NAME_LIMIT = 80

export async function toggleSaveItemAction(formData: FormData): Promise<void> {
  const itemId = readText(formData, 'id')
  const intent = readText(formData, 'intent')
  if (!UUID_PATTERN.test(itemId)) return
  if (intent !== 'save' && intent !== 'unsave') return

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/items/${itemId}`)}`)

  const { error } =
    intent === 'save'
      ? await supabase.from('saved_items').insert({ user_id: user.id, item_id: itemId })
      : await supabase
          .from('saved_items')
          .delete()
          .eq('user_id', user.id)
          .eq('item_id', itemId)
  if (error && error.code !== UNIQUE_VIOLATION_CODE) return

  revalidatePath('/saved')
  revalidatePath(`/items/${itemId}`)
}

export async function reportItemAction(formData: FormData): Promise<void> {
  const itemId = readText(formData, 'id')
  const reason = readText(formData, 'reason')
  const details = readText(formData, 'details')
  if (!UUID_PATTERN.test(itemId)) redirect('/')
  if (!REPORT_REASONS.includes(reason) || details.length > REPORT_DETAILS_LIMIT) {
    redirect(`/items/${itemId}?report=invalid`)
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/items/${itemId}`)}`)

  const { data: visibleItem } = await supabase
    .from('items')
    .select('user_id')
    .eq('id', itemId)
    .maybeSingle()
  if (!visibleItem) redirect('/')
  if (visibleItem.user_id === user.id) redirect(`/items/${itemId}?report=invalid`)

  const { error } = await supabase.from('item_reports').insert({
    item_id: itemId,
    reporter_id: user.id,
    reason,
    details: details || null,
  })
  if (error && error.code !== UNIQUE_VIOLATION_CODE) {
    redirect(`/items/${itemId}?report=error`)
  }
  redirect(`/items/${itemId}?report=${error ? 'duplicate' : 'received'}`)
}

export async function markNotificationsReadAction(formData: FormData): Promise<void> {
  const notificationId = readText(formData, 'id')
  if (notificationId && !UUID_PATTERN.test(notificationId)) return

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?next=/notifications')

  let query = supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .is('read_at', null)
  if (notificationId) query = query.eq('id', notificationId)

  const { error } = await query
  if (error) return

  revalidatePath('/notifications')
}

export async function updateProfileAction(formData: FormData): Promise<void> {
  const fullName = readText(formData, 'full_name')
  if (fullName.length > FULL_NAME_LIMIT) redirect('/profile?status=invalid-name')

  const phone = readText(formData, 'phone')
  if (phone && !isValidPhone(phone)) redirect('/profile?status=invalid-phone')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?next=/profile')

  const { error } = await supabase
    .from('profiles')
    .update({
      phone: phone || null,
      share_phone: phone !== '' && formData.get('share_phone') === 'on',
    })
    .eq('id', user.id)
  if (error) redirect('/profile?status=error')

  revalidatePath('/profile')
  redirect('/profile?status=saved')
}
