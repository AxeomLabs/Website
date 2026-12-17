export function brandText(text) {
  if (typeof text !== 'string' || !/axeomlabs/i.test(text)) return text
  // Match whole email addresses first so their spelling and typography stay intact.
  const parts = text.split(/([\w.!#$%&'*+/=?^_`{|}~-]+@[\w-]+(?:\.[\w-]+)+|axeomlabs)/i)
  return parts.map((part, i) =>
    i % 2 && part.toLowerCase() === 'axeomlabs'
      ? <span className="company-wordmark" key={i}>{part}</span>
      : part,
  )
}
