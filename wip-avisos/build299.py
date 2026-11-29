import sys,re,os;sys.path.insert(0,'/tmp/gx')
from crypt import dec,enc
os.chdir('/home/claude/painel-metalmig')
import json
PUB=json.load(open('/tmp/gx/push/vapid.json'))['publicKey']
JG0=open('/tmp/gx/v299.js').read().replace('__PUB__',PUB)
def esc(s):return s.replace("\\","\\\\").replace("\n","\\n").replace('"','\\"').replace("</","<\\/")
TPL=[False]
def sub(h,o,n,minc=1,label=''):
    eo,en=esc(o),esc(n)
    if TPL[0]:
        c=h.count(o);assert c>=minc,(label,o[:50],c);h=h.replace(o,n);print(label,'tpl',c);return h
    if eo==o:
        i=h.find(o);assert i>=0,(label,o[:50]);j=h.find(o,i+len(o))
        h=h[:i]+en+h[i+len(o):]
        if j>=0:
            j=j-len(o)+len(en);h=h[:j]+n+h[j+len(o):]
        c=1+(j>=0)
    else:
        c=h.count(eo);h=h.replace(eo,en);c2=h.count(o);h=h.replace(o,n);c+=c2
    assert c>=minc,(label,o[:50],c);print(label,c);return h
ENT="{v:'v299',d:'28/11/2026',t:'Avisos com o aplicativo fechado',l:[['a','Receba aviso no celular quando a Metalmig passar ou indicar clientes para você, mesmo com o programa fechado. Quando o recurso for liberado para você, aparece uma tela pedindo para tocar em Ativar avisos e depois em Permitir. No iPhone o programa precisa estar instalado na tela inicial.'],['g','Ao passar um cliente para um representante (Repasse ou lojas novas da Receita), o representante recebe um aviso no celular. Aparece no painel se o aviso foi enviado ou se o representante ainda não ativou. Começa só com representantes de teste.']]},"
S=[]
G=[
("function nova(ci,destTipo,cod,dias,resp,de){const c=D.cli[ci],code=String(c[0]);","function nova(ci,destTipo,cod,dias,resp,de){const c=D.cli[ci],code=String(c[0]);try{if(destTipo==='rep'&&cod&&window.lcPushAviso)lcPushAviso(+cod,'rep')}catch(_){}",'novahook'),
]
def patch(h,tpl=False):
    TPL[0]=tpl
    assert "const NX_VER = 'v298'" in h
    h=h.replace("const NX_VER = 'v298'","const NX_VER = 'v299'")
    import re as _re
    mk=_re.findall(r"const GK='(\w{20,})'",h)
    JG=JG0.replace('__GK__',(max(set(mk),key=mk.count) if mk else ''))
    for o,n,l in S:h=sub(h,o,n,1,l)
    if not tpl:
        for o,n,l in G:h=sub(h,o,n,1,l)
    if not tpl:
        e=h.find('</script>',h.find('<script>\nconst D={"np"'));h=h[:e]+JG+h[e:]
    else:
        e=h.rfind('</script>');h=h[:e]+JG+h[e:]
    idx=[m.start() for m in re.finditer(r"const NOVS=\[\{v:",h)]
    for i in reversed(idx):
        e=ENT.replace("'","\\'") if (len(idx)==2 and i==idx[0]) else ENT;j=i+len("const NOVS=[");h=h[:j]+e+h[j:]
    return h
for f in ['g-36ba00ab23.html','d-c3c36f0e38.html','d-e9c41d745c.html']:
    s,h,m=dec(f);h2=patch(h);open(f,'w',encoding='utf8').write(enc(s,h2,m))
    if f.startswith('g'):open('/tmp/gx/g291.html','w').write(h2)
t=open('tpl-rep.html',encoding='utf8').read();t2=patch(t,True);open('tpl-rep.html','w',encoding='utf8').write(t2)
open('versao.json','w').write('{"v":"v299"}');print('built')
