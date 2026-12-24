package br.com.treinolivre.relogio

import androidx.activity.ComponentActivity
import androidx.wear.ambient.AmbientLifecycleObserver
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Shader
import android.graphics.Typeface
import android.graphics.drawable.Drawable
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.text.SpannableString
import android.text.Spanned
import android.text.style.RelativeSizeSpan
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.ViewConfiguration
import android.view.View
import android.view.WindowManager
import android.view.animation.AccelerateInterpolator
import android.view.animation.OvershootInterpolator
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import com.google.android.gms.wearable.DataClient
import com.google.android.gms.wearable.DataEvent
import com.google.android.gms.wearable.DataEventBuffer
import com.google.android.gms.wearable.DataMapItem
import com.google.android.gms.wearable.MessageClient
import com.google.android.gms.wearable.MessageEvent
import com.google.android.gms.wearable.Wearable
import org.json.JSONObject

// A tela do relógio: o exercício da vez, a série, a carga e as repetições com
// − e +, o ✓ Feito, e o descanso contando com +30 s, −15 s e Pular.
//
// O treino mora no celular (o Jarvis da tela travada, BolsoService): daqui só
// saem toques, e o painel volta de lá. Por isso cada ✓ do relógio vira uma
// série anotada no celular, com o descanso, o recorde e a voz de sempre.
//
// Sem o celular (2026-11-17b, a bateria dele acabou no meio do treino): com a
// cópia do treino que veio no último painel, o relógio segue sozinho
// (SemCelular), vibra no fim do descanso e entrega o que anotou quando o
// celular voltar (/treino/sem-celular).
//
// O visual (2026-11-13a, pedido do dono: "chame a atenção de todos"): o anel
// colorido da borda (Palco), botões em degradê, o clarão e o "✓ SÉRIE FEITA" a
// cada série, o dourado do recorde e do treino completo.
class TelaRelogio : ComponentActivity(), DataClient.OnDataChangedListener, MessageClient.OnMessageReceivedListener {
    private val linha = Handler(Looper.getMainLooper())
    // Relato do dono (2026-11-11k): a tela do relógio apagava e o app ia para
    // o segundo plano. Com o modo ambiente o app fica na frente, em preto e
    // cinza, e acende de novo no toque; o descanso continua contando.
    private var ambiente = false
    private val ambienteObs by lazy {
        AmbientLifecycleObserver(this, object : AmbientLifecycleObserver.AmbientLifecycleCallback {
            override fun onEnterAmbient(ambientDetails: AmbientLifecycleObserver.AmbientDetails) {
                ambiente = true
                palco.ambiente = true
                frente.ambiente = true
                gel.ambiente = true
                celebra.animate().cancel()
                celebra.alpha = 0f
                // tela apagada: a hora fica à vista, parada e só no contorno
                hora.fixarAmbiente(true)
                if (::bateria.isInitialized) bateria.visibility = View.GONE
                linha.removeCallbacks(tique)
                // tela apagada: sem o coração atrás (gasta e não se vê)
                if (::fundoFc.isInitialized) { fundoFc.animando = false; fundoFc.animate().cancel(); fundoFc.alpha = 0f; fundoFc.visibility = View.GONE; fundoAlvo = 0f }
                mostrar()
            }
            override fun onUpdateAmbient() { atualizarRelogio(); hora.invalidate() }
            override fun onExitAmbient() {
                ambiente = false
                palco.ambiente = false
                frente.ambiente = false
                gel.ambiente = false
                hora.fixarAmbiente(false)
                mostrarBateria()
                mostrar()
                linha.post(tique)
            }
        })
    }
    private var painel: JSONObject? = null
    // o treino sem o celular, e a cópia que o celular mandou por último
    private var semCel: SemCelular? = null
    private var copia: JSONObject? = null
    // o toque que foi ao celular e ainda espera resposta (feito, terminar)
    private var aguardando: JSONObject? = null
    private val prefs by lazy { getSharedPreferences("relogio", MODE_PRIVATE) }
    // o que a pessoa ajustou no relógio para a série da vez
    private var chave = ""
    private var peso = 0.0
    private var reps = 0
    private var seg = 0
    private var esperando = false
    // o ✓ que acabou de sair passava do recorde: a comemoração é dourada
    private var enviouRecorde = false
    // o tamanho do descanso, para o anel esvaziar na proporção certa
    private var descAteVisto = 0L
    private var descTotal = 0L
    private var ultimoSegundo = -1

    private lateinit var palco: Palco
    // a tela inteira numa esfera de gelatina (Gelatina, 2026-11-20q)
    private lateinit var gel: Gelatina
    private lateinit var frente: Palco
    private lateinit var celebra: TextView
    // a hora com um toque (HoraGeleia), por cima de tudo
    private lateinit var hora: HoraGeleia
    private lateinit var raizTela: FrameLayout
    private lateinit var marca: TextView
    private lateinit var topo: TextView
    private lateinit var exNome: TextView
    private lateinit var serie: TextView
    private lateinit var blocoDescanso: LinearLayout
    private lateinit var rotuloDescanso: TextView
    private lateinit var botoesDescanso: LinearLayout
    // os fundos que mudam de cor com o descanso (2026-11-18c: "as cores
    // combinando com o layout"): os contornos do −15/+30, o Pular e o selo
    private val fundosContorno = mutableListOf<GradientDrawable>()
    private var fundoPular: GradientDrawable? = null
    private var fundoSerie: GradientDrawable? = null
    private var corPintada = 0
    private lateinit var relogio: TextView
    // o batimento no descanso e o aviso de "pronto" (2026-11-22a)
    private lateinit var coracao: CoracaoNoDescanso
    private lateinit var fcTxt: TextView
    private lateinit var fundoFc: CoracaoArte
    private lateinit var blocoSerie: LinearLayout
    private lateinit var linhaPeso: LinearLayout
    private lateinit var linhaReps: LinearLayout
    private lateinit var linhaSeg: LinearLayout
    private lateinit var txtPeso: TextView
    private lateinit var txtReps: TextView
    private lateinit var txtSeg: TextView
    private lateinit var txtRec: TextView
    private lateinit var feito: Button
    private lateinit var fundoFeito: Drawable
    private lateinit var fundoRecorde: Drawable
    private lateinit var anterior: TextView
    private lateinit var depois: TextView
    private lateinit var navegar: LinearLayout
    private lateinit var dica: TextView
    private lateinit var aviso: TextView
    private lateinit var atualizar: Button
    private lateinit var bateria: Button
    private lateinit var terminar: Button
    private lateinit var continuar: Button

