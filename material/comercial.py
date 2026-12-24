# Comerciais cinematográficos (2026-12-24c, pedido do dono: "faça como comercial
# de marcas famosas, cinematográfico, modo viral").
#
# Um roteiro (material/comerciais/<nome>.json) vira um reel vertical 1080x1920:
#   - "clip": um vídeo de treino do dono em câmera lenta, com cor de cinema
#     (laranja e azul), grão de filme, faixas pretas em cima e embaixo, o
#     empurrão lento da câmera e o título batendo na tela;
#   - "tela": a tela de verdade do app num celular com a moldura da marca,
#     subindo sobre o vídeo desfocado;
#   - "cartao": a frase do manifesto em branco sobre o preto, batendo na tela;
#   - "fim": o logo, a frase final e a chamada.
# A narração é a voz neural (edge-tts, pelo proxy; precisa do host
# speech.platform.bing.com). A música NÃO entra aqui: o vídeo sai "sem música"
# e a trilha entra pelo material/mixar.js (a REGRA DO SOM).
#
# Uso:  CLIPES=pasta-dos-clipes TELAS=pasta-das-telas \
#       python3 material/comercial.py material/comerciais/novo-voce.json saida-sem-musica.mp4
# As telas são os jpg do material/estudio.js ("sozinho/passo-24" = TELAS/sozinho/passo-24.jpg).
import json, os, subprocess, sys, asyncio, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTES = "/usr/share/fonts/opentype/inter/"
PESADA = FONTES + "InterDisplay-Black.otf"
MEDIA = FONTES + "Inter-SemiBold.otf"
W, H, FPS = 1080, 1920, 30
GRAD = [(245, 133, 41), (225, 48, 108), (129, 52, 175)]
FAIXA = 120  # as faixas pretas do cinema


def sh(cmd):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-2000:]); sys.exit(1)
    return r.stdout


def dur(f):
    return float(sh(f'ffprobe -v error -show_entries format=duration -of csv=p=0 "{f}"'))


def falar(texto, saida, voz, ritmo, tom):
    import edge_tts
    async def m():
        c = edge_tts.Communicate(texto, voz, rate=ritmo, pitch=tom, proxy=os.environ.get("HTTPS_PROXY"))
        await c.save(saida)
    asyncio.run(m())


def degrade(w, h, cores=GRAD):
    g = Image.new("RGB", (w, h)); d = ImageDraw.Draw(g)
    for x in range(w):
        t = x / max(1, w - 1)
        a, b, u = (cores[0], cores[1], t * 2) if t < .5 else (cores[1], cores[2], (t - .5) * 2)
        d.line([(x, 0), (x, h)], fill=tuple(int(a[k] + (b[k] - a[k]) * u) for k in range(3)))
    return g


def caber(txt, fonte, tam, largura):
    f = ImageFont.truetype(fonte, tam)
    while f.getbbox(txt)[2] > largura and tam > 30:
        tam -= 3; f = ImageFont.truetype(fonte, tam)
    return f


