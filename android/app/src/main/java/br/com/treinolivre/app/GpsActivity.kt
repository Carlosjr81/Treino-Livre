package br.com.treinolivre.app

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.location.LocationManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import com.google.androidbrowserhelper.trusted.TwaLauncher

// O GPS do app (2026-12-04b): treinolivre://gps.
//   ?ca=<canal>&s=<sessão>   o Começar da corrida na rua: liga o GpsService
//   ?acao=parar              desliga
//   ?acao=chrome             abre as permissões do Chrome (localização precisa)
//   ?acao=localizacao        abre o ajuste da Localização do Android
// Sem tela, como o bolso e a corrida: a página chama num toque e volta.
class GpsActivity : ComponentActivity() {
    private var ca: String? = null
    private var sessao: String? = null
    private var lancador: TwaLauncher? = null

    private val pedir = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { seguir() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        @Suppress("DEPRECATION") overridePendingTransition(0, 0)
        if (savedInstanceState != null) return
        val dados = intent?.data
        when (dados?.getQueryParameter("acao")) {
            "parar" -> {
                if (GpsService.instancia != null) try { startService(Intent(this, GpsService::class.java).setAction(GpsService.PARAR)) } catch (e: Exception) { }
                sair(); return
            }
            "chrome" -> { abrirAjuste(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + Site.CHROME))); return }
            "localizacao" -> { abrirAjuste(Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)); return }
        }
        ca = dados?.getQueryParameter("ca")
        sessao = dados?.getQueryParameter("s")
        if (ca.isNullOrEmpty() || sessao.isNullOrEmpty()) { sair(); return }
        val faltam = permissoes().filter { ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED }
        if (faltam.isEmpty()) seguir() else pedir.launch(faltam.toTypedArray())
    }

    private fun abrirAjuste(i: Intent) {
        try { startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
        catch (e: Exception) { try { startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (x: Exception) { } }
        finish()
    }

    private fun permissoes(): List<String> {
        val l = mutableListOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION)
        if (Build.VERSION.SDK_INT >= 33) l.add(Manifest.permission.POST_NOTIFICATIONS)
        return l
    }

    private fun seguir() {
        val fino = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val aprox = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        if (!fino && !aprox) {
            Toast.makeText(applicationContext, "Sem a permissão de localização, o GPS do app não liga. Permita em Configurações › Apps › Treino Livre › Permissões.", Toast.LENGTH_LONG).show()
            sair(); return
        }
        if (!fino) Toast.makeText(applicationContext, "O app só tem a localização aproximada: ligue \"Usar localização precisa\" nas permissões do Treino Livre.", Toast.LENGTH_LONG).show()
        try {
            ContextCompat.startForegroundService(this, Intent(this, GpsService::class.java).putExtra("ca", ca).putExtra("s", sessao))
        } catch (e: Exception) {
            Toast.makeText(applicationContext, "Não consegui ligar o GPS do app.", Toast.LENGTH_LONG).show()
            sair(); return
        }
        // a Localização do Android desligada: nenhum GPS funciona, nem o do app
        val ligada = try {
            val lm = getSystemService(LocationManager::class.java)
            if (Build.VERSION.SDK_INT >= 28) lm.isLocationEnabled else lm.isProviderEnabled(LocationManager.GPS_PROVIDER)
        } catch (e: Exception) { true }
        if (!ligada) {
            Toast.makeText(applicationContext, "📍 A Localização do celular está desligada: ligue aqui e volte ao app.", Toast.LENGTH_LONG).show()
            abrirAjuste(Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS))
            return
        }
        Toast.makeText(applicationContext, "📡 GPS do app ligado: segue mesmo com a tela travada.", Toast.LENGTH_SHORT).show()
        // o serviço de localização precisa ser ligado com o app à vista
        Handler(Looper.getMainLooper()).postDelayed({ sair() }, 600L)
    }

    private fun sair() {
        if (!isTaskRoot) {
            finish()
            @Suppress("DEPRECATION") overridePendingTransition(0, 0)
            return
        }
        try { Site.abrir(this, Site.endereco(), { lancador = it }) { finish() } } catch (e: Exception) { finish() }
    }

    override fun onDestroy() {
        lancador?.destroy()
        super.onDestroy()
    }
}
