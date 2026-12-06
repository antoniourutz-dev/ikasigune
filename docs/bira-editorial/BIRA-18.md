# BIRA-18 — Biraren liburutegia

## Verified source inventory (2026-12-06)

- Drive spreadsheet: Berria - Iritzi artikuluak - Fitxategi nagusia, TESTU_OSOA tab (gid=212). 175 nonempty paragraph rows; 58 unique articles, 52 Berria, 6 Deia. No article full text copied to the repository or published.
- Sustrai Irakurmena repository commit 80706d8ad161a30a529158e64234bd7f0777ca85, gramatika/gramatika.js uses public_editorial_grammar_entries and seven associated detail views. Live Lexikoa has 115 B2/C1 editorial entries; public view has 102 (56 B2, 46 C1). Public readability is not equivalent to independent linguistic or child-age approval.
- Private bira_editorial.library_sources contains 173 references; RLS enabled and grants revoked. Source and age/rights notes stay private. Existing source tables and Drive are read-only.

## Library UX

Home card and navigation lead to the independent library (grammar / articles / stories). Search by title, grammar example, reading text, or glossary; filter by topic. The original 42 notebook cards and 45 narrative passages are reused directly from the existing runtime data, not duplicated. Reader uses plain React text, font-size controls and vocabulary, with direct grammar consultation and return navigation. Library reading itself earns no XP and does not complete or score a mission; visiting the library while a question is active marks help.

## New candidate revision in Supabase

Revision 0454860d263027272888ada73a7ffe66784f75c6 (227 rows) preserves all 217 prior private records and adds:
- 6 child-oriented grammar cards: comma in lists, colon, reason -(e)lako, purpose -tzeko, comparison baino...-ago, time -(e)nean. Based on existing six approved source entries, with original examples; new child adaptations remain pending.
- 4 original thematic readings: Neguko argia (NEG), Lagun baten laguntza (LAG), Eskolako baratzea (LAN), Koaderno baten bidaia (IDA). Inspired by general themes of source articles, not translations, summaries, or verbatim reproduction. Source locator remains private; no original article hyperlink attached until age and rights review. All 227 review rows pending, no publication.

Migration bira_library_sources_and_reading_catalog_v1 extends the existing catalog kind and publication guard to include library_reading. Runtime validation checks reading schema, links to existing grammar, safe publisher URLs, no private fields, contiguous ordinals. Candidate intake accepts library_reading; the data contract allows articles to be added without modifying UI code, once the published remote catalog is enabled. No actual first remote publication or production deployment in this phase.

Important: the library displays the existing authored development catalog in embedded mode. The four new reading candidates and six new grammar cards are stored in Supabase only; they are not yet visible to students. A real external press link requires specific age/content/rights review. No blanket import of adult editorial texts. A release must pass the existing approval gate and client compatibility validation; amendments to prior immutable rows require migration, not overwrite.
