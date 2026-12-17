export function brandText(text) {
  if (typeof text !== 'string' || !/axeomlabs/i.test(text)) return text
  return text.split(/(axeomlabs)/i).map((part, i) =>
    i % 2 ? <span className="company-wordmark" key={i}>{part}</span> : part,
  )
}
