# SIOM AI Solutions — Official Website

A static, multi-page marketing and lead-generation website for SIOM AI Solutions, including an interactive scripted AI assistant demo. No build step, no dependencies — just HTML, CSS, and JavaScript.

## Project Structure

```
siom-ai-solutions-website/
  index.html                     Home
  company-overview.html          Mission, vision, core values, capabilities
  about.html                     Company story, culture, team overview
  organizational-structure.html  Org chart (zoomable), leadership, departments
  services.html                  12 service offerings
  industries.html                8 industries served
  ai-solutions.html              8 AI solution categories
  assistant.html                 Interactive SIOM AI Assistant chat demo
  book-consultation.html         Consultation request form
  contact.html                   Contact form, emails, location, social links
  404.html                       Custom "page not found" page
  sitemap.xml
  robots.txt
  assets/
    images/
      logo.png                   Real company logo
      ai-assistant.png           SIOM AI Assistant preview (Home, AI Solutions, Assistant page)
      ai-consulting.png          SIOM AI Clinic Appointment Setter demo (Home hero)
      who-we-are.jpg             Team photo (Home)
      our-story.jpg              Team photo (About)
      company-history.jpg        Team photo (About)
      org-chart.png              Real organizational chart
      placeholders/              Reserved for future real imagery
    css/styles.css                Shared design system (tokens, components)
    js/main.js                    Shared behavior (nav, scroll reveal, accordion, generic form submission)
    js/assistant.js                SIOM AI Assistant chatbot logic (assistant.html only)
```

## Running Locally

No installation needed — just open `index.html` in any modern browser. For best results (so relative paths and `localStorage` behave consistently), serve it from a local server, e.g.:

```
npx serve .
```

or Python's built-in server:

```
python -m http.server 8080
```

## Content/Asset Notes

- **Logo, org chart, and six photos** are real brand assets, already copied into `assets/images/` (see structure above for what each one is used for).
- **Remaining placeholder blocks** (dashed peach boxes) mark spots that still need real imagery later. Swap by replacing the `.placeholder-block` markup with a `.feature-photo` block containing an `<img>` (see any already-replaced section, e.g. Home's hero, for the pattern).
- Before launch, update the placeholder domain `https://www.siomaisolutions.com/` in `sitemap.xml`, `robots.txt`, and the JSON-LD on `index.html` to your real domain.

## Email Delivery Setup

**Important:** GitHub Pages (and Netlify/Vercel as static hosts) only serve files — they cannot run server code to send email. Both the **Contact** form and **Book a Consultation** form submit to [Formspree](https://formspree.io), a third-party service that receives the POST request and forwards it to your inbox.

Both forms are already wired to the live endpoint `https://formspree.io/f/mvkaeero`. The forms use a custom fetch-based AJAX submission (in `assets/js/main.js` and inline in `book-consultation.html`) rather than Formspree's `@formspree/ajax` helper library, since the site already has its own hand-built validation, success, and error states that match the rest of the design system — only the `action` endpoint needed to point at Formspree.

### If you ever need to change the receiving email or form
1. Go to [formspree.io](https://formspree.io) and sign in to the account that owns this form.
2. Update the notification email under the form's settings, or create a new form and copy its new endpoint (`https://formspree.io/f/xxxxxxx`).
3. If using a new endpoint, replace it in **two places**:
   - `contact.html` → the `<form data-validate action="...">` tag
   - `book-consultation.html` → the `<form id="consultForm" ... action="...">` tag
4. Test both forms live. Formspree's free tier includes a limited number of submissions per month; check their pricing if you expect higher volume.

Both forms also include an invisible honeypot field (`_gotcha`) to cut down on spam bots, and a `_subject` field so submissions arrive in your inbox with a clear subject line.

The Book a Consultation form still also saves a copy of each submission (with its generated reference number) to the visitor's browser `localStorage` (key `siom_leads_v1`) as a demo-only local log. This is not a substitute for the email notification and is not visible to you remotely.

## Deployment Recommendations

### GitHub Pages
1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**, set the source branch to `main` (root), and save.
3. (Optional) Add a custom domain via a `CNAME` file in the repo root.
4. `404.html` at the repo root is picked up automatically by GitHub Pages for any unmatched URL — no extra configuration needed.

### Netlify
- **Quick option:** drag and drop this folder into the Netlify dashboard's deploy area.
- **Git-based:** connect the repository in Netlify; no build command is needed since this is a static site (leave the build command blank, publish directory = `/`).
- The Formspree setup above (see "Email Delivery Setup") works fine on Netlify as-is. If you'd rather use Netlify's own built-in Forms instead of Formspree, remove the `action`/`method` attributes from the two `<form>` tags, add `data-netlify="true"` and a matching `name` attribute to each, and re-point the submit handlers in `main.js` / `book-consultation.html` to Netlify's form endpoint conventions.

### Vercel
- Run `vercel --prod` from this folder using the Vercel CLI, or import the Git repository in the Vercel dashboard.
- No framework preset is needed — select "Other" / static output.

## Accessibility & SEO

- Semantic landmarks (`header`, `nav`, `main`, `footer`) and one `<h1>` per page.
- Unique `<title>` and meta description per page, plus Open Graph tags.
- `sitemap.xml` and `robots.txt` included at the root.
- `Organization` JSON-LD structured data on the homepage.
