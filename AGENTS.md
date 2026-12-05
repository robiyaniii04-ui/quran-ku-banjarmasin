<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Qur'an text: surah list + Al-Fatihah, Yasin, Al-Kahf, Al-Mulk are bundled JSON in `src/data/`; other surahs load from the equran.id v2 API in the route loader (`src/lib/quran.ts`). Why: favourites work offline, full Kemenag text/audio without a backend.
- Prayer times are computed locally with `adhan` (Kemenag angles + ihtiyat) and always formatted in Asia/Makassar (`src/lib/prayer.ts`). Why: no network dependency and correct for users in any device timezone.
- User settings (theme, city, bookmarks, last read, reminders, tasbih) live in localStorage via `usePersisted` (`src/lib/storage.ts`); time-dependent UI renders only after mount (`useNow`). Why: no accounts needed and no hydration mismatches.
- Dummy authentication uses validated localStorage accounts with salted PBKDF2 password hashes and a separate local session in `src/lib/auth.ts`; it is not production authentication. Why: the requested prototype works without a backend and avoids storing plaintext passwords.
- Gate application content in the root with hydration-safe local session checks; `/login` and `/register` render outside AppShell, while signed-in users and guests retain the existing shell. Why: login opens first without changing existing content routes or reading browser storage during SSR.
