# Code guide

Where things are, and how to change them. It takes about 10 minutes to read. To change one thing, go straight to its [recipe](#recipes).

**You cannot break the live site from your computer.** Visitors only see what is merged into `main`. Until then, every change can be undone.

## Before you change anything

1. Check the Node version with `node -v`. It must start with `v26`. If not, run `nvm use`. With an older Node, the tests stop with a `SyntaxError` before they start.
2. Install the packages:

   ```bash
   pnpm install
   ```

3. Create a branch. The name is `<type>/<issue number>-<short-name>`:

   ```bash
   git switch -c docs/123-my-change
   ```

4. Start the site and leave it running:

   ```bash
   pnpm dev
   ```

   Open `http://localhost:3000/pt` or `http://localhost:3000/en`. The page updates when you save a file.

**To see what you changed:** `git diff`.

**To undo one file:** `git restore <file>`. It goes back to the last commit, and your edits in that file are lost.

**Before you commit**, run these one at a time, in a second terminal:

```bash
pnpm format
pnpm lint
pnpm typecheck
pnpm test
```

## Map

### `src/`: the site

| Folder                           | What is there                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `src/app/`                       | The global colours (`globals.css`), the site icon, `robots.txt` and the sitemap                         |
| `src/app/[lang]/`                | The home page, the layout around every page, and the titles and images for sharing                      |
| `src/app/[lang]/dictionaries/`   | The interface texts: `pt.json` and `en.json`                                                            |
| `src/app/[lang]/cases/[slug]/`   | The page of one case study. The same file draws all of them                                             |
| `src/app/[lang]/page-not-found/` | The 404 page                                                                                            |
| `src/assets/`                    | The profile photo                                                                                       |
| `src/components/layout/`         | Parts around the content: header, footer, menus, language and theme buttons                             |
| `src/components/ui/`             | Small shared pieces: section, titles, buttons, dialog, dropdown menu, icons                             |
| `src/content/`                   | The content as data: cases, pinned repositories, technologies, jobs, links                              |
| `src/content/cases/`             | The case studies: one file for each, and their order in `index.ts`                                      |
| `src/content/diagrams/`          | The drawings of the case studies                                                                        |
| `src/lib/`                       | Small helpers: environment variables, site address, language cookie, number format                      |
| `src/sections/`                  | One folder for each section of the home page: `hero`, `cases`, `projects`, `about`, `stacks`, `contact` |

One file sits outside these folders: `src/proxy.ts`. It chooses the language and handles unknown addresses.

Two folder names look strange. `[lang]` stands for `pt` or `en`. `[slug]` stands for the name of a case in the address. In the terminal, put quotes around paths with brackets.

The résumé PDFs are not in `src/`. They are in `public/cv/`.

### `tests/`: the safety net

| Folder           | What is there                                                                 |
| ---------------- | ----------------------------------------------------------------------------- |
| `tests/unit/`    | Fast tests, without a browser. The folders mirror `src/`                      |
| `tests/e2e/`     | Tests that open the site in a real browser                                    |
| `tests/support/` | Helpers for the tests: sample data and fake versions of the external services |

## The path of a page

What happens when someone opens `/pt`:

1. `src/app/[lang]/layout.tsx` prepares the outer page: language, fonts, colours and theme.
2. `src/app/[lang]/page.tsx` builds the content. It puts the sections in order, and is the best file to read first.
3. `src/app/[lang]/dictionaries.ts` loads the texts from `dictionaries/pt.json`. The page passes them to each section as `dict`.
4. Each section, such as `src/sections/hero/hero.tsx`, draws its part. It takes texts from `dict` and data from `src/content/`.
5. The Projects section also asks GitHub for the pinned repositories.

This work does not happen on every visit. The page is built when the site is deployed, and refreshed at most once an hour. Visitors receive a page that is ready.

The address `/` goes through `src/proxy.ts` first, which redirects to `/pt` or `/en`. Case pages also go through it, and then to `src/app/[lang]/cases/[slug]/page.tsx`.

## Where each text lives

- **`src/app/[lang]/dictionaries/`** has the interface: buttons, titles, the hero, the About section, form messages. Each language has its own file.
- **`src/content/`** has the items of a list: case studies, repository cards, technologies, jobs. In cases and repository cards, the two languages sit side by side, as `pt` and `en`.

Not sure? Copy a few words from the site and search:

```bash
git grep -n "Used before" -- src tests
```

The result shows the file and the line. If a file in `tests/` also appears, a test may expect that exact text.

## Recipes

Start from a new branch, with `pnpm dev` running. Keep both languages equal in meaning.

### Change a text

1. Find the text with `git grep`, as above.
2. In a dictionary, open **both** `src/app/[lang]/dictionaries/pt.json` and `en.json`.
3. Change only the text to the right of the `:`. Keep the quotes, the comma and the name on the left. Keep parts such as `{count}` and `{email}`: the site replaces them.
4. If a test has the old text, change it there too.
5. Look at `/pt` and `/en`, then check:

   ```bash
   pnpm typecheck
   pnpm test
   ```

Some texts are copied in `tests/e2e/`, such as the hero and the footer. The two commands above do not notice that. The search in step 1 does.

A new number in the About section fails a test on purpose. If the number is true, add it to `tests/support/about-numbers.ts`.

### Edit, reorder or add a case study

Each case has its own file in `src/content/cases/`. The file has the name of its `slug`, the name in the address: `/pt/cases/certificate-issuing` comes from `certificate-issuing.ts`.

**Edit:** open the file of the case, then change `pt` and `en`.

**Reorder:**

1. Open `src/content/cases/index.ts`. In the `cases` list, at the end, move the line of the case. The order of the list is the order on the site. The first four are visible, and the others are behind "See more".
2. Put the slugs in the same order in `tests/unit/content/cases.test.ts`.

**Add:**

1. Copy a file in `src/content/cases/` and give the copy the name of the new slug: small letters, numbers and hyphens only. `certificate-issuing.ts` is a good model, because it has no diagram.
2. In the new file, change the `slug`, the name after `export const` and every text. For the slug `my-new-case`, the name is `myNewCase`.
3. Open `src/content/cases/index.ts`. Copy an `import` line and change it, then add the name to the `cases` list, where the new case should appear.
4. Add the slug to the list in `tests/unit/content/cases.test.ts`, in the same position.
5. Add its address to `lighthouserc.cjs`, so the speed check covers it.
6. Add it to the list in `README.md`.

The page, the card, the sitemap and the "Next case" link appear on their own. `limits`, `diagram` and `result.highlight` are optional.

**Check:** with `pnpm dev` still running, use a second terminal:

```bash
pnpm test cases
BASE_URL=http://localhost:3000 pnpm test:e2e tests/e2e/site-cases.spec.ts
```

The second command opens every real case in a browser.

### Add a technology to Stacks

1. Find the logo. For Prisma, the name is `siPrisma`:

   ```bash
   node -p "const { siPrisma: i } = require('simple-icons'); [i.slug, '#' + i.hex]"
   ```

   It prints the slug and the brand colour. An error means that there is no logo with that name.

2. With a logo, open `src/sections/stacks/icons.ts`. Add `siPrisma` to the import, and a `prisma: fromSimpleIcons(siPrisma),` line to `icons`.
3. Open `src/content/stacks.ts`. Copy an entry of the same category and change it. `level` is `daily` or `usedBefore`. Without a logo, use `slug: null` and `color: null`.
4. Add the name to the lists in `tests/unit/content/stacks.test.ts`. A technology without a logo goes in two lists: its category, and the names without a logo.
5. For `usedBefore`, the closed line says "and N more". Update that number in `tests/unit/sections/stacks/format-preview.test.ts` and `tests/e2e/stacks.spec.ts`.
6. Check:

   ```bash
   pnpm test stacks
   pnpm test:e2e tests/e2e/stacks.spec.ts
   ```

Two failures are common here:

- **`on hover`, "expected 1.65… to be greater than or equal to 3"**: the brand colour is hard to see in that theme. Use a lighter one for `dark`, or a darker one for `light`. If the brand colour is readable, the test asks you to keep it.
- **`third-party notices`**: that logo has its own licence. Add a row to `THIRD_PARTY_NOTICES.md`.

### Change the extra content of a pinned repository

The list of repositories, their stars and their language come from GitHub. To change **which** ones appear, change the pins on your GitHub profile. The site follows within an hour, without a deploy.

The rest of the card is in `src/content/projects.ts`:

1. Find the repository by its exact GitHub name, such as `'go-s3-upload-api'`.
2. Change the texts, `links` or `topics`. Only `description` is required. A repository without an entry shows its GitHub description.
3. Check:

   ```bash
   pnpm test projects
   pnpm test:e2e tests/e2e/projects.spec.ts
   ```

On your computer, the section is empty unless `.env.local` has a `GITHUB_TOKEN` (see `.env.example`). That is normal. Without a token, look at the cards in the preview of the pull request.

A topic only appears if the repository also has it on GitHub. A link can only point to that same repository.

### Replace a résumé PDF

1. Put the new file in `public/cv/`, over the old one. **Keep the same name:** `vinicius-noma-fullstack-pt.pdf` or `vinicius-noma-fullstack-en.pdf`. No code changes.
2. Check that it is a real PDF:

   ```bash
   pnpm test cv-files
   ```

3. Open `http://localhost:3000/cv/vinicius-noma-fullstack-pt.pdf` and read it. The test does not check the content or the language.

The repository is public, and so is every old version of the file. Check for private data **before** you commit.

### Change a colour

1. Open `src/app/globals.css`. `:root` is the light theme and `.dark` is the dark theme. Each colour has a name, such as `--accent`.
2. Change the value, in the `#0f766e` format. Look at both themes: the same colour rarely works in both.
3. If you changed a **dark** colour, make the same change in `src/app/[lang]/og-colors.ts` (the images for sharing). For `--bg` or `--accent`, change `src/app/icon.svg` too.
4. Check:

   ```bash
   pnpm test stacks
   pnpm test:e2e tests/e2e/a11y.spec.ts
   ```

The second command matters most: it finds text that is hard to read. The unit tests alone let a bad `--accent` pass.

Components never use a colour value. They use its name, as in `text-accent` or `bg-surface`. So one change here reaches the whole site.

### Change the look of a section, a title or a button

These looks are shared. Change one in `src/components/ui/`, and it changes everywhere on the site.

| To draw                                                 | Use            | File             |
| ------------------------------------------------------- | -------------- | ---------------- |
| A section of the home page, with its width and top line | `Section`      | `section.tsx`    |
| The title of that section                               | `SectionTitle` | `section.tsx`    |
| A small uppercase heading, such as "Experience"         | `Subheading`   | `subheading.tsx` |
| A button, or a link that looks like one                 | `Button`       | `button.tsx`     |

- **`Section`** takes an `id`, such as `about`. The title inside needs the same name with `-title`: `about-title`. The hero and the title of Contact look different on purpose, so they have their own classes.
- **`Subheading`** is an `<h3>`. For an `<h2>`, add `as="h2"`.
- **`Button`** is a link when it has an `href`, and a button when it does not. It always needs two choices:
  - `variant`: `filled` for the main action, `outline` for the others. On a grey background (`bg-surface`), use `outlineOnSurface`, or the hover does not show.
  - `size`: `large` for the main buttons of a page, `medium` inside a card, `small` in the header and next to a text.

Use `className` only for margins, as in `className="mt-8"`. A colour or a size there may not win over the shared one.

Two places cannot use `Button`, so they take only its classes: the résumé menu (`buttonClass`) and "See more" in Cases (`buttonVariants`). Both follow a change in `button.tsx`.

**Check:** look at the home page, a case and an unknown address such as `/en/nope`, in both themes and on a narrow window. Then run:

```bash
pnpm test:e2e
```

## Before you add code

- **Look for an existing component before you write classes.** The shared looks are in `src/components/ui/`, and [this table](#change-the-look-of-a-section-a-title-or-a-button) says when to use each one.
- **One file, one job.** If you need "and" to say what a file does, split it. `src/sections/contact/` is an example: the form, one field, the success message and the Turnstile widget have a file each.
- **Comments say why.** The code already says what it does.
- **Repeat something twice before you make it shared.** A shared piece with a single use is only one more file to read.
- **Update this guide when a file it names moves.** To find the mentions, run `git grep -n "<file name>" -- docs`.

`pnpm lint` checks two limits, and a pull request does not pass without them. They do not apply to `src/content/` and `tests/`.

| Message                           | What to do                                                                              |
| --------------------------------- | --------------------------------------------------------------------------------------- |
| `File has too many lines`         | The file passed 250 lines. Move one of its jobs to a new file in the same folder        |
| `Do not nest ternary expressions` | There is a `? :` inside another `? :`. Use an `if` with `return` for the first question |

## The hard parts

You rarely need to change these. This is enough to not be afraid of them.

### `src/proxy.ts`

It runs before some pages and answers one question: where should this visitor go?

- `/` redirects to a language: the one the visitor chose before, then the browser's, then English.
- The address of a real case continues to its page. It checks the list in `src/content/cases/index.ts`, so a new case needs no change here.
- Any other address shows the 404 page in the right language.

The strange line at the end, `matcher`, lists the addresses that go through this file. `/pt` and `/en` skip it, so they stay fast. **Only a new kind of page needs a change here**, for example `/pt/blog`. Without it, that page would show the 404.

Check with `pnpm test proxy`.

### The diagrams

The files in `src/content/diagrams/` draw with SVG: boxes, lines and texts placed by numbers. `x` goes to the right and `y` goes **down**. The shared pieces, such as `Arrow` and `Diamond`, are in `shapes.tsx`.

- To change a word, edit `labels` at the top of the file. Text does not wrap: each item of the list is one line, so keep it short.
- Change the description in the same file too. It is the caption, and what screen readers read.
- To move a box, change its numbers and look at the page. Lines may need to move as well.

Check with `pnpm test diagrams`. Each diagram has a test with a list of its steps, called `steps`. If you change a word of a step, change it in three places: the labels, the description and that list. The test does not see if two boxes overlap. Look at the page for that.

### The sample cases in the e2e tests

The e2e tests do not show your real cases. They use invented ones, such as "Fixture case Alpha", from `tests/support/cases-fixture.tsx`. This way, editing a real case does not break the layout tests.

The swap happens in `next.config.ts`, only when `E2E_CASES_FIXTURE` is `1`. `playwright.config.ts` sets it. The live site never does.

If you add a required field to the type of a case (`src/content/cases/types.ts`), add it to the sample cases too. `pnpm typecheck` reminds you.

`tests/e2e/site-cases.spec.ts` is the exception: it checks the real cases. It needs a running site, given in `BASE_URL`. Without it, its tests appear as "skipped", which is normal.

### The Turnstile widget

Turnstile is Cloudflare's check against robots in the contact form. It has two halves:

1. **In the browser**, the widget loads when the visitor first enters the form. If the visitor is not a robot, it gives the form a code that works once.
2. **On the server**, the site asks Cloudflare if the code is valid. Without a valid code, no message is sent.

It draws itself outside React, so the form has to create it, reset it after each attempt and remove it. That is why the code looks unusual. All of it is in `src/sections/contact/`.

Each half has a key, described in `.env.example`. Without the public key, the site shows your e-mail address instead of the form. This is what you see on your computer, and it is normal. The tests use a fake widget and never send a real e-mail.

## How the tests protect you

| Kind | Command         | Time             | What it protects                                                                             |
| ---- | --------------- | ---------------- | -------------------------------------------------------------------------------------------- |
| Unit | `pnpm test`     | A few seconds    | Both languages complete, lists and order, colours of the logos, PDFs, form rules, proxy      |
| e2e  | `pnpm test:e2e` | A minute or more | What a visitor sees: links, menus, keyboard, themes, phone sizes, readable colours, the form |

The first time, and after a Playwright update, the e2e tests need a browser:

```bash
pnpm exec playwright install chromium
```

Without it, almost every e2e test fails with `Executable doesn't exist`. Your change is not the cause.

**A pull request runs the unit tests, but not all the e2e tests.** It runs only the accessibility and real-case ones, and Lighthouse. So run `pnpm test:e2e` on your computer when you change something visible.

### Run a single file

```bash
pnpm test cv-files
pnpm test:e2e tests/e2e/hero.spec.ts
```

For unit tests, any part of the path works: `pnpm test stacks` runs every file with "stacks" in its path.

Do not run `pnpm typecheck` during an e2e run. Both write to the same folder, and the typecheck can fail for no real reason.

### Read a failure

This is what appears if you swap the first two cases and forget the test:

```text
FAIL  tests/unit/content/cases.test.ts > the site cases are in the order of the home page

- Expected
+ Received

  [
-   "latam-payment-rails",
    "webhook-idempotency",
+   "latam-payment-rails",
```

Read it in this order:

1. **The `FAIL` line** gives the file and a sentence that says what should be true.
2. **`- Expected`** is what the test wants. **`+ Received`** is what the site has now.
3. **Decide who is right.** If you wanted this change, update the test. If you did not, the test found a mistake: fix the site.

Never change a test only to make it pass. First say, in one sentence, why the old expectation is no longer true.

In an e2e failure, look for `Locator:`. It says what the test searched for on the page. `element(s) not found` often means that a text changed. `color-contrast` means that a text is hard to read, and the message gives the two colours.

`pnpm typecheck` can print very long messages. Look for the end of a sentence such as `Property '"education"' is missing`. Here, `education` is in `pt.json` but not in `en.json`.

Stuck? `git diff` shows everything you changed. Undo one file with `git restore <file>` and run the check again.
