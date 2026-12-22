// In running text the name shares the surrounding type. Preserve addresses and links.
export function brandText(text) {
  if (typeof text !== 'string' || !/axeomlabs/i.test(text)) return text
  return text.replace(
    /(?:https?:\/\/|www\.)\S+|[\w.!#$%&'*+/=?^`{|}~-]+@[\w.-]+|\baxeomlabs\b(?!\.[a-z])/gi,
    match => match.toLowerCase() === 'axeomlabs' ? 'AXEOMLABS' : match,
  )
}
