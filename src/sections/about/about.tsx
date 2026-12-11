import Image from 'next/image'

import {
  htmlLang,
  type Dictionary,
  type Locale,
} from '@/app/[lang]/dictionaries'
import profilePhoto from '@/assets/profile-photo.jpg'
import { certifications, education, jobs } from '@/content/timeline'

import { formatMonth } from './format-month'

const subheading =
  'text-sm font-semibold tracking-wide text-text-muted uppercase'

export function About({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const { about } = dict
  const locale = htmlLang[lang]

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="mx-auto max-w-5xl scroll-mt-16 border-t border-border px-4 py-16 md:px-6 lg:py-24"
    >
      <h2 id="about-title" className="text-2xl font-semibold md:text-3xl">
        {dict.nav.about}
      </h2>

      {/*
        DOM order is the mobile order. On desktop the bio fills the left column across
        all rows; the last row is 1fr so the right column stays packed at the top.
      */}
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-16 lg:gap-y-10">
        <div
          data-about-profile
          className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10 lg:col-start-2 lg:row-start-1 lg:flex-col lg:items-start lg:gap-6"
        >
          <Image
            src={profilePhoto}
            alt={about.photoAlt}
            width={160}
            height={160}
            placeholder="blur"
            className="size-24 shrink-0 rounded-full border border-border object-cover md:size-36 lg:size-40"
          />
          <ul
            aria-label={about.highlightsLabel}
            className="grid gap-5 md:flex-1 md:grid-cols-[repeat(3,auto)] md:gap-8 lg:grid-cols-1 lg:gap-5"
          >
            {about.highlights.map(({ value, label }) => (
              <li key={value} className="flex flex-col">
                <span className="text-2xl font-semibold whitespace-nowrap text-accent">
                  {value}
                </span>
                <span className="text-sm text-text-muted">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-about-bio
          className="max-w-[70ch] lg:col-start-1 lg:row-span-4 lg:row-start-1"
        >
          {about.bio.map((paragraph) => (
            <p key={paragraph} className="mb-5 leading-7">
              {paragraph}
            </p>
          ))}
          <p className="text-sm text-text-muted">{about.location}</p>
        </div>

        <div data-about-timeline className="lg:col-start-2">
          <h3 className={subheading}>{about.experience}</h3>
          <ol className="mt-4 space-y-5 border-l border-border pl-5">
            {jobs.map((job) => (
              <li key={job.company}>
                <p className="font-medium">{job.company}</p>
                {/* The role stays in English on both pages, as in the hero. */}
                <p lang="en" className="text-sm">
                  {job.role}
                </p>
                <p className="text-sm text-text-muted">
                  <time dateTime={job.start}>
                    {formatMonth(job.start, locale)}
                  </time>
                  {' – '}
                  {job.end ? (
                    <time dateTime={job.end}>
                      {formatMonth(job.end, locale)}
                    </time>
                  ) : (
                    about.present
                  )}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div data-about-education className="space-y-8 lg:col-start-2">
          <div>
            <h3 className={subheading}>{about.education}</h3>
            <p className="mt-4 font-medium">{about.degree}</p>
            <p className="text-sm text-text-muted">
              {education.institution} · {education.start}–{education.end}
            </p>
          </div>
          <div>
            <h3 className={subheading}>{about.certifications}</h3>
            <ul className="mt-4 space-y-3">
              {certifications.map((certification) => (
                <li key={certification.name}>
                  <p className="font-medium">{certification.name}</p>
                  <p className="text-sm text-text-muted">
                    {about[certification.descriptionKey]}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
