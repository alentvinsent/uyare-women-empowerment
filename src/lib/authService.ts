import { OfficerRole, SessionOfficer } from '../types';
import { supabase } from './supabase';

export async function fetchCurrentOfficerProfile(): Promise<SessionOfficer | null> {
    const {
        data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) return null;

    const { data, error } = await supabase
        .from('officers')
        .select('id, unique_id, officer_name, role, can_login')
        .eq('id', session.user.id)
        .single();

    if (error || !data || !data.can_login) {
        return null;
    }

    return {
        authId: data.id,
        uniqueId: data.unique_id,
        officerName: data.officer_name,
        role: data.role as OfficerRole,
    };
}

export async function signOutOfficer(): Promise<void> {
    await supabase.auth.signOut();
}

export async function signInOfficer(
    uniqueId: string,
    password: string
): Promise<SessionOfficer> {
    const trimmedId = uniqueId.trim();
    if (!trimmedId || !password) {
        throw new Error('Please enter both your Unique ID and password.');
    }

    //convert typed Unique ID (e.g. "officer-1") to internal email ("officer-1@uyare.local")
    const { data: internalEmail, error: rpcError } = await supabase.rpc(
        'resolve_officer_login_email',
        { login_unique_id: trimmedId }
    );

    if (rpcError || !internalEmail) {
        throw new Error('The Unique ID or password is incorrect. Please try again.');
    }

    //verify password using Supabase Auth
    const { error: authError } = await supabase.auth.signInWithPassword({
        email: internalEmail as string,
        password,
    });

    if (authError) {
        throw new Error('The Unique ID or password is incorrect. Please try again.');
    }

    //load officer profile (role + name) and confirm can_login is true
    const officer = await fetchCurrentOfficerProfile();
    if (!officer) {
        await supabase.auth.signOut();
        throw new Error('Your account is inactive or unauthorized. Contact admin.');
    }

    return officer;
}