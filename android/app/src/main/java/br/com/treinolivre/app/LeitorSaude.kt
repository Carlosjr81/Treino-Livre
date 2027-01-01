package br.com.treinolivre.app

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseRoute
import androidx.health.connect.client.records.ExerciseRouteResult
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.OxygenSaturationRecord
import androidx.health.connect.client.records.RespiratoryRateRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.Vo2MaxRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.health.connect.client.aggregate.AggregateMetric
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.Period
import java.time.ZoneId
import java.time.format.DateTimeFormatter

// Um treino do Treino Livre, como chega no link do site
data class TreinoDoSite(val id: String, val nome: String, val ini: Long, val fim: Long, val tipo: String, val gravar: Boolean)

object LeitorSaude {
    const val PACOTE_HC = "com.google.android.apps.healthdata"

    val LEITURA = setOf(
        HealthPermission.getReadPermission(StepsRecord::class),
        HealthPermission.getReadPermission(DistanceRecord::class),
        HealthPermission.getReadPermission(ActiveCaloriesBurnedRecord::class),
        HealthPermission.getReadPermission(HeartRateRecord::class),
        HealthPermission.getReadPermission(RestingHeartRateRecord::class),
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(WeightRecord::class),
        HealthPermission.getReadPermission(ExerciseSessionRecord::class),
        HealthPermission.getReadPermission(OxygenSaturationRecord::class),
        HealthPermission.getReadPermission(HeartRateVariabilityRmssdRecord::class),
        // 2026-11-21k: a respiração e o VO2máx, para o resumo animado
        HealthPermission.getReadPermission(RespiratoryRateRecord::class),
        HealthPermission.getReadPermission(Vo2MaxRecord::class),
    )
    val ESCRITA = setOf(HealthPermission.getWritePermission(ExerciseSessionRecord::class))
    val TODAS = LEITURA + ESCRITA

    private const val DIAS = 30
    // os totais por dia vão mais longe (60, o que o site guarda): o Balance
    // usa o relógio dos dias antigos do mês (2027-01-01c)
    private const val DIAS_DIA = 60

    // ---- O traçado das atividades do relógio (2026-12-07e) ----
    // O Samsung Health, o Google Fit e outros podem gravar o caminho de uma
    // caminhada ou corrida na Conexão Saúde. O site recebe no mesmo formato de
    // linha que usa para guardar os percursos (compactarRota no index.html):
    // de um ponto para o outro só a diferença, cada número em poucas letras.
    private val TIPOS_COM_ROTA = setOf("caminhada", "corrida", "trilha", "pedalada")

