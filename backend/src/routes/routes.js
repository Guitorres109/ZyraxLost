const express  = require('express');
const jwt      = require('jsonwebtoken');
const router   = express.Router();
const auth     = require('../middlewares/auth');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const QRCode = require('qrcode');


const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: {
    error: "Muitas requisições, tente novamente mais tarde."
  }
});

const Usuario  = require('../models/usuario');
const itemPerdido  = require('../models/itemPerdido');
const itemEncontrado  = require('../models/itemEncontrado');
const itemDevolvido  = require('../models/itemDevolvido');
const Similaridade = require('../services/similaridadeService')
const backup = require('../services/backupService');


const { upload, deleteImage, setUploadFolder } = require("../middlewares/upload");

router.post('/auth/login', limiter, async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'E-mail e senha são obrigatórios' });
    }

    const usuario = await Usuario.findByEmail(email);

    if (!usuario) {
      return res.status(401).json({ erro: 'Credenciais inválidas' });
    }

    if (usuario.ativo === 0) {
      return res.status(400).json({ erro: 'Este usuário está inativo' });
    }

    const ok = await Usuario.verificarSenha(senha, usuario.senha);

    if (!ok) {
      return res.status(401).json({ erro: 'Credenciais inválidas' });
    }

    const accessToken = jwt.sign({
      id: usuario.id,
      perfil: usuario.perfil
    },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m"
      }
    );

    const refreshToken = jwt.sign({
        id: usuario.id,
        tipo: "refresh"
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: "30d"
      }
    );

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/api/auth"
    });

    return res.json({
      token: accessToken,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
        foto: usuario.foto
      }
    });

  } catch (e) {
    console.log("Erro no login:", e);
    return res.status(500).json({ erro: 'Erro ao efetuar o login' });
  }
});

router.post("/auth/refresh", async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      erro: "Refresh token não encontrado"
    });
  }

  try {
    const payload = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    if (payload.tipo !== "refresh") {
      return res.status(401).json({
        erro: "Refresh token inválido"
      });
    }

    const accessToken = jwt.sign(
      {
        id: payload.id,
        // aqui depois podemos buscar o perfil atualizado no banco
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m"
      }
    );

    return res.json({
      token: accessToken
    });

  } catch (erro) {
    return res.status(401).json({
      erro: "Refresh token inválido ou expirado"
    });
  }
});

router.post("/auth/logout", (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth"
  });

  return res.json({
    mensagem: "Logout realizado com sucesso"
  });
});

router.get('/auth/me', auth, (req, res) => {
  res.json(req.usuario);
});

router.get('/qrcode', async (req, res) => {
  try {
    const link = req.query.url;

    if (!link) {
      return res.status(400).json({ error: 'URL não informada' });
    }

    const qrBuffer = await QRCode.toBuffer(link);

    res.writeHead(200, {
      'Content-Type': 'image/png'
    });

    res.end(qrBuffer);

  } catch (err) {
    console.error("Erro QR Code:", err);
    res.status(500).json({ error: 'Erro ao gerar QR Code' });
    }
});

router.get("/similaridades", async (req, res) => {

  const resultados = await Similaridade.buscarSemelhantes();

  res.json(resultados);

});

router.post('/backup', auth, (req, res) => {
  try{
    backup.criarBackup();
    res.json({
        ok: true,
        mensagem: 'Backup criado com sucesso.'
    });
  }catch(e){
    console.error("Erro ao criar backup:", e);
    res.status(500).json({ erro: 'Erro ao criar backup' });
  }
});

// ===========================================
// Usuarios
// ===========================================

router.get('/usuarios', auth, async (req, res) => {
  try {
    if (req.usuario?.perfil !== 'Administrador')
      return res.status(403).json({ erro: 'Acesso restrito' });

    res.json(await Usuario.findAll());

  } catch (e) {
    console.error("Erro ao fornecer os dados:", e);
    res.status(500).json({ erro: "erro ao fornecer os dados" });
  }
});

router.get('/usuarios/:id', auth, async (req, res) => {
  try {
    if (req.usuario?.perfil !== 'Administrador')
      return res.status(403).json({ erro: 'Acesso restrito' });

    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    res.json(usuario);
  } catch (e) {
    console.error("Erro ao buscar usuário:", e);
    res.status(500).json({ erro: "erro ao buscar usuário" });
  }
});

