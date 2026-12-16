import Image from 'next/image'

import {
  htmlLang,
  type Dictionary,
  type Locale,
} from '@/app/[lang]/dictionaries'
import profilePhoto from '@/assets/profile-photo.jpg'
import { certifications, education, jobs, type Job } from '@/content/timeline'

import { formatMonth } from './format-month'

const subheading =
  'text-sm font-semibold tracking-wide text-text-muted uppercase'

export function About({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const { about } = dict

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
        DOM order is the mobile order. On desktop the main column spans all rows on the
        left; the last row is 1fr so the right column stays packed at the top.
      */}
      <div className="mt-8 grid gap-8 md:mt-10 md:gap-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:grid-rows-[auto_auto_1fr] lg:gap-x-16 lg:gap-y-10">
        <div
          data-about-profile
          className="flex items-center gap-6 lg:col-start-2 lg:row-start-1 lg:flex-col lg:items-start"
        >
          <Image
            src={profilePhoto}
            alt={about.photoAlt}
            width={160}
            height={160}
            placeholder="blur"
            className="size-24 shrink-0 rounded-full border border-border object-cover md:size-32 lg:size-40"
          />
          <div className="space-y-3">
            <p data-about-years className="flex flex-col">
              <span className="text-3xl font-semibold text-accent">
                {about.years.value}
              </span>
              <span className="text-sm text-text-muted">
                {about.years.label}
              </span>
            </p>
            <p className="text-sm text-text-muted">{about.location}</p>
          </div>
        </div>

        <div
          data-about-main
          className="lg:col-start-1 lg:row-span-3 lg:row-start-1"
        >
          <div data-about-intro className="max-w-[70ch] space-y-4 leading-7">
            {about.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h3 className={`${subheading} mt-10 md:mt-14`}>{about.experience}</h3>
          <ol data-about-timeline className="mt-6 space-y-9 md:space-y-12">
            {jobs.map((job) => (
              <JobEntry key={job.id} job={job} dict={dict} lang={lang} />
            ))}
          </ol>
        </div>

        <div
          data-about-education
          className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3 lg:col-start-2 lg:grid-cols-1"
        >
          <div data-about-languages className="col-span-2 md:col-span-1">
            <h3 className={subheading}>{about.languages}</h3>
            <ul className="mt-4 space-y-1">
              {about.languageLevels.map(({ name, level }) => (
                <li key={name}>
                  <span className="font-medium">{name}</span>{' '}
                  <span className="text-sm text-text-muted">{level}</span>
                </li>
              ))}
            </ul>
          </div>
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

function JobEntry({
  job,
  dict,
  lang,
}: {
  job: Job
  dict: Dictionary
  lang: Locale
}) {
  const { about } = dict
  const texts = about.jobs[job.id]
  const locale = htmlLang[lang]

  return (
    <li
      data-about-job={job.id}
      className="grid gap-2 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-6"
    >
      <p
        data-about-period
        className="text-xs font-semibold tracking-wide text-text-muted uppercase md:pt-1.5"
      >
        <time dateTime={job.start}>{formatMonth(job.start, locale)}</time>
        {' – '}
        {job.end ? (
          <time dateTime={job.end}>{formatMonth(job.end, locale)}</time>
        ) : (
          about.present
        )}
      </p>
      <div>
        <h4 className="font-medium">
          {/* The role stays in English on both pages, as in the hero. */}
          <span lang="en">{job.role}</span> · {job.company}
        </h4>
        {'description' in texts && (
          <p className="mt-1 text-sm text-text-muted">{texts.description}</p>
        )}
        <ul
          data-about-bullets
          className="mt-3 max-w-[70ch] list-disc space-y-1.5 pl-5 leading-6 text-text-muted marker:text-accent"
        >
          {texts.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
        {'highlights' in texts && (
          <ul
            aria-label={about.highlightsLabel}
            className="mt-5 flex flex-wrap gap-x-8 gap-y-4"
          >
            {texts.highlights.map(({ value, label }) => (
              <li key={value} className="flex flex-col">
                <span className="text-2xl font-semibold whitespace-nowrap text-accent">
                  {value}
                </span>
                <span className="text-sm text-text-muted">{label}</span>
              </li>
            ))}
          </ul>
        )}
        <ul
          aria-label={about.skillsLabel}
          className="mt-5 flex flex-wrap gap-2"
        >
          {texts.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-accent"
            >
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}
