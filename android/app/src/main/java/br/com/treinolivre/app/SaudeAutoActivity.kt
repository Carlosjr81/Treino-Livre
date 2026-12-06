package br.com.treinolivre.app

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.lifecycle.lifecycleScope
import com.google.androidbrowserhelper.trusted.TwaLauncher
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull

// A SAÚDE SOZINHA (pedido do dono, 2026-12-06: "sincronize tudo
// automaticamente"). Antes, o relógio só chegava ao app ao abrir pelo ícone
// (AberturaActivity) ou com o toque em "Sincronizar". Com o app já aberto, a
// caminhada que o relógio mediu ficava de fora do Balance até alguém lembrar.
//
// Agora, quando a aba do Treino Livre volta à tela (e de 15 em 15 min com ela
// aberta), o app lê o Health Connect e entrega à página **sem recarregar**: a
// sessão do Chrome é a mesma, então só o fragmento muda (#saude=, hashchange).
// A leitura acontece numa tela transparente (Tema.Bolso): o Health Connect só
// deixa ler com o app à frente, e a tela some em menos de um segundo.
//
// Quem abre: o próprio app (Canal, com "Aparecer sobre outros apps"), ou a
// página num toque (treinolivre://saude-auto), quando a permissão não existe.
// Nunca no meio de uma corrida, de um percurso ou do Jarvis do bolso: ali a
// página já tem muito o que fazer, e esperar o fim não perde nada.
object SaudeSozinha {
    const val INTERVALO = 10 * 60 * 1000L

    fun ocupado(): Boolean =
        GpsService.instancia != null || CorridaService.instancia != null || BolsoService.instancia != null

    fun devido(c: Context): Boolean {
        val ultima = c.getSharedPreferences("saude", Context.MODE_PRIVATE).getLong("ultima", 0L)
        return System.currentTimeMillis() - ultima >= INTERVALO
    }

    // chamado pelo Canal com a aba à vista; devolve se abriu a leitura
    fun talvezLer(c: Context): Boolean {
        if (ocupado() || !devido(c)) return false
        if (Build.VERSION.SDK_INT >= 23 && !android.provider.Settings.canDrawOverlays(c)) return false
        return try {
            c.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("treinolivre://saude-auto"))
                .setPackage(c.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            true
        } catch (e: Exception) { false }
    }
}

class SaudeAutoActivity : ComponentActivity() {
    private var lancador: TwaLauncher? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        @Suppress("DEPRECATION") overridePendingTransition(0, 0)
        if (savedInstanceState != null) return
        lifecycleScope.launch {
            val pacote = withTimeoutOrNull(6000L) { ler() }
            // o que o relógio marcou de comida e água vai junto
            val comida = try { Comida.fragmento(this@SaudeAutoActivity) } catch (e: Exception) { "" }
            if (pacote == null && comida.isEmpty()) { sair(); return@launch }
            Site.lembrarVersao(this@SaudeAutoActivity)
            val base = Site.endereco(pacote).toString()
            val uri = Uri.parse(if (comida.isEmpty()) base else base + (if (base.contains("#")) "&" else "#") + comida)
            try {
                Site.abrir(this@SaudeAutoActivity, uri, { lancador = it }) { finish() }
            } catch (e: Exception) { sair() }
        }
    }

    private suspend fun ler(): String? {
        return try {
            if (HealthConnectClient.getSdkStatus(this, LeitorSaude.PACOTE_HC) != HealthConnectClient.SDK_AVAILABLE) return null
            val prefs = getSharedPreferences("saude", MODE_PRIVATE)
            // marca antes: uma volta de navegação não pode disparar outra leitura
            prefs.edit().putLong("ultima", System.currentTimeMillis()).apply()
            val client = HealthConnectClient.getOrCreate(this)
            val dadas = client.permissionController.getGrantedPermissions()
            if (dadas.intersect(LeitorSaude.LEITURA).isEmpty()) return null
            val json = LeitorSaude.ler(client, dadas, emptyList(), packageName).put("s", 1)
            Site.codificar(json.toString())
        } catch (e: Exception) { null }
    }

    private fun sair() {
        finish()
        @Suppress("DEPRECATION") overridePendingTransition(0, 0)
    }

    override fun onDestroy() {
        lancador?.destroy()
        super.onDestroy()
    }
}
