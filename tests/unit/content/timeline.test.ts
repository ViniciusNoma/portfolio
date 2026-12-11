import { describe, expect, it } from 'vitest'

import { certifications, education, jobs } from '@/content/timeline'

describe('timeline content', () => {
  it('lists the jobs of issue #6, newest first', () => {
    expect(jobs).toEqual([
      {
        id: 'zro',
        company: 'Z.ro Global Payments',
        role: 'Full Stack Software Engineer',
        start: '2025-07',
        end: null,
      },
      {
        id: 'startse',
        company: 'StartSe',
        role: 'Full Stack Software Engineer',
        start: '2021-07',
        end: '2025-07',
      },
      {
        id: 'unect',
        company: 'Unect Jr.',
        role: 'Full Stack Software Engineer',
        start: '2020-02',
        end: '2021-02',
      },
    ])
  })

  it('only the newest job is current', () => {
    expect(jobs.filter((job) => job.end === null)).toEqual([jobs[0]])
  })

  it('has the UTFPR degree from 2017 to 2023', () => {
    expect(education).toEqual({ institution: 'UTFPR', start: 2017, end: 2023 })
  })

  it('lists only earned certifications', () => {
    expect(certifications.map((c) => c.name)).toEqual(['JLPT N1'])
  })
})