    private fun distancia(a: ExerciseRoute.Location, b: ExerciseRoute.Location): Double {
        val r = 6371000.0
        val dLat = Math.toRadians(b.latitude - a.latitude); val dLng = Math.toRadians(b.longitude - a.longitude)
        val s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(Math.toRadians(a.latitude)) * Math.cos(Math.toRadians(b.latitude)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
        return 2 * r * Math.asin(Math.min(1.0, Math.sqrt(s)))
    }
    private fun codificar(n: Int, sb: StringBuilder) {
        var v = if (n < 0) (n shl 1).inv() else (n shl 1)
        while (v >= 0x20) { sb.append(((0x20 or (v and 0x1f)) + 63).toChar()); v = v shr 5 }
        sb.append((v + 63).toChar())
    }
    // Pontos a menos de 8 m do anterior saem (o tremor parado), e no máximo 900
    // ficam: o link de volta para o site precisa caber.
    fun compactarRota(rota: ExerciseRoute): JSONObject? {
        val todos = rota.route.sortedBy { it.time }
        if (todos.size < 2) return null
        val ficam = ArrayList<ExerciseRoute.Location>()
        for (p in todos) {
            val u = ficam.lastOrNull()
            if (u == null || distancia(u, p) >= 8.0) ficam.add(p)
        }
        if (ficam.last() !== todos.last()) ficam.add(todos.last())
        var lista: List<ExerciseRoute.Location> = ficam
        if (lista.size > 900) { val passo = lista.size / 900.0; lista = (0 until 900).map { ficam[(it * passo).toInt()] } + ficam.last() }
        if (lista.size < 2) return null
        val t0 = lista[0].time.toEpochMilli()
        val sb = StringBuilder()
        var ant = IntArray(6)
        for (p in lista) {
            val alt = p.altitude?.inMeters
            val acc = p.horizontalAccuracy?.inMeters
            val atual = intArrayOf(
                Math.round(p.latitude * 1e5).toInt(), Math.round(p.longitude * 1e5).toInt(),
                ((p.time.toEpochMilli() - t0) / 100).toInt(),
                if (alt == null || alt.isNaN()) -9999 else Math.round(alt).toInt(),
                if (acc == null || acc.isNaN()) 5 else Math.round(acc).toInt().coerceIn(0, 999), 0)
            for (k in 0 until 6) codificar(atual[k] - ant[k], sb)
            ant = atual
        }
        return JSONObject().put("t0", t0).put("d", sb.toString())
    }
    // O traçado de uma sessão: "ok" com ele, "consentir" (o Android pede para a
    // pessoa liberar aquela atividade) ou "sem-rota" (o app que gravou não mandou)
    suspend fun rotaDaSessao(client: HealthConnectClient, id: String): Pair<String, JSONObject?> = try {
        val r = client.readRecord(ExerciseSessionRecord::class, id).record
        when (val x = r.exerciseRouteResult) {
            is ExerciseRouteResult.Data -> { val c = compactarRota(x.exerciseRoute); if (c != null) "ok" to c else "sem-rota" to null }
            is ExerciseRouteResult.ConsentRequired -> "consentir" to null
            else -> "sem-rota" to null
        }
    } catch (e: Exception) { "sem-rota" to null }
    // A sessão de outro app que começou nesse instante (3 min de folga)
    suspend fun idDaSessao(client: HealthConnectClient, ini: Long, pacoteProprio: String): String? = try {
        val f = TimeRangeFilter.between(Instant.ofEpochMilli(ini - 180_000L), Instant.ofEpochMilli(ini + 12L * 3600_000L))
        client.readRecords(ReadRecordsRequest(ExerciseSessionRecord::class, f, pageSize = 50)).records
            .filter { it.metadata.dataOrigin.packageName != pacoteProprio && Math.abs(it.startTime.toEpochMilli() - ini) <= 180_000L }
            .minByOrNull { Math.abs(it.startTime.toEpochMilli() - ini) }?.metadata?.id
    } catch (e: Exception) { null }
    // Põe o traçado na atividade certa do pacote que volta para o site
    fun porRota(json: JSONObject, ini: Long, rota: JSONObject): Boolean {
        val l = json.optJSONArray("atividades") ?: return false
        for (i in 0 until l.length()) {
            val o = l.optJSONObject(i) ?: continue
            if (Math.abs(o.optLong("ini") - ini) <= 180_000L) { o.put("r", rota); o.remove("rc"); return true }
        }
        return false
    }

    fun lerPedido(texto: String?): List<TreinoDoSite> {
        if (texto.isNullOrEmpty()) return emptyList()
        return try {
            val p = JSONObject(Site.decodificar(texto))
            val t = p.optJSONArray("t") ?: return emptyList()
            (0 until minOf(t.length(), 60)).mapNotNull { i ->
                val o = t.optJSONObject(i) ?: return@mapNotNull null
                val ini = o.optLong("ini"); val fim = o.optLong("fim")
                if (fim <= ini || o.optString("id").isEmpty()) null
                else TreinoDoSite(o.optString("id").take(40), o.optString("nome", "Treino").take(60), ini, fim, o.optString("tipo"), o.optBoolean("g", true))
            }
        } catch (e: Exception) {
            emptyList()
        }
    }

    private fun tipoParaHc(tipo: String): Int = when (tipo) {
        "musculacao" -> ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING
        "corrida" -> ExerciseSessionRecord.EXERCISE_TYPE_RUNNING
        "caminhada" -> ExerciseSessionRecord.EXERCISE_TYPE_WALKING
        "trilha" -> ExerciseSessionRecord.EXERCISE_TYPE_HIKING
        "pedalada" -> ExerciseSessionRecord.EXERCISE_TYPE_BIKING
        "eliptico" -> ExerciseSessionRecord.EXERCISE_TYPE_ELLIPTICAL
        "escada" -> ExerciseSessionRecord.EXERCISE_TYPE_STAIR_CLIMBING
        "remo" -> ExerciseSessionRecord.EXERCISE_TYPE_ROWING_MACHINE
        "natacao" -> ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_POOL
        else -> ExerciseSessionRecord.EXERCISE_TYPE_OTHER_WORKOUT
    }

    private fun nomeDoTipo(tipo: Int): Pair<String, String> = when (tipo) {
        ExerciseSessionRecord.EXERCISE_TYPE_RUNNING, ExerciseSessionRecord.EXERCISE_TYPE_RUNNING_TREADMILL -> "corrida" to "Corrida"
        ExerciseSessionRecord.EXERCISE_TYPE_WALKING -> "caminhada" to "Caminhada"
        ExerciseSessionRecord.EXERCISE_TYPE_HIKING -> "trilha" to "Trilha"
        ExerciseSessionRecord.EXERCISE_TYPE_BIKING, ExerciseSessionRecord.EXERCISE_TYPE_BIKING_STATIONARY -> "pedalada" to "Pedalada"
        ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING, ExerciseSessionRecord.EXERCISE_TYPE_WEIGHTLIFTING -> "musculacao" to "Musculação"
        ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_POOL, ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_OPEN_WATER -> "natacao" to "Natação"
        ExerciseSessionRecord.EXERCISE_TYPE_ELLIPTICAL -> "eliptico" to "Elíptico"
        ExerciseSessionRecord.EXERCISE_TYPE_YOGA -> "yoga" to "Yoga"
        ExerciseSessionRecord.EXERCISE_TYPE_PILATES -> "pilates" to "Pilates"
        ExerciseSessionRecord.EXERCISE_TYPE_ROWING_MACHINE, ExerciseSessionRecord.EXERCISE_TYPE_ROWING -> "remo" to "Remo"
        ExerciseSessionRecord.EXERCISE_TYPE_STAIR_CLIMBING, ExerciseSessionRecord.EXERCISE_TYPE_STAIR_CLIMBING_MACHINE -> "escada" to "Escada"
        ExerciseSessionRecord.EXERCISE_TYPE_HIGH_INTENSITY_INTERVAL_TRAINING -> "hiit" to "HIIT"
        ExerciseSessionRecord.EXERCISE_TYPE_DANCING -> "danca" to "Dança"
        ExerciseSessionRecord.EXERCISE_TYPE_SOCCER -> "futebol" to "Futebol"
        else -> "outro" to "Atividade"
    }

    // Grava os treinos do app, lê o Health Connect e devolve o pacote que o
    // site entende (lerPacoteSaude, no index.html). Cada parte só roda com a
    // permissão dela: quem negou o sono continua vendo os passos.
    // A curva do batimento do treino (2026-11-21j, pedido do dono: "use os dados
    // do relógio na Conexão Saúde para registrar o batimento durante o treino e
    // o cárdio, e mostre dados interessantes"). A média e o máximo diziam pouco;
    // a curva diz em que zona o treino passou, o que mais puxou o coração e
    // quanto ele desceu no minuto depois. Vai do começo até 3 min depois do fim
    // (a recuperação), em blocos de pelo menos 15 s (no máximo ~180 pontos, para
    // o link de volta não crescer), com 0 no bloco sem medida.
    private suspend fun curvaFc(client: HealthConnectClient, ini: Long, fim: Long): JSONObject? {
        val ate = fim + 180_000L
        val passo = maxOf(15L, ((ate - ini) / 1000 + 179) / 180)
        val n = ((ate - ini) / 1000 / passo + 1).toInt()
        if (n <= 0 || n > 1000) return null
        val soma = DoubleArray(n); val qtd = IntArray(n)
        var token: String? = null
        var paginas = 0
        do {
            val resp = client.readRecords(ReadRecordsRequest(HeartRateRecord::class,
                TimeRangeFilter.between(Instant.ofEpochMilli(ini), Instant.ofEpochMilli(ate)), pageToken = token))
            for (rec in resp.records) for (s in rec.samples) {
                val tt = s.time.toEpochMilli()
                if (tt < ini || tt > ate) continue
                val k = ((tt - ini) / 1000 / passo).toInt()
                if (k in 0 until n) { soma[k] += s.beatsPerMinute.toDouble(); qtd[k]++ }
            }
            token = resp.pageToken
            paginas++
        } while (!token.isNullOrEmpty() && paginas < 20)
        var algum = 0
        val v = StringBuilder()
        for (k in 0 until n) {
            if (k > 0) v.append(',')
            if (qtd[k] > 0) { v.append(Math.round(soma[k] / qtd[k])); algum++ } else v.append('0')
        }
        if (algum < 3) return null
        return JSONObject().put("ini", ini).put("p", passo).put("v", v.toString())
    }

    // O que mais o relógio mediu durante o treino (2026-11-21k, pedido do dono:
    // "coloque os dados cardíacos, respiratórios, tudo o que tiver disponível no
    // resumo animado"): a respiração (média e máxima), a oxigenação (média e
    // mínima), e os passos, as calorias ativas e a distância daquela janela.
    private suspend fun outrosDoTreino(client: HealthConnectClient, ini: Long, fim: Long, tem: (String) -> Boolean): JSONObject {
        val x = JSONObject()
        val jan = TimeRangeFilter.between(Instant.ofEpochMilli(ini), Instant.ofEpochMilli(fim))
        if (tem(HealthPermission.getReadPermission(RespiratoryRateRecord::class))) {
            try {
                val v = client.readRecords(ReadRecordsRequest(RespiratoryRateRecord::class, jan, pageSize = 500)).records.map { it.rate }
                if (v.isNotEmpty()) x.put("resp", Math.round(v.average() * 10) / 10.0).put("respMax", Math.round(v.maxOrNull()!! * 10) / 10.0)
            } catch (e: Exception) { }
        }
        if (tem(HealthPermission.getReadPermission(OxygenSaturationRecord::class))) {
            try {
                val v = client.readRecords(ReadRecordsRequest(OxygenSaturationRecord::class, jan, pageSize = 500)).records.map { it.percentage.value }
                if (v.isNotEmpty()) x.put("spo2", Math.round(v.average() * 10) / 10.0).put("spo2Min", v.minOrNull()!!)
            } catch (e: Exception) { }
        }
        val metricas = mutableSetOf<AggregateMetric<*>>()
        if (tem(HealthPermission.getReadPermission(StepsRecord::class))) metricas += StepsRecord.COUNT_TOTAL
        if (tem(HealthPermission.getReadPermission(DistanceRecord::class))) metricas += DistanceRecord.DISTANCE_TOTAL
        if (tem(HealthPermission.getReadPermission(ActiveCaloriesBurnedRecord::class))) metricas += ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL
        if (metricas.isNotEmpty()) {
            try {
                val r = client.aggregate(AggregateRequest(metrics = metricas, timeRangeFilter = jan))
                r[StepsRecord.COUNT_TOTAL]?.let { if (it > 0) x.put("passos", it) }
                r[DistanceRecord.DISTANCE_TOTAL]?.let { if (it.inMeters >= 10) x.put("m", Math.round(it.inMeters)) }
                r[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.let { if (it.inKilocalories >= 1) x.put("kcal", Math.round(it.inKilocalories)) }
            } catch (e: Exception) { }
        }
        return x
    }

    suspend fun ler(client: HealthConnectClient, permitidas: Set<String>, treinos: List<TreinoDoSite>, pacoteProprio: String): JSONObject {
        val tem = { p: String -> permitidas.contains(p) }
        val zona = ZoneId.systemDefault()
        val saida = JSONObject().put("v", 1).put("em", System.currentTimeMillis())
        val desde = Instant.now().minusSeconds(DIAS * 86400L)

        // 1. os treinos do Treino Livre vão para o Health Connect. O
        // clientRecordId faz o mesmo treino substituir, e não duplicar.
        val enviados = JSONArray()
        if (ESCRITA.all(tem)) {
            val novos = treinos.filter { it.gravar }.map { t ->
                val ini = Instant.ofEpochMilli(t.ini); val fim = Instant.ofEpochMilli(t.fim)
                ExerciseSessionRecord(
                    startTime = ini,
                    startZoneOffset = zona.rules.getOffset(ini),
                    endTime = fim,
                    endZoneOffset = zona.rules.getOffset(fim),
                    metadata = Metadata.manualEntry(clientRecordId = "treinolivre-" + t.id),
                    exerciseType = tipoParaHc(t.tipo),
                    title = t.nome,
                )
            }
            if (novos.isNotEmpty()) {
                try {
                    client.insertRecords(novos)
                    treinos.filter { it.gravar }.forEach { enviados.put(it.id) }
                } catch (e: Exception) { }
            }
        }
        saida.put("enviados", enviados)

        // 2. por dia: passos, distância, calorias e batimento
        val metricas = mutableSetOf<AggregateMetric<*>>()
        if (tem(HealthPermission.getReadPermission(StepsRecord::class))) metricas += StepsRecord.COUNT_TOTAL
        if (tem(HealthPermission.getReadPermission(DistanceRecord::class))) metricas += DistanceRecord.DISTANCE_TOTAL
        if (tem(HealthPermission.getReadPermission(ActiveCaloriesBurnedRecord::class))) metricas += ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL
        val temFc = tem(HealthPermission.getReadPermission(HeartRateRecord::class))
        if (temFc) { metricas += HeartRateRecord.BPM_AVG; metricas += HeartRateRecord.BPM_MIN; metricas += HeartRateRecord.BPM_MAX }
        val dias = JSONArray()
        if (metricas.isNotEmpty()) {
            try {
                val inicio = LocalDate.now(zona).minusDays((DIAS_DIA - 1).toLong()).atStartOfDay()
                val grupos = client.aggregateGroupByPeriod(
                    AggregateGroupByPeriodRequest(
                        metrics = metricas,
                        timeRangeFilter = TimeRangeFilter.between(inicio, LocalDateTime.now(zona)),
                        timeRangeSlicer = Period.ofDays(1),
                    )
                )
                val fmt = DateTimeFormatter.ISO_LOCAL_DATE
                for (g in grupos) {
                    val r = g.result
                    val o = JSONObject().put("d", g.startTime.toLocalDate().format(fmt))
                    r[StepsRecord.COUNT_TOTAL]?.let { o.put("passos", it) }
                    r[DistanceRecord.DISTANCE_TOTAL]?.let { o.put("m", Math.round(it.inMeters)) }
                    r[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.let { o.put("kcal", Math.round(it.inKilocalories)) }
                    r[HeartRateRecord.BPM_AVG]?.let { o.put("fc", it) }
                    r[HeartRateRecord.BPM_MIN]?.let { o.put("fcMin", it) }
                    r[HeartRateRecord.BPM_MAX]?.let { o.put("fcMax", it) }
                    if (o.length() > 1) dias.put(o)
                }
            } catch (e: Exception) { }
        }
        saida.put("dias", dias)

        // 3. o batimento que o relógio gravou durante cada treino daqui
        val fcTreinos = JSONArray()
        for (t in treinos) {
            val o = JSONObject().put("id", t.id)
            if (temFc) {
                try {
                    val r = client.aggregate(
                        AggregateRequest(
                            metrics = setOf(HeartRateRecord.BPM_AVG, HeartRateRecord.BPM_MAX, HeartRateRecord.MEASUREMENTS_COUNT),
                            timeRangeFilter = TimeRangeFilter.between(Instant.ofEpochMilli(t.ini), Instant.ofEpochMilli(t.fim)),
                        )
                    )
                    val medio = r[HeartRateRecord.BPM_AVG]; val max = r[HeartRateRecord.BPM_MAX]
                    if (medio != null && max != null) o.put("medio", medio).put("max", max).put("amostras", r[HeartRateRecord.MEASUREMENTS_COUNT] ?: 0)
                } catch (e: Exception) { }
                val curva = try { curvaFc(client, t.ini, t.fim) } catch (e: Exception) { null }
                if (curva != null) o.put("c", curva)
            }
            val x = try { outrosDoTreino(client, t.ini, t.fim, tem) } catch (e: Exception) { null }
            if (x != null && x.length() > 0) o.put("x", x)
            if (o.length() > 1) fcTreinos.put(o)
        }
        saida.put("fcTreinos", fcTreinos)

        // 4. sono, peso, repouso e as atividades gravadas pelos outros apps
        val janela = TimeRangeFilter.after(desde)
        val sono = JSONArray()
        if (tem(HealthPermission.getReadPermission(SleepSessionRecord::class))) {
            try {
                client.readRecords(ReadRecordsRequest(SleepSessionRecord::class, janela, pageSize = 200)).records.forEach {
                    sono.put(JSONObject().put("ini", it.startTime.toEpochMilli()).put("fim", it.endTime.toEpochMilli()))
                }
            } catch (e: Exception) { }
        }
        saida.put("sono", sono)

        val peso = JSONArray()
        if (tem(HealthPermission.getReadPermission(WeightRecord::class))) {
            try {
                client.readRecords(ReadRecordsRequest(WeightRecord::class, TimeRangeFilter.after(Instant.now().minusSeconds(120 * 86400L)), pageSize = 200)).records.forEach {
                    peso.put(JSONObject().put("t", it.time.toEpochMilli()).put("kg", Math.round(it.weight.inKilograms * 10) / 10.0))
                }
            } catch (e: Exception) { }
        }
        saida.put("peso", peso)

        val repouso = JSONArray()
        if (tem(HealthPermission.getReadPermission(RestingHeartRateRecord::class))) {
            try {
                client.readRecords(ReadRecordsRequest(RestingHeartRateRecord::class, janela, pageSize = 200)).records.forEach {
                    repouso.put(JSONObject().put("t", it.time.toEpochMilli()).put("bpm", it.beatsPerMinute))
                }
            } catch (e: Exception) { }
        }
        saida.put("repouso", repouso)

        // oxigenação e VFC: o que o relógio e o anel medem à noite
        val spo2 = JSONArray()
        if (tem(HealthPermission.getReadPermission(OxygenSaturationRecord::class))) {
            try {
                client.readRecords(ReadRecordsRequest(OxygenSaturationRecord::class, janela, ascendingOrder = false, pageSize = 120)).records.forEach {
                    spo2.put(JSONObject().put("t", it.time.toEpochMilli()).put("pct", it.percentage.value))
                }
            } catch (e: Exception) { }
        }
        saida.put("spo2", spo2)
        val vfc = JSONArray()
        if (tem(HealthPermission.getReadPermission(HeartRateVariabilityRmssdRecord::class))) {
            try {
                client.readRecords(ReadRecordsRequest(HeartRateVariabilityRmssdRecord::class, janela, ascendingOrder = false, pageSize = 120)).records.forEach {
                    vfc.put(JSONObject().put("t", it.time.toEpochMilli()).put("ms", it.heartRateVariabilityMillis))
                }
            } catch (e: Exception) { }
        }
        saida.put("vfc", vfc)
        // a respiração (a do sono, quase sempre) e o VO2máx que o relógio estima
        val resp = JSONArray()
        if (tem(HealthPermission.getReadPermission(RespiratoryRateRecord::class))) {
            try {
                client.readRecords(ReadRecordsRequest(RespiratoryRateRecord::class, janela, ascendingOrder = false, pageSize = 120)).records.forEach {
                    resp.put(JSONObject().put("t", it.time.toEpochMilli()).put("rpm", it.rate))
                }
            } catch (e: Exception) { }
        }
        saida.put("resp", resp)
        val vo2 = JSONArray()
        if (tem(HealthPermission.getReadPermission(Vo2MaxRecord::class))) {
            try {
                client.readRecords(ReadRecordsRequest(Vo2MaxRecord::class, TimeRangeFilter.after(Instant.now().minusSeconds(120 * 86400L)), ascendingOrder = false, pageSize = 60)).records.forEach {
                    vo2.put(JSONObject().put("t", it.time.toEpochMilli()).put("ml", it.vo2MillilitersPerMinuteKilogram))
                }
            } catch (e: Exception) { }
        }
        saida.put("vo2", vo2)

        val atividades = JSONArray()
        if (tem(HealthPermission.getReadPermission(ExerciseSessionRecord::class))) {
            try {
                // As 8 mais novas dos últimos 7 dias levam o que o relógio mediu
                // (distância, passos, calorias, batimento): é o que deixa o site
                // consertar uma caminhada que o celular gravou mal (2026-12-06h).
                val medirDesde = System.currentTimeMillis() - 7L * 86400000L
                var medidas = 0
                var rotas = 0
                val lista = client.readRecords(ReadRecordsRequest(ExerciseSessionRecord::class, janela, ascendingOrder = false, pageSize = 60)).records
                    .filter { it.metadata.dataOrigin.packageName != pacoteProprio }
                for (it in lista) {
                    val (tipo, nome) = nomeDoTipo(it.exerciseType)
                    val ini = it.startTime.toEpochMilli(); val fim = it.endTime.toEpochMilli()
                    val o = JSONObject().put("ini", ini).put("fim", fim)
                        .put("tipo", tipo).put("nome", it.title?.takeIf { t -> t.isNotBlank() } ?: nome)
                        .put("app", it.metadata.dataOrigin.packageName)
                    if (fim >= medirDesde && medidas < 8 && fim - ini in 60_000L..(8L * 3600_000L)) {
                        medidas++
                        val x = try { outrosDoTreino(client, ini, fim, tem) } catch (e: Exception) { null }
                        if (x != null && x.length() > 0) o.put("x", x)
                        if (tem(HealthPermission.getReadPermission(HeartRateRecord::class))) {
                            try {
                                val r = client.aggregate(AggregateRequest(
                                    metrics = setOf(HeartRateRecord.BPM_AVG, HeartRateRecord.BPM_MAX),
                                    timeRangeFilter = TimeRangeFilter.between(Instant.ofEpochMilli(ini), Instant.ofEpochMilli(fim))))
                                val md = r[HeartRateRecord.BPM_AVG]; val mx = r[HeartRateRecord.BPM_MAX]
                                if (md != null && mx != null) o.put("medio", md).put("max", mx)
                            } catch (e: Exception) { }
                            val c = try { curvaFc(client, ini, fim) } catch (e: Exception) { null }
                            if (c != null) o.put("c", c)
                        }
                        // o traçado das 4 caminhadas, corridas e pedaladas mais novas
                        if (tipo in TIPOS_COM_ROTA && rotas < 4) {
                            val (st, r) = rotaDaSessao(client, it.metadata.id)
                            if (st == "ok" && r != null) { o.put("r", r); rotas++ } else if (st == "consentir") o.put("rc", 1)
                        }
                    }
                    atividades.put(o)
                }
            } catch (e: Exception) { }
        }
        saida.put("atividades", atividades)
        return saida
    }
}
