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
  Printer,
  ShieldCheck,
  Star,
  Users,
  Wallet,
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

function getQuotaBadgeLabel(schedule) {
  if (!schedule) return 'Tersedia'
  if (schedule.isFull) return 'Kuota Penuh'
  return `Tersisa ${schedule.remainingSeats} Kursi`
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

function BookingStepper({ step }) {
  const items = [
    { id: 1, label: 'Pilih Paket & Jadwal' },
    { id: 2, label: 'Data Pemesan' },
    { id: 3, label: 'Ringkasan Booking' },
  ]

  return (
    <ol
      aria-label="Langkah pemesanan"
      className="flex items-center justify-between gap-2 sm:gap-4 rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/75 px-4 py-3.5 shadow-[0_4px_16px_rgba(15,40,75,0.04)] print:hidden"
    >
      {items.map((item, idx) => {
        const isConfirmation = step === 3
        const isCompleted = isConfirmation ? item.id <= 3 : item.id < step
        const isCurrent = isConfirmation ? item.id === 3 : item.id <= 2
        return (
          <li key={item.id} className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center font-label text-[12px] font-bold shrink-0 transition-colors',
                  isCompleted
                    ? 'bg-success text-white'
                    : isCurrent
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-slate-100 text-ink-muted border border-slate-200',
                )}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                ) : (
                  item.id
                )}
              </span>
              <span
                className={cn(
                  'font-label text-[12px] sm:text-[13px] truncate',
                  isCurrent || isCompleted ? 'font-semibold text-ink' : 'text-ink-muted',
                )}
              >
                {item.label}
              </span>
            </div>
            {idx < items.length - 1 && (
              <span
                className={cn(
                  'hidden sm:block flex-1 h-0.5 rounded-full',
                  isConfirmation ? 'bg-success/40' : 'bg-slate-200',
                )}
                aria-hidden="true"
              />
            )}
          </li>
        )
      })}
    </ol>
  )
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

  const initialMax =
    initialSchedule && !initialSchedule.isFull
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
  const [codeCopied, setCodeCopied] = useState(false)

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
  const maxQuota =
    selectedSchedule && !selectedSchedule.isFull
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
    const nextMax =
      nextSchedule && !nextSchedule.isFull ? Math.max(1, nextSchedule.remainingSeats) : 1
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
      nextErrors.participants = `Jumlah peserta harus antara 1 sampai ${maxQuota} peserta sesuai sisa kursi.`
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
        'Mohon centang persetujuan syarat perjalanan sebelum membuat ringkasan.'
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

  const handleCopyCode = async () => {
    if (!submittedRecord) return
    try {
      await navigator.clipboard.writeText(`#${submittedRecord.bookingCode}`)
      setCodeCopied(true)
      window.setTimeout(() => setCodeCopied(false), 2200)
    } catch {
      setCodeCopied(false)
    }
  }

  const handleCopySummary = async () => {
    if (!submittedRecord) return
    const text = [
      'Halo admin Timora, ini ringkasan pemesanan open trip saya:',
      `- Kode Ringkasan: #${submittedRecord.bookingCode}`,
      `- Paket: ${submittedRecord.trip.title}`,
      `- Jadwal: ${submittedRecord.schedule ? submittedRecord.schedule.dateLabel : submittedRecord.trip.scheduleSummary}`,
      `- Peserta: ${submittedRecord.participants} peserta`,
      `- Nama: ${submittedRecord.fullName}`,
      `- WhatsApp: ${submittedRecord.whatsapp}`,
      `- Skema: ${submittedRecord.paymentScheme === 'dp' ? 'Uang Muka (DP 30%)' : 'Bayar Lunas (100%)'}`,
      `- Estimasi Total: ${formatRupiah(submittedRecord.subtotal)}`,
      submittedRecord.paymentScheme === 'dp'
        ? `- Sisa Pelunasan (H-7): ${formatRupiah(submittedRecord.remainingAmount)}`
        : '- Status Pelunasan: Lunas di awal',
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

  const inputBaseClass =
    'w-full h-11 rounded-xl border bg-white px-4 font-body text-body-md text-slate-800 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-4'

  if (submittedRecord) {
    return (
      <div className="relative bg-surface overflow-x-clip py-10 md:py-14">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-72 z-0 overflow-hidden print:hidden"
          aria-hidden="true"
        >
          <img
            src={submittedRecord.trip.image}
            alt=""
            className="w-full h-full object-cover object-center opacity-25 saturate-[0.85]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/85 to-slate-50" />
        </div>

        <div className="relative z-10 max-w-[960px] mx-auto px-5 sm:px-6 flex flex-col gap-6">
          <BookingStepper step={3} />

          <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200/80 p-6 sm:p-10 shadow-[0_12px_36px_rgba(15,40,75,0.07)] flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 pb-6 border-b border-outline-subtle">
              <div className="flex items-start gap-4">
                <span className="w-12 h-12 rounded-full bg-success/10 text-success flex items-center justify-center shrink-0 mt-1">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-script text-[22px] sm:text-[26px] text-primary leading-snug pr-1">
                    Rencana perjalananmu siap dikirim
                  </span>
                  <h1 className="font-headline text-[28px] sm:text-[34px] leading-tight text-ink">
                    Ringkasan Booking Siap Dikirim
                  </h1>
                  <p className="font-body text-body-md text-on-surface-muted">
                    Tercatat pada {submittedRecord.submittedAt}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-surface-tint/85 border border-primary/15 px-4 py-3 flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <div className="text-left sm:text-right">
                  <p className="font-label text-[11px] font-medium text-ink-muted">
                    Kode Ringkasan
                  </p>
                  <p className="font-title text-[18px] font-bold text-primary tabular-nums">
                    #{submittedRecord.bookingCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label="Salin kode ringkasan booking"
                  className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-2 font-label text-[12px] font-semibold text-ink hover:text-primary hover:border-primary/40 transition-colors cursor-pointer print:hidden"
                >
                  {codeCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                      <span className="text-success">Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50/80 border border-amber-200/70 p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-md text-ink leading-relaxed">
                <strong>Mode Pratinjau:</strong> Ringkasan ini belum memotong kuota asli
                maupun memproses pembayaran. Langkah selanjutnya, salin ringkasan di bawah
                untuk konfirmasi ketersediaan kursi lewat WhatsApp admin.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-5 flex flex-col gap-4">
                <h2 className="font-title text-title-md text-ink">Detail Perjalanan</h2>
                <div className="flex items-center gap-3.5 pb-3.5 border-b border-slate-200/80">
                  <img
                    src={submittedRecord.trip.image}
                    alt={submittedRecord.trip.imageAlt || submittedRecord.trip.title}
                    className="w-20 h-14 rounded-xl object-cover bg-surface-tint shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-label text-[11px] font-semibold text-primary">
                      {submittedRecord.trip.region} · {submittedRecord.trip.duration}
                    </p>
                    <p className="font-title text-[15px] font-bold text-ink leading-snug text-pretty">
                      {submittedRecord.trip.title}
                    </p>
                  </div>
                </div>
                <dl className="grid grid-cols-1 gap-2.5 font-body text-body-md">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-on-surface-muted shrink-0">Jadwal</dt>
                    <dd className="font-semibold text-ink text-right tabular-nums">
                      {submittedRecord.schedule
                        ? submittedRecord.schedule.dateLabel
                        : submittedRecord.trip.scheduleSummary}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-on-surface-muted shrink-0">Titik kumpul</dt>
                    <dd className="font-medium text-ink text-right max-w-[240px]">
                      {submittedRecord.schedule
                        ? submittedRecord.schedule.meetingPoint
                        : submittedRecord.trip.meetingPoint}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-on-surface-muted shrink-0">Jumlah peserta</dt>
                    <dd className="font-semibold text-ink tabular-nums">
                      {submittedRecord.participants} peserta
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-5 flex flex-col gap-3">
                <h2 className="font-title text-title-md text-ink">Data Pemesan</h2>
                <dl className="flex flex-col gap-2.5 font-body text-body-md">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-on-surface-muted shrink-0">Nama</dt>
                    <dd className="font-semibold text-ink text-right">
                      {submittedRecord.fullName}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-on-surface-muted shrink-0">Email</dt>
                    <dd className="font-medium text-ink text-right break-all">
                      {submittedRecord.email}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-on-surface-muted shrink-0">WhatsApp</dt>
                    <dd className="font-medium text-ink tabular-nums">
                      {submittedRecord.whatsapp}
                    </dd>
                  </div>
                  {submittedRecord.notes && (
                    <div className="flex items-start justify-between gap-4 pt-1 border-t border-slate-200/70">
                      <dt className="text-on-surface-muted shrink-0">Catatan</dt>
                      <dd className="font-medium text-ink text-right">
                        {submittedRecord.notes}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            <div className="rounded-2xl bg-blue-50/75 border border-blue-100/90 p-5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3 font-body text-body-md text-on-surface-muted tabular-nums">
                <span>
                  Subtotal ({formatRupiah(submittedRecord.unitPrice)} ×{' '}
                  {submittedRecord.participants} peserta)
                </span>
                <span className="font-semibold text-ink">
                  {formatRupiah(submittedRecord.subtotal)}
                </span>
              </div>

              {submittedRecord.paymentScheme === 'dp' ? (
                <div className="flex items-center justify-between gap-3 font-body text-body-md text-on-surface-muted tabular-nums">
                  <span>Sisa pelunasan (H-7)</span>
                  <span className="font-medium text-ink">
                    {formatRupiah(submittedRecord.remainingAmount)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 font-body text-body-md text-on-surface-muted">
                  <span>Status pelunasan</span>
                  <span className="font-semibold text-success">Lunas di awal</span>
                </div>
              )}

              <div className="flex items-baseline justify-between gap-3 pt-3 border-t border-blue-200/70">
                <span className="font-label text-label-lg text-ink">
                  {submittedRecord.paymentScheme === 'dp'
                    ? 'Estimasi DP 30%'
                    : 'Total Estimasi Pembayaran'}
                </span>
                <span className="font-headline text-[26px] leading-tight text-primary font-bold tabular-nums">
                  {formatRupiah(submittedRecord.payableNow)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-4 pt-1 print:hidden">
              <div className="flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={handleCopySummary}>
                  {copiedNotice ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Tersalin!</span>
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
                  size="lg"
                  onClick={() => setSubmittedRecord(null)}
                >
                  Ubah Data
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => window.print()}
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Cetak / Simpan PDF</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-slate-100">
                <Link
                  to="/open-trip"
                  className="inline-flex items-center gap-1.5 font-label text-[13.5px] font-semibold text-ink-muted hover:text-primary transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Lihat Jadwal Open Trip</span>
                </Link>
                <Link
                  to="/"
                  className="font-label text-[13.5px] font-medium text-ink-muted hover:text-primary transition-colors"
                >
                  Kembali ke Beranda
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-surface overflow-x-clip py-8 md:py-12">
      {/* Subtle misty NTT nature backdrop at top */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-80 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <img
          src="/images/dest_danau_kelimutu.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-25 saturate-[0.85]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-white/85 to-slate-50" />
      </div>

      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-6 flex flex-col gap-6">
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
            <div className="flex flex-col gap-1">
              <span className="font-script text-[22px] sm:text-[26px] text-primary leading-snug pr-1">
                Satu langkah menuju NTT
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-[40px] md:leading-[48px] text-ink">
                Formulir Booking Open Trip
              </h1>
              <p className="font-body text-body-md text-on-surface-muted max-w-2xl">
                Lengkapi detail peserta untuk mendapatkan ringkasan pemesanan dan estimasi
                biaya sebelum konfirmasi akhir lewat WhatsApp.
              </p>
            </div>
            <Badge variant="soft" className="w-fit shrink-0 px-3.5 py-1.5">
              Mode Pratinjau • Tanpa Pembayaran Asli
            </Badge>
          </div>
        </div>

        <BookingStepper step={1} />

        {unknownSlugNotice && (
          <div className="rounded-2xl bg-amber-50/85 border border-amber-200/80 px-4 py-3 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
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
            {/* Step 1 Card */}
            <section className="rounded-2xl bg-white/95 border border-slate-200/80 p-6 shadow-[0_6px_24px_rgba(15,40,75,0.05)] flex flex-col gap-5">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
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
                  className={cn(
                    inputBaseClass,
                    'border-slate-300/80 focus:border-primary focus:ring-primary/10 cursor-pointer',
                  )}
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
                      inputBaseClass,
                      'cursor-pointer',
                      errors.schedule
                        ? 'border-error focus:border-error focus:ring-error/10'
                        : 'border-slate-300/80 focus:border-primary focus:ring-primary/10',
                    )}
                  >
                    {availableSchedules.map((sch) => (
                      <option key={sch.id} value={sch.id}>
                        {sch.dateLabel} ({getQuotaBadgeLabel(sch)})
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
                  <div className="h-11 flex items-center justify-between rounded-xl border border-slate-300/80 bg-white px-2">
                    <button
                      type="button"
                      id="booking-field-participants"
                      aria-label="Kurangi jumlah peserta"
                      disabled={safeParticipants <= 1 || isScheduleFull}
                      onClick={() => {
                        setParticipants((prev) => Math.max(1, prev - 1))
                        clearFieldError('participants')
                      }}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-ink hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="font-title text-[15px] font-semibold text-ink tabular-nums">
                      {safeParticipants} peserta
                    </span>
                    <button
                      type="button"
                      aria-label="Tambah jumlah peserta"
                      disabled={safeParticipants >= maxQuota || isScheduleFull}
                      onClick={() => {
                        setParticipants((prev) => Math.min(maxQuota, prev + 1))
                        clearFieldError('participants')
                      }}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-ink hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="font-label text-label-md text-on-surface-muted tabular-nums">
                    {isScheduleFull
                      ? 'Kuota penuh untuk jadwal ini'
                      : `Tersedia hingga ${maxQuota} peserta`}
                  </span>
                  {errors.participants && (
                    <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      {errors.participants}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <span className="font-label text-label-md font-semibold text-ink">
                  Pilihan Skema Pembayaran (Estimasi)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentScheme === 'dp'}
                    onClick={() => setPaymentScheme('dp')}
                    className={cn(
                      'relative rounded-2xl border p-4 text-left transition-colors cursor-pointer flex flex-col gap-2',
                      paymentScheme === 'dp'
                        ? 'border-primary bg-blue-50/70'
                        : 'border-slate-300/80 bg-white hover:border-primary/40',
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-3.5 right-3.5 w-5 h-5 rounded-full flex items-center justify-center border',
                        paymentScheme === 'dp'
                          ? 'bg-primary border-primary text-white'
                          : 'border-slate-300 bg-white',
                      )}
                      aria-hidden="true"
                    >
                      {paymentScheme === 'dp' && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                    <span className="font-label text-label-lg text-ink pr-7">
                      Uang Muka (DP 30%)
                    </span>
                    <div className="flex flex-col gap-0.5 font-body text-[13px] text-on-surface-muted tabular-nums">
                      <span>
                        Bayar sekarang:{' '}
                        <strong className="text-primary font-semibold">
                          {formatRupiah(dpAmount)}
                        </strong>
                      </span>
                      <span>Sisa pelunasan H-7: {formatRupiah(remainingAmount)}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentScheme === 'full'}
                    onClick={() => setPaymentScheme('full')}
                    className={cn(
                      'relative rounded-2xl border p-4 text-left transition-colors cursor-pointer flex flex-col gap-2',
                      paymentScheme === 'full'
                        ? 'border-primary bg-blue-50/70'
                        : 'border-slate-300/80 bg-white hover:border-primary/40',
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-3.5 right-3.5 w-5 h-5 rounded-full flex items-center justify-center border',
                        paymentScheme === 'full'
                          ? 'bg-primary border-primary text-white'
                          : 'border-slate-300 bg-white',
                      )}
                      aria-hidden="true"
                    >
                      {paymentScheme === 'full' && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                    <span className="font-label text-label-lg text-ink pr-7">
                      Bayar Lunas (100%)
                    </span>
                    <div className="flex flex-col gap-0.5 font-body text-[13px] text-on-surface-muted tabular-nums">
                      <span>
                        Bayar sekarang:{' '}
                        <strong className="text-primary font-semibold">
                          {formatRupiah(subtotal)}
                        </strong>
                      </span>
                      <span>Lunas di awal — tanpa sisa</span>
                    </div>
                  </button>
                </div>

                <div className="rounded-xl bg-surface-tint/70 border border-primary/15 px-3.5 py-2.5 flex items-start gap-2.5">
                  <Wallet className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body text-[12.5px] leading-relaxed text-ink-muted">
                    <strong className="text-ink">Alur Pembayaran Setelah Konfirmasi:</strong>{' '}
                    pembayaran (Transfer Bank / QRIS) dilakukan setelah admin memastikan
                    ketersediaan kuota lewat WhatsApp.
                  </p>
                </div>
              </div>
            </section>

            {/* Step 2 Card */}
            <section className="rounded-2xl bg-white/95 border border-slate-200/80 p-6 shadow-[0_6px_24px_rgba(15,40,75,0.05)] flex flex-col gap-5">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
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
                    inputBaseClass,
                    errors.fullName
                      ? 'border-error focus:border-error focus:ring-error/10'
                      : 'border-slate-300/80 focus:border-primary focus:ring-primary/10',
                  )}
                />
                {errors.fullName && (
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-error">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {errors.fullName}
                  </span>
                )}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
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
                      inputBaseClass,
                      errors.email
                        ? 'border-error focus:border-error focus:ring-error/10'
                        : 'border-slate-300/80 focus:border-primary focus:ring-primary/10',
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
                      inputBaseClass,
                      errors.whatsapp
                        ? 'border-error focus:border-error focus:ring-error/10'
                        : 'border-slate-300/80 focus:border-primary focus:ring-primary/10',
                    )}
                  />
                  <span className="font-label text-[11.5px] text-on-surface-muted">
                    Untuk menerima konfirmasi jadwal &amp; titik kumpul
                  </span>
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
                  Catatan Khusus{' '}
                  <span className="text-on-surface-muted font-normal">(Opsional)</span>
                </span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Contoh: alergi seafood, request satu kamar dengan teman, jam kedatangan pesawat..."
                  className="w-full rounded-xl border border-slate-300/80 bg-white px-4 py-3 font-body text-body-md text-slate-800 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 resize-y"
                />
              </label>
            </section>

            {/* Agreement & Action Row */}
            <section className="rounded-2xl bg-white/95 border border-slate-200/80 p-6 shadow-[0_6px_24px_rgba(15,40,75,0.05)] flex flex-col gap-5">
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
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer accent-[#286CB0]"
                />
                <label
                  htmlFor="booking-field-agreed"
                  className="font-body text-body-md text-on-surface leading-relaxed cursor-pointer"
                >
                  Saya memahami bahwa ringkasan ini belum memproses pembayaran langsung
                  dan telah membaca{' '}
                  <Link
                    to="/syarat-ketentuan"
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

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-slate-100">
                <Link
                  to={`/open-trip/${selectedTrip.slug}`}
                  className="inline-flex items-center justify-center sm:justify-start gap-1.5 font-label text-[14px] font-semibold text-ink-muted hover:text-primary py-2 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Kembali ke Detail Trip</span>
                </Link>

                <Button type="submit" size="lg" disabled={isScheduleFull}>
                  <span>Buat Ringkasan Booking</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </section>
          </div>

          {/* Right Sticky Frosted Glass Summary Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 self-start w-full">
            <div className="bg-white/85 backdrop-blur-xl border border-slate-200/80 shadow-[0_12px_36px_rgba(15,40,75,0.07)] rounded-3xl overflow-hidden">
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
                    {getQuotaBadgeLabel(selectedSchedule)}
                  </Badge>
                )}
              </div>

              <div className="p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 font-label text-label-md">
                    <span className="inline-flex items-center rounded-full bg-surface-tint text-primary border border-primary/15 px-2.5 py-0.5 text-[11px] font-semibold">
                      {selectedTrip.region}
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
                  <h2 className="font-headline text-headline-md text-ink text-pretty">
                    {selectedTrip.title}
                  </h2>
                </div>

                <dl className="flex flex-col gap-2 font-body text-body-md text-on-surface-muted pb-4 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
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
                      Subtotal ({formatRupiah(unitPrice)} × {safeParticipants} peserta)
                    </span>
                    <span className="text-ink font-semibold">
                      {formatRupiah(subtotal)}
                    </span>
                  </div>

                  {paymentScheme === 'dp' ? (
                    <div className="flex items-center justify-between gap-3 text-on-surface-muted tabular-nums">
                      <span>Sisa pelunasan (H-7)</span>
                      <span>{formatRupiah(remainingAmount)}</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 text-on-surface-muted">
                      <span>Status pelunasan</span>
                      <span className="font-semibold text-success">Lunas di awal</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-200/80 flex items-baseline justify-between gap-3">
                    <span className="font-label text-label-lg text-ink">
                      {paymentScheme === 'dp'
                        ? 'Estimasi DP 30%'
                        : 'Total Estimasi Pembayaran'}
                    </span>
                    <span className="font-headline text-[24px] font-bold text-primary tabular-nums">
                      {formatRupiah(payableNow)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-surface-tint/70 border border-primary/15 p-3.5 flex items-start gap-2.5">
                  <ShieldCheck
                    className="w-4 h-4 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="font-label text-[12px] text-on-surface-muted leading-relaxed">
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
