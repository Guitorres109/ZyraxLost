# 🔎 Zyrax Lost

<h3 align="center">Encontre o que perdeu. Devolva o que encontrou.</h3>

<p align="center">
  Um sistema de achados e perdidos desenvolvido para conectar pessoas e facilitar a recuperação de objetos.
</p>

---

## 🚀 Sobre o projeto

A **Zyrax Lost** é uma iniciativa desenvolvida para facilitar a conexão entre pessoas que perderam algum objeto e aquelas que encontraram itens perdidos.

Nosso objetivo é tornar o processo de achados e perdidos mais simples, organizado e acessível, utilizando a tecnologia para aproximar pessoas e aumentar as chances de recuperar objetos perdidos.

## ✨ Funcionalidades

- 🔍 **Busca de objetos:** facilite a localização de itens perdidos.
- 📦 **Cadastro de objetos:** registre objetos encontrados ou perdidos.
- 📝 **Gerenciamento de registros:** mantenha as informações organizadas.
- 🤝 **Conexão entre pessoas:** aproxime quem perdeu de quem encontrou.
- 💻 **Interface acessível:** experiência simples e intuitiva.

## 🎯 Objetivo

Mais do que um sistema, queremos criar uma solução que incentive a colaboração, a responsabilidade e a solidariedade entre as pessoas.

Acreditamos que um objeto perdido não precisa ser um objeto perdido para sempre!

---

## 🛠️ Tecnologias utilizadas

As tecnologias utilizadas no desenvolvimento do projeto incluem:

- HTML, CSS, JS
- NODE EXPRESS, REACT
- SQLITE



---

# ⚙️ Como executar o projeto

Siga os passos abaixo para configurar e executar o Zyrax Lost em sua máquina.

### 1. Crie os arquivos `.env`

Crie um arquivo `.env` em cada pasta do projeto.

Na pasta **frontend de admin**, adicione o seguinte conteúdo:

```env
VITE_API_URL="http://IP_DA_SUA_MAQUINA:3000/api"
```

> Importante: substitua `IP_DA_SUA_MAQUINA` pelo endereço IP da sua máquina.

### 2. Instale as dependências

Entre em cada pasta do projeto e execute o comando:

```bash
npm install
```

### 3. Configure o `allowedOrigins`

Entre no arquivo `index` do backend e localize a configuração `allowedOrigins`.

Adicione o endereço do seu frontend, conforme o exemplo:

```javascript
allowedOrigins: [
    "http://IP_DA_SUA_MAQUINA:5173"
]
```

> Importante: substitua `IP_DA_SUA_MAQUINA` pelo IP da sua máquina.

### 4. Execute o projeto

Para executar o sistema, entre em cada pasta do projeto e rode o seguinte comando:

```bash
npm run dev
```

Mantenha os terminais abertos enquanto estiver utilizando o sistema.

### ⚠️ Observações

- O backend deve estar configurado para utilizar a porta `3000`.
- O frontend de admin utiliza a porta `5173`, conforme o exemplo.
- Utilize o mesmo IP da máquina nas configurações de comunicação.
- Execute `npm install` antes de iniciar o projeto.
- Certifique-se de que todas as partes do sistema estejam em execução para garantir seu funcionamento correto.

---

## 👥 Equipe

**Zyrax Lost**

Pietro Pardim Vieira
Guilherme Barbosa Torres
Nicolas Stekl Tordino
João Pedro do Nascimento Ferreira
