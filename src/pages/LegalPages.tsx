import { Link } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo'
import { Breadcrumbs } from '../components/common/Breadcrumbs'

function LegalShell({ title, path, children }: { title: string; path: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: title }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-ink-400">Last updated: 15 January 2026</p>
      <div className="cn-prose mt-6 space-y-4">{children}</div>
    </div>
  )
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-4 text-xl font-bold text-ink-900 dark:text-white">{children}</h2>
}

export function PrivacyPage() {
  useSeo({ title: 'Privacy Policy | CalcNova', description: 'How CalcNova handles data: nothing you enter is sent to a server. Details on localStorage, cookies and third parties.', path: '/privacy' })
  return (
    <LegalShell title="Privacy Policy" path="/privacy">
      <p>
        CalcNova is built so that your calculations stay on your device. This policy explains exactly what is stored and what is not.
      </p>
      <H2>What we do not collect</H2>
      <p>
        We do not collect the values you enter into any calculator. There is no backend server that receives them, no analytics service, no advertising network, no third-party tracking pixels and no user accounts.
      </p>
      <H2>What is stored on your device</H2>
      <p>
        The app saves a few preferences in your browser's localStorage so it works the way you left it: your light or dark theme choice, calculators you marked as favorites, a list of recently used calculators, and the theme setting. These stay on your device, are never transmitted, and are removed if you clear your browser data.
      </p>
      <H2>Cookies</H2>
      <p>
        CalcNova sets no cookies.
      </p>
      <H2>Shareable links</H2>
      <p>
        When you calculate, the values you entered are written into the page URL so you can share or bookmark the result. That URL is handled entirely by your browser. If you copy a shared link and send it to someone, the values in it become visible to them — so avoid sharing links that contain sensitive numbers.
      </p>
      <H2>Offline use</H2>
      <p>
        CalcNova is a progressive web app. A service worker caches the site's own files so it can work offline. It only caches files from this site and does not send any data anywhere.
      </p>
      <H2>Hosting</H2>
      <p>
        If you are viewing CalcNova on a publicly hosted domain, the hosting provider may keep standard server access logs (IP address, time, requested URL) as any web server does. We do not add any tracking of our own.
      </p>
      <H2>Children</H2>
      <p>
        CalcNova is a general-purpose tool and does not knowingly collect any personal information from anyone, including children.
      </p>
      <H2>Changes</H2>
      <p>
        If this policy changes, the updated date at the top of this page will change. See also our <Link to="/terms" className="font-medium text-brand-600 underline dark:text-brand-300">Terms of use</Link> and <Link to="/disclaimer" className="font-medium text-brand-600 underline dark:text-brand-300">Disclaimer</Link>.
      </p>
    </LegalShell>
  )
}

export function TermsPage() {
  useSeo({ title: 'Terms of Use | CalcNova', description: 'The terms for using CalcNova calculators: free for personal and commercial use, provided as-is, no warranty.', path: '/terms' })
  return (
    <LegalShell title="Terms of Use" path="/terms">
      <p>By using CalcNova you agree to these terms. They are short on purpose.</p>
      <H2>Free to use</H2>
      <p>
        CalcNova is free for personal, academic and commercial use. You may link to any calculator page. You may not present CalcNova or its content as your own, or resell it as a service without permission.
      </p>
      <H2>Provided as-is</H2>
      <p>
        The calculators are provided for information and general estimation. While we test every formula and take accuracy seriously, we make no warranty that results are complete or error-free, or that they fit a particular purpose.
      </p>
      <H2>Your responsibility</H2>
      <p>
        You are responsible for checking results before relying on them for financial, medical, legal, construction or academic decisions. Where a decision carries risk, confirm with a qualified professional or the official source.
      </p>
      <H2>Acceptable use</H2>
      <p>
        Do not attempt to break, overload or abuse the service, or to use automated means that degrade it for other users.
      </p>
      <H2>Limitation of liability</H2>
      <p>
        To the extent permitted by law, CalcNova is not liable for any loss or damage arising from use of the site or reliance on its results.
      </p>
      <H2>Changes</H2>
      <p>
        These terms may be updated; the date at the top will change when they are. Continued use after a change means you accept the updated terms.
      </p>
    </LegalShell>
  )
}

