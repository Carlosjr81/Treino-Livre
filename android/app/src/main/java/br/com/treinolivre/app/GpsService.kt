package br.com.treinolivre.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.location.GnssStatus
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.content.ContextCompat
import org.json.JSONObject

// O GPS do app (2026-12-04b, relato dos usuários: a corrida na rua parada em
// "esperando a primeira posição"). O Chrome às vezes não entrega a localização
// à página (permissão do Chrome, "localização precisa" desligada, economia de
// bateria do Xiaomi). Aqui o GPS é o do próprio Android, num serviço do tipo
// localização, que segue com a tela travada. As posições vão à página visível
// por um tópico cifrado no retransmissor (a página escondida ?modo=gps cifra
// com a chave que só os dois têm), e ela as usa como as do Chrome.
// Para quando a página manda "parar", pelo "Parar" da notificação, ou em 5 h.
class GpsService : Service() {
    companion object {
        const val CANAL = "gps-app"
        const val ID = 4821
        const val PARAR = "parar"
        const val DURACAO_MAX = 5L * 3600 * 1000
        @Volatile var instancia: GpsService? = null
    }

    private val linha = Handler(Looper.getMainLooper())
    private var web: WebView? = null
    private var pronto = false
    private var ca = ""
    private var sessao = ""
    private var trava: PowerManager.WakeLock? = null
    private var gpsLigado = false
    private val fila = ArrayList<String>()
    private var n = 0
    private var ultimaAcc = -1f
    private var ultimaEm = 0L
    private var satelites = -1
    private var provedor = ""
    private var texto = "Procurando o satélite… (em lugar aberto, até um minuto)"

    private val ouvinte = object : LocationListener {
        override fun onLocationChanged(l: Location) {
            // o da rede só serve enquanto o GPS não acha (ou some)
            if (l.provider == LocationManager.NETWORK_PROVIDER && System.currentTimeMillis() - ultimaEm < 10000 && provedor == LocationManager.GPS_PROVIDER) return
            provedor = l.provider ?: ""
            n++
            ultimaAcc = if (l.hasAccuracy()) l.accuracy else 30f
            ultimaEm = System.currentTimeMillis()
            val alt = if (l.hasAltitude()) l.altitude.toString() else "null"
            enviar("gpsPonte.ponto(" + l.latitude + "," + l.longitude + "," + ultimaAcc + "," + alt + "," + System.currentTimeMillis() + ")")
            if (n % 5 == 1) { texto = "±" + Math.round(ultimaAcc) + " m · " + n + " posições"; atualizar() }
        }
        @Deprecated("API antiga") override fun onStatusChanged(p: String?, s: Int, e: Bundle?) {}
        override fun onProviderEnabled(p: String) { mandarDiag() }
        override fun onProviderDisabled(p: String) { mandarDiag(); texto = "A Localização do celular foi desligada."; atualizar() }
    }

