package com.xeno.knoxsid

import android.content.Context

/**
 * Local demo auth. Replace the internals with Firebase Auth + Firestore
 * (project: knoxs-id) when google-services.json is added.
 * No secrets are stored in code.
 */
class AuthRepository(context: Context) {
    private val prefs = context.getSharedPreferences("knoxs_id", Context.MODE_PRIVATE)

    fun register(name: String, email: String, password: String): Result<UserProfile> {
        if (name.isBlank() || !email.contains("@") || password.length < 6) {
            return Result.failure(IllegalArgumentException("Name, valid email and 6+ character password required"))
        }
        val id = "KX-" + (100000..999999).random()
        prefs.edit()
            .putString("name", name).putString("email", email)
            .putString("pass_hash", password.hashCode().toString())
            .putString("id_number", id).putString("city", "Madina")
            .putBoolean("logged_in", true).apply()
        return Result.success(currentUser()!!)
    }

    fun login(email: String, password: String): Result<UserProfile> {
        val savedEmail = prefs.getString("email", null)
        val savedHash = prefs.getString("pass_hash", null)
        if (savedEmail == null) return Result.failure(IllegalStateException("No account yet. Register first."))
        if (savedEmail != email || savedHash != password.hashCode().toString()) {
            return Result.failure(IllegalArgumentException("Wrong email or password"))
        }
        prefs.edit().putBoolean("logged_in", true).apply()
        return Result.success(currentUser()!!)
    }

    fun isLoggedIn(): Boolean = prefs.getBoolean("logged_in", false) && currentUser() != null

    fun currentUser(): UserProfile? {
        val name = prefs.getString("name", null) ?: return null
        return UserProfile(
            name,
            prefs.getString("email", "") ?: "",
            prefs.getString("id_number", "KX-000000") ?: "KX-000000",
            prefs.getString("city", "") ?: ""
        )
    }

    fun logout() { prefs.edit().putBoolean("logged_in", false).apply() }

    fun family(): MutableList<FamilyMember> {
        val raw = prefs.getString("family", "") ?: ""
        if (raw.isBlank()) return mutableListOf()
        return raw.split("\n").mapNotNull {
            val p = it.split("|"); if (p.size == 3) FamilyMember(p[0], p[1], p[2]) else null
        }.toMutableList()
    }

    fun saveFamily(list: List<FamilyMember>) {
        prefs.edit().putString("family", list.joinToString("\n") { "${it.name}|${it.relation}|${it.idNumber}" }).apply()
    }
}