    // O celular abriu esta tela (treinolivre://relogio-tela): com o relógio
    // apagado ela abria por trás da tela escura, e quem olhava o pulso via o
    // mostrador (2026-11-20s). Chamada pelo celular, a tela acende.
    private fun acenderSeChamado(i: android.content.Intent?) {
        if (i?.data?.host != "relogio-tela") return
        try {
            if (android.os.Build.VERSION.SDK_INT >= 27) setTurnScreenOn(true)
            else @Suppress("DEPRECATION") window.addFlags(WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
        } catch (e: Exception) { }
    }

    override fun onNewIntent(intent: android.content.Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        acenderSeChamado(intent)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Cores.carregar(this)
        acenderSeChamado(intent)
        lifecycle.addObserver(ambienteObs)
        semCel = SemCelular.guardado(prefs.getString("semCelular", null))
        copia = try { prefs.getString("copia", null)?.let { JSONObject(it) } } catch (e: Exception) { null }
        // a atividade em andamento (TreinoNoPulso) mostra uma notificação:
        // no Wear OS 4+ ela precisa da permissão
        // e o sensor de batimento do relógio (o coração no descanso): as duas
        // num pedido só, porque dois pedidos seguidos cancelam o primeiro
        val pedir = mutableListOf<String>()
        if (android.os.Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED)
            pedir.add(android.Manifest.permission.POST_NOTIFICATIONS)
        if (checkSelfPermission(android.Manifest.permission.BODY_SENSORS) != android.content.pm.PackageManager.PERMISSION_GRANTED &&
            !prefs.getBoolean("fcPedida", false)) { pedir.add(android.Manifest.permission.BODY_SENSORS); prefs.edit().putBoolean("fcPedida", true).apply() }
        if (pedir.isNotEmpty()) requestPermissions(pedir.toTypedArray(), 1)
        coracao = CoracaoNoDescanso(this) { linha.post { coracaoPronto() } }
        val d = resources.displayMetrics.density
        fun dp(v: Int) = (v * d).toInt()
        val largura = resources.displayMetrics.widthPixels
        // Cada relógio (2026-11-20f, pedido do dono: "adapte a tela para cada
        // modelo"): na tela redonda as bordas ficam para o anel e a curva corta
        // os cantos; na quadrada ou retangular (Oppo Watch, alguns Fossil e
        // Mobvoi) a margem é pequena. O texto acompanha o tamanho da tela: o
        // padrão é o Galaxy Watch de 44 mm (225 dp); um relógio de 40 mm ou o
        // Pixel Watch (~192 dp) fica um pouco menor, um de 47 mm, maior.
        val redonda = resources.configuration.isScreenRound
        val escala = (largura / d / 225f).coerceIn(0.84f, 1.15f)
        val lado = (largura * (if (redonda) 0.13 else 0.05)).toInt()

        val caixa = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(lado, (largura * (if (redonda) 0.13 else 0.06)).toInt(), lado, (largura * (if (redonda) 0.24 else 0.1)).toInt())
        }
        fun texto(tam: Float, cor: Int = Color.WHITE, negrito: Boolean = false) = TextView(this).apply {
            textSize = tam * escala
            setTextColor(cor)
            gravity = Gravity.CENTER
            if (negrito) setTypeface(typeface, Typeface.BOLD)
        }
        // A letra de letreiro do app (2026-11-22e): o nome do exercício, os
        // números e o descanso no visual do resumo animado (TextoJogo)
        val letreiro: Typeface? = try { resources.getFont(R.font.letreiro) } catch (e: Exception) { null }
        val DEGRADE_JOGO = intArrayOf(Color.parseColor("#FFE36E"), Color.parseColor("#FF9A3C"), Color.parseColor("#FF3E8A"))
        fun jogo(tam: Float, cor: Int = Color.WHITE, cores: IntArray? = null, traco: Float = 3f) = TextoJogo(this).apply {
            textSize = tam * escala
            setTextColor(cor)
            gravity = Gravity.CENTER
            if (letreiro != null) typeface = letreiro else setTypeface(typeface, Typeface.BOLD_ITALIC)
            this.cores = cores
            this.traco = traco * d
            setPadding(dp(4), 0, dp(6), dp(2))
        }
        fun comToque(fundo: Drawable): Drawable = RippleDrawable(ColorStateList.valueOf(0x55FFFFFF), fundo, null)
        fun pilulaFundo(cores: IntArray): Drawable = comToque(GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, cores).apply { cornerRadius = dp(30).toFloat() })
        fun botao(rotulo: String, fundo: Drawable, tam: Float = 15f, acao: () -> Unit) = Button(this).apply {
            text = rotulo
            textSize = tam * escala
            isAllCaps = false
            setTypeface(typeface, Typeface.BOLD)
            setTextColor(Color.WHITE)
            background = fundo
            stateListAnimator = null
            minHeight = dp(46)
            minimumHeight = dp(46)
            setPadding(dp(6), 0, dp(6), 0)
            setOnClickListener { v -> v.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY); acao() }
            // Ação em todo botão do relógio (pedido do dono, 2026-11-20i): o
            // toque afunda, vibra curto e volta com mola; o clique segue igual.
            setOnTouchListener { b, e ->
                when (e.actionMasked) {
                    android.view.MotionEvent.ACTION_DOWN -> {
                        try { getSystemService(Vibrator::class.java)?.vibrate(VibrationEffect.createOneShot(18L, 200)) } catch (x: Exception) { }
                        b.animate().scaleX(0.88f).scaleY(0.88f).setDuration(70L).start()
                    }
                    android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL ->
                        b.animate().scaleX(1f).scaleY(1f).setDuration(380L).setInterpolator(OvershootInterpolator(4.5f)).start()
                }
                false
            }
        }
        fun pilula(rotulo: String, cores: IntArray, tam: Float = 15f, acao: () -> Unit) = botao(rotulo, pilulaFundo(cores), tam, acao)
        fun contorno(rotulo: String, cor: Int, tam: Float = 15f, acao: () -> Unit) = botao(rotulo,
            comToque(GradientDrawable().apply { cornerRadius = dp(30).toFloat(); setColor(0x22FFFFFF); setStroke(dp(2), cor) }), tam, acao)
        fun lp(fator: Float = 0f, w: Int = LinearLayout.LayoutParams.MATCH_PARENT) =
            LinearLayout.LayoutParams(if (fator > 0f) 0 else w, LinearLayout.LayoutParams.WRAP_CONTENT, fator).apply { setMargins(dp(3), dp(3), dp(3), dp(3)) }
        fun ajuste(valor: TextView, menos: () -> Unit, mais: () -> Unit) = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            addView(contorno("−", Cores.ROSA, 22f, menos), lp(1f))
            addView(valor, lp(1.7f))
            addView(contorno("+", Cores.ROSA, 22f, mais), lp(1f))
        }
        val fioCinza = 0x55FFFFFF

        // a marca, em degradê: é o que se lê de longe no pulso
        marca = texto(10f, Color.WHITE, true).apply {
            text = "TREINO LIVRE"
            letterSpacing = 0.25f
            addOnLayoutChangeListener { _, _, _, _, _, _, _, _, _ -> pintarMarca() }
        }
        // o rótulo em ciano, como no resumo animado
        topo = texto(11f, Color.parseColor("#4DEBFF"), true)
        exNome = jogo(15f, Color.WHITE, null, 3f).apply { maxLines = 2; setLineSpacing(0f, 0.92f) }
        serie = texto(11f, Color.WHITE, true).apply {
            if (letreiro != null) typeface = letreiro
            letterSpacing = 0.12f
            setPadding(dp(12), dp(3), dp(12), dp(3))
            background = GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, intArrayOf(Cores.ROSA, Cores.ROXO)).apply { cornerRadius = dp(20).toFloat() }.also { fundoSerie = it }
        }
        caixa.addView(marca); caixa.addView(topo); caixa.addView(exNome)
        caixa.addView(serie, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { setMargins(0, dp(2), 0, dp(4)) })

        relogio = jogo(44f, Cores.VERDE, null, 5f)
        rotuloDescanso = texto(11f, Cores.CINZA, true).apply { text = "DESCANSO"; letterSpacing = 0.25f }
        botoesDescanso = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(LinearLayout(this@TelaRelogio).apply {
                orientation = LinearLayout.HORIZONTAL
                listOf("−15 s" to "menos", "+30 s" to "mais").forEach { (rot, a) ->
                    val g = GradientDrawable().apply { cornerRadius = dp(30).toFloat(); setColor(0x22FFFFFF); setStroke(dp(2), Cores.CIANO) }
                    fundosContorno.add(g)
                    addView(botao(rot, comToque(g)) { enviar(a) }, lp(1f))
                }
            })
            val gp = GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, intArrayOf(Cores.VERDE, Cores.CIANO)).apply { cornerRadius = dp(30).toFloat() }
            fundoPular = gp
            addView(botao("⏭ Pular descanso", comToque(gp)) { enviar("pular") }, lp())
        }
        // sem a permissão do sensor, a linha do coração vira o botão de ligá-lo
        fcTxt = texto(14f, Cores.CINZA, true).apply { visibility = View.GONE; setOnClickListener { pedirSensorFc() } }
        blocoDescanso = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(rotuloDescanso)
            addView(relogio)
            addView(fcTxt)
            addView(botoesDescanso)
        }
        caixa.addView(blocoDescanso)

        txtPeso = jogo(23f, Color.WHITE, DEGRADE_JOGO, 4f)
        txtReps = jogo(23f, Color.WHITE, DEGRADE_JOGO, 4f)
        txtSeg = jogo(23f, Color.WHITE, DEGRADE_JOGO, 4f)
        txtRec = texto(11f, Cores.CINZA, true)
        linhaPeso = ajuste(txtPeso, { mudarPeso(-1) }, { mudarPeso(1) })
        linhaReps = ajuste(txtReps, { reps = maxOf(0, reps - 1); mostrarValores() }, { reps = minOf(999, reps + 1); mostrarValores() })
        linhaSeg = ajuste(txtSeg, { seg = maxOf(0, seg - 5); mostrarValores() }, { seg = minOf(3600, seg + 5); mostrarValores() })
        fundoFeito = pilulaFundo(intArrayOf(Cores.LARANJA, Cores.ROSA, Cores.ROXO))
        fundoRecorde = pilulaFundo(intArrayOf(Cores.OURO, Cores.LARANJA, Cores.ROSA))
        feito = botao("✓ FEITO", fundoFeito, 20f) {
            val p = painel ?: return@botao
            val j = JSONObject().put("a", "feito").put("ei", p.optInt("ei", -1))
            // quanto o coração levou para voltar no descanso antes desta série
            if (descansoAte() > 0) coracao.fimDescanso()
            val fr = coracao.tirarRecuperacao()
            if (fr > 0) j.put("fr", fr)
            val tempo = p.optBoolean("tempo")
            if (tempo) j.put("sg", seg) else { j.put("r", reps); if (peso > 0) j.put("p", peso) }
            val rec = p.optDouble("rec", 0.0)
            enviouRecorde = !tempo && rec > 0 && peso > rec
            esperando = true
            mostrar()
            enviar(j)
        }.apply { minHeight = dp(56); minimumHeight = dp(56); letterSpacing = 0.04f; if (letreiro != null) typeface = letreiro; setShadowLayer(0.1f, 0f, 2f * d, 0x66000000) }
        // Aeróbico (esteira, bicicleta...): o tempo e a distância são medidos no
        // celular; o relógio só diz que acabou (pedido do dono, 2026-11-14a)
        terminar = pilula("■ TERMINEI", intArrayOf(Cores.VERDE, Cores.CIANO), 19f) {
            val p = painel ?: return@pilula
            esperando = true
            mostrar()
            enviar(JSONObject().put("a", "terminar").put("ei", p.optInt("ei", -1)))
        }.apply { minHeight = dp(56); minimumHeight = dp(56); letterSpacing = 0.04f; if (letreiro != null) typeface = letreiro; setShadowLayer(0.1f, 0f, 2f * d, 0x66000000) }
        blocoSerie = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(linhaPeso); addView(linhaReps); addView(linhaSeg)
            addView(txtRec)
            addView(feito, lp())
            addView(terminar, lp())
        }
        caixa.addView(blocoSerie)

        anterior = texto(12f, Cores.CINZA)
        depois = texto(12f, Cores.CINZA)
        caixa.addView(anterior); caixa.addView(depois)

        navegar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            addView(contorno("◀", fioCinza) { enviar("anterior") }, lp(1f))
            addView(contorno("↩", fioCinza) { enviar("desfazer") }, lp(1f))
            addView(contorno("▶", fioCinza) { enviar("proximo") }, lp(1f))
        }
        caixa.addView(navegar)
        dica = texto(10f, Cores.CINZA).apply { text = "◀ ▶ trocam o exercício · ↩ desfaz a última série" }
        caixa.addView(dica)

        aviso = texto(13f, Color.WHITE)
        caixa.addView(aviso)
        // o celular tem versão nova do app do relógio (2026-11-13b): um toque
        atualizar = pilula("⬆ Atualizar o app", intArrayOf(Cores.OURO, Cores.LARANJA)) {
            startActivity(android.content.Intent(this, PreparaAtualizacao::class.java))
        }.apply { visibility = View.GONE }
        caixa.addView(atualizar, lp())
        // O celular voltou sem o treino (desligou e religou): o relógio pode
        // seguir com a cópia que tem. Um botão, e não sozinho: "sem treino no
        // celular" também é quem tocou em Finalizar treino lá.
        continuar = pilula("⌚ Continuar no relógio", intArrayOf(Cores.VERDE, Cores.CIANO)) {
            if (entrarSemCelular()) { semCel?.let { mostrarPainel(it.painel(System.currentTimeMillis())) }; agendarAlarmes() }
        }.apply { visibility = View.GONE }
        caixa.addView(continuar, lp())
        // Poupar bateria (2026-11-21f): sugerido até a pessoa dizer que ajustou
        bateria = pilula("🔋 Poupar bateria: ajustar a tela", intArrayOf(Cores.VERDE, Cores.CIANO)) {
            startActivity(android.content.Intent(this, AjustesTela::class.java))
        }.apply { visibility = View.GONE }
        caixa.addView(bateria, lp())

        val rolagem = ScrollView(this).apply {
            isVerticalScrollBarEnabled = false
            addView(caixa)
        }
        palco = Palco(this)
        frente = Palco(this, true)
        // a comemoração: por cima de tudo, sem pegar toque
        celebra = texto(30f, Color.WHITE, true).apply {
            alpha = 0f
            setShadowLayer(dp(10).toFloat(), 0f, 0f, Color.BLACK)
        }
        val tudo = FrameLayout.LayoutParams.MATCH_PARENT
        val raiz = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
            gel = Gelatina(this@TelaRelogio).apply {
                addView(palco, FrameLayout.LayoutParams(tudo, tudo))
                // o coração batendo atrás dos dados (2026-11-22h): grande, no meio
                val lado = (minOf(resources.displayMetrics.widthPixels, resources.displayMetrics.heightPixels) * 0.78f).toInt()
                fundoFc = CoracaoArte(this@TelaRelogio).apply { alpha = 0f; visibility = View.GONE }
                addView(fundoFc, FrameLayout.LayoutParams(lado, lado, Gravity.CENTER))
                addView(rolagem, FrameLayout.LayoutParams(tudo, tudo))
                addView(frente, FrameLayout.LayoutParams(tudo, tudo))
            }
            addView(gel, FrameLayout.LayoutParams(tudo, tudo))
            addView(celebra, FrameLayout.LayoutParams(tudo, tudo))
        }
        hora = HoraGeleia(this)
        hora.info = { infoDaHora() }
        // a água da hora sente o braço pelo mesmo acelerômetro da gelatina
        gel.aoTranco = { x, y, e -> hora.empurrar(x, y, e) }
        gel.aoInclinar = { x, y -> hora.gravidade(x, y) }
        raiz.addView(hora, FrameLayout.LayoutParams(tudo, tudo))
        raizTela = raiz
        setContentView(raiz)
        // a coroa (ou a moldura que gira, no Galaxy) rola a tela
        rolagem.requestFocus()
        mostrar()
    }

    private fun pintarMarca() {
        if (ambiente || marca.width == 0) { marca.paint.shader = null; marca.invalidate(); return }
        val larg = marca.paint.measureText(marca.text.toString())
        val ini = (marca.width - larg) / 2f
        marca.paint.shader = LinearGradient(ini, 0f, ini + larg, 0f,
            intArrayOf(Cores.LARANJA, Cores.ROSA, Cores.ROXO), null, Shader.TileMode.CLAMP)
        marca.invalidate()
    }

    override fun onResume() {
        super.onResume()
        mostrarBateria()
        // o que dá para ligar sozinho, liga (uma vez por abertura; só mexe no que está desligado)
        try { AjustesTela.aplicarSozinho(this) } catch (e: Exception) { }
        palco.vivo = true
        frente.vivo = true
        gel.ligar()
        val dados = Wearable.getDataClient(this)
        dados.addListener(this)
        Wearable.getMessageClient(this).addListener(this)
        enviarVersao()
        // o último painel que o celular mandou (abre na hora, mesmo antes da resposta)
        dados.getDataItems(Uri.parse("wear://*/treino/estado")).addOnSuccessListener { buf ->
            try {
                var melhor: JSONObject? = null
                var t = -1L
                for (item in buf) {
                    val m = DataMapItem.fromDataItem(item).dataMap
                    val tt = m.getLong("t")
                    if (tt > t) { t = tt; melhor = try { JSONObject(m.getString("json") ?: "") } catch (e: Exception) { null } }
                }
                if (melhor != null && painel == null && semCel == null) receber(paraRelogio(melhor))
            } finally { buf.release() }
        }
        val sc = semCel
        if (sc != null) {
            mostrarPainel(sc.painel(System.currentTimeMillis()))
            agendarAlarmes()
            linha.removeCallbacks(procurarCelular)
            linha.post(procurarCelular)
        } else {
            enviar("estado")
            linha.removeCallbacks(chamarDeNovo)
            linha.postDelayed(chamarDeNovo, 10_000L)
        }
        if (!ambiente) linha.post(tique)
    }


    // Segurar a tela mostra a hora (HoraGeleia), e soltar volta ao treino
    // (pedido do dono, 2026-11-20f: "um toque pode ser confundido com
    // comando"). Vale em qualquer lugar da tela, até em cima de um botão: ao
    // completar o tempo, o toque é cancelado para o que está embaixo (o botão
    // não dispara). Arrastar (rolar a tela) não conta.
    private var toqueX = 0f
    private var toqueY = 0f
    private var segurando = false
    // o toque que fechou a hora não chega ao botão embaixo
    private var engolir = false
    private val segurarR = Runnable {
        if (ambiente || isFinishing) return@Runnable
        segurando = true
        cancelarToqueEmbaixo()
        hora.mostrar()
        try { getSystemService(Vibrator::class.java)?.vibrate(VibrationEffect.createOneShot(30L, VibrationEffect.DEFAULT_AMPLITUDE)) } catch (e: Exception) { }
    }

    // o toque deixa de ser do botão ou da rolagem embaixo
    private fun cancelarToqueEmbaixo() {
        val agora = android.os.SystemClock.uptimeMillis()
        val cancela = MotionEvent.obtain(agora, agora, MotionEvent.ACTION_CANCEL, toqueX, toqueY, 0)
        super.dispatchTouchEvent(cancela)
        cancela.recycle()
    }

    override fun dispatchTouchEvent(ev: MotionEvent): Boolean {
        when (ev.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                // a hora ainda à vista depois de soltar: um toque só a fecha
                if (!segurando && hora.aberta) { engolir = true; hora.esconder(); return true }
                engolir = false
                segurando = false
                linha.removeCallbacks(segurarR)
                toqueX = ev.x; toqueY = ev.y
                if (!ambiente) linha.postDelayed(segurarR, HoraGeleia.SEGURAR_MS)
            }
            MotionEvent.ACTION_POINTER_DOWN -> if (!segurando) linha.removeCallbacks(segurarR)
            MotionEvent.ACTION_MOVE -> if (!segurando &&
                Math.hypot((ev.x - toqueX).toDouble(), (ev.y - toqueY).toDouble()) > ViewConfiguration.get(this).scaledTouchSlop)
                linha.removeCallbacks(segurarR)
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                linha.removeCallbacks(segurarR)
                if (engolir) { engolir = false; return true }
                if (segurando) {
                    segurando = false; onUserInteraction()
                    // a pressão no ponto em que o dedo saiu, com um "tum" no pulso
                    val p = IntArray(2).also { hora.getLocationInWindow(it) }
                    hora.soltar(ev.x - p[0], ev.y - p[1])
                    try { getSystemService(Vibrator::class.java)?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 28, 150, 18), intArrayOf(0, 200, 0, 90), -1)) } catch (e: Exception) { }
                    return true
                }
            }
        }
        if (segurando || engolir) return true
        return super.dispatchTouchEvent(ev)
    }

    // a bolha da hora: o descanso que falta, na cor dele; senão o dia
    private fun infoDaHora(): Pair<String, Int>? {
        val ate = descansoAte()
        val agora = System.currentTimeMillis()
        if (ate > agora) {
            val resta = ((ate - agora + 999) / 1000).toInt()
            val fracao = if (descTotal > 0) ((ate - agora).toFloat() / descTotal).coerceIn(0f, 1f) else 1f
            // no ambiente a tela só é redesenhada uma vez por minuto
            if (ambiente) return Pair("~" + ((resta + 59) / 60) + " min", Cores.CINZA)
            val cor = if (resta in 1..5) Cores.festa() else Cores.doDescanso(fracao)
            return Pair((resta / 60).toString() + ":" + (resta % 60).toString().padStart(2, '0'), cor)
        }
        return null
    }

    override fun onPause() {
        coracao.desligar()
        hora.esconderJa()
        palco.vivo = false
        frente.vivo = false
        gel.desligar()
        Wearable.getDataClient(this).removeListener(this)
        Wearable.getMessageClient(this).removeListener(this)
        linha.removeCallbacks(tique)
        linha.removeCallbacks(procurarCelular)
        linha.removeCallbacks(chamarDeNovo)
        window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        acesoDescanso = false
        super.onPause()
    }

    override fun onDataChanged(eventos: DataEventBuffer) {
        var ultimo: String? = null
        for (ev in eventos) {
            if (ev.type == DataEvent.TYPE_CHANGED && ev.dataItem.uri.path == "/treino/estado") {
                ultimo = DataMapItem.fromDataItem(ev.dataItem).dataMap.getString("json")
            }
        }
        val j = try { if (ultimo != null) JSONObject(ultimo) else null } catch (e: Exception) { null } ?: return
        medirDesvio(j)
        val jr = paraRelogio(j)
        // o tema do celular mudou: a tela se refaz com as cores novas (os
        // botões guardam o degradê de quando foram montados)
        if (Cores.doCelular(this, j.optJSONArray("cr"))) { runOnUiThread { recreate() }; return }
        runOnUiThread { receber(jr) }
    }

    // A versão: o relógio diz a dele, o celular responde com a dele. Celular
    // mais novo (o app do relógio sai junto com o do celular) = ⬆ Atualizar.
    private fun minhaVersao(): Long = try {
        packageManager.getPackageInfo(packageName, 0).longVersionCode - 1_000_000L
    } catch (e: Exception) { 0L }

    private fun enviarVersao() {
        val dados = (minhaVersao() + 1_000_000L).toString().toByteArray(Charsets.UTF_8)
        Wearable.getNodeClient(this).connectedNodes.addOnSuccessListener { nos ->
            nos.forEach { no -> Wearable.getMessageClient(this).sendMessage(no.id, "/treino/versao", dados) }
        }
    }

    override fun onMessageReceived(m: MessageEvent) {
        if (m.path == "/treino/sem-celular-ok") {
            val j = try { JSONObject(String(m.data, Charsets.UTF_8)) } catch (e: Exception) { return }
            runOnUiThread { entregou(j) }
            return
        }
        // o celular está atualizando o relógio e a tela de atualizar não abriu
        // (o pedido pode chegar com o relógio apagado): abre daqui (2026-11-20p)
        if (m.path == "/treino/progresso") {
            val etapa = String(m.data, Charsets.UTF_8).split("|").getOrNull(1) ?: ""
            if (etapa != "pronto" && etapa != "erro") runOnUiThread {
                try { startActivity(android.content.Intent(this, PreparaAtualizacao::class.java)) } catch (e: Exception) { }
            }
            return
        }
        if (m.path != "/treino/celular") return
        val v = String(m.data, Charsets.UTF_8).trim().toLongOrNull() ?: 0L
        getSharedPreferences("relogio", MODE_PRIVATE).edit().putLong("celular", v).apply()
        runOnUiThread { mostrarAtualizar() }
    }

    private fun mostrarBateria() {
        if (::bateria.isInitialized) bateria.visibility = if (!ambiente && !AjustesTela.ajustada(this)) View.VISIBLE else View.GONE
    }

    private fun mostrarAtualizar() {
        val cel = getSharedPreferences("relogio", MODE_PRIVATE).getLong("celular", 0L)
        val meu = minhaVersao()
        atualizar.visibility = if (!ambiente && cel > 0 && meu > 0 && cel > meu) View.VISIBLE else View.GONE
    }

    // O painel do celular. Sem o celular, só um painel novo (mais novo que a
    // hora em que o relógio ficou sozinho), ativo e com tudo entregue, devolve
    // o treino ao celular; antes disso, o que o relógio anotou vai primeiro.
    private fun receber(j: JSONObject) {
        semResposta = false
        semNo = false
        semPlay = false
        linha.removeCallbacks(semRespostaR)
        linha.removeCallbacks(chamarDeNovo)
        val sc = semCel
        if (sc != null) {
            val novo = j.optLong("agora", 0L) + desvio() > sc.desde
            if (!novo) return
            if (sc.eventos.length() > 0) { entregar(); return }
            if (!j.optBoolean("ativo") || j.optBoolean("carregando")) return
            sairSemCelular()
        }
        j.optJSONObject("copia")?.let { c -> copia = c; prefs.edit().putString("copia", c.toString()).putLong("copiaEm", System.currentTimeMillis()).apply() }
        // o toque foi ao celular e ele respondeu sem o Jarvis ligado (o app
        // reabriu sem o treino): o relógio segue sozinho com a cópia
        val pendente = aguardando
        aguardando = null
        if (pendente != null && !j.optBoolean("ativo") && entrarSemCelular()) { aplicarAqui(pendente); return }
        mostrarPainel(j)
    }

    private fun mostrarPainel(j: JSONObject) {
        val antes = painel
        painel = j
        // o bloco do mostrador lê o último painel
        try { prefs.edit().putString("ultimoPainel", JSONObject(j.toString()).put("recebido", System.currentTimeMillis()).apply { remove("copia") }.toString()).apply() } catch (e: Exception) { }
        BlocoTreino.atualizar(this)
        esperando = false
        aviso.text = ""
        val nova = j.optString("uid") + ":" + j.optInt("si", -1)
        if (nova != chave) {
            chave = nova
            peso = j.optDouble("peso", 0.0)
            reps = j.optInt("reps", 0)
            seg = j.optInt("seg", 0)
        }
        mostrar()
        // a série entrou no celular (do relógio, da voz ou do ✓ de lá): festa no pulso
        if (antes != null && antes.optBoolean("ativo") && j.optBoolean("ativo") && !antes.optBoolean("carregando")) {
            if (!antes.optBoolean("fim") && j.optBoolean("fim")) celebrar(TREINO_COMPLETO)
            else if (j.optInt("feitas") > antes.optInt("feitas")) celebrar(if (enviouRecorde) RECORDE else SERIE)
            if (j.optInt("feitas") != antes.optInt("feitas")) enviouRecorde = false
        }
    }

    // ---- sem o celular ----
    private fun entrarSemCelular(): Boolean {
        if (semCel != null) return true
        val c = copia ?: painel?.optJSONObject("copia") ?: return false
        val sc = SemCelular.daCopia(c, System.currentTimeMillis()) ?: return false
        semCel = sc
        guardarSemCelular()
        AlertaRelogio.vibrar(this, longArrayOf(0, 60, 80, 60))
        linha.removeCallbacks(procurarCelular)
        linha.postDelayed(procurarCelular, 10_000L)
        return true
    }

    private fun sairSemCelular() {
        semCel = null
        prefs.edit().remove("semCelular").apply()
        linha.removeCallbacks(alarmeDez); linha.removeCallbacks(alarmeFim)
        linha.removeCallbacks(procurarCelular)
    }

    private fun guardarSemCelular() {
        val sc = semCel ?: return
        prefs.edit().putString("semCelular", sc.guardar()).apply()
    }

    // o toque aplicado aqui mesmo
    private fun aplicarAqui(j: JSONObject) {
        val sc = semCel ?: return
        val agora = System.currentTimeMillis()
        sc.acao(j, agora)
        guardarSemCelular()
        esperando = false
        mostrarPainel(sc.painel(agora))
        agendarAlarmes()
    }

    // o fim do descanso vibra no pulso (era o celular que avisava)
    private val alarmeDez = Runnable { if (semCel != null) AlertaRelogio.vibrar(this, longArrayOf(0, 160)) }
    private val alarmeFim = Runnable {
        val sc = semCel ?: return@Runnable
        AlertaRelogio.vibrar(this, longArrayOf(0, 450, 180, 450, 180, 700))
        mostrarPainel(sc.painel(System.currentTimeMillis()))
    }
    private fun agendarAlarmes() {
        linha.removeCallbacks(alarmeDez); linha.removeCallbacks(alarmeFim)
        val sc = semCel ?: return
        val falta = sc.fimDesc - System.currentTimeMillis()
        if (falta <= 0) return
        if (falta > 10_500L) linha.postDelayed(alarmeDez, falta - 10_000L)
        linha.postDelayed(alarmeFim, falta)
    }

    // A cada 10 s sem o celular, o relógio procura por ele e entrega o que anotou.
    private val procurarCelular = object : Runnable {
        override fun run() {
            if (semCel == null) return
            entregar()
            linha.postDelayed(this, 10_000L)
        }
    }

    private fun entregar() {
        val sc = semCel ?: return
        val pac = sc.pacote()
        val da = pac.optLong("da", 0L)
        if (da > 0L) pac.put("da", da - desvio())
        val dados = pac.toString().toByteArray(Charsets.UTF_8)
        Wearable.getNodeClient(this).connectedNodes.addOnSuccessListener { nos ->
            nos.forEach { no -> Wearable.getMessageClient(this).sendMessage(no.id, "/treino/sem-celular", dados) }
        }
    }

    // O celular guardou o que o relógio anotou. Com o Jarvis ligado, ele manda
    // o painel novo (com as séries daqui) e o relógio volta a ser o controle
    // dele; sem o Jarvis, o relógio segue sozinho e o celular avisa na tela.
    private fun entregou(j: JSONObject) {
        val sc = semCel ?: return
        val ks = HashSet<String>()
        val l = j.optJSONArray("ks")
        if (l != null) for (i in 0 until l.length()) ks.add(l.optString(i))
        sc.entregues(ks)
        guardarSemCelular()
        if (j.optBoolean("ativo")) {
            val dados = JSONObject().put("a", "estado").toString().toByteArray(Charsets.UTF_8)
            Wearable.getNodeClient(this).connectedNodes.addOnSuccessListener { nos ->
                nos.forEach { no -> Wearable.getMessageClient(this).sendMessage(no.id, "/treino/acao", dados) }
            }
        }
        mostrar()
    }

    private fun novoK(): String =
        java.lang.Long.toString(System.currentTimeMillis(), 36) + java.lang.Long.toString((Math.random() * 1_679_616).toLong(), 36)

    private fun celebrar(tipo: Int) {
        if (ambiente) return
        val cor = when (tipo) { RECORDE -> Cores.OURO; TREINO_COMPLETO -> Cores.VERDE; else -> Cores.ROSA }
        frente.flash(cor)
        // os efeitos de LED por trás do aviso (2026-11-24a)
        frente.telao()
        // a gelatina chacoalha com a série feita (mais forte no recorde e no fim)
        gel.sacudir(if (tipo == SERIE) 1f else 1.6f)
        celebra.text = when (tipo) {
            RECORDE -> "🏆\nRECORDE!"
            TREINO_COMPLETO -> "🎉\nTREINO\nCOMPLETO!"
            else -> "✓\nSÉRIE FEITA"
        }
        celebra.setTextColor(if (tipo == SERIE) Color.WHITE else cor)
        celebra.animate().cancel()
        celebra.alpha = 0f; celebra.scaleX = 0.3f; celebra.scaleY = 0.3f
        celebra.animate().alpha(1f).scaleX(1f).scaleY(1f).setStartDelay(0L).setDuration(380L)
            .setInterpolator(OvershootInterpolator(2.5f))
            .withEndAction {
                celebra.animate().alpha(0f).scaleX(1.25f).scaleY(1.25f)
                    .setStartDelay(if (tipo == SERIE) 500L else 1300L).setDuration(350L)
                    .setInterpolator(AccelerateInterpolator()).start()
            }.start()
        try {
            val vib = getSystemService(Vibrator::class.java)
            vib?.vibrate(when (tipo) {
                RECORDE -> VibrationEffect.createWaveform(longArrayOf(0, 90, 70, 90, 70, 240), -1)
                TREINO_COMPLETO -> VibrationEffect.createWaveform(longArrayOf(0, 200, 100, 200, 100, 400), -1)
                else -> VibrationEffect.createOneShot(70L, VibrationEffect.DEFAULT_AMPLITUDE)
            })
        } catch (e: Exception) { }
    }

    private fun mudarPeso(sentido: Int) {
        val p = painel ?: return
        val passo = p.optDouble("passo", 2.5).takeIf { it > 0 } ?: 2.5
        peso = maxOf(0.0, Math.round((peso + sentido * passo) * 100) / 100.0)
        mostrarValores()
    }

    private fun num(v: Double): String {
        val r = Math.round(v * 100) / 100.0
        return if (r == Math.floor(r)) r.toLong().toString() else r.toString().replace('.', ',')
    }

    // o número grande e a unidade pequena: "80 kg"
    private fun comUnidade(valor: String, unidade: String): CharSequence {
        val s = SpannableString(valor + unidade)
        s.setSpan(RelativeSizeSpan(0.5f), valor.length, s.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        return s
    }

    private fun mostrarValores() {
        txtPeso.text = if (peso > 0) comUnidade(num(peso), " kg") else "sem carga"
        txtReps.text = comUnidade("$reps", " reps")
        txtSeg.text = comUnidade("$seg", " s")
        val p = painel
        val rec = p?.optDouble("rec", 0.0) ?: 0.0
        val tempo = p?.optBoolean("tempo") == true
        val novo = !tempo && rec > 0 && peso > rec
        txtRec.visibility = if (!tempo && rec > 0) View.VISIBLE else View.GONE
        txtRec.text = if (novo) "🏆 NOVO RECORDE! (era " + num(rec) + " kg)" else "🏆 Recorde: " + num(rec) + " kg"
        txtRec.setTextColor(if (novo) Cores.OURO else Cores.CINZA)
        feito.background = if (novo) fundoRecorde else fundoFeito
    }

    // O relógio do pulso e o do celular nunca marcam a mesma hora: uma diferença
    // de segundos virava a contagem do descanso adiantada ou atrasada em relação
    // à do celular (2026-11-20z, relato do dono). O painel traz a hora do celular
    // (`agora`); a diferença para a hora daqui, no menor valor visto (o que
    // sobra acima dele é a demora da entrega), converte o fim do descanso para o
    // relógio daqui. Refeita a cada 30 min, para acompanhar um ajuste de hora.
    private fun desvio(): Long = prefs.getLong("desvio", 0L)

    private fun medirDesvio(j: JSONObject) {
        val ag = j.optLong("agora", 0L)
        if (ag <= 0L) return
        val agora = System.currentTimeMillis()
        val amostra = agora - ag
        if (kotlin.math.abs(amostra) > 6 * 3600_000L) return
        val velho = agora - prefs.getLong("desvioEm", 0L) > 30 * 60_000L
        if (velho || amostra < desvio()) prefs.edit().putLong("desvio", amostra).putLong("desvioEm", agora).apply()
    }

    private fun paraRelogio(j: JSONObject): JSONObject {
        val d = desvio()
        if (d == 0L) return j
        val ate = j.optLong("descansoAte", 0L)
        if (ate > 0L) j.put("descansoAte", ate + d)
        j.optJSONObject("copia")?.let { c -> val da = c.optLong("da", 0L); if (da > 0L) c.put("da", da + d) }
        return j
    }

    private fun descansoAte(): Long {
        val p = painel ?: return 0L
        val ate = p.optLong("descansoAte", 0L)
        return if (ate > System.currentTimeMillis()) ate else 0L
    }


    private fun mostrar() {
        val p = painel
        val ativo = p != null && p.optBoolean("ativo", false)
        val mostra = { v: View, sim: Boolean -> v.visibility = if (sim) View.VISIBLE else View.GONE }
        pintarMarca()
        mostrarAtualizar()
        marca.setTextColor(if (ambiente) Cores.CINZA else Color.WHITE)
        mostra(serie, false)
        if (p == null || !ativo || p.optBoolean("carregando") || p.optBoolean("fim")) {
            topo.text = if (p != null && ativo) p.optString("treino") else ""
            exNome.text = when {
                p == null -> "Procurando o celular…"
                !ativo -> "Comece o treino no celular"
                p.optBoolean("carregando") -> "Ligando o Jarvis no celular…"
                else -> "Treino completo! 🎉"
            }
            exNome.setTextColor(if (p != null && ativo && p.optBoolean("fim") && !ambiente) Cores.OURO else Color.WHITE)
            aviso.text = when {
                p == null && semPlay -> "Este relógio não alcança o celular (Google Play Services). Reinicie o relógio e confira o app Galaxy Wearable (ou Wear OS) no celular."
                p == null && semNo -> "O relógio não está ligado a nenhum celular. No celular: Bluetooth ligado e o Galaxy Wearable mostrando o relógio Conectado. Xiaomi, Redmi, POCO: libere Início automático e bateria do Galaxy Wearable, do plugin do relógio e do Google Play Services."
                p == null && semResposta -> "Conectado a " + (if (nomeCelular.isNotEmpty()) nomeCelular else "um celular") + ", mas o Treino Livre de lá não respondeu. No celular: abra o Treino Livre pelo ícone. Xiaomi, Redmi, POCO, Oppo, Vivo, Huawei: libere o Início automático e a bateria sem restrição (no app: Ajustes › Conectar aparelhos › Relógio › Testar a conexão)."
                p == null -> "Abra o Treino Livre no celular, pelo ícone do app."
                !ativo -> "Abra o Treino Livre pelo ícone do app no celular e comece uma ficha: o relógio acompanha o Jarvis da tela travada (🔒), que liga sozinho a cada série marcada."
                p.optBoolean("fim") -> "Toque em Finalizar treino no celular."
                else -> ""
            }
            when {
                p == null || p.optBoolean("carregando") -> palco.procurando()
                !ativo -> palco.parado()
                else -> palco.completo()
            }
            if (semCel != null) aviso.text = avisoSemCelular()
            val podeContinuar = p != null && !ativo && p.optBoolean("semJarvis") && semCel == null && copiaComSerie() && !ambiente
            mostra(continuar, podeContinuar)
            if (podeContinuar) aviso.text = "O celular está sem o treino aberto. Para continuar a ficha de antes aqui no relógio, toque abaixo: as séries vão para o celular depois."
            mostra(blocoDescanso, false); mostra(blocoSerie, false)
            mostra(navegar, p != null && ativo && p.optBoolean("fim") && !ambiente)
            mostra(dica, false)
            anterior.text = ""; depois.text = ""
            window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            if (p != null && (!ativo || p.optBoolean("fim"))) TreinoNoPulso.desligar(this)
            else if (p != null && ativo) TreinoNoPulso.ligar(this)
            coracao.desligar()
            return
        }
        TreinoNoPulso.ligar(this)
        coracao.ligar()
        mostra(continuar, false)
        val feitas = p.optInt("feitas"); val total = p.optInt("total")
        // só o progresso: o nome do treino quebrava em duas linhas, e a de cima
        // sumia na borda da tela redonda
        // e o tempo que falta (pedido do dono, 2026-11-17a), curto para caber
        // na borda redonda
        val falta = p.optInt("falta")
        topo.text = if (falta > 0) "$feitas de $total séries · ~" + textoFalta(falta) else "$feitas de $total séries"
        // no começo do treino, a nota de como o corpo acordou (do celular)
        val cp = p.optJSONArray("cp")
        if (feitas == 0 && cp != null && cp.length() == 2) topo.text = "🌅 Corpo " + cp.optInt(0) + " · " + cp.optString(1)
        exNome.text = p.optString("ex")
        exNome.setTextColor(Color.WHITE)
        serie.text = if (p.optBoolean("drop")) "↓ DROP" else "SÉRIE " + p.optInt("n") + " DE " + p.optInt("de")
        mostra(serie, !ambiente)
        val descansando = descansoAte() > 0
        if (!descansando) { palco.treino(feitas, total); pintarDescanso(0) }
        mostra(blocoDescanso, descansando)
        mostra(botoesDescanso, !ambiente)
        val tempo = p.optBoolean("tempo")
        val cardio = p.optBoolean("cardio")
        mostra(blocoSerie, true)
        mostra(linhaPeso, !tempo && !cardio)
        mostra(linhaReps, !tempo && !cardio)
        mostra(linhaSeg, tempo && !cardio)
        mostra(feito, !cardio)
        mostra(terminar, cardio)
        terminar.isEnabled = !esperando
        terminar.alpha = if (esperando) 0.6f else 1f
        terminar.text = if (esperando) "Anotando…" else "■ TERMINEI"
        feito.isEnabled = !esperando
        feito.alpha = if (esperando) 0.6f else 1f
        feito.text = if (esperando) "Anotando…" else "✓ FEITO"
        mostrarValores()
        if (cardio) txtRec.visibility = View.GONE
        val ant = p.optString("ant")
        anterior.text = if (cardio) "Parou? Toque em Terminei: o tempo e a distância vão pelo celular." else if (ant.isNotEmpty()) "Anterior: $ant" else ""
        val prox = p.optString("prox")
        depois.text = if (prox.isNotEmpty()) "Depois: $prox" else ""
        mostra(navegar, !ambiente)
        mostra(dica, !ambiente)
        if (ambiente) { mostra(blocoSerie, false); anterior.text = ""; depois.text = "" }
        if (semCel != null) {
            aviso.text = if (ambiente) "📴 sem o celular" else avisoSemCelular()
            if (cardio && !ambiente) anterior.text = "Sem o celular o tempo não é medido: Terminei só marca a série."
        }
        // A tela NÃO fica acesa o treino inteiro (2026-11-21e, pedido do dono: "a
        // tela sempre ligada está consumindo muita bateria"; de 18d a 21d ela
        // ficava). Ela apaga no tempo do relógio, e quem acende é o próprio
        // relógio, ao levantar o pulso. O app continua na frente: com a Tela
        // sempre ligada do relógio, entra no modo ambiente (preto, a série e o
        // descanso em minutos); sem ela, a tela desliga e o Mostrar último app
        // (Sempre) traz o treino de volta. Os dados já estão na tela: ao acender,
        // nada é buscado antes de mostrar. Só nos 15 s finais do descanso, com a
        // tela já acesa, ela não apaga (é quando se olha a contagem).
        atualizarRelogio()
    }

    // a cópia de um treino de hoje com série por fazer (de até 4 h atrás)
    private fun copiaComSerie(): Boolean {
        val c = copia ?: return false
        if (System.currentTimeMillis() - prefs.getLong("copiaEm", 0L) > 4 * 3600_000L) return false
        val l = c.optJSONArray("it") ?: return false
        for (i in 0 until l.length()) {
            val o = l.optJSONObject(i) ?: continue
            if (o.optInt("pu") == 1) continue
            val s = o.optJSONArray("s") ?: continue
            for (k in 0 until s.length()) if (s.optJSONArray(k)?.optInt(0) == 0) return true
        }
        return false
    }

    private fun avisoSemCelular(): String {
        val n = semCel?.eventos?.length() ?: 0
        return "📴 Sem o celular: o relógio anota sozinho" +
            (if (n > 0) " ($n para entregar)" else "") + ". Tudo vai para o celular quando ele voltar."
    }

    // o +30 s alonga o anel em vez de reenchê-lo; um descanso novo começa cheio
    private fun anotarTotal(ate: Long, agora: Long) {
        if (ate == descAteVisto) return
        descTotal = if (descAteVisto > agora && descTotal > 0) maxOf(1000L, descTotal + (ate - descAteVisto))
            else maxOf(1000L, ate - agora)
        descAteVisto = ate
    }

    // a tela segura acesa só nos 15 s finais do descanso (se já estava acesa)
    private var acesoDescanso = false
    // pediu o estado ao celular, conectado, e nada voltou em 8 s
    private var semResposta = false
    // 2026-11-19b: o "Celular desconectado" era escrito e o mostrar() o
    // apagava na hora com "Abra o Treino Livre no celular" (visto no Redmi com
    // o Watch 6). Hoje o motivo fica guardado e o mostrar() o usa.
    private var semNo = false
    private var semPlay = false
    private var nomeCelular = ""
    // enquanto não chega painel, o relógio chama o celular de novo a cada 10 s
    private val chamarDeNovo = object : Runnable {
        override fun run() {
            if (painel != null || semCel != null) return
            enviar("estado")
            linha.postDelayed(this, 10_000L)
        }
    }
    private val semRespostaR = Runnable { if (painel == null && semCel == null) { semResposta = true; mostrar() } }
    private var estavaDescansando = false
    private var descIniTela = 0L
    private fun atualizarRelogio() {
        val ate = descansoAte()
        if (ate <= 0L) {
            descAteVisto = 0L
            if (estavaDescansando) { estavaDescansando = false; coracao.fimDescanso(); mostrar() }
            atualizarFundoFc(System.currentTimeMillis(), false)
            return
        }
        if (!estavaDescansando) { coracao.inicioDescanso(System.currentTimeMillis()); descIniTela = System.currentTimeMillis() }
        estavaDescansando = true
        val agora = System.currentTimeMillis()
        anotarTotal(ate, agora)
        val resta = ((ate - agora + 999) / 1000).toInt()
        val tempoTxt = (resta / 60).toString() + ":" + (resta % 60).toString().padStart(2, '0')
        // no ambiente a tela só é redesenhada uma vez por minuto
        relogio.text = if (ambiente) "~" + ((resta + 59) / 60) + " min" else tempoTxt
        val fracao = ((ate - agora).toFloat() / descTotal).coerceIn(0f, 1f)
        // o número tem a cor da ponta do anel: muda aos poucos, do verde ao vermelho
        // nos 5 últimos, a cor da festa, no mesmo compasso do anel
        val cor = if (ambiente) Color.WHITE else if (resta in 1..5) Cores.festa() else Cores.doDescanso(fracao)
        relogio.setTextColor(cor)
        rotuloDescanso.setTextColor(if (ambiente) Cores.CINZA else cor)
        pintarDescanso(if (ambiente) 0 else cor)
        mostrarCoracao(agora)
        palco.descanso(fracao, resta)
        if (!ambiente && resta != ultimoSegundo) {
            ultimoSegundo = resta
            // os 5 últimos segundos pulsam
            if (resta in 1..5) {
                relogio.animate().cancel()
                relogio.scaleX = 1.35f; relogio.scaleY = 1.35f
                relogio.animate().scaleX(1f).scaleY(1f).setStartDelay(0L).setDuration(380L)
                    .setInterpolator(AccelerateInterpolator()).start()
            }
        }
    }

    // O batimento embaixo do tempo do descanso: "❤ 128 → 105" (o de agora e
    // onde ele precisa chegar), e "PRONTO" quando chegou.
    //
    // A recuperação na tela (2026-11-22f, pedido do dono: "onde está a
    // recuperação do coração entre as séries? Pode mesclar o tempo de tela").
    // O coração no descanso (2026-11-22f) e, desde 2026-11-22h, ATRÁS dos dados.
    // Pergunta do dono: alternar as telas do coração e do treino, ou pôr a
    // recuperação ao fundo? Ao fundo: alternando, quem olhava o pulso ficava 3
    // de cada 8 s sem ver o tempo, e esperava a vez do coração. Atrás, os dois
    // estão sempre à vista e nada pula:
    // - no descanso, o coração do resumo animado grande atrás do tempo (bem
    //   visível), com o anel que enche até ele voltar, verde com ✓ quando volta;
    //   a linha embaixo do tempo diz o número ("❤ 128 → 105", "PRONTO ✓");
    // - na série, o mesmo coração bem apagado, batendo no batimento de agora
    //   (sem o anel: a volta é coisa do descanso), a meio ritmo de quadros;
    // - no ambiente, sem leitura ou sem permissão, nada atrás.
    // Sem a permissão, a linha diz como ligar; sem leitura ainda, "medindo".
    private var ultimoFcEnvio = 0L
    private var ultimoFcChave = ""
    private var fundoAlvo = -1f
    private fun atualizarFundoFc(agora: Long, descansando: Boolean) {
        if (!::fundoFc.isInitialized) return
        val ativo = semCel != null || (painel?.optBoolean("ativo") == true && painel?.optBoolean("fim") != true)
        val ver = !ambiente && ativo && coracao.temPermissao() && coracao.fresco(agora)
        val alvoA = when { !ver -> 0f; descansando -> if (coracao.prontoEm > 0) 0.62f else 0.5f; else -> 0.16f }
        if (alvoA != fundoAlvo) {
            fundoAlvo = alvoA
            fundoFc.animate().cancel()
            if (alvoA > 0f) fundoFc.visibility = View.VISIBLE
            fundoFc.animate().alpha(alvoA).setDuration(450L).withEndAction { if (fundoAlvo == 0f) fundoFc.visibility = View.GONE }.start()
        }
        fundoFc.animando = ver
        if (!ver) return
        fundoFc.intervalo = if (descansando) 33L else 66L
        fundoFc.anel = descansando
        fundoFc.bpm = coracao.bpm
        fundoFc.pronto = descansando && coracao.prontoEm > 0
        val pk = coracao.picoBpm; val al = coracao.alvo
        fundoFc.volta = if (descansando && al > 0 && pk > al) ((pk - coracao.bpm).toFloat() / (pk - al)).coerceIn(0f, 1f) else 0f
    }

    private fun mostrarCoracao(agora: Long) {
        val corFc = 0xFFFF6B81.toInt()
        atualizarFundoFc(agora, true)
        if (!coracao.temSensor()) { fcTxt.visibility = View.GONE; return }
        if (!coracao.temPermissao()) {
            fcTxt.visibility = if (ambiente) View.GONE else View.VISIBLE
            fcTxt.text = "❤ Toque: ver o coração voltar"
            fcTxt.setTextColor(corFc)
            return
        }
        if (!coracao.fresco(agora)) {
            fcTxt.visibility = if (ambiente) View.GONE else View.VISIBLE
            fcTxt.text = "❤ medindo…"
            fcTxt.setTextColor(Cores.CINZA)
            return
        }
        fcTxt.visibility = View.VISIBLE
        val b = coracao.bpm
        val pronto = coracao.prontoEm > 0
        when {
            pronto -> { fcTxt.text = "❤ $b · PRONTO em " + coracao.segundosAtePronto() + " s ✓"; fcTxt.setTextColor(if (ambiente) Color.WHITE else Cores.VERDE) }
            coracao.alvo > 0 -> { fcTxt.text = "❤ $b → " + coracao.alvo; fcTxt.setTextColor(if (ambiente) Cores.CINZA else corFc) }
            else -> { fcTxt.text = "❤ $b bpm"; fcTxt.setTextColor(if (ambiente) Cores.CINZA else corFc) }
        }
        // o mesmo número vai à tela do treino no celular, quando muda (no máximo a cada 3 s)
        val chave = "$b|${coracao.alvo}|$pronto"
        if (chave != ultimoFcChave && agora - ultimoFcEnvio >= 3_000L) {
            ultimoFcChave = chave; ultimoFcEnvio = agora
            enviarFc(b, pronto)
        }
    }

    // O batimento para a tela do treino do celular. Mensagem solta: sem o
    // celular, não entra no modo sem celular nem mostra aviso nenhum.
    private fun enviarFc(b: Int, pronto: Boolean) {
        if (semCel != null) return
        val j = JSONObject().put("a", "fc").put("b", b).put("alvo", coracao.alvo).put("pk", coracao.picoBpm)
            .put("pr", if (pronto) 1 else 0).put("s", coracao.segundosAtePronto())
        val dados = j.toString().toByteArray(Charsets.UTF_8)
        try {
            Wearable.getNodeClient(this).connectedNodes.addOnSuccessListener { nos ->
                nos.forEach { no -> Wearable.getMessageClient(this).sendMessage(no.id, "/treino/acao", dados) }
            }
        } catch (e: Exception) { }
    }

    // Ligar o sensor do coração: pergunta a permissão; se o Android já não
    // pergunta mais (recusada duas vezes), abre os ajustes do app.
    private fun pedirSensorFc() {
        if (coracao.temPermissao()) return
        val perm = android.Manifest.permission.BODY_SENSORS
        val jaRecusou = getSharedPreferences("relogio", MODE_PRIVATE).getInt("fcRecusas", 0)
        if (jaRecusou < 2 || shouldShowRequestPermissionRationale(perm)) requestPermissions(arrayOf(perm), 2)
        else try {
            startActivity(android.content.Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + packageName)))
        } catch (e: Exception) { }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        val i = permissions.indexOf(android.Manifest.permission.BODY_SENSORS)
        if (i < 0) return
        if (grantResults.getOrNull(i) == android.content.pm.PackageManager.PERMISSION_GRANTED) {
            if (painel?.optBoolean("ativo") == true) coracao.ligar()
        } else {
            val pr = getSharedPreferences("relogio", MODE_PRIVATE)
            pr.edit().putInt("fcRecusas", pr.getInt("fcRecusas", 0) + 1).apply()
        }
    }
    // o coração voltou: vibra duas vezes curtas e acende "PRONTO"
    private fun coracaoPronto() {
        AlertaRelogio.vibrar(this, longArrayOf(0, 120, 90, 120))
        atualizarRelogio()
        if (ambiente) return
        frente.flash(Cores.VERDE)
        fcTxt.animate().cancel()
        fcTxt.scaleX = 1.4f; fcTxt.scaleY = 1.4f
        fcTxt.animate().scaleX(1f).scaleY(1f).setDuration(420L).setInterpolator(OvershootInterpolator(2f)).start()
    }

    // Os botões e o selo da série na cor do descanso; 0 volta às cores de sempre
    private fun pintarDescanso(cor: Int) {
        if (cor == corPintada) return
        corPintada = cor
        val d = resources.displayMetrics.density
        if (cor == 0) {
            fundosContorno.forEach { it.setStroke((2 * d).toInt(), Cores.CIANO) }
            fundoPular?.colors = intArrayOf(Cores.VERDE, Cores.CIANO)
            fundoSerie?.colors = intArrayOf(Cores.ROSA, Cores.ROXO)
            return
        }
        fundosContorno.forEach { it.setStroke((2 * d).toInt(), cor) }
        fundoPular?.colors = intArrayOf(cor, Cores.misturar(cor, Color.WHITE, 0.3f))
        fundoSerie?.colors = intArrayOf(Cores.misturar(cor, Color.BLACK, 0.15f), Cores.misturar(cor, Color.BLACK, 0.45f))
    }

    // a cada 250 ms; nos 10 últimos segundos, mais depressa, para o número e
    // os botões trocarem de cor junto com o anel
    private val tique = object : Runnable {
        override fun run() {
            atualizarRelogio()
            val ate = descansoAte()
            val agoraT = System.currentTimeMillis()
            val querAceso = ate > agoraT && ate - agoraT <= 15_000L && !ambiente
            if (querAceso != acesoDescanso) {
                acesoDescanso = querAceso
                if (querAceso) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            }
            val perto = ate > 0 && ate - System.currentTimeMillis() < 10_500L && !ambiente
            linha.postDelayed(this, if (perto) 60L else 250L)
        }
    }

    private fun enviar(acao: String) = enviar(JSONObject().put("a", acao))

    private fun enviar(j: JSONObject) {
        val a = j.optString("a")
        // sem o celular: "estado" é procurar por ele; o resto vale aqui mesmo
        if (semCel != null) {
            if (a == "estado") entregar() else { if (a == "feito" || a == "terminar") j.put("k", novoK()); aplicarAqui(j) }
            return
        }
        // o id da série: se o toque ficar sem resposta e for anotado aqui, o
        // celular não conta duas vezes
        if (a == "feito" || a == "terminar") { j.put("k", novoK()); aguardando = j }
        val dados = j.toString().toByteArray(Charsets.UTF_8)
        Wearable.getNodeClient(this).connectedNodes.addOnSuccessListener { nos ->
            if (nos.isEmpty()) {
                // sem celular por perto (a bateria dele acabou, o Bluetooth caiu)
                if (a != "estado" && entrarSemCelular()) { aguardando = null; aplicarAqui(j); return@addOnSuccessListener }
                aguardando = null
                esperando = false
                semNo = true
                semPlay = false
                mostrar()
                if (painel != null) aviso.text = "Celular desconectado. Confira o Bluetooth e o app do relógio no celular (Galaxy Wearable, Pixel Watch ou Wear OS)."
                return@addOnSuccessListener
            }
            semNo = false
            semPlay = false
            nomeCelular = nos.firstOrNull()?.displayName ?: ""
            nos.forEach { no -> Wearable.getMessageClient(this).sendMessage(no.id, "/treino/acao", dados) }
            if (a == "estado" && painel == null) { linha.removeCallbacks(semRespostaR); linha.postDelayed(semRespostaR, 8000L) }
            // sem resposta em 6 s, o celular não recebeu: anota aqui
            if (esperando) linha.postDelayed({
                if (esperando) {
                    val pend = aguardando
                    aguardando = null
                    if (pend != null && entrarSemCelular()) aplicarAqui(pend)
                    else { esperando = false; aviso.text = "O celular não respondeu. Abra o Treino Livre nele."; mostrar() }
                }
            }, 6000L)
        }.addOnFailureListener {
            if (a != "estado" && entrarSemCelular()) { aguardando = null; aplicarAqui(j); return@addOnFailureListener }
            esperando = false
            semPlay = true
            mostrar()
            if (painel != null) aviso.text = "Este relógio não alcança o celular (Google Play Services)."
        }
    }

    companion object {
        private const val SERIE = 1
        private const val RECORDE = 2
        private const val TREINO_COMPLETO = 3
    }

    private fun textoFalta(min: Int): String =
        if (min < 60) "$min min" else (min / 60).toString() + "h" + (min % 60).toString().padStart(2, '0')

}
