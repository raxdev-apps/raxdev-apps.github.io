// RAXDEV · nastavitve strani
// F4: demo -> false in vpišite podatke Supabase projekta (anon ključ je javen, zaščita je v RLS).
export const CONFIG = {
  demo: true,
  contactEmail: 'janez.rakovec28@gmail.com',
  siteUrl: 'https://raxdev-apps.github.io/',
  supabase: {
    url: 'https://aruqrtbptaypfivhpoxe.supabase.co',
    anonKey: 'sb_publishable_QbsHqY8PkpiXXwkLOk9oWg_0AsbT1Gp' // javni publishable ključ (zaščita je v RLS)
  },
  form: {
    rateLimitSeconds: 60   // najmanjši razmik med dvema oddajama iz istega brskalnika
  },
  banner: {
    speed: 28,             // px na sekundo
    resumeAfterTouchMs: 2500
  },
  demoReferralCode: 'RX-7K2Q'
};