export function DisclaimerPage() {
  useSeo({ title: 'Disclaimer | CalcNova', description: 'CalcNova calculators provide general estimates and are not financial, medical, legal or engineering advice.', path: '/disclaimer' })
  return (
    <LegalShell title="Disclaimer" path="/disclaimer">
      <p>
        The calculators on CalcNova are tools for general information and estimation. They are not a substitute for professional advice.
      </p>
      <H2>Finance and tax</H2>
      <p>
        Interest, EMI, SIP, GST and income tax calculators use standard formulas and published rates. Actual amounts depend on your lender, your state, your tax situation and the date. Tax rules change; check the official Income Tax Department or GST portal before filing or paying.
      </p>
      <H2>Health</H2>
      <p>
        BMI and calorie calculators give population-level estimates for healthy adults. They are not a diagnosis and do not account for medical conditions, medication, pregnancy, or athletes' body composition. Talk to a qualified doctor or dietitian before acting on the result.
      </p>
      <H2>Construction</H2>
      <p>
        Material estimates are typical quantities with standard wastage allowances. Real requirements depend on the site, the product and the contractor. Structural work must follow a structural engineer's design.
      </p>
      <H2>Education</H2>
      <p>
        Grade, GPA and attendance calculations follow common conventions, but boards and universities set their own rules. Always confirm with your institution.
      </p>
      <H2>Developer tools</H2>
      <p>
        Encoding and generation tools are for convenience. Base64 is not encryption, and generated passwords should be stored in a password manager.
      </p>
    </LegalShell>
  )
}

export function MethodologyPage() {
  useSeo({ title: 'Methodology — How CalcNova calculates and tests | CalcNova', description: 'How CalcNova implements, tests and documents each calculator: pure functions, unit tests, documented formulas and honest limits.', path: '/methodology' })
  return (
    <LegalShell title="Methodology" path="/methodology">
      <p>This page explains how each calculator is built, tested and documented, so you can judge how far to trust a result.</p>
      <H2>One pure function per calculator</H2>
      <p>
        The calculation logic for each tool is a separate, pure function that takes validated inputs and returns a result object. It has no access to the page, the DOM or the network, which makes it straightforward to test and impossible to quietly substitute a fake result.
      </p>
      <H2>Validation before calculation</H2>
      <p>
        Inputs are validated before the formula runs: required fields must be present, numbers must be numeric, ranges must be respected, and division by zero is blocked with a plain-language message (for example, a zero principal for a percentage change). Invalid input never produces a result.
      </p>
      <H2>Tested with independent expected values</H2>
      <p>
        Every calculator has automated unit tests with expected values worked out independently — by hand, from published tables, or by a second formula. Tests cover the normal case, boundary values (zero, one, the maximum), invalid inputs and the worked example shown on the page.
      </p>
      <H2>Documented formulas</H2>
      <p>
        Each page shows the exact formula used, what each variable means, and a worked example produced by the same function the calculator uses. If the formula is an approximation — for example average months and years in the time converter, or the × 1.54 dry-volume factor for concrete — the page says so.
      </p>
      <H2>Honest limits</H2>
      <p>
        Where a result depends on information a calculator cannot know (a lender's fees, a state's holiday calendar, a person's medical history), the page states the limitation instead of pretending to include it.
      </p>
      <H2>No fabricated data</H2>
      <p>
        Nothing on CalcNova is placeholder content. Calculators are only published once their formula, tests and explanation are complete. There is no random or simulated output anywhere.
      </p>
    </LegalShell>
  )
}