router.post("/usuarios", auth, async (req, res) => {
  try {
    if (req.usuario.perfil !== "Administrador") {
      return res.status(403).json({ erro: "Acesso restrito a Administradores" });
    }

    const { nome, email, senha, perfil, usuarioId } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({
        erro: "Nome, email e senha são obrigatórios"
      });
    }

    const novoUsuario = await Usuario.create({
      nome,
      email,
      senha,
      perfil,
      usuarioId
    });

    global.sync("usuarios");

    return res.status(201).json(novoUsuario);

  } catch (e) {
    if (e.message?.includes("UNIQUE")) {
      return res.status(400).json({ erro: "E-mail já cadastrado" });
    }
    console.error("Erro ao criar usuário:", e);
    return res.status(500).json({ erro: "Erro ao criar usuário" });
  }
});

router.put('/usuarios/:id', auth, async (req, res) => {
  try {
    if (req.usuario.perfil !== 'Administrador') {
      return res.status(403).json({ erro: 'Acesso restrito a Administradores' });
      console.error("Acesso restrito a Administradores");
    }
    const { nome, email, senha, perfil, ativo, usuarioId } = req.body;

    const usuarioAtual = await Usuario.findById(req.params.id);
    if (!usuarioAtual) {
      return res.status(404).json({ erro: 'Usuário não encontrado' });
    }

    const u = await Usuario.update(req.params.id, {
      nome,
      email,
      senha,
      perfil,
      ativo,
      usuarioId
    });
    global.sync('usuarios'); // 🔥
    res.json(u);

  } catch (e) {
    console.error("Erro ao atualizar usuário:", e);
    res.status(500).json({ erro: "Erro ao atualizar usuário" });
  }
});

router.delete('/usuarios/:id', auth, async (req, res) => {
  try {
    if (req.usuario.perfil !== 'Administrador')
      return res.status(403).json({ erro: 'Acesso restrito a Administradores' });
    const ok = await Usuario.delete(req.params.id, req.usuario.id);
    if (!ok) return res.status(404).json({ erro: 'Usuário não encontrado' });
    global.sync('usuarios'); // 🔥
    res.json({ mensagem: 'Usuário deletado' });
  } catch (e) {
    console.error("Erro ao deletar usuário:", e);
    res.status(500).json({ erro: "Erro ao deletar usuário" });
  }
});

// ===========================================
// Itens Perdidos
// ===========================================

router.get('/itens-perdidos', async (req, res) => {
  try{
    res.json(await itemPerdido.findAll())
  } catch(e){
    console.error("Erro ao buscar itens perdidos:", e);
    res.status(500).json({ erro: "Erro ao buscar itens perdidos" });}
})

router.get('/itens-perdidos/:id', async (req, res) => {
  try{
    const item = await itemPerdido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){ 
    console.error("Erro ao buscar item:", e);
    res.status(500).json({ erro: "erro ao buscar item" });}
})

router.post("/itens-perdidos", setUploadFolder("itens-perdidos"), upload.single("foto"), async (req, res) => {
  try {
    const item = await itemPerdido.create({
      ...req.body,
      foto: req.file
        ? `itens-perdidos/${req.file.filename}`
        : "itens-perdidos/default.svg",
    });

    res.status(201).json(item);

  } catch (e) {
    console.error("Erro ao criar item perdido:", e);
    res.status(500).json({erro: "Erro ao criar item perdido"});
  }
});

router.put( "/itens-perdidos/:id", setUploadFolder("itens-perdidos"), upload.single("foto"), async (req, res) => {
    try {
      const clean = (v) => (v === undefined ? null : v);
      const dados = {
        pessoa_perdeu: clean(req.body.pessoa_perdeu),
        titulo: clean(req.body.titulo),
        categoria: clean(req.body.categoria),
        descricao: clean(req.body.descricao),
        local: clean(req.body.local),
        data_perda: clean(req.body.data_perda),
        foto: req.file ? req.file.filename : null,
      };


      const updated = await itemPerdido.update(req.params.id, dados);
      const item = await itemPerdido.findById(req.params.id);

      if (!item) {
        return res.status(404).json({ erro: "Item não encontrado" });
        console.error("Item não encontrado")
      }
      return res.json(updated);
    } catch (e) {
      return res.status(500).json({
        erro: "Erro ao atualizar item perdido",
      });
      console.error("Erro ao atualizar item perdido:", e)
    }
  }
);


router.delete("/itens-perdidos/:id", auth, async (req, res) => {
  try {
    const item = await itemPerdido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    deleteImage(itemPerdido.foto);
    await itemPerdido.delete(req.params.id, req.usuario.id);
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    console.error("Erro ao deletar item perdido:", e);
    res.status(500).json({ erro: "Erro ao deletar item perdido" });
  }
});

// ===========================================
// Itens Encontrados
// ===========================================

router.get('/itens-encontrados', async (req, res) => {
  try{
    res.json(await itemEncontrado.findAll())
  } catch(e){
    console.error("Erro ao buscar itens encontrados:", e);
    res.status(500).json({ erro: "Erro ao buscar itens encontrados" });
  }
})

