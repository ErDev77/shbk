# SheetBake

Micro-SaaS: clean supplier price lists in the browser. Next.js (App Router) + TypeScript + Tailwind CSS v4.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

- `/` landing page, `/app` converter (try `/app?sample=1`)
- `lib/csv.ts` all parsing and pricing logic, no UI
- `app/app/Converter.tsx` the converter UI
- Recipes are saved in localStorage for now. Next: Supabase auth, XLSX via SheetJS, Lemon Squeezy billing.
