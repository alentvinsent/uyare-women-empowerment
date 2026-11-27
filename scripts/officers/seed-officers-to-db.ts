import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { parse } from 'csv-parse/sync';

interface CsvOfficerRow {
    'Sl.No': string;
    'Unique ID': string;
    'Officer Name': string;
    Password: string;
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
});

async function seedOfficers() {
    const csvPath = path.resolve('scripts/officers/dummy_officers_100.csv');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');

    const rows = parse(csvContent, {
        columns: true, // uses header "Sl.no", "Unique ID" as object ekys
        skip_empty_lines: true,
        trim: true,
    }) as CsvOfficerRow[];

    console.log(`Found ${rows.length} rows in CSV. Starting import...`);
    let successCount = 0;


    for (const row of rows) {
        const slNoRaw = row['Sl.No'];
        const uniqueId = row['Unique ID'];
        const officerName = row['Officer Name'];
        const password = row.Password;

        if (!uniqueId || !officerName || !password) {
            console.warn(`Skipping incomplete row:`, row);
            continue;
        }

        // internal email required by Supabase Auth which i set in Supabase(officers never see or type this)
        const internalEmail = `${uniqueId.toLowerCase()}@uyare.local`;
        const { data, error } = await
            supabaseAdmin.auth.admin.createUser({
                email: internalEmail,
                password,
                email_confirm: true, // Marks email confirmed so officers can log in right away
                user_metadata: {
                    unique_id: uniqueId,
                    officer_name: officerName,
                    role: 'officer',
                },
            });

        let authUserId = data.user?.id;

        //if user already exists (e.g. if you re-run this script), find their existing UUID
        if (error) {
            const { data: listData } = await supabaseAdmin.auth.admin.listUsers({
                page: 1,
                perPage: 1000,
            });

            const existingUser = listData?.users.find((u) => u.email === internalEmail);
            if (!existingUser) {
                console.error(`Failed auth for ${uniqueId}:`, error.message);
                continue;
            }
            authUserId = existingUser.id;
        }

        if (!authUserId) continue;


        //save officer profile into public.officers (using the exact same UUID id)
        const { error: officerError } = await supabaseAdmin.from('officers').upsert(
            {
                id: authUserId,
                sl_no: slNoRaw ? Number(slNoRaw) : null,
                unique_id: uniqueId,
                officer_name: officerName,
                can_login: true,
                role: 'officer',
            },
            { onConflict: 'id' }
        );

        if (officerError) {
            console.error(`Failed public.officers insert for ${uniqueId}:`, officerError.message);
            continue;
        }

        successCount++;
        console.log(`[${successCount}/${rows.length}] Seeded ${uniqueId} (${officerName})`);
    }

    console.log(`Done! Total officers seeded: ${successCount}`);
}

seedOfficers().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});


// ===> USE THIS TO SEED <===
// SUPABASE_SERVICE_ROLE_KEY="PASTE_YOUR_SECRET_KEY_HERE" \
// npx tsx --env-file=.env.local scripts/officers/seed-officers-to-db.ts
// ===> USE THIS TO SEED <===