    private var gnss: Any? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        try {
            val nm = getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(NotificationChannel(CANAL, "GPS do app na corrida", NotificationManager.IMPORTANCE_LOW))
            startForeground(ID, aviso(), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)
        } catch (e: Exception) {
            android.util.Log.w("TreinoLivre", "GPS do app: não ligou (" + e.message + ")")
            stopSelf()
            return START_NOT_STICKY
        }
        if (intent == null || intent.action == PARAR) { encerrar(); return START_NOT_STICKY }
        val novoCa = intent.getStringExtra("ca").orEmpty()
        val novaS = intent.getStringExtra("s").orEmpty()
        if (novoCa.isEmpty() || novaS.isEmpty()) { if (web == null) encerrar(); return START_NOT_STICKY }
        instancia = this
        ca = novoCa; sessao = novaS
        if (web == null) {
            val pm = getSystemService(PowerManager::class.java)
            trava = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "TreinoLivre:gps").apply { acquire(DURACAO_MAX) }
            linha.postDelayed({ encerrar() }, DURACAO_MAX)
            abrirPagina()
        } else if (pronto) iniciar()
        ligarGps()
        return START_NOT_STICKY
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun abrirPagina() {
        val w = WebView(applicationContext)
        web = w
        w.settings.javaScriptEnabled = true
        w.settings.domStorageEnabled = true
        w.webViewClient = WebViewClient()
        w.layout(0, 0, 360, 640)
        w.loadUrl(Site.ENDERECO + "?modo=gps")
        var tentativas = 0
        val conferir = object : Runnable {
            override fun run() {
                val atual = web ?: return
                atual.evaluateJavascript("typeof window.gpsPonte==='object'") { r ->
                    if (r == "true") { pronto = true; iniciar(); linha.post(relogio) }
                    else if (++tentativas < 120) linha.postDelayed(this, 500L)
                    else { texto = "Sem internet para levar o GPS à tela do app."; atualizar() }
                }
            }
        }
        linha.postDelayed(conferir, 800L)
    }

    private fun iniciar() {
        web?.evaluateJavascript("gpsPonte.iniciar(" + JSONObject.quote(ca) + "," + JSONObject.quote(sessao) + ")", null)
        mandarDiag()
        val pend = ArrayList(fila)
        fila.clear()
        pend.forEach { web?.evaluateJavascript(it, null) }
    }

    private fun enviar(codigo: String) {
        if (!pronto) { fila.add(codigo); if (fila.size > 600) fila.removeAt(0); return }
        web?.evaluateJavascript(codigo, null)
    }

    // o que só o app enxerga: a Localização ligada, as permissões do app e do Chrome
    private fun mandarDiag() {
        val o = JSONObject()
        try {
            val lm = getSystemService(LocationManager::class.java)
            o.put("loc", if (Build.VERSION.SDK_INT >= 28) lm.isLocationEnabled else lm.isProviderEnabled(LocationManager.GPS_PROVIDER))
            o.put("gps", lm.isProviderEnabled(LocationManager.GPS_PROVIDER))
        } catch (e: Exception) { }
        o.put("fino", ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED)
        o.put("aprox", ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED)
        try {
            o.put("cf", packageManager.checkPermission(Manifest.permission.ACCESS_FINE_LOCATION, Site.CHROME) == PackageManager.PERMISSION_GRANTED)
            o.put("ca", packageManager.checkPermission(Manifest.permission.ACCESS_COARSE_LOCATION, Site.CHROME) == PackageManager.PERMISSION_GRANTED)
        } catch (e: Exception) { }
        if (satelites >= 0) o.put("sat", satelites)
        if (provedor.isNotEmpty()) o.put("prov", provedor)
        if (!pronto) return
        web?.evaluateJavascript("gpsPonte.diag(" + JSONObject.quote(o.toString()) + ")", null)
    }

    private val relogio = object : Runnable {
        var k = 0
        override fun run() {
            val w = web ?: return
            w.evaluateJavascript("gpsPonte.tick()") { r ->
                val t = try { if (r == null || r == "null") "" else org.json.JSONArray("[$r]").optString(0, "") } catch (e: Exception) { "" }
                val parar = try { JSONObject(t).optBoolean("parar") } catch (e: Exception) { false }
                if (parar) encerrar()
            }
            if (++k % 10 == 0) mandarDiag()
            // sem posição há muito tempo: religa o GPS (o chip às vezes dorme)
            if (k % 60 == 0 && System.currentTimeMillis() - ultimaEm > 60000) { desligarGps(); ligarGps() }
            linha.postDelayed(this, 1000L)
        }
    }

    @SuppressLint("MissingPermission")
    private fun ligarGps() {
        if (gpsLigado) return
        val fino = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val aprox = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        if (!fino && !aprox) { texto = "Sem a permissão de localização."; atualizar(); return }
        try {
            val lm = getSystemService(LocationManager::class.java)
            if (fino) try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 0f, ouvinte, Looper.getMainLooper()) } catch (e: Exception) { }
            try { lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 2000L, 0f, ouvinte, Looper.getMainLooper()) } catch (e: Exception) { }
            if (fino && Build.VERSION.SDK_INT >= 24) {
                val cb = object : GnssStatus.Callback() {
                    override fun onSatelliteStatusChanged(st: GnssStatus) {
                        var usados = 0
                        for (i in 0 until st.satelliteCount) if (st.usedInFix(i)) usados++
                        satelites = usados
                    }
                }
                try { lm.registerGnssStatusCallback(cb, linha); gnss = cb } catch (e: Exception) { }
            }
            gpsLigado = true
        } catch (e: Exception) { }
    }

    private fun desligarGps() {
        if (!gpsLigado) return
        try {
            val lm = getSystemService(LocationManager::class.java)
            lm.removeUpdates(ouvinte)
            val cb = gnss
            if (cb is GnssStatus.Callback && Build.VERSION.SDK_INT >= 24) lm.unregisterGnssStatusCallback(cb)
        } catch (e: Exception) { }
        gnss = null
        gpsLigado = false
    }

    private fun aviso(): Notification {
        val parar = PendingIntent.getService(
            this, 5, Intent(this, GpsService::class.java).setAction(PARAR),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        return Notification.Builder(this, CANAL)
            .setContentTitle("📡 GPS do Treino Livre ligado")
            .setContentText(texto)
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .addAction(Notification.Action.Builder(null, "Parar o GPS", parar).build())
            .build()
    }

    private fun atualizar() {
        try { getSystemService(NotificationManager::class.java).notify(ID, aviso()) } catch (e: Exception) { }
    }

    private fun encerrar() {
        linha.removeCallbacksAndMessages(null)
        desligarGps()
        try { web?.evaluateJavascript("gpsPonte.fechar()", null) } catch (e: Exception) { }
        val w = web
        web = null
        pronto = false
        linha.postDelayed({ try { w?.destroy() } catch (e: Exception) { } }, 1500L)
        try { trava?.let { if (it.isHeld) it.release() } } catch (e: Exception) { }
        instancia = null
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        if (instancia === this) encerrar()
        super.onDestroy()
    }
}
