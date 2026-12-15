import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase, supabaseSiap } from '../lib/supabase.js'

const AuthContext = createContext(null)

// Pemakaian: const { user, profile, isAdmin, loading, login, daftar, logout } = useAuth()
// - loading tetap true sampai sesi DAN profile (bila login) selesai dimuat.
// - profile: { id, nama, no_hp, peran } atau null.
export function AuthProvider({ children }) {
  // undefined = sesi belum dicek. Tanpa env Supabase, langsung dianggap belum login.
  const [session, setSession] = useState(supabaseSiap ? undefined : null)
  // Profile disimpan bersama id pemiliknya agar tidak tertukar saat ganti akun.
  const [prof, setProf] = useState({ untuk: null, data: null })

  useEffect(() => {
    if (!supabaseSiap) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user?.id ?? null

  const muatProfile = useCallback(async (id) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nama, no_hp, peran')
      .eq('id', id)
      .maybeSingle()
    if (error) console.error('Gagal memuat profile:', error.message)
    return data ?? null
  }, [])

  useEffect(() => {
    if (!userId) return
    let batal = false
    muatProfile(userId).then((data) => {
      if (!batal) setProf({ untuk: userId, data })
    })
    return () => {
      batal = true
    }
  }, [userId, muatProfile])

  const profile = userId && prof.untuk === userId ? prof.data : null
  const loading = session === undefined || (userId !== null && prof.untuk !== userId)

  async function login(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  // Mengembalikan true bila langsung login, false bila harus konfirmasi email dulu.
  async function daftar({ email, password, nama, no_hp }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nama, no_hp } },
    })
    if (error) throw error
    return Boolean(data.session)
  }

  async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  async function refreshProfile() {
    if (!userId) return
    setProf({ untuk: userId, data: await muatProfile(userId) })
  }

  const nilai = {
    session,
    user: session?.user ?? null,
    profile,
    isAdmin: profile?.peran === 'admin',
    loading,
    login,
    daftar,
    logout,
    refreshProfile,
  }

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>')
  return ctx
}
