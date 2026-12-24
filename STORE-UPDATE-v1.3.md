# OCHAGWU Calculator v1.3.0.0 — Microsoft Store existing-app update (NOT submitted yet)

Package: builds/OchagwuCalculator_1.3.0.0_x64.msix (unsigned; Store re-signs).
Supersedes the unsubmitted v1.2 package — submit v1.3 instead.

What's new (plain):
"Bug fixes: the Fullscreen button now works. Read working now reads your workings and answer in Isaac's voice. New '= Insert equals' button types = into your equation; the gold = key still calculates. Export your tape and solutions as PDF, Word or Excel. Live currency rates fixed — the app now connects to ExchangeRate-API and Frankfurter for today's rate and clearly labels saved or offline rates with their date. New calculator icon."

Live-rate root cause fixed in v1.3: Android had no INTERNET permission and the
MSIX had no internetClient capability, so the fetch could never succeed and the
old bundled rate (1 USD = ₦1,550) stayed silently. Both permissions added;
fetch uses cache:'no-store', validates both sources, timestamps the cache, and
labels stale/saved/snapshot rates with age. Bundled snapshot updated to
24 December 2026 (1 USD = ₦1,398.92, ExchangeRate-API).
Icon: original graphing-calculator design (parabola screen, keypad, gold equals),
distinct from OCHAGWU Invoice; all Store/Android/Windows sizes regenerated.
