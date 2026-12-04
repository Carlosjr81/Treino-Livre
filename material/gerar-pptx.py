# -*- coding: utf-8 -*-
"""Monta a apresentacao de cada perfil em .pptx.

Os slides sao os mesmos do video: o texto vem de material/perfis/*.js, lido
daqui pelo JSON que o gerar-dados.js escreve. A narracao de cada slide vira a
anotacao do apresentador — assim quem apresenta ao vivo le a mesma coisa que o
video narra, e os dois nunca divergem.

Uso:  node material/gerar-dados.js && python3 material/gerar-pptx.py
"""
import json
import os
import sys

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, "saida")

L, A = Inches(13.333), Inches(7.5)          # 16:9
FUNDO = RGBColor(0x0D, 0x0A, 0x14)
FUNDO2 = RGBColor(0x1A, 0x10, 0x24)
BRANCO = RGBColor(0xFF, 0xFF, 0xFF)
CINZA = RGBColor(0xC6, 0xCA, 0xD4)
CINZA2 = RGBColor(0x8A, 0x90, 0x9E)


def rgb(hexa):
    h = hexa.lstrip("#")
    return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def fundo(slide, cor=FUNDO, cor2=None):
    """O degrade escuro da marca, o mesmo do video e da capa do manual."""
    f = slide.background.fill
    if cor2 is None:
        f.solid()
        f.fore_color.rgb = cor
        return
    f.gradient()
    f.gradient_angle = 145.0
    paradas = f.gradient_stops
    paradas[0].color.rgb = cor
    paradas[0].position = 0.0
    paradas[1].color.rgb = cor2
    paradas[1].position = 1.0


def faixa(slide, cor, topo=Emu(0), alt=Inches(0.09), esq=Emu(0), larg=L):
    """A linha fina na cor do perfil: é o que dá identidade sem poluir."""
    from pptx.enum.shapes import MSO_SHAPE
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, esq, topo, larg, alt)
    s.fill.solid()
    s.fill.fore_color.rgb = cor
    s.line.fill.background()
    s.shadow.inherit = False
    return s


def caixa(slide, esq, topo, larg, alt):
    tb = slide.shapes.add_textbox(esq, topo, larg, alt)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    return tf


def par(tf, texto, tam, cor, negrito=False, espaco_antes=0, espaco_depois=0,
        primeiro=False, espacamento=1.0):
    p = tf.paragraphs[0] if primeiro else tf.add_paragraph()
    p.space_before = Pt(espaco_antes)
    p.space_after = Pt(espaco_depois)
    p.line_spacing = espacamento
    r = p.add_run()
    r.text = texto
    r.font.size = Pt(tam)
    r.font.color.rgb = cor
    r.font.bold = negrito
    r.font.name = "Arial"
    return p


def rodape(slide, cor, direita=""):
    tf = caixa(slide, Inches(1.0), Inches(6.78), Inches(9.4), Inches(0.4))
    p = tf.paragraphs[0]
    r = p.add_run(); r.text = "Treino Livre"
    r.font.size = Pt(10); r.font.bold = True; r.font.color.rgb = CINZA2
    r.font.name = "Arial"
    r2 = p.add_run()
    r2.text = " \u00b7 desenvolvido por Carlos Jr. (@carlos.jr.81)"
    r2.font.size = Pt(10); r2.font.color.rgb = CINZA2; r2.font.name = "Arial"
    if direita:
        tf2 = caixa(slide, Inches(10.6), Inches(6.78), Inches(1.7), Inches(0.4))
        q = par(tf2, direita, 10, CINZA2, primeiro=True)
        q.alignment = PP_ALIGN.RIGHT


def marcador(tf, texto, cor, primeiro=False):
    """O travessao curto na cor do perfil, e o texto em cinza claro."""
    p = tf.paragraphs[0] if primeiro else tf.add_paragraph()
    p.space_before = Pt(0 if primeiro else 17)
    p.line_spacing = 1.25
    r = p.add_run(); r.text = "\u2014   "
    r.font.size = Pt(21); r.font.bold = True
    r.font.color.rgb = cor; r.font.name = "Arial"
    r2 = p.add_run(); r2.text = texto
    r2.font.size = Pt(21); r2.font.color.rgb = CINZA; r2.font.name = "Arial"
    return p


