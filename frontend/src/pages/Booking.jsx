import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Info,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { trips } from '@/data/trips'
import { schedules } from '@/data/schedules'
import { cn, formatRupiah } from '@/lib/utils'

function getQuotaBadgeVariant(schedule) {
  if (!schedule) return 'soft'
  if (schedule.isFull) return 'error'
  if (schedule.remainingSeats <= 3) return 'warning'
  return 'soft'
}

function getDefaultTrip(slug) {
  if (slug) {
    const matched = trips.find((item) => item.slug === slug)
    if (matched) return matched
  }
  return trips.find((item) => item.status !== 'Penuh') || trips[0]
}

function getDefaultScheduleForTrip(tripId, preferredScheduleId) {
  const tripSchedules = schedules.filter((item) => item.tripId === tripId)
  if (preferredScheduleId) {
    const preferred = tripSchedules.find((item) => item.id === preferredScheduleId)
    if (preferred) return preferred
  }
  return tripSchedules.find((item) => !item.isFull) || tripSchedules[0] || null
}

function generateBookingCode() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000)
  return `TMR-2027-${randomDigits}`
}

export function Booking() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()

  const initialTrip = useMemo(() => getDefaultTrip(slug), [slug])
  const preferredScheduleId = searchParams.get('jadwal') || ''
  const rawParticipants = Number.parseInt(searchParams.get('peserta') || '1', 10)
  const rawScheme = searchParams.get('skema')

  const initialSchedule = useMemo(
    () => getDefaultScheduleForTrip(initialTrip.id, preferredScheduleId),
    [initialTrip.id, preferredScheduleId],
  )

  const initialMax = initialSchedule && !initialSchedule.isFull
    ? Math.max(1, initialSchedule.remainingSeats)
    : initialTrip.maxQuota
  const initialParticipants = Number.isFinite(rawParticipants)
    ? Math.min(Math.max(1, rawParticipants), initialMax)
    : 1
  const initialScheme = rawScheme === 'full' ? 'full' : 'dp'

  const resetKey = `${slug || 'default'}-${preferredScheduleId}-${initialParticipants}-${initialScheme}`

  return (
    <BookingFormView
      key={resetKey}
      urlSlug={slug}
      initialTripId={initialTrip.id}
      initialScheduleId={initialSchedule ? initialSchedule.id : ''}
      initialParticipants={initialParticipants}
      initialScheme={initialScheme}
    />
  )
}

