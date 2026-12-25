import unittest

from memory_sync import ReviewNeeded, plan

BASE = ('# SnapPanel\n\n## Shared project memory\n\n'
        '- Controls — Original layout.\n- Tray — Bench check pending.\n\n'
        '## Start a new session\n\nOther context.')
NOTION = BASE.replace('Start a new session', 'Sync checkpoint') + '\nPersonal notes.'


class TestMemorySync(unittest.TestCase):
    def test_noop_and_private_notes(self):
        result = plan(BASE, BASE, NOTION)
        self.assertFalse(result['update_github'] or result['update_notion'])
        self.assertNotIn('Personal', str(result))

    def test_two_directions(self):
        outgoing = plan(BASE, BASE.replace('Original', 'New'), NOTION)
        self.assertEqual((outgoing['update_github'], outgoing['update_notion']), (False, True))
        incoming = plan(BASE, BASE, NOTION.replace('Original', 'New'))
        self.assertEqual((incoming['update_github'], incoming['update_notion']), (True, False))
        self.assertEqual(outgoing['block'], incoming['block'])

    def test_independent_changes_and_retry(self):
        public = BASE.replace('Original', 'New')
        notes = NOTION.replace('pending.', 'complete.')
        result = plan(BASE, public, notes)
        self.assertTrue(result['update_github'] and result['update_notion'])
        self.assertIn('New layout.', result['block'])
        self.assertIn('check complete.', result['block'])
        written = public.replace('pending.', 'complete.')
        retry = plan(BASE, written, notes)
        self.assertFalse(retry['update_github'])
        self.assertTrue(retry['update_notion'])

    def test_append(self):
        notes = NOTION.replace('## Sync checkpoint', '- Fans — Check clearance.\n\n## Sync checkpoint')
        self.assertIn('Fans — Check clearance.', plan(BASE, BASE, notes)['block'])

    def test_conflict(self):
        with self.assertRaises(ReviewNeeded):
            plan(BASE, BASE.replace('Original', 'Left'), NOTION.replace('Original', 'Right'))

    def test_missing_or_unsafe(self):
        for bad in ['', NOTION + NOTION, NOTION.replace('## Sync checkpoint', ''),
                    NOTION.replace('- Controls — Original layout.', ''),
                    NOTION.replace('Controls', 'Tray'), NOTION.replace('Original', '/Users/example'),
                    NOTION.replace('Original', 'https://example.org'),
                    NOTION.replace('Original', 'api key'), NOTION.replace('Original', 'me@example.org')]:
            with self.subTest(bad=bad), self.assertRaises(ReviewNeeded):
                plan(BASE, BASE, bad)


if __name__ == '__main__':
    unittest.main()
