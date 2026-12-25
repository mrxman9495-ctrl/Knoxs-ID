package com.xeno.knoxsid

data class UserProfile(
    val name: String,
    val email: String,
    val idNumber: String,
    val city: String
)

data class FamilyMember(val name: String, val relation: String, val idNumber: String)

data class WalletService(val title: String, val subtitle: String, val symbol: String)
