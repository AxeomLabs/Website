import { FOUNDERS } from './company.js'

export const authors = Object.fromEntries(FOUNDERS.map(person => [
  person.name.split(' ')[0].toLowerCase(), person,
]))
