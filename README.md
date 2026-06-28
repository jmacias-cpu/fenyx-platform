# FENYX v5 Supabase

Esta versión ya está preparada para usar Supabase.

## Qué cambia
- `page.tsx` ya no tiene paciente quemado.
- Carga pacientes desde Supabase si configuras `.env.local`.
- Si no hay Supabase configurado, usa `src/data/mockPatients.ts`.

## Ejecutar

```bash
npm install
npm run dev
```

## Configurar Supabase

1. Crea un proyecto en Supabase.
2. Ejecuta el SQL de:

```text
docs/BASE_DATOS_SUPABASE.sql
```

3. Crea un archivo `.env.local` en la raíz del proyecto con:

```text
NEXT_PUBLIC_SUPABASE_URL=tu_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
```

4. Reinicia:

```bash
npm run dev
```