def linhas_titulo(linhas, tam=118, cor=(255, 255, 255), sub=None, destaque=None):
    """O título: linhas grandes em caixa alta, a palavra de destaque no degradê,
    um traço da marca embaixo e o subtítulo menor. Fundo transparente."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    y = 0; partes = []
    for ln in linhas:
        f = caber(ln, PESADA, tam, 960)
        bb = f.getbbox(ln); partes.append((ln, f, bb)); y += bb[3] + 18
    alt = y
    bloco = Image.new("RGBA", (W, alt + 260), (0, 0, 0, 0))
    yy = 0
    for ln, f, bb in partes:
        x = (W - bb[2]) // 2
        sombra = Image.new("RGBA", bloco.size, (0, 0, 0, 0))
        ImageDraw.Draw(sombra).text((x, yy + 8), ln, font=f, fill=(0, 0, 0, 210))
        bloco.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(12)))
        if destaque and ln == destaque:
            m = Image.new("L", bloco.size, 0); ImageDraw.Draw(m).text((x, yy), ln, font=f, fill=255)
            g = degrade(W, bloco.height).convert("RGBA"); bloco.paste(g, (0, 0), m)
        else:
            ImageDraw.Draw(bloco).text((x, yy), ln, font=f, fill=cor)
        yy += bb[3] + 18
    traco = degrade(150, 10).convert("RGBA")
    bloco.alpha_composite(traco, ((W - 150) // 2, yy + 14))
    yy += 44
    if sub:
        f = caber(sub, MEDIA, 46, 940); bb = f.getbbox(sub)
        ImageDraw.Draw(bloco).text(((W - bb[2]) // 2, yy), sub, font=f, fill=(235, 235, 240), stroke_width=2, stroke_fill=(0, 0, 0))
        yy += bb[3] + 10
    return bloco.crop((0, 0, W, yy + 20))


def celular(caminho):
    sc = Image.open(caminho).convert("RGB")
    w = 720; h = int(sc.height * w / sc.width); sc = sc.resize((w, h), Image.LANCZOS)
    b = 14
    fr = Image.new("RGBA", (w + 2 * b, h + 2 * b), (0, 0, 0, 0))
    m = Image.new("L", fr.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, fr.width - 1, fr.height - 1], 62, fill=255)
    fr.paste(degrade(*fr.size).convert("RGBA"), (0, 0), m)
    ms = Image.new("L", (w, h), 0); ImageDraw.Draw(ms).rounded_rectangle([0, 0, w - 1, h - 1], 48, fill=255)
    fr.paste(sc, (b, b), ms)
    out = Image.new("RGBA", (fr.width + 120, fr.height + 120), (0, 0, 0, 0))
    luz = Image.new("RGBA", out.size, (0, 0, 0, 0))
    ImageDraw.Draw(luz).rounded_rectangle([60, 60, 60 + fr.width, 60 + fr.height], 62, fill=(225, 48, 108, 150))
    out.alpha_composite(luz.filter(ImageFilter.GaussianBlur(34)))
    out.alpha_composite(fr, (60, 60))
    return out


def faixas_cinema():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, FAIXA], fill=(0, 0, 0, 255)); d.rectangle([0, H - FAIXA, W, H], fill=(0, 0, 0, 255))
    return img


VERT = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"
COR = "colorbalance=rs=.06:gs=-.01:bs=-.07:rh=.05:bh=-.06:rm=.02,eq=contrast=1.22:saturation=1.32:brightness=-0.03,vignette=PI/5,noise=alls=9:allf=t"


def montar(roteiro, saida):
    R = json.load(open(roteiro, encoding="utf-8"))
    clipes = os.environ.get("CLIPES", ""); telas = os.environ.get("TELAS", "")
    voz = R.get("voz", "pt-BR-AntonioNeural"); ritmo = R.get("ritmo", "-4%"); tom = R.get("tom", "-6Hz")
    tmp = tempfile.mkdtemp(prefix="comercial-")
    Image.open(os.path.join(RAIZ, "logo-treino-livre.webp")).save(tmp + "/logo-orig.png")
    faixas_cinema().save(tmp + "/faixas.png")
    partes = []
    for i, c in enumerate(R["cenas"]):
        v = f"{tmp}/v{i:02d}.mp3"
        if c.get("fala"):
            falar(c["fala"], v, voz, ritmo, tom)
            d = dur(v) + c.get("folga", 0.45)
        else:
            sh(f'ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=stereo -t {c.get("tempo", 1.4)} {v}')
            d = c.get("tempo", 1.4)
        tipo = c["tipo"]; out = f"{tmp}/p{i:02d}.mp4"
        tit = None
        if c.get("titulo"):
            tit = linhas_titulo(c["titulo"], c.get("tam", 118), sub=c.get("sub"), destaque=c.get("destaque"))
            tit.save(f"{tmp}/t{i:02d}.png")
        if tipo == "clip":
            src = os.path.join(clipes, c["clipe"] + ".mp4"); lento = c.get("lento", 1.12)
            ini = c.get("ini", 0.0); total = dur(src)
            lp = "-stream_loop -1 " if (total - ini) * lento < d + 0.2 else ""
            ty = c.get("y", 1240 if c.get("embaixo", True) else 230)
            
            th = tit.height if tit else 0
            # soco de zoom (entra 30% maior e assenta em 0,3 s), falha de cor no corte
            f = (f"[0:v]setpts={lento}*PTS,fps=30,{VERT},{COR},"
                 f"scale='1080*(1.30-0.20*min(1,t/0.3)+0.06*t/{d})':-2:eval=frame[zz];"
                 f"color=black:s=1080x1920:r=30:d={d}[base];[base][zz]overlay='(W-w)/2':'(H-h)/2':eval=frame:shortest=1,"
                 f"rgbashift=rh=-18:bh=18:rv=6:enable='lt(t,0.2)+between(t,{d}-0.12,{d})'[b];"
                 f"[3:v]format=rgba[fx];[b][fx]overlay=0:0[b2]")
            if tit:
                f += (f";[2:v]format=rgba,scale='{W}*(1.18-0.18*min(1,t/0.32))':-1:eval=frame,fade=in:st=0.05:d=0.22:alpha=1[t];"
                      f"[b2][t]overlay='(W-w)/2':'{ty}+({th}-h)/2':eval=frame[b3]")
            else:
                f += ";[b2]null[b3]"
            f += f";[b3]fade=in:st=0:d=0.08:color=white,fade=out:st={d-0.08}:d=0.08,format=yuv420p[v]"
            if not tit: Image.new("RGBA", (4, 4), (0, 0, 0, 0)).save(f"{tmp}/t{i:02d}.png")
            sh(f'ffmpeg -v error -y {lp}-ss {ini} -i "{src}" -i {v} -loop 1 -t {d} -i {tmp}/t{i:02d}.png -loop 1 -t {d} -i {tmp}/faixas.png '
               f'-filter_complex "{f}" -map "[v]" -map 1:a -t {d} -r 30 -c:v libx264 -preset veryfast -crf 19 -c:a aac -ar 48000 -ac 2 {out}')
        elif tipo == "tela":
            cel = celular(os.path.join(telas, c["tela"] + ".jpg")); cel.save(f"{tmp}/c{i:02d}.png")
            src = os.path.join(clipes, c.get("clipe", "474112") + ".mp4"); total = dur(src)
            lp = "-stream_loop -1 " if total < d else ""
            cw = cel.width
            y0 = c.get("ycel", 560)
            f = (f"[0:v]fps=30,{VERT},gblur=sigma=22,eq=brightness=-0.32:saturation=0.85,noise=alls=7:allf=t[b];"
                 f"[3:v]format=rgba,scale='{cw}*(0.84+0.16*min(1,t/0.5))':-1:eval=frame[c];"
                 f"[b][c]overlay='(W-w)/2':'{y0}+(1-min(1,t/0.5))^2*900':eval=frame[bc];"
                 f"[2:v]format=rgba,fade=in:st=0.08:d=0.25:alpha=1[t];[bc][t]overlay=0:'{c.get('yt', 150)}',rgbashift=rh=-14:bh=14:enable='lt(t,0.16)',"
                 f"fade=in:st=0:d=0.08:color=white,fade=out:st={d-0.08}:d=0.08,format=yuv420p[v]")
            sh(f'ffmpeg -v error -y {lp}-i "{src}" -i {v} -loop 1 -t {d} -i {tmp}/t{i:02d}.png -loop 1 -t {d} -i {tmp}/c{i:02d}.png '
               f'-filter_complex "{f}" -map "[v]" -map 1:a -t {d} -r 30 -c:v libx264 -preset veryfast -crf 19 -c:a aac -ar 48000 -ac 2 {out}')
        elif tipo in ("cartao", "fim"):
            fundo = Image.new("RGB", (W, H), (6, 4, 10))
            luz = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(luz).ellipse([W * .1, H * .32, W * .9, H * .62], fill=(225, 48, 108, 70))
            fundo = Image.alpha_composite(fundo.convert("RGBA"), luz.filter(ImageFilter.GaussianBlur(160)))
            cena = fundo.copy()
            if tipo == "fim":
                logo = Image.open(tmp + "/logo-orig.png").convert("RGBA")
                lw = 520; logo = logo.resize((lw, int(logo.height * lw / logo.width)), Image.LANCZOS)
                cena.alpha_composite(logo, ((W - lw) // 2, 300))
                y = 300 + logo.height + 60
            else:
                y = (H - (tit.height if tit else 0)) // 2
            fundo.save(f"{tmp}/f{i:02d}.png")
            camada = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            if tipo == "fim":
                camada.alpha_composite(cena, (0, 0))
            if tit:
                camada.alpha_composite(tit, (0, y))
            if c.get("rodape"):
                f2 = caber(c["rodape"], MEDIA, 44, 940); bb = f2.getbbox(c["rodape"])
                ImageDraw.Draw(camada).text(((W - bb[2]) // 2, H - 330), c["rodape"], font=f2, fill=(230, 230, 236))
            camada.save(f"{tmp}/k{i:02d}.png")
            f = (f"[0:v]format=rgba,noise=alls=6:allf=t[b];[2:v]format=rgba,"
                 f"scale='{W}*(1.10-0.10*min(1,t/0.45))':-1:eval=frame,fade=in:st=0.05:d=0.35:alpha=1[t];"
                 f"[b][t]overlay='(W-w)/2':'(H-h)/2':eval=frame,fade=out:st={d-0.15}:d=0.15,format=yuv420p[v]")
            sh(f'ffmpeg -v error -y -loop 1 -t {d} -i {tmp}/f{i:02d}.png -i {v} -loop 1 -t {d} -i {tmp}/k{i:02d}.png '
               f'-filter_complex "{f}" -map "[v]" -map 1:a -t {d} -r 30 -c:v libx264 -preset veryfast -crf 19 -c:a aac -ar 48000 -ac 2 {out}')
        partes.append(out); print("cena", i, tipo, round(d, 1), flush=True)
    with open(f"{tmp}/lista.txt", "w") as fh:
        for p in partes: fh.write(f"file '{p}'\n")
    sh(f'ffmpeg -v error -y -f concat -safe 0 -i {tmp}/lista.txt -c:v libx264 -preset medium -crf 21 -c:a aac -b:a 160k -movflags +faststart "{saida}"')
    print("pronto", saida, round(dur(saida), 1))


if __name__ == "__main__":
    montar(sys.argv[1], sys.argv[2])
