package com.xeno.knoxsid

import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.*
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity

/**
 * KNOXS ID - original personal digital ID wallet UI by XENO Technology.
 * Not a government app. No government logo, data, or impersonation.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var auth: AuthRepository
    private lateinit var content: FrameLayout
    private var tab = 0

    private val bg = Color.parseColor("#07131F")
    private val card = Color.parseColor("#0E2233")
    private val accent = Color.parseColor("#00C2A8")
    private val gold = Color.parseColor("#E8C15A")
    private val white = Color.WHITE
    private val muted = Color.parseColor("#9FB3C8")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        auth = AuthRepository(this)
        if (auth.isLoggedIn()) showShell() else showLogin()
    }

    // ---------- helpers ----------
    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun rounded(color: Int, radius: Int = 18): GradientDrawable =
        GradientDrawable().apply { setColor(color); cornerRadius = dp(radius).toFloat() }

    private fun text(s: String, size: Float, color: Int = white, bold: Boolean = false): TextView =
        TextView(this).apply {
            text = s; textSize = size; setTextColor(color)
            if (bold) setTypeface(typeface, Typeface.BOLD)
        }

    private fun button(label: String, onClick: () -> Unit): Button =
        Button(this).apply {
            text = label; setTextColor(Color.BLACK); textSize = 16f
            background = rounded(accent, 14); isAllCaps = false
            setOnClickListener { onClick() }
            layoutParams = LinearLayout.LayoutParams(-1, dp(54)).apply { topMargin = dp(14) }
        }

    private fun input(hint: String, password: Boolean = false): EditText =
        EditText(this).apply {
            this.hint = hint; setHintTextColor(muted); setTextColor(white)
            background = rounded(card, 14); setPadding(dp(16), dp(14), dp(16), dp(14))
            if (password) inputType = 129 // textPassword
            layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) }
        }

    private fun column(padding: Int = 22): LinearLayout =
        LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(padding), dp(padding), dp(padding), dp(padding))
            setBackgroundColor(bg)
        }

    private fun scroll(view: View): ScrollView = ScrollView(this).apply {
        setBackgroundColor(bg); addView(view)
    }

    private fun toast(msg: String) = Toast.makeText(this, msg, Toast.LENGTH_LONG).show()

    // ---------- login ----------
    private fun showLogin() {
        val root = column(26)
        root.addView(text("K", 54f, accent, true).apply { gravity = Gravity.CENTER })
        root.addView(text("KNOXS ID", 30f, white, true).apply { gravity = Gravity.CENTER })
        root.addView(text("Your digital ID wallet\nby XENO Technology", 14f, muted).apply {
            gravity = Gravity.CENTER; setPadding(0, dp(6), 0, dp(18))
        })
        val name = input("Full name (register only)")
        val email = input("Email")
        val pass = input("Password", password = true)
        root.addView(name); root.addView(email); root.addView(pass)
        root.addView(button("Login") {
            auth.login(email.text.toString().trim(), pass.text.toString())
                .onSuccess { showShell() }
                .onFailure { toast(it.message ?: "Login failed") }
        })
        root.addView(button("Create account") {
            auth.register(name.text.toString().trim(), email.text.toString().trim(), pass.text.toString())
                .onSuccess { toast("Account created"); showShell() }
                .onFailure { toast(it.message ?: "Register failed") }
        })
        root.addView(text("Personal wallet only. Not a government service.", 12f, muted).apply {
            gravity = Gravity.CENTER; setPadding(0, dp(20), 0, 0)
        })
        setContentView(scroll(root))
    }

    // ---------- shell with bottom nav ----------
    private fun showShell() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; setBackgroundColor(bg)
        }
        content = FrameLayout(this).apply {
            layoutParams = LinearLayout.LayoutParams(-1, 0, 1f)
        }
        root.addView(content)
        val nav = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; setBackgroundColor(card)
            setPadding(dp(6), dp(8), dp(6), dp(10))
        }
        val labels = listOf("Home", "My ID", "Family", "Services", "Profile")
        labels.forEachIndexed { i, label ->
            nav.addView(TextView(this).apply {
                text = label; gravity = Gravity.CENTER; textSize = 13f
                setTextColor(if (i == tab) accent else muted)
                if (i == tab) setTypeface(typeface, Typeface.BOLD)
                layoutParams = LinearLayout.LayoutParams(0, -2, 1f)
                setOnClickListener { tab = i; showShell() }
            })
        }
        root.addView(nav)
        setContentView(root)
        content.removeAllViews()
        content.addView(
            when (tab) {
                0 -> homeScreen()
                1 -> idScreen()
                2 -> familyScreen()
                3 -> servicesScreen()
                else -> profileScreen()
            }
        )
    }

    private fun idCard(user: UserProfile, big: Boolean): LinearLayout {
        val c = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                intArrayOf(Color.parseColor("#0B3B4D"), Color.parseColor("#07131F"))
            ).apply { cornerRadius = dp(22).toFloat(); setStroke(dp(1), accent) }
            setPadding(dp(20), dp(18), dp(20), dp(18))
            layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(14) }
        }
        c.addView(text("KNOXS ID  •  XENO TECHNOLOGY", 12f, gold, true))
        c.addView(text(user.name.uppercase(), if (big) 26f else 21f, white, true).apply {
            setPadding(0, dp(14), 0, 0)
        })
        c.addView(text("ID  ${user.idNumber}", 16f, accent, true).apply { setPadding(0, dp(8), 0, 0) })
        c.addView(text(user.email, 13f, muted))
        c.addView(text(user.city, 13f, muted))
        if (big) {
            c.addView(ImageView(this).apply {
                setImageBitmap(Qr.bitmap("KNOXS-ID:${user.idNumber}:${user.email}"))
                layoutParams = LinearLayout.LayoutParams(dp(190), dp(190)).apply {
                    topMargin = dp(16); gravity = Gravity.CENTER_HORIZONTAL
                }
                background = rounded(white, 12); setPadding(dp(8), dp(8), dp(8), dp(8))
            })
            c.addView(text("Show this QR to verify your Knox ID", 12f, muted).apply {
                gravity = Gravity.CENTER; setPadding(0, dp(10), 0, 0)
            })
        }
        return c
    }

    private fun homeScreen(): View {
        val user = auth.currentUser()!!
        val root = column()
        root.addView(text("Assalamu Alaikum,", 15f, muted))
        root.addView(text(user.name, 26f, white, true))
        root.addView(idCard(user, big = false))
        root.addView(text("Quick services", 18f, white, true).apply { setPadding(0, dp(22), 0, 0) })
        services().take(4).forEach { root.addView(serviceRow(it)) }
        return scroll(root)
    }

    private fun idScreen(): View {
        val user = auth.currentUser()!!
        val root = column()
        root.addView(text("My Digital ID", 24f, white, true))
        root.addView(idCard(user, big = true))
        root.addView(button("Refresh QR") { showShell() })
        return scroll(root)
    }

    private fun familyScreen(): View {
        val root = column()
        root.addView(text("Family", 24f, white, true))
        val list = auth.family()
        if (list.isEmpty()) {
            root.addView(text("No family member yet.", 15f, muted).apply { setPadding(0, dp(16), 0, 0) })
        }
        list.forEachIndexed { index, member ->
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL; background = rounded(card)
                setPadding(dp(16), dp(14), dp(16), dp(14))
                layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) }
            }
            row.addView(text(member.name, 17f, white, true))
            row.addView(text("${member.relation}  •  ${member.idNumber}", 13f, muted))
            row.setOnLongClickListener {
                list.removeAt(index); auth.saveFamily(list); showShell(); true
            }
            root.addView(row)
        }
        root.addView(text("Long-press a member to remove.", 12f, muted).apply { setPadding(0, dp(14), 0, 0) })
        root.addView(button("Add family member") {
            val form = column(18)
            val n = input("Name"); val r = input("Relation (Father / Mother / Wife...)")
            form.addView(n); form.addView(r)
            AlertDialog.Builder(this)
                .setTitle("Add family member")
                .setView(form)
                .setPositiveButton("Save") { _, _ ->
                    if (n.text.isNotBlank()) {
                        list.add(FamilyMember(n.text.toString().trim(), r.text.toString().trim(),
                            "KX-" + (100000..999999).random()))
                        auth.saveFamily(list); showShell()
                    }
                }
                .setNegativeButton("Cancel", null)
                .show()
        })
        return scroll(root)
    }

    private fun services(): List<WalletService> = listOf(
        WalletService("Digital ID Card", "Your Knox ID with QR", "ID"),
        WalletService("Passport Note", "Keep your passport number safe", "P"),
        WalletService("Driving License Note", "Your license details", "DL"),
        WalletService("Health Card", "Blood group and health notes", "+"),
        WalletService("Travel Wallet", "Tickets and travel documents", "T"),
        WalletService("Family Cards", "Cards for your family members", "F")
    )

    private fun serviceRow(s: WalletService): LinearLayout {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; background = rounded(card)
            setPadding(dp(16), dp(14), dp(16), dp(14)); gravity = Gravity.CENTER_VERTICAL
            layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(12) }
            setOnClickListener { toast(s.title + " - coming with backend sync") }
        }
        row.addView(text(s.symbol, 17f, accent, true).apply {
            gravity = Gravity.CENTER; background = rounded(bg, 12)
            layoutParams = LinearLayout.LayoutParams(dp(52), dp(52))
        })
        val texts = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; setPadding(dp(14), 0, 0, 0)
        }
        texts.addView(text(s.title, 16f, white, true))
        texts.addView(text(s.subtitle, 13f, muted))
        row.addView(texts)
        return row
    }

    private fun servicesScreen(): View {
        val root = column()
        root.addView(text("Services", 24f, white, true))
        services().forEach { root.addView(serviceRow(it)) }
        return scroll(root)
    }

    private fun profileScreen(): View {
        val user = auth.currentUser()!!
        val root = column()
        root.addView(text("Profile", 24f, white, true))
        root.addView(text("K", 44f, accent, true).apply {
            gravity = Gravity.CENTER; background = rounded(card, 40)
            layoutParams = LinearLayout.LayoutParams(dp(92), dp(92)).apply {
                topMargin = dp(18); gravity = Gravity.CENTER_HORIZONTAL
            }
        })
        root.addView(text(user.name, 20f, white, true).apply {
            gravity = Gravity.CENTER; setPadding(0, dp(12), 0, 0)
        })
        root.addView(text(user.email, 14f, muted).apply { gravity = Gravity.CENTER })
        root.addView(text("ID ${user.idNumber}  •  ${user.city}", 14f, muted).apply {
            gravity = Gravity.CENTER; setPadding(0, dp(6), 0, 0)
        })
        root.addView(button("Logout") {
            auth.logout(); tab = 0; showLogin()
        })
        root.addView(text("KNOXS ID v1.0 • XENO Technology", 12f, muted).apply {
            gravity = Gravity.CENTER; setPadding(0, dp(18), 0, 0)
        })
        return scroll(root)
    }
}
