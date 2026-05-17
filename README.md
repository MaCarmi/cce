# CCE Dashboard

Dashboard contabile per la Comunità Cristiana Evangelica — costruita con Next.js 16, Tailwind CSS e Supabase.

## Setup

### 1. Crea il progetto Supabase

1. Vai su [supabase.com](https://supabase.com) e crea un nuovo progetto
2. Apri l'**SQL Editor** e incolla tutto il contenuto di `supabase/schema.sql`
3. Esegui lo script — crea tabelle, indici, RLS policy e inserisce i 5 utenti

### 2. Configura le variabili d'ambiente

Copia `.env.local.example` in `.env.local` e sostituisci i valori:

```
NEXT_PUBLIC_SUPABASE_URL=https://<tuo-progetto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<tua-anon-key>
```

Trovi questi valori in **Project Settings → API** nel pannello Supabase.

### 3. Abilita Realtime su Supabase

In Supabase: **Database → Replication → supabase_realtime** → abilita la tabella `transactions`.

### 4. Avvia il server di sviluppo

```bash
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000).

## Funzionalità

| Feature | Descrizione |
|---|---|
| **Saldo Attuale** | Calcolato dinamicamente: Patrimonio base + Entrate − Uscite |
| **Inserimento rapido** | Toggle Entrata/Uscita, importo, descrizione, utente |
| **Cronologia real-time** | Lista aggiornata in tempo reale via Supabase Realtime |
| **Impostazioni** | Modal per aggiornare il patrimonio base di partenza |
| **Mobile-first** | Layout ottimizzato per smartphone e desktop |

## Struttura

```
app/
  layout.tsx        # Layout root con font e viewport
  page.tsx          # Dashboard principale
  globals.css       # Stili base Tailwind
components/
  BalanceCard.tsx   # Card saldo attuale
  TransactionForm.tsx  # Form inserimento transazione
  TransactionList.tsx  # Lista cronologia
  SettingsModal.tsx    # Modal impostazioni patrimonio
lib/
  supabase.ts       # Client Supabase
  types.ts          # Tipi TypeScript e Database schema
supabase/
  schema.sql        # SQL per creare le tabelle
```
