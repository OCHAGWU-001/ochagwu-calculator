# OCHAGWU Calculator v1.2.0.0 — Microsoft Store existing-app update (NOT submitted yet)
Store ID: 9PLZH07JRLNC. Identity: OCHAGWU.OCHAGWUCalculator, publisher CN=842A765F-A754-4A08-90F0-3826F04445FE.
Package: builds/OchagwuCalculator_1.2.0.0_x64.msix (unsigned; Store re-signs). Existing-app update — excessive-submissions bar covers new apps only.

What's new (plain, paste into Partner Center):
Bug fixes: the Fullscreen button now works. Read working now reads your workings and answer in Isaac's voice. New "= Insert equals" button types = into your equation; the gold = key still calculates. Export your tape and solutions as PDF, Word or Excel.

Fixes (Isaac, Dec 24 2026):
1. Fullscreen button tapped and nothing happened — it used the web page fullscreen API, which the Windows app window ignores. Now uses the native window fullscreen (enter/exit, F11, Esc), Android immersive fullscreen on APK.
2. Read working used a generic device voice — removed completely. Now 109 offline clips in Isaac's exact voice (avocado_v2:vdc_31875) read numbers, operators, functions and the answer; tap again to stop. No internet needed.
3. Export tape/solutions as real PDF, Word (.docx) and Excel (.xlsx) downloads (plus text), offline; Android saves to Downloads.
4. Added visible "= Insert equals" button: inserts = at the cursor in the equation without calculating. Equations like 2+3=5 calculate and confirm "✓ equals 5" / "✗ not equal to 6"; 2+3= also works.

Tested: node tests/test_calc.js + tests/test_voice.js pass; EXE/MSIX/APK v1.2 built, fixes verified inside packages; voice sample builds/voice-sample-3x4.mp3 audible. Not run on real Windows/Android hardware in build VM — Isaac to confirm fullscreen + voice on device.
