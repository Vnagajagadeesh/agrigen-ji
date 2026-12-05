"""Integrity and honesty checks for AgriGenji AI prototype."""
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class TestAgriGenji(unittest.TestCase):
    def test_required_files_exist(self):
        for rel in ["index.html", "agrigenji.html", "script.js", "style.css", "README.md", "LICENSE", ".gitignore"]:
            self.assertTrue((ROOT / rel).is_file(), f"Missing {rel}")

    def test_no_fake_ml_92_percent_diagnosis_toast(self):
        js = (ROOT / "script.js").read_text(encoding="utf-8")
        self.assertNotIn("detected with 92% confidence", js)
        self.assertIn("api.open-meteo.com", js)

    def test_accessibility_attributes_present(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('aria-label="Toggle navigation menu"', html)
        self.assertIn('aria-live="polite"', html)
        self.assertIn("Rule-Based Prototype", html)

    def test_script_dom_ids_exist_in_html(self):
        import re
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        js = (ROOT / "script.js").read_text(encoding="utf-8")
        ids = set(re.findall(r'getElementById\("([^"]+)"\)', js))
        self.assertTrue(len(ids) >= 15)
        for dom_id in ids:
            self.assertIn(f'id="{dom_id}"', html, f"Missing DOM id in index.html: {dom_id}")

    def test_html_files_in_sync_and_hardened(self):
        idx = (ROOT / "index.html").read_text(encoding="utf-8")
        alt = (ROOT / "agrigenji.html").read_text(encoding="utf-8")
        self.assertEqual(idx, alt, "agrigenji.html should stay in sync with index.html")
        js = (ROOT / "script.js").read_text(encoding="utf-8")
        self.assertIn("AbortController", js)
        self.assertIn("fetchWithRetry", js)
        self.assertIn("Weather-aware timing", js)
        css = (ROOT / "style.css").read_text(encoding="utf-8")
        self.assertIn("prefers-reduced-motion", css)


if __name__ == "__main__":
    unittest.main()