function BookingFormView({
  urlSlug,
  initialTripId,
  initialScheduleId,
  initialParticipants,
  initialScheme,
}) {
  const [tripId, setTripId] = useState(initialTripId)
  const [scheduleId, setScheduleId] = useState(initialScheduleId)
  const [participants, setParticipants] = useState(initialParticipants)
  const [paymentScheme, setPaymentScheme] = useState(initialScheme)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [notes, setNotes] = useState('')
  const [agreed, setAgreed] = useState(false)

  const [errors, setErrors] = useState({})
  const [submittedRecord, setSubmittedRecord] = useState(null)
  const [copiedNotice, setCopiedNotice] = useState(false)

  const selectedTrip = useMemo(
    () => trips.find((item) => item.id === tripId) || trips[0],
    [tripId],
  )

  const availableSchedules = useMemo(
    () => schedules.filter((item) => item.tripId === selectedTrip.id),
    [selectedTrip.id],
  )

  const selectedSchedule = useMemo(
    () =>
      availableSchedules.find((item) => item.id === scheduleId) ||
      availableSchedules[0] ||
      null,
    [availableSchedules, scheduleId],
  )

  const isScheduleFull = Boolean(selectedSchedule?.isFull) || selectedTrip.status === 'Penuh'
  const maxQuota = selectedSchedule && !selectedSchedule.isFull
    ? Math.max(1, selectedSchedule.remainingSeats)
    : selectedTrip.maxQuota
  const safeParticipants = Math.min(Math.max(1, participants), maxQuota)

  const unitPrice = selectedSchedule ? selectedSchedule.price : selectedTrip.price
  const subtotal = unitPrice * safeParticipants
  const dpAmount = Math.round(subtotal * 0.3)
  const remainingAmount = subtotal - dpAmount
  const payableNow = paymentScheme === 'dp' ? dpAmount : subtotal

  const unknownSlugNotice =
    Boolean(urlSlug) && !trips.some((item) => item.slug === urlSlug)

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleTripChange = (nextTripId) => {
    setTripId(nextTripId)
    const nextSchedule = getDefaultScheduleForTrip(nextTripId, '')
    setScheduleId(nextSchedule ? nextSchedule.id : '')
    const nextMax = nextSchedule && !nextSchedule.isFull
      ? Math.max(1, nextSchedule.remainingSeats)
      : 1
    setParticipants((prev) => Math.min(Math.max(1, prev), nextMax))
    clearFieldError('schedule')
  }

  const handleScheduleChange = (nextScheduleId) => {
    setScheduleId(nextScheduleId)
    const nextSchedule = availableSchedules.find((item) => item.id === nextScheduleId)
    if (nextSchedule && !nextSchedule.isFull) {
      setParticipants((prev) =>
        Math.min(Math.max(1, prev), Math.max(1, nextSchedule.remainingSeats)),
      )
    }
    clearFieldError('schedule')
  }

  const validateForm = () => {
    const nextErrors = {}

    if (isScheduleFull) {
      nextErrors.schedule =
        'Jadwal keberangkatan ini sudah penuh. Silakan pilih jadwal atau paket open trip lain.'
    } else if (safeParticipants < 1 || safeParticipants > maxQuota) {
      nextErrors.participants = `Jumlah peserta harus antara 1 sampai ${maxQuota} orang sesuai sisa kursi.`
    }

    const trimmedName = fullName.trim()
    if (trimmedName.length === 0) {
      nextErrors.fullName = 'Nama lengkap wajib diisi sesuai kartu identitas.'
    } else if (trimmedName.length < 3) {
      nextErrors.fullName = 'Nama lengkap minimal terdiri dari 3 karakter.'
    }

    const trimmedEmail = email.trim()
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (trimmedEmail.length === 0) {
      nextErrors.email = 'Alamat email wajib diisi untuk pengiriman ringkasan booking.'
    } else if (!emailPattern.test(trimmedEmail)) {
      nextErrors.email = 'Format email belum valid. Contoh: nama@email.com.'
    }

    const digitsOnly = whatsapp.replace(/\D/g, '')
    if (digitsOnly.length === 0) {
      nextErrors.whatsapp = 'Nomor WhatsApp wajib diisi untuk koordinasi titik kumpul.'
    } else if (digitsOnly.length < 9 || digitsOnly.length > 15) {
      nextErrors.whatsapp = 'Masukkan nomor WhatsApp aktif (9–15 digit angka).'
    }

    if (!agreed) {
      nextErrors.agreed =
        'Mohon setujui syarat perjalanan dan catatan simulasi sebelum melanjutkan.'
    }

    return nextErrors
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validateForm()

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      const firstKey = Object.keys(validationErrors)[0]
      const target = document.getElementById(`booking-field-${firstKey}`)
      target?.focus()
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setErrors({})
    setSubmittedRecord({
      bookingCode: generateBookingCode(),
      trip: selectedTrip,
      schedule: selectedSchedule,
      participants: safeParticipants,
      paymentScheme,
      unitPrice,
      subtotal,
      dpAmount,
      remainingAmount,
      payableNow,
      fullName: fullName.trim(),
      email: email.trim(),
      whatsapp: whatsapp.trim(),
      notes: notes.trim(),
      submittedAt: new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short',
      }).format(new Date()),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCopySummary = async () => {
    if (!submittedRecord) return
    const text = [
      `Halo admin Timora, ini ringkasan pemesanan sementara saya (simulasi):`,
      `- Kode Simulasi: #${submittedRecord.bookingCode}`,
      `- Paket: ${submittedRecord.trip.title}`,
      `- Jadwal: ${submittedRecord.schedule ? submittedRecord.schedule.dateLabel : submittedRecord.trip.scheduleSummary}`,
      `- Peserta: ${submittedRecord.participants} orang`,
      `- Nama: ${submittedRecord.fullName}`,
      `- WhatsApp: ${submittedRecord.whatsapp}`,
      `- Skema: ${submittedRecord.paymentScheme === 'dp' ? 'DP 30%' : 'Lunas 100%'}`,
      `- Estimasi Total: ${formatRupiah(submittedRecord.subtotal)}`,
      submittedRecord.notes ? `- Catatan: ${submittedRecord.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopiedNotice(true)
      window.setTimeout(() => setCopiedNotice(false), 2600)
    } catch {
      setCopiedNotice(false)
    }
  }

  if (submittedRecord) {
    return (
      <div className="bg-surface overflow-x-clip py-12 md:py-16">
        <div className="max-w-[920px] mx-auto px-5 sm:px-6 flex flex-col gap-6">
          <div className="rounded-xl bg-surface-card border border-outline-subtle p-6 sm:p-10 shadow-[var(--shadow-coastal)] flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-subtle">
              <div className="flex items-start gap-4">
                <span className="w-12 h-12 rounded-full bg-success/10 text-success flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <Badge variant="warning" className="w-fit">
                    Simulasi Pemesanan — Belum Tersambung Backend
                  </Badge>
                  <h1 className="font-headline text-headline-lg text-ink">
                    Permintaan Booking Sementara Dibuat
                  </h1>
                  <p className="font-body text-body-md text-on-surface-muted">
                    Tercatat pada {submittedRecord.submittedAt}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-surface-tint border border-outline-subtle px-4 py-3 text-left sm:text-right shrink-0">
                <p className="font-label text-label-md text-ink-muted">Kode Simulasi</p>
                <p className="font-title text-title-lg font-semibold text-primary tabular-nums">
                  #{submittedRecord.bookingCode}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-warning/10 border border-warning/25 p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-md text-ink leading-relaxed">
                <strong>Penting:</strong> Kode booking di atas hanya simulasi antarmuka
                frontend. Data belum dikirim ke server, belum memotong kuota asli, dan belum
                terhubung ke sistem pembayaran online.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-lg bg-surface border border-outline-subtle p-5 flex flex-col gap-3">
                <h2 className="font-title text-title-md text-ink">Detail Perjalanan</h2>
                <dl className="flex flex-col gap-2 font-body text-body-md">
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">Paket</dt>
                    <dd className="font-semibold text-ink text-right">
                      {submittedRecord.trip.title}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">Jadwal</dt>
                    <dd className="font-medium text-ink text-right tabular-nums">
                      {submittedRecord.schedule
                        ? submittedRecord.schedule.dateLabel
                        : submittedRecord.trip.scheduleSummary}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">Titik kumpul</dt>
                    <dd className="font-medium text-ink text-right">
                      {submittedRecord.schedule
                        ? submittedRecord.schedule.meetingPoint
                        : submittedRecord.trip.meetingPoint}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">Peserta</dt>
                    <dd className="font-medium text-ink tabular-nums">
                      {submittedRecord.participants} orang
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg bg-surface border border-outline-subtle p-5 flex flex-col gap-3">
                <h2 className="font-title text-title-md text-ink">Data Pemesan</h2>
                <dl className="flex flex-col gap-2 font-body text-body-md">
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">Nama</dt>
                    <dd className="font-semibold text-ink text-right">
                      {submittedRecord.fullName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">Email</dt>
                    <dd className="font-medium text-ink text-right break-all">
                      {submittedRecord.email}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-muted">WhatsApp</dt>
                    <dd className="font-medium text-ink tabular-nums">
                      {submittedRecord.whatsapp}
                    </dd>
                  </div>
                  {submittedRecord.notes && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-on-surface-muted shrink-0">Catatan</dt>
                      <dd className="font-medium text-ink text-right">
                        {submittedRecord.notes}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            <div className="rounded-lg bg-surface-tint/70 border border-outline-subtle p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between font-body text-body-md text-on-surface-muted tabular-nums">
                <span>
                  Subtotal ({formatRupiah(submittedRecord.unitPrice)} ×{' '}
                  {submittedRecord.participants} pax)
                </span>
                <span className="font-medium text-ink">
                  {formatRupiah(submittedRecord.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-outline-subtle">
                <span className="font-label text-label-lg text-ink">
                  {submittedRecord.paymentScheme === 'dp'
                    ? 'Estimasi DP 30% (Simulasi)'
                    : 'Estimasi Lunas 100% (Simulasi)'}
                </span>
                <span className="font-headline text-headline-md text-primary tabular-nums">
                  {formatRupiah(submittedRecord.payableNow)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={handleCopySummary}>
                  {copiedNotice ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Ringkasan Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Salin untuk WhatsApp</span>
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSubmittedRecord(null)}
                >
                  Ubah Data Simulasi
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link to="/open-trip">
                  <Button variant="secondary">Jadwal Open Trip</Button>
                </Link>
                <Link to="/">
                  <Button variant="ghost">Kembali ke Beranda</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-surface overflow-x-clip py-8 md:py-12">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-6 flex flex-col gap-7">
        <div className="flex flex-col gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-label text-label-md text-on-surface-muted"
          >
            <Link to="/" className="hover:text-primary hover:underline">
              Beranda
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/open-trip" className="hover:text-primary hover:underline">
              Open Trip
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/open-trip/${selectedTrip.slug}`}
              className="hover:text-primary hover:underline truncate max-w-[200px] sm:max-w-none"
            >
              {selectedTrip.title}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-semibold">Booking</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-display-lg-mobile md:text-[40px] md:leading-[48px] text-ink">
                Formulir Booking Open Trip
              </h1>
              <p className="font-body text-body-md text-on-surface-muted">
                Lengkapi detail peserta untuk mendapatkan ringkasan pemesanan sementara dan
                estimasi biaya sebelum konfirmasi akhir.
              </p>
            </div>
            <Badge variant="soft" className="w-fit shrink-0 px-3.5 py-1.5">
              Mode Simulasi Frontend
            </Badge>
          </div>
        </div>

        {unknownSlugNotice && (
          <div className="rounded-lg bg-warning/10 border border-warning/25 px-4 py-3 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-body text-body-md text-ink">
              Paket <code className="font-semibold">{urlSlug}</code> tidak ditemukan. Kami
              memilih paket tersedia terdekat — kamu dapat menggantinya pada pilihan di
              bawah ini.
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-7 flex flex-col gap-6">
            <section className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-5">
              <div className="flex items-center gap-3 pb-3 border-b border-outline-subtle">
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label text-label-md font-semibold flex items-center justify-center shrink-0">
                  1
                </span>
                <h2 className="font-headline text-headline-md text-ink">
                  Pilihan Paket &amp; Jadwal
                </h2>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md font-semibold text-ink">
                  Paket Open Trip
                </span>
                <select
                  value={selectedTrip.id}
                  onChange={(event) => handleTripChange(event.target.value)}
                  className="w-full rounded-md border border-outline-subtle bg-surface px-3.5 py-2.5 font-body text-body-md text-ink focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  {trips.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} — {formatRupiah(item.price)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                <label className="sm:col-span-7 flex flex-col gap-1.5">
                  <span className="font-label text-label-md font-semibold text-ink">
                    Jadwal Keberangkatan
                  </span>
                  <select
                    id="booking-field-schedule"
                    value={selectedSchedule ? selectedSchedule.id : ''}
                    onChange={(event) => handleScheduleChange(event.target.value)}
                    aria-invalid={Boolean(errors.schedule)}
                    className={cn(
                      'w-full rounded-md border bg-surface px-3.5 py-2.5 font-body text-body-md text-ink focus:outline-none focus:ring-1 cursor-pointer',
                      errors.schedule
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline-subtle focus:border-primary focus:ring-primary',
                    )}
                  >
                    {availableSchedules.map((sch) => (
                      <option key={sch.id} value={sch.id}>
                        {sch.dateLabel} ({sch.statusLabel})
                      </option>
                    ))}
                  </select>
                  {errors.schedule && (
                    <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.schedule}
                    </span>
                  )}
                </label>

                <div className="sm:col-span-5 flex flex-col gap-1.5">
                  <span className="font-label text-label-md font-semibold text-ink">
                    Jumlah Peserta
                  </span>
                  <div className="h-[44px] flex items-center justify-between rounded-md border border-outline-subtle bg-surface px-2">
                    <button
                      type="button"
                      id="booking-field-participants"
                      aria-label="Kurangi jumlah peserta"
                      disabled={safeParticipants <= 1 || isScheduleFull}
                      onClick={() => {
                        setParticipants((prev) => Math.max(1, prev - 1))
                        clearFieldError('participants')
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="font-title text-title-md text-ink tabular-nums">
                      {safeParticipants} orang
                    </span>
                    <button
                      type="button"
                      aria-label="Tambah jumlah peserta"
                      disabled={safeParticipants >= maxQuota || isScheduleFull}
                      onClick={() => {
                        setParticipants((prev) => Math.min(maxQuota, prev + 1))
                        clearFieldError('participants')
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="font-label text-label-md text-on-surface-muted tabular-nums">
                    {isScheduleFull
                      ? 'Kuota penuh untuk jadwal ini'
                      : `Tersedia hingga ${maxQuota} kursi`}
                  </span>
                  {errors.participants && (
                    <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.participants}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md font-semibold text-ink">
                  Pilihan Skema Pembayaran (Estimasi)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentScheme('dp')}
                    className={cn(
                      'rounded-lg border p-3.5 text-left transition-colors cursor-pointer flex flex-col gap-1',
                      paymentScheme === 'dp'
                        ? 'border-primary bg-surface-tint/70'
                        : 'border-outline-subtle bg-surface hover:border-primary/40',
                    )}
                  >
                    <span className="font-label text-label-lg text-ink">
                      Uang Muka (DP 30%)
                    </span>
                    <span className="font-body text-body-md text-on-surface-muted tabular-nums">
                      Estimasi {formatRupiah(dpAmount)} · sisa H-7
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentScheme('full')}
                    className={cn(
                      'rounded-lg border p-3.5 text-left transition-colors cursor-pointer flex flex-col gap-1',
                      paymentScheme === 'full'
                        ? 'border-primary bg-surface-tint/70'
                        : 'border-outline-subtle bg-surface hover:border-primary/40',
                    )}
                  >
                    <span className="font-label text-label-lg text-ink">
                      Bayar Lunas (100%)
                    </span>
                    <span className="font-body text-body-md text-on-surface-muted tabular-nums">
                      Estimasi {formatRupiah(subtotal)} sekali bayar
                    </span>
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-5">
              <div className="flex items-center gap-3 pb-3 border-b border-outline-subtle">
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label text-label-md font-semibold flex items-center justify-center shrink-0">
                  2
                </span>
                <h2 className="font-headline text-headline-md text-ink">
                  Data Pemesan Utama
                </h2>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md font-semibold text-ink">
                  Nama Lengkap <span className="text-error">*</span>
                </span>
                <input
                  id="booking-field-fullName"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value)
                    clearFieldError('fullName')
                  }}
                  placeholder="Contoh: Nadia Pramesti"
                  aria-invalid={Boolean(errors.fullName)}
                  className={cn(
                    'w-full rounded-md border bg-surface px-3.5 py-2.5 font-body text-body-md text-ink placeholder:text-ink-muted/75 focus:outline-none focus:ring-1',
                    errors.fullName
                      ? 'border-error focus:border-error focus:ring-error'
                      : 'border-outline-subtle focus:border-primary focus:ring-primary',
                  )}
                />
                {errors.fullName && (
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.fullName}
                  </span>
                )}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md font-semibold text-ink">
                    Alamat Email <span className="text-error">*</span>
                  </span>
                  <input
                    id="booking-field-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      clearFieldError('email')
                    }}
                    placeholder="nama@email.com"
                    aria-invalid={Boolean(errors.email)}
                    className={cn(
                      'w-full rounded-md border bg-surface px-3.5 py-2.5 font-body text-body-md text-ink placeholder:text-ink-muted/75 focus:outline-none focus:ring-1',
                      errors.email
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline-subtle focus:border-primary focus:ring-primary',
                    )}
                  />
                  {errors.email && (
                    <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.email}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md font-semibold text-ink">
                    Nomor WhatsApp <span className="text-error">*</span>
                  </span>
                  <input
                    id="booking-field-whatsapp"
                    type="tel"
                    autoComplete="tel"
                    value={whatsapp}
                    onChange={(event) => {
                      setWhatsapp(event.target.value)
                      clearFieldError('whatsapp')
                    }}
                    placeholder="0812 3456 7890"
                    aria-invalid={Boolean(errors.whatsapp)}
                    className={cn(
                      'w-full rounded-md border bg-surface px-3.5 py-2.5 font-body text-body-md text-ink placeholder:text-ink-muted/75 focus:outline-none focus:ring-1',
                      errors.whatsapp
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline-subtle focus:border-primary focus:ring-primary',
                    )}
                  />
                  {errors.whatsapp && (
                    <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.whatsapp}
                    </span>
                  )}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md font-semibold text-ink">
                  Catatan Khusus <span className="text-on-surface-muted font-normal">(Opsional)</span>
                </span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Contoh: alergi seafood, request satu kamar dengan teman, jam kedatangan pesawat..."
                  className="w-full rounded-md border border-outline-subtle bg-surface px-3.5 py-2.5 font-body text-body-md text-ink placeholder:text-ink-muted/75 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-y"
                />
              </label>
            </section>

            <section className="rounded-xl bg-surface-card border border-outline-subtle p-6 shadow-[var(--shadow-coastal)] flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <input
                  id="booking-field-agreed"
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => {
                    setAgreed(event.target.checked)
                    clearFieldError('agreed')
                  }}
                  aria-invalid={Boolean(errors.agreed)}
                  className="mt-1 w-4 h-4 rounded border-outline text-primary focus:ring-primary cursor-pointer accent-[#286CB0]"
                />
                <label
                  htmlFor="booking-field-agreed"
                  className="font-body text-body-md text-on-surface leading-relaxed cursor-pointer"
                >
                  Saya memahami bahwa ini adalah formulir simulasi frontend (belum terhubung
                  ke pembayaran asli) dan telah membaca{' '}
                  <Link
                    to="/tentang#sumber-referensi"
                    className="text-primary font-medium hover:underline"
                  >
                    syarat perjalanan &amp; catatan estimasi harga Timora
                  </Link>
                  .
                </label>
              </div>

              {errors.agreed && (
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {errors.agreed}
                </span>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Link to={`/open-trip/${selectedTrip.slug}`}>
                  <Button variant="ghost">
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Kembali ke Detail Trip</span>
                  </Button>
                </Link>

                <Button type="submit" size="lg" disabled={isScheduleFull}>
                  <span>Konfirmasi Pemesanan Sementara</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-[92px] flex flex-col gap-4">
            <div className="rounded-xl bg-surface-card border border-outline-subtle overflow-hidden shadow-[var(--shadow-filter)]">
              <div className="relative aspect-[16/9] bg-surface-tint overflow-hidden">
                <img
                  src={selectedTrip.image}
                  alt={selectedTrip.imageAlt || selectedTrip.title}
                  className="w-full h-full object-cover"
                />
                {selectedSchedule && (
                  <Badge
                    variant={getQuotaBadgeVariant(selectedSchedule)}
                    className="absolute top-3.5 left-3.5"
                  >
                    {selectedSchedule.statusLabel}
                  </Badge>
                )}
              </div>

              <div className="p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 font-label text-label-md">
                    <span className="text-primary font-semibold">
                      {selectedTrip.category}
                    </span>
                    {selectedTrip.reviewCount > 0 && selectedTrip.rating > 0 && (
                      <span className="inline-flex items-center gap-1 text-ink tabular-nums">
                        <Star
                          className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                        <span className="font-semibold">
                          {selectedTrip.rating.toFixed(1)}
                        </span>
                      </span>
                    )}
                  </div>
                  <h2 className="font-headline text-headline-md text-ink">
                    {selectedTrip.title}
                  </h2>
                </div>

                <dl className="flex flex-col gap-2 font-body text-body-md text-on-surface-muted pb-4 border-b border-outline-subtle">
                  <div className="flex items-center gap-2">
                    <Calendar
                      className="w-4 h-4 text-primary shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-ink font-medium tabular-nums">
                      {selectedSchedule
                        ? selectedSchedule.dateLabel
                        : selectedTrip.scheduleSummary}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span>
                      Meeting point{' '}
                      {selectedSchedule
                        ? selectedSchedule.meetingPoint
                        : selectedTrip.meetingPoint}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      {safeParticipants} peserta · {selectedTrip.duration}
                    </span>
                  </div>
                </dl>

                <div className="flex flex-col gap-2.5 font-body text-body-md">
                  <div className="flex items-center justify-between gap-3 text-on-surface-muted tabular-nums">
                    <span>
                      {formatRupiah(unitPrice)} × {safeParticipants} pax
                    </span>
                    <span className="text-ink font-medium">
                      {formatRupiah(subtotal)}
                    </span>
                  </div>

                  {paymentScheme === 'dp' && (
                    <div className="flex items-center justify-between gap-3 text-on-surface-muted tabular-nums">
                      <span>Sisa pelunasan (H-7)</span>
                      <span>{formatRupiah(remainingAmount)}</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-outline-subtle flex items-baseline justify-between gap-3">
                    <span className="font-label text-label-lg text-ink">
                      {paymentScheme === 'dp'
                        ? 'Estimasi DP 30%'
                        : 'Total Estimasi'}
                    </span>
                    <span className="font-headline text-headline-md text-primary tabular-nums">
                      {formatRupiah(payableNow)}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg bg-surface-tint/70 border border-outline-subtle p-3.5 flex items-start gap-2.5">
                  <ShieldCheck
                    className="w-4 h-4 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-label text-label-md text-on-surface-muted leading-relaxed">
                    Estimasi belum termasuk tiket pesawat dari kota asal. Reschedule gratis
                    hingga H-14 sebelum keberangkatan.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  )
}