router.get('/itens-encontrados/:id', async (req, res) => {
  try{
    const item = await itemEncontrado.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){
    console.error("Erro ao buscar item:", e);
    res.status(500).json({ erro: "Erro ao buscar item" });}
})

router.post("/itens-encontrados", setUploadFolder("itens-encontrados"), upload.single("foto"), async (req, res) => {
  try {
    const item = await itemEncontrado.create({
      ...req.body,
      foto: req.file
        ? `itens-itens-encontrados/${req.file.filename}`
        : "itens-encontrados/default.svg",
    });

    res.status(201).json(item);

  } catch (e) {
    console.error("Erro ao criar item encontrado:", e);
    res.status(500).json({
      erro: "Erro ao criar item encontrado",
    });
  }
});

router.put( "/itens-encontrados/:id", setUploadFolder("itens-encontrados"), upload.single("foto"), async (req, res) => {
    try {
      const clean = (v) => (v === undefined ? null : v);
      const dados = {
        pessoa_encontrou: clean(req.body.pessoa_encontrou),
        titulo: clean(req.body.titulo),
        categoria: clean(req.body.categoria),
        descricao: clean(req.body.descricao),
        local: clean(req.body.local),
        data_encontro: clean(req.body.data_encontro),
        foto: req.file ? req.file.filename : null,
      };


      const updated = await itemEncontrado.update(req.params.id, dados);
      const item = await itemEncontrado.findById(req.params.id);

      if (!item) {
        return res.status(404).json({ erro: "Item não encontrado" });
        console.error("Item não encontrado")
      }
      return res.json(updated);
    } catch (e) {
      return res.status(500).json({
        erro: "Erro ao atualizar item encontrado",
      });
      console.error("Erro ao atualizar item encontrado:", e)
    }
  }
);


router.delete("/itens-encontrados/:id", auth, async (req, res) => {
  try {
    const item = await itemEncontrado.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    deleteImage(itemEncontrado.foto);
    await itemEncontrado.delete(req.params.id, req.usuario.id);
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    console.error("Erro ao deletar item encontrado:", e);
    res.status(500).json({ erro: "Erro ao deletar item encontrado" });
  }
});

// ===========================================
// Itens Devolvidos
// ===========================================

router.get('/itens-devolvidos', async (req, res) => {
  try{
    res.json(await itemDevolvido.findAll())
  } catch(e){
    console.error("Erro ao buscar itens devolvidos:", e);
    res.status(500).json({ erro: "Erro ao buscar itens devolvidos" });
  }
})

router.get('/itens-devolvidos/:id', async (req, res) => {
  try{
    const item = await itemDevolvido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: 'Item não encontrado' });
    }
    res.json(item);
  } catch(e){
    console.error("Erro ao buscar item devolvido:", e);
    res.status(500).json({ erro: "Erro ao buscar item devolvido" });
  }
})

router.post("/itens-devolvidos", async (req, res) => {
  try {
    const item = await itemDevolvido.create({
      ...req.body,
    });

    res.status(201).json(item);

  } catch (e) {
    console.error("Erro ao criar item devolvido:", e);
    res.status(500).json({
      erro: "Erro ao criar item devolvido",
    });
  }
});

router.put( "/itens-devolvidos/:id", async (req, res) => {
    try {
      const clean = (v) => (v === undefined ? null : v);
      const dados = {
        pessoa_encontrou: clean(req.body.pessoa_encontrou),
        titulo: clean(req.body.titulo),
        categoria: clean(req.body.categoria),
        descricao: clean(req.body.descricao),
        local: clean(req.body.local),
        data_encontro: clean(req.body.data_encontro),
        foto: req.file ? req.file.filename : null,
      };


      const updated = await itemEncontrado.update(req.params.id, dados);
      const item = await itemEncontrado.findById(req.params.id);

      if (!item) {
        return res.status(404).json({ erro: "Item não encontrado" });
        console.error("Item não encontrado")
      }
      return res.json(updated);
    } catch (e) {
      return res.status(500).json({
        erro: "Erro ao atualizar item encontrado",
      });
      console.error("Erro ao atualizar item encontrado:", e)
    }
  }
);


router.delete("/itens-devolvidos/:id", auth, async (req, res) => {
  try {
    const item = await itemDevolvido.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ erro: "Item não encontrado" });
    }
    await itemDevolvido.delete(req.params.id, req.usuario.id);
    res.json({ mensagem: "Item deletado com sucesso" });
  } catch (e) {
    console.error("Erro ao deletar item devolvido:", e);
    res.status(500).json({ erro: "Erro ao deletar item devolvido" });
  }
});


module.exports = router;
