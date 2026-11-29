"""Abre e regrava as páginas protegidas por senha (gestor, diretoras, retaguarda).
Uso:  from cripto_pag import dec, enc ;  s,h,m = dec('g-36ba00ab23.html') ; open(f,'w').write(enc(s,h2,m))
A senha vem da variável de ambiente SENHA_PAG (nunca grave a senha no repositório)."""
import base64, gzip, os, re
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

RX = re.compile(r'var P="([^"]+)",V="([^"]+)",C="([^"]+)",IT=(\d+)')

def _key(senha, salt, it):
    return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=it).derive(senha.encode())

def dec(f, senha=None):
    senha = senha or os.environ['SENHA_PAG']
    s = open(f, encoding='utf8').read()
    m = RX.search(s); assert m, 'formato desconhecido: ' + f
    salt, iv, c, it = base64.b64decode(m[1]), base64.b64decode(m[2]), base64.b64decode(m[3]), int(m[4])
    pl = AESGCM(_key(senha, salt, it)).decrypt(iv, c, None)
    gz = 'var GZ=1;' in s[m.end():m.end() + 400]
    h = gzip.decompress(pl).decode('utf8') if gz else pl.decode('utf8')
    return s, h, {'it': it, 'gz': gz, 'senha': senha}

def enc(s, h, meta):
    salt, iv = os.urandom(16), os.urandom(12)
    pl = h.encode('utf8'); pl = gzip.compress(pl, 9) if meta['gz'] else pl
    c = AESGCM(_key(meta['senha'], salt, meta['it'])).encrypt(iv, pl, None)
    b = lambda x: base64.b64encode(x).decode()
    novo = 'var P="%s",V="%s",C="%s",IT=%d' % (b(salt), b(iv), b(c), meta['it'])
    m = RX.search(s)
    return s[:m.start()] + novo + s[m.end():]
