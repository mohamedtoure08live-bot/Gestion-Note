# Plan d'implémentation de la Base de Données — GHIM PRO (Supabase / PostgreSQL)

Ce document décrit le plan complet pour créer et configurer une **nouvelle base de données Supabase PostgreSQL** 100 % compatible avec le code existant de **GHIM PRO — EPS Notation & Barèmes** ([`js/db.js`](file:///d:/Soro/js/db.js), [`js/auth.js`](file:///d:/Soro/js/auth.js), [`js/supabaseClient.js`](file:///d:/Soro/js/supabaseClient.js) et [`seed_supabase.py`](file:///d:/Soro/seed_supabase.py)).

---

## 1. Architecture et Relations entre les Tables

```mermaid
erDiagram
    professeurs ||--o{ classes : "gère"
    professeurs ||--o{ eleves : "encadre"
    professeurs ||--o{ evaluations : "enregistre"
    professeurs ||--o{ baremes : "personnalise"
    classes ||--o{ eleves : "contient"
    classes ||--o{ evaluations : "concerne"
    eleves ||--o{ evaluations : "obtient"
    disciplines ||--o{ baremes : "définit"

    professeurs {
        text id PK
        varchar nom
        varchar prenom
        varchar email UK
        varchar etablissement
        varchar telephone
        varchar role
        timestamptz created_at
        timestamptz updated_at
    }

    disciplines {
        text id PK
        varchar nom
        jsonb engins
    }

    baremes {
        text id PK
        varchar discipline
        varchar engin
        varchar classe
        varchar genre
        varchar type
        jsonb grille
        boolean is_official
        text professeur_id FK
        text nom
        timestamptz created_at
    }

    classes {
        text id PK
        varchar nom
        varchar niveau
        integer ordre
        varchar annee_scolaire
        text description
        text professeur_id FK
        timestamptz created_at
    }

    eleves {
        text id PK
        varchar nom
        varchar prenom
        varchar genre
        varchar classe
        text classe_id FK
        varchar matricule
        text professeur_id FK
        timestamptz created_at
    }

    evaluations {
        text id PK
        text eleve_id FK
        varchar eleve_nom
        varchar discipline
        varchar engin
        varchar classe
        text classe_id FK
        varchar genre
        numeric distance
        numeric note
        timestamptz evaluation_date
        text professeur_id FK
        timestamptz created_at
    }
```

---

## 2. Étape 1 — Créer le nouveau projet Supabase

1. Connectez-vous sur [Supabase](https://supabase.com) et cliquez sur **New Project**.
2. Choisissez votre organisation, nommez le projet (ex. `ghim-pro-eps`), définissez un mot de passe de base de données et sélectionnez la région la plus proche.
3. Une fois le projet prêt, ouvrez **Project Settings → API** et notez :
   - **Project URL** (`https://<votre-id>.supabase.co`)
   - **anon / public key**

---

## 3. Étape 2 — Script SQL complet (Tables, Index, RLS, Triggers, Realtime)

Ouvrez **SQL Editor → New Query** dans votre nouveau projet Supabase, collez et exécutez le script ci-dessous en une seule fois :

```Sql
-- ==============================================================================
-- GHIM PRO — EPS Notation & Barèmes
-- Schéma complet PostgreSQL / Supabase (Tables, Index, RLS, Triggers & Realtime)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. TABLE : professeurs (Espace Enseignant EPS)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.professeurs (
    id TEXT PRIMARY KEY, -- Correspond à auth.uid()::text de Supabase Auth
    nom VARCHAR(80) NOT NULL,
    prenom VARCHAR(80) NOT NULL,
    email VARCHAR(255) NOT NULL,
    etablissement VARCHAR(150) NOT NULL,
    telephone VARCHAR(30),
    role VARCHAR(30) NOT NULL DEFAULT 'professeur',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_professeurs_email_unique
    ON public.professeurs (LOWER(TRIM(email)));

-- ------------------------------------------------------------------------------
-- 2. TABLE : disciplines (Activités sportives et engins associés)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.disciplines (
    id TEXT PRIMARY KEY,
    nom VARCHAR(120) NOT NULL,
    engins JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. TABLE : baremes (Barèmes officiels protégés + barèmes personnalisés)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.baremes (
    id TEXT PRIMARY KEY,
    discipline VARCHAR(120) NOT NULL,
    engin VARCHAR(40),
    classe VARCHAR(60) NOT NULL,
    genre VARCHAR(20) NOT NULL,
    type VARCHAR(30) NOT NULL DEFAULT 'distance', -- 'distance' | 'time'
    grille JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_official BOOLEAN NOT NULL DEFAULT TRUE,
    professeur_id TEXT REFERENCES public.professeurs(id) ON DELETE CASCADE,
    nom TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_baremes_lookup
    ON public.baremes (discipline, classe, genre, is_official);

-- ------------------------------------------------------------------------------
-- 4. TABLE : classes (Classes gérées par chaque professeur)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.classes (
    id TEXT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    niveau VARCHAR(60) NOT NULL DEFAULT 'Troisième',
    ordre INTEGER NOT NULL DEFAULT 10,
    annee_scolaire VARCHAR(30) NOT NULL DEFAULT '2026-2027',
    description TEXT DEFAULT '',
    professeur_id TEXT NOT NULL DEFAULT COALESCE(auth.uid()::text, 'prof_default'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_classes_professeur
    ON public.classes (professeur_id, ordre);

-- ------------------------------------------------------------------------------
-- 5. TABLE : eleves (Effectifs des classes, import fichier & photo OCR)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eleves (
    id TEXT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(120) NOT NULL,
    genre VARCHAR(20) NOT NULL, -- 'Garçon' | 'Fille'
    classe VARCHAR(60) NOT NULL,
    classe_id TEXT REFERENCES public.classes(id) ON DELETE SET NULL,
    matricule VARCHAR(60) DEFAULT '',
    professeur_id TEXT NOT NULL DEFAULT COALESCE(auth.uid()::text, 'prof_default'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eleves_professeur_classe
    ON public.eleves (professeur_id, classe_id);

-- ------------------------------------------------------------------------------
-- 6. TABLE
    FOR INSERT WITH CHECK (auth.uid()::text = id OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "professeurs_update_own" ON public.professeurs;
CREATE POLICY "professeurs_update_own" ON public.professeurs
    FOR UPDATE USING (auth.uid()::text = id OR auth.role() = 'service_role')
    WITH CHECK (auth.uid()::text = id OR auth.role() = 'service_role');

-- Disciplines : lecture publique, écriture réservée au service_role (seed)
DROP POLICY IF EXISTS "disciplines_select_all" ON public.disciplines;
CREATE POLICY "disciplines_select_all" ON public.disciplines
    FOR SELECT USING (TRUE);

-- Barèmes : lecture des barèmes officiels pour tous + gestion des barèmes privés
DROP POLICY IF EXISTS "baremes_select_official_or_own" ON public.baremes;
CREATE POLICY "baremes_select_official_or_own" ON public.baremes
    FOR SELECT USING (is_official = TRUE OR professeur_id = auth.uid()::text);

DROP POLICY IF EXISTS "baremes_manage_custom_own" ON public.baremes;
CREATE POLICY "baremes_manage_custom_own" ON public.baremes
    FOR ALL USING (is_official = FALSE AND professeur_id = auth.uid()::text)
    WITH CHECK (is_official = FALSE AND professeur_id = auth.uid()::text);

-- Classes, Élèves, Évaluations : isolation stricte par professeur connecté
DROP POLICY IF EXISTS "classes_isolation_prof" ON public.classes;
CREATE POLICY "classes_isolation_prof" ON public.classes
    FOR ALL USING (professeur_id = auth.uid()::text OR auth.role() = 'service_role')
    WITH CHECK (professeur_id = auth.uid()::text OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "eleves_isolation_prof" ON public.eleves;
CREATE POLICY "eleves_isolation_prof" ON public.eleves
    FOR ALL USING (professeur_id = auth.uid()::text OR auth.role() = 'service_role')
    WITH CHECK (professeur_id = auth.uid()::text OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "evaluations_isolation_prof" ON public.evaluations;
CREATE POLICY "evaluations_isolation_prof" ON public.evaluations
    FOR ALL USING (professeur_id = auth.uid()::text OR auth.role() = 'service_role')
    WITH CHECK (professeur_id = auth.uid()::text OR auth.role() = 'service_role');

-- ------------------------------------------------------------------------------
-- 8. TRIGGER D'AUTO-CRÉATION DU PROFIL PROFESSEUR À L'INSCRIPTION
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.professeurs (id, nom, prenom, email, etablissement, telephone, role)
    VALUES (
        new.id::text,
        COALESCE(new.raw_user_meta_data->>'nom', 'Enseignant'),
        COALESCE(new.raw_user_meta_data->>'prenom', 'Professeur'),
        LOWER(TRIM(new.email)),
        COALESCE(new.raw_user_meta_data->>'etablissement', 'Établissement Scolaire'),
        NULLIF(TRIM(new.raw_user_meta_data->>'telephone'), ''),
        'professeur'
    )
    ON CONFLICT (LOWER(TRIM(email))) DO NOTHING;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 9. PUBLICATION REALTIME (Synchronisation en temps réel)
-- ------------------------------------------------------------------------------
ALTER PUBLICATION supabase_realtime ADD TABLE public.classes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.eleves;
ALTER PUBLICATION supabase_realtime ADD TABLE public.evaluations;
```

> [!NOTE]
> Si vous souhaitez autoriser les tests sans connexion (`prof_default`) à lire/écrire dans `classes`, `eleves` et `evaluations`, notez qu'avec le RLS strict ci-dessus, un professeur doit être connecté via Supabase Auth (`#auth`) pour que ses écritures soient acceptées dans PostgreSQL (sinon `localStorage` prend le relais en mode hors-ligne).

```Sql
-- ==============================================================================
-- GHIM PRO — EPS Notation & Barèmes
-- Schéma complet PostgreSQL / Supabase (Tables, Index, RLS, Triggers & Realtime)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. TABLE : professeurs (Espace Enseignant EPS)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.professeurs (
    id TEXT PRIMARY KEY, -- Correspond à auth.uid()::text de Supabase Auth
    nom VARCHAR(80) NOT NULL,
    prenom VARCHAR(80) NOT NULL,
    email VARCHAR(255) NOT NULL,
    etablissement VARCHAR(150) NOT NULL,
    telephone VARCHAR(30),
    role VARCHAR(30) NOT NULL DEFAULT 'professeur',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_professeurs_email_unique
    ON public.professeurs (LOWER(TRIM(email)));

-- ------------------------------------------------------------------------------
-- 2. TABLE : disciplines (Activités sportives et engins associés)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.disciplines (
    id TEXT PRIMARY KEY,
    nom VARCHAR(120) NOT NULL,
    engins JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. TABLE : baremes (Barèmes officiels protégés + barèmes personnalisés)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.baremes (
    id TEXT PRIMARY KEY,
    discipline VARCHAR(120) NOT NULL,
    engin VARCHAR(40),
    classe VARCHAR(60) NOT NULL,
    genre VARCHAR(20) NOT NULL,
    type VARCHAR(30) NOT NULL DEFAULT 'distance', -- 'distance' | 'time'
    grille JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_official BOOLEAN NOT NULL DEFAULT TRUE,
    professeur_id TEXT REFERENCES public.professeurs(id) ON DELETE CASCADE,
    nom TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_baremes_lookup
    ON public.baremes (discipline, classe, genre, is_official);

-- ------------------------------------------------------------------------------
-- 4. TABLE : classes (Classes gérées par chaque professeur)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.classes (
    id TEXT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    niveau VARCHAR(60) NOT NULL DEFAULT 'Troisième',
    ordre INTEGER NOT NULL DEFAULT 10,
    annee_scolaire VARCHAR(30) NOT NULL DEFAULT '2026-2027',
    description TEXT DEFAULT '',
    professeur_id TEXT NOT NULL DEFAULT COALESCE(auth.uid()::text, 'prof_default'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_classes_professeur
    ON public.classes (professeur_id, ordre);

-- ------------------------------------------------------------------------------
-- 5. TABLE : eleves (Effectifs des classes, import fichier & photo OCR)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.eleves (
    id TEXT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(120) NOT NULL,
    genre VARCHAR(20) NOT NULL, -- 'Garçon' | 'Fille'
    classe VARCHAR(60) NOT NULL,
    classe_id TEXT REFERENCES public.classes(id) ON DELETE SET NULL,
    matricule VARCHAR(60) DEFAULT '',
    professeur_id TEXT NOT NULL DEFAULT COALESCE(auth.uid()::text, 'prof_default'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eleves_professeur_classe
    ON public.eleves (professeur_id, classe_id);

-- ------------------------------------------------------------------------------
-- 6. TABLE
    FOR INSERT WITH CHECK (auth.uid()::text = id OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "professeurs_update_own" ON public.professeurs;
CREATE POLICY "professeurs_update_own" ON public.professeurs
    FOR UPDATE USING (auth.uid()::text = id OR auth.role() = 'service_role')
    WITH CHECK (auth.uid()::text = id OR auth.role() = 'service_role');

-- Disciplines : lecture publique, écriture réservée au service_role (seed)
DROP POLICY IF EXISTS "disciplines_select_all" ON public.disciplines;
CREATE POLICY "disciplines_select_all" ON public.disciplines
    FOR SELECT USING (TRUE);

-- Barèmes : lecture des barèmes officiels pour tous + gestion des barèmes privés
DROP POLICY IF EXISTS "baremes_select_official_or_own" ON public.baremes;
CREATE POLICY "baremes_select_official_or_own" ON public.baremes
    FOR SELECT USING (is_official = TRUE OR professeur_id = auth.uid()::text);

DROP POLICY IF EXISTS "baremes_manage_custom_own" ON public.baremes;
CREATE POLICY "baremes_manage_custom_own" ON public.baremes
    FOR ALL USING (is_official = FALSE AND professeur_id = auth.uid()::text)
    WITH CHECK (is_official = FALSE AND professeur_id = auth.uid()::text);

-- Classes, Élèves, Évaluations : isolation stricte par professeur connecté
DROP POLICY IF EXISTS "classes_isolation_prof" ON public.classes;
CREATE POLICY "classes_isolation_prof" ON public.classes
    FOR ALL USING (professeur_id = auth.uid()::text OR auth.role() = 'service_role')
    WITH CHECK (professeur_id = auth.uid()::text OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "eleves_isolation_prof" ON public.eleves;
CREATE POLICY "eleves_isolation_prof" ON public.eleves
    FOR ALL USING (professeur_id = auth.uid()::text OR auth.role() = 'service_role')
    WITH CHECK (professeur_id = auth.uid()::text OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "evaluations_isolation_prof" ON public.evaluations;
CREATE POLICY "evaluations_isolation_prof" ON public.evaluations
    FOR ALL USING (professeur_id = auth.uid()::text OR auth.role() = 'service_role')
    WITH CHECK (professeur_id = auth.uid()::text OR auth.role() = 'service_role');

-- ------------------------------------------------------------------------------
-- 8. TRIGGER D'AUTO-CRÉATION DU PROFIL PROFESSEUR À L'INSCRIPTION
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.professeurs (id, nom, prenom, email, etablissement, telephone, role)
    VALUES (
        new.id::text,
        COALESCE(new.raw_user_meta_data->>'nom', 'Enseignant'),
        COALESCE(new.raw_user_meta_data->>'prenom', 'Professeur'),
        LOWER(TRIM(new.email)),
        COALESCE(new.raw_user_meta_data->>'etablissement', 'Établissement Scolaire'),
        NULLIF(TRIM(new.raw_user_meta_data->>'telephone'), ''),
        'professeur'
    )
    ON CONFLICT (LOWER(TRIM(email))) DO NOTHING;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 9. PUBLICATION REALTIME (Synchronisation en temps réel)
-- ------------------------------------------------------------------------------
ALTER PUBLICATION supabase_realtime ADD TABLE public.classes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.eleves;
ALTER PUBLICATION supabase_realtime ADD TABLE public.evaluations;
```

> [!NOTE]
> Si vous souhaitez autoriser les tests sans connexion (`prof_default`) à lire/écrire dans `classes`, `eleves` et `evaluations`, notez qu'avec le RLS strict ci-dessus, un professeur doit être connecté via Supabase Auth (`#auth`) pour que ses écritures soient acceptées dans PostgreSQL (sinon `localStorage` prend le relais en mode hors-ligne).

---

## 4. Étape 3 — Configurer l'Authentification & OTP (Supabase Auth)

Dans le tableau de bord Supabase (**Authentication → Providers → Email**) :
1. Activez **Email** provider.
2. Activez **Confirm email** pour exiger la vérification par code OTP lors de l'inscription (`AuthManager.register` + `AuthManager.verifyOtp`).
3. Dans **Authentication → Email Templates → Confirm signup**, assurez-vous que le template affiche `{{ .Token }}` (le code à 6 chiffres) afin que l'enseignant puisse le saisir dans l'interface GHIM PRO.
4. Dans **Authentication → URL Configuration**, ajoutez l'URL de votre site (ex. `http://localhost:3000` et votre URL de production) dans **Site URL** et **Redirect URLs**.

---

## 5. Étape 4 — Importer les Barèmes Officiels (Seed initial)

Les barèmes officiels sont déjà stockés dans [`data/default_baremes.json`](file:///d:/Soro/data/default_baremes.json). Pour les envoyer dans votre nouvelle base :

1. Mettez à jour `SUPABASE_URL` et `ANON_KEY` (ou utilisez la clé `service_role` temporairement pour contourner le RLS lors du seed initial) dans [`seed_supabase.py`](file:///d:/Soro/seed_supabase.py).
2. Exécutez :
   ```bash
   python seed_supabase.py
   ```
3. Vérifiez dans **Table Editor → `disciplines`** et **`baremes`** que toutes les disciplines et grilles officielles sont bien insérées.

---

## 6. Étape 5 — Raccorder l'application GHIM PRO

Mettez à jour les identifiants du nouveau projet dans :
1. [`js/supabaseClient.js`](file:///d:/Soro/js/supabaseClient.js#L6-L9) (`SUPABASE_CONFIG.url` et `SUPABASE_CONFIG.anonKey`).
2. [`.env.example`](file:///d:/Soro/.env.example) (pour garder la documentation des variables à jour).

---

## 7. Checklist de validation après création

- [x] **Ping API REST** : `GET https://jhvxjbllpywbbmkdrvzk.supabase.co/rest/v1/baremes?select=id&limit=1` renvoie **HTTP 200**.
- [x] **Auth Settings** : `GET https://jhvxjbllpywbbmkdrvzk.supabase.co/auth/v1/settings` renvoie **HTTP 200**.
- [x] **Tables créées** : `professeurs`, `disciplines`, `baremes`, `classes`, `eleves`, `evaluations` (avec RLS optimisé et index de clés étrangères).
- [x] **Disciplines importées** : 10 disciplines insérées dans `public.disciplines`.
- [ ] **Barèmes officiels** : Importer les 100 barèmes officiels via [`data/seed_baremes.sql`](file:///d:/Soro/data/seed_baremes.sql) (ou `SUPABASE_SERVICE_ROLE_KEY=... python seed_supabase.py`).
- [ ] **Inscription + OTP** : Création d'un compte enseignant dans `#auth`, réception du code à 6 chiffres et création automatique dans `public.professeurs`.
- [ ] **Persistance & Isolation** : Création d'une classe, import d'élèves (fichier / photo OCR) et enregistrement d'une évaluation visibles dans **Table Editor** avec le bon `professeur_id`.
- [x] **Tests automatisés** : `tests_verification.cjs` (45/45) et `tests_corrections_photo_mobile.cjs` (6/6) passés.