"""Build v300 (rode na raiz do repositório):  SENHA_PAG=... python3 wip-avisos/build300.py
Abre as páginas protegidas, aplica a v300 e regrava. Também atualiza tpl-rep.html, ret-*.html e versao.json."""
import sys, re, os
sys.path.insert(0, 'ferramentas')
from cripto_pag import dec, enc
ANT, NOVA = 'v299', 'v300'
JG0 = open('wip-avisos/v300.js', encoding='utf8').read()
RET = open('wip-avisos/ret300.js', encoding='utf8').read()
def esc(s): return s.replace("\\", "\\\\").replace("\n", "\\n").replace('"', '\\"').replace("</", "<\\/")
def sub(h, o, n, minc, label, tpl=False):
    eo, en = esc(o), esc(n)
    if tpl:
        c = h.count(o); assert c >= minc, (label, c); print(label, 'tpl', c); return h.replace(o, n)
    if eo == o:
        i = h.find(o); assert i >= 0, (label, o[:50]); j = h.find(o, i + len(o))
        h = h[:i] + en + h[i + len(o):]
        if j >= 0:
            j = j - len(o) + len(en); h = h[:j] + n + h[j + len(o):]
        c = 1 + (j >= 0)
    else:
        c = h.count(eo); h = h.replace(eo, en); c2 = h.count(o); h = h.replace(o, n); c += c2
    assert c >= minc, (label, o[:50], c); print(label, c); return h
ENT = ("{v:'v300',d:'29/11/2026',t:'Acompanhe seus pedidos e receba aviso no celular',l:["
       "['a','Cada pedido enviado mostra as etapas Enviado, Recebido e Digitado. Com os avisos ativados, chega no celular “Seu pedido foi recebido” quando a Metalmig recebe o pedido e “Seu pedido foi digitado no sistema” quando ele é digitado. O aviso não mostra cliente nem valor. Tocando no aviso, abre a lista dos seus pedidos.'],"
       "['g','Ao marcar um pedido como digitado (aqui ou na retaguarda), o representante recebe no celular o aviso “Seu pedido foi digitado no sistema”, sem cliente nem valor.']]},")
G = [("ST.msg[k]=msgAv(j.aviso);ST.dk=''}", "ST.msg[k]=msgAv(j.aviso);ST.dk='';try{window.lcPushPedDig&&lcPushPedDig(p.rep)}catch(_){}}", 'digita-gestor')]
assert '"' not in ENT
def patch(h, tpl=False):
    assert "const NX_VER = '%s'" % ANT in h, 'versão anterior não encontrada'
    h = h.replace("const NX_VER = '%s'" % ANT, "const NX_VER = '%s'" % NOVA)
    mk = re.findall(r"const GK='(\w{20,})'", h)
    JG = JG0.replace('__GK__', (max(set(mk), key=mk.count) if mk else ''))
    if not tpl:
        for o, n, l in G: h = sub(h, o, n, 2, l)
        e = h.find('</script>', h.find('<script>\nconst D={"np"')); h = h[:e] + JG + h[e:]
    else:
        e = h.rfind('</script>'); h = h[:e] + JG + h[e:]
    idx = [m.start() for m in re.finditer(r"const NOVS=\[\{v:", h)]
    for i in reversed(idx):
        en = ENT.replace("'", "\\'") if (len(idx) == 2 and i == idx[0]) else ENT
        j = i + len("const NOVS=["); h = h[:j] + en + h[j:]
    return h
for f in ['g-36ba00ab23.html', 'd-c3c36f0e38.html', 'd-e9c41d745c.html']:
    s, h, m = dec(f); h2 = patch(h); open(f, 'w', encoding='utf8').write(enc(s, h2, m)); print('ok', f)
t = open('tpl-rep.html', encoding='utf8').read(); open('tpl-rep.html', 'w', encoding='utf8').write(patch(t, True)); print('ok tpl-rep.html')
f = 'ret-0aad957c7e.html'; s, h, m = dec(f)
assert 'function pushDig' not in h
h = sub(h, "p.aviso=j.aviso||null;ST.msg[k]=msgAv(j.aviso);toast(", "p.aviso=j.aviso||null;ST.msg[k]=msgAv(j.aviso);pushDig(p.rep);toast(", 1, 'digita-ret')
assert h.count('async function digita(') == 1
e = h.find('async function digita('); h = h[:e] + RET.strip() + '\n' + h[e:]
open(f, 'w', encoding='utf8').write(enc(s, h, m)); print('ok', f)
open('versao.json', 'w').write('{"v":"%s"}' % NOVA); print('built', NOVA)
