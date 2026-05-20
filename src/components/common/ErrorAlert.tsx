interface ErrorAlertProps {
  title: string
  detail: string
}

export default function ErrorAlert({ title, detail }: ErrorAlertProps) {
  return (
    <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-200">
      <p className="text-sm font-bold">{title}</p>
      <p className="mt-1 text-xs text-red-200/90">{detail}</p>
    </div>
  )
}
