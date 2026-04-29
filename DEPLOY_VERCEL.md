# Deploy do Frontend no Vercel

## 1. Criar conta
Aceda a https://vercel.com e crie uma conta gratuita.

## 2. Fazer deploy
### Opção A — Via interface web (mais simples)
- Clique em **Add New → Project**
- Escolha **Upload** e arraste a pasta `frontend/`
- O Vercel detecta automaticamente que é um projecto Vite

### Opção B — Via CLI
```bash
npm i -g vercel
cd frontend
vercel
```

## 3. Variáveis de ambiente
Antes de fazer o deploy (ou em **Settings → Environment Variables**):

| Variável        | Valor                                          |
|-----------------|------------------------------------------------|
| `VITE_API_URL`  | https://retiro-jovem-backend.onrender.com      |

> Substitua pelo URL real do seu backend no Render.

## 4. Configurações de build
O Vercel deve detectar automaticamente, mas confirme:

| Campo          | Valor          |
|----------------|----------------|
| Framework      | Vite           |
| Build Command  | `npm run build`|
| Output Dir     | `dist`         |

## 5. Deploy final
Clique em **Deploy**. Em ~1 minuto o frontend estará disponível.

Após o deploy:
1. Copie o URL do Vercel (ex: `https://retiro-jovem.vercel.app`)
2. Vá ao Render e adicione/actualize a variável `FRONTEND_URL` com esse URL
3. O Render reinicia automaticamente o serviço

---

## Domínio personalizado (opcional)
Em **Settings → Domains** no Vercel pode adicionar um domínio próprio gratuitamente.