def notas(slide, texto):
    slide.notes_slide.notes_text_frame.text = texto


def capa(prs, perfil, cor):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    fundo(s, FUNDO, FUNDO2)
    faixa(s, cor, topo=Inches(0), alt=Inches(0.12))
    tf = caixa(s, Inches(1.1), Inches(2.3), Inches(10.5), Inches(3.4))
    par(tf, "TREINO LIVRE", 13, cor, True, primeiro=True)
    par(tf, perfil["titulo"], 44, BRANCO, True, espaco_antes=18, espacamento=1.05)
    par(tf, perfil["subtitulo"], 19, CINZA, espaco_antes=10)
    par(tf, perfil["publico"], 13, CINZA2, espaco_antes=22)
    tf2 = caixa(s, Inches(1.1), Inches(6.5), Inches(10.5), Inches(0.5))
    par(tf2, "Sistema Treino Livre · desenvolvido por Carlos Jr. (@carlos.jr.81)",
        10, CINZA2, primeiro=True)
    notas(s, "Abertura. " + perfil["publico"])
    return s


def conteudo(prs, sl, cor, nome, n, total):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    fundo(s, FUNDO, FUNDO2)
    faixa(s, cor, topo=Inches(0), alt=Inches(0.09))

    tf = caixa(s, Inches(1.0), Inches(1.45), Inches(11.3), Inches(1.8))
    par(tf, nome.upper(), 12, cor, True, primeiro=True)
    par(tf, sl["t"], 38, BRANCO, True, espaco_antes=14, espacamento=1.05)
    if sl.get("sub"):
        par(tf, sl["sub"], 18, cor, True, espaco_antes=9)

    tf2 = caixa(s, Inches(1.0), Inches(3.85), Inches(11.3), Inches(2.6))
    for i, b in enumerate(sl.get("b", [])):
        marcador(tf2, b, cor, primeiro=(i == 0))

    rodape(s, cor, "%d / %d" % (n, total))
    notas(s, sl.get("narra", ""))
    return s


def fim(prs, perfil, cor):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    fundo(s, FUNDO2, FUNDO)
    faixa(s, cor, topo=Inches(0), alt=Inches(0.12))
    tf = caixa(s, Inches(1.1), Inches(2.6), Inches(11.0), Inches(2.6))
    par(tf, "Treino Livre", 40, BRANCO, True, primeiro=True)
    par(tf, "O manual completo em PDF acompanha esta apresentação.",
        17, CINZA, espaco_antes=14)
    par(tf,
        "As sugestões do app são automáticas, feitas a partir de estudos e com "
        "auxílio de inteligência artificial. Não são prescrição, consulta nem "
        "acompanhamento de profissional de Educação Física. Procure um médico "
        "antes de começar.", 11, CINZA2, espaco_antes=26, espacamento=1.3)
    tf2 = caixa(s, Inches(1.1), Inches(6.5), Inches(11.0), Inches(0.5))
    par(tf2, "Sistema Treino Livre · desenvolvido por Carlos Jr. (@carlos.jr.81)",
        10, CINZA2, primeiro=True)
    notas(s, "Encerramento.")
    return s


def main():
    with open(os.path.join(AQUI, "perfis.json"), encoding="utf-8") as f:
        perfis = json.load(f)

    for perfil in perfis:
        cor = rgb(perfil["cor"])
        prs = Presentation()
        prs.slide_width, prs.slide_height = L, A
        capa(prs, perfil, cor)
        total = len(perfil["slides"])
        for i, sl in enumerate(perfil["slides"]):
            conteudo(prs, sl, cor, perfil["nome"], i + 1, total)
        fim(prs, perfil, cor)

        destino = os.path.join(SAIDA, perfil["id"])
        os.makedirs(destino, exist_ok=True)
        arq = os.path.join(
            destino, "Apresentacao - %s - Treino Livre.pptx" % perfil["nome"])
        prs.save(arq)
        print("PPTX", perfil["id"], len(prs.slides.__iter__.__self__._sldIdLst),
              "slides,", round(os.path.getsize(arq) / 1024), "KB")


if __name__ == "__main__":
    main()
