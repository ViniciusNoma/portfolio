/**
 * Every number the About section may show, each one found in the owner's experience
 * notes (`nucleo-experiencias.md`). A number outside this list is an invented fact.
 */
export const allowedAboutNumbers = new Set([
  '1', // JLPT N1, English C1
  '3', // S3, GMT-3
  '6', // 6+ years of experience; PayFac in 6 Latin American countries
  '20', // certificates from 20 s; ~20 checkout clients
  '73', // −73% support tickets
  '400', // certificates in 400 ms
  '2017', // UTFPR, start
  '2020', // Unect Jr., start
  '2021', // Unect Jr., end; StartSe, start
  '2023', // UTFPR, end; remote since 2023
  '2025', // StartSe, end; Z.ro Global Payments, start
])

/** The three highlighted numbers of issue #6, in order. */
export const aboutHighlights = ['6+', '20 s → 400 ms', '−73%']

export const numbersIn = (text: string): string[] => text.match(/\d+/g) ?? []